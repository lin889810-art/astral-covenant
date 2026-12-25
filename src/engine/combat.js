// ============================================================================
// 《星海契约 · ASTRAL COVENANT》连续 dt 战斗循环、三段顿挫与离线巡航
// ============================================================================
(function () {
  const Astral = (window.Astral = window.Astral || {});
  let rafId = null;
  let lastFrameMs = 0;

  Astral.getDisplayFighter = function () {
    const t = Astral.state.team;
    if (!t || t.length === 0) return null;
    if (t[Astral.runtime.activeIndex] && t[Astral.runtime.activeIndex].hp > 0) return t[Astral.runtime.activeIndex];
    const alive = t.find(function (m) { return m.hp > 0; });
    return alive || t[0];
  };

  function evaluateMatchupScore(m, enemy) {
    if (!m || m.hp <= 0) return -1e9;
    const pStats = Astral.getMaidenStats(m);
    const hpRatio = Math.max(0, Math.min(1, m.hp / Math.max(1, pStats.maxHp)));
    if (!enemy || enemy.hp <= 0) {
      return hpRatio * 100 + m.level * 0.5;
    }
    const pSp = Astral.getSpecies(m.speciesId);
    const eSp = Astral.getSpecies(enemy.speciesId);
    const rt = Astral.runtime;

    // 进攻端评估：调用真实选招与伤害公式
    const pPick = Astral.pickBestMove({
      attackerSpecies: pSp, defenderSpecies: eSp,
      attackerLevel: m.level, attackerStats: pStats, defenderStats: enemy.stats,
      attackerStatus: m.status, weather: rt.weather, preferredMoveId: m.lockedMoveId
    });
    const pDmg = pPick && pPick.preview ? (pPick.preview.damage || 0) : 0;
    const pEff = pPick && pPick.preview ? (pPick.preview.effectiveness !== undefined ? pPick.preview.effectiveness : 1) : 1;

    // 防御端评估：敌方对我方最优招式
    const ePick = Astral.pickBestMove({
      attackerSpecies: eSp, defenderSpecies: pSp,
      attackerLevel: enemy.level, attackerStats: enemy.stats, defenderStats: pStats,
      attackerStatus: enemy.status, weather: rt.weather, preferredMoveId: null
    });
    const eDmg = ePick && ePick.preview ? (ePick.preview.damage || 0) : 0;
    const eEff = ePick && ePick.preview ? (ePick.preview.effectiveness !== undefined ? ePick.preview.effectiveness : 1) : 1;

    let score = 0;

    // 进攻克制权重
    if (pEff === 0) score -= 90;
    else if (pEff >= 4) score += 42;
    else if (pEff > 1) score += 26;
    else if (pEff <= 0.25) score -= 36;
    else if (pEff < 1) score -= 18;

    // 击杀效率
    const koFrac = pDmg / Math.max(1, enemy.hp);
    score += Math.min(2.2, koFrac) * 55;

    // 防御抗性与生存安全
    if (eEff === 0) score += 35;
    else if (eEff <= 0.25) score += 24;
    else if (eEff < 1) score += 14;
    else if (eEff >= 4) score -= 45;
    else if (eEff > 1) score -= 24;

    const hitsToKoEnemy = pDmg > 0 ? Math.ceil(enemy.hp / pDmg) : 99;
    const hitsToKoMe = eDmg > 0 ? Math.ceil(m.hp / eDmg) : 99;
    const pSpe = pStats.spe * (m.status === 'para' ? 0.5 : 1);
    const eSpe = enemy.stats.spe * (enemy.status === 'para' ? 0.5 : 1);
    const faster = pSpe >= eSpe;

    // 先手与一击线安全判定
    if (faster) score += 12;
    if (!faster && eDmg >= m.hp) score -= 55;
    else if (hitsToKoMe > hitsToKoEnemy || (hitsToKoMe === hitsToKoEnemy && faster)) score += 22;

    // 血量健康度与异常状态
    score += hpRatio * 24;
    if (hpRatio < 0.25) score -= 28;
    if (m.status === 'freeze') score -= 30;
    else if (m.status === 'para') score -= 16;
    else if (m.status === 'burn' || m.status === 'poison') score -= 8;

    return score;
  }

  function pickBestFighterIndex(enemy, allowKeepCurrent) {
    const t = Astral.state.team;
    if (!t || t.length === 0) return -1;
    let bestIdx = -1;
    let bestScore = -1e9;
    let curIdx = Astral.runtime.activeIndex;
    let curScore = -1e9;

    for (let i = 0; i < t.length; i++) {
      if (!t[i] || t[i].hp <= 0) continue;
      const sc = evaluateMatchupScore(t[i], enemy);
      if (i === curIdx) curScore = sc;
      if (sc > bestScore) { bestScore = sc; bestIdx = i; }
    }
    if (bestIdx < 0) return -1;
    if (allowKeepCurrent && curIdx >= 0 && t[curIdx] && t[curIdx].hp > 0 && bestIdx !== curIdx) {
      if (bestScore <= curScore + 10) return curIdx;
    }
    return bestIdx;
  }

  function autoDeployBestFighter(enemy, allowKeepCurrent, reasonPrefix) {
    const bestIdx = pickBestFighterIndex(enemy, allowKeepCurrent);
    if (bestIdx < 0) return false;
    if (bestIdx !== Astral.runtime.activeIndex) {
      const prev = Astral.state.team[Astral.runtime.activeIndex];
      Astral.runtime.activeIndex = bestIdx;
      resetAtbState(true, false);
      const next = Astral.state.team[bestIdx];
      if (Astral.Stage && Astral.Stage.emitSendOutBurst) Astral.Stage.emitSendOutBurst(true, next.isShiny);
      Astral.pushLog((reasonPrefix || '智能换阵') + '：' + Astral.getSpecies(next.speciesId).name + ' 上阵应战' + (prev && prev.hp > 0 ? '' : ''), 'contract');
      if (Astral.refreshHud) Astral.refreshHud();
    }
    return true;
  }

  function ensureAliveIndex() {
    const t = Astral.state.team;
    if (t[Astral.runtime.activeIndex] && t[Astral.runtime.activeIndex].hp > 0) return true;
    const rt = Astral.runtime;
    rt.manualLockEnemy = null;
    if (Astral.state.settings.autoSwitch) {
      return autoDeployBestFighter(rt.enemy, false, '智能替补');
    }
    const idx = t.findIndex(function (m) { return m.hp > 0; });
    if (idx >= 0) { Astral.runtime.activeIndex = idx; return true; }
    return false;
  }

  function pickWeighted(list) {
    let total = 0;
    list.forEach(function (it) { total += (it.weight || 10); });
    // 幻境红茶提升未收录遭遇权重
    const boostUncaught = Astral.isBuffActive('blacktea');
    if (boostUncaught) {
      total = 0;
      list.forEach(function (it) { total += (it.weight || 10) * (Astral.state.pokedex[it.id] ? 1 : 3); });
    }
    let r = Math.random() * total;
    for (let i = 0; i < list.length; i++) {
      const w = (list[i].weight || 10) * ((boostUncaught && !Astral.state.pokedex[list[i].id]) ? 3 : 1);
      r -= w;
      if (r <= 0) return list[i];
    }
    return list[0];
  }

  function generateRoute(ch) {
    const nodes = [];
    for (let step = 1; step <= ch.totalSteps; step++) {
      const seg = ch.segments.find(function (s) { return step >= s.steps[0] && step <= s.steps[1]; }) || ch.segments[0];
      if (seg.isCenter) nodes.push({ step: step, type: 'center', seg: seg });
      else if (seg.isBoss) nodes.push({ step: step, type: 'boss', seg: seg });
      else {
        const roll = Math.random();
        if (roll < 0.12) nodes.push({ step: step, type: 'mystery', seg: seg });
        else if (roll < 0.30) nodes.push({ step: step, type: 'contractor', seg: seg });
        else nodes.push({ step: step, type: 'wild', seg: seg });
      }
    }
    return nodes;
  }

  function buildContractorEncounter(seg) {
    const pool = Astral.RIVAL_CONTRACTORS || [];
    const base = pool.length ? pool[Math.floor(Math.random() * pool.length)] : { name: '对方契约师', teamMin: 2, teamMax: 3, quote: '' };
    const size = base.teamMin + Math.floor(Math.random() * (base.teamMax - base.teamMin + 1));
    const spawns = (seg && seg.spawns && seg.spawns.length) ? seg.spawns : [{ id: 59, weight: 100 }];
    const minLv = (seg && seg.minLv) || 5;
    const maxLv = (seg && seg.maxLv) || minLv + 4;
    const team = [];
    for (let i = 0; i < size; i++) {
      const pick = pickWeighted(spawns);
      const lv = minLv + Math.floor(Math.random() * (maxLv - minLv + 1));
      team.push({ id: pick.id, lv: lv });
    }
    return { name: base.name, quote: base.quote || '', isContractor: true, team: team };
  }

  const BASE_ATB_PER_SEC = 145;

  function resetAtbState(resetPlayer, resetEnemy) {
    const rt = Astral.runtime;
    if (resetPlayer) rt.playerAtb = 0;
    if (resetEnemy) rt.enemyAtb = 0;
    if (resetPlayer && resetEnemy) {
      rt.consecutiveSide = null;
      rt.consecutiveCount = 0;
    }
  }

  function computeAtbRates(pStats, pStatus, eStats, eStatus) {
    const pSpe = Math.max(5, pStats.spe * (pStatus === 'para' ? 0.5 : 1));
    const eSpe = Math.max(5, eStats.spe * (eStatus === 'para' ? 0.5 : 1));
    const refSpe = Math.max(10, (pSpe + eSpe) / 2);
    const clamp = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };
    const pFactor = clamp(Math.pow(pSpe / refSpe, 0.72), 0.52, 1.56);
    const eFactor = clamp(Math.pow(eSpe / refSpe, 0.72), 0.52, 1.56);
    return {
      pSpe: pSpe,
      eSpe: eSpe,
      pRate: BASE_ATB_PER_SEC * pFactor,
      eRate: BASE_ATB_PER_SEC * eFactor
    };
  }

  Astral.startChapter = function (chId, resetHp) {
    const ch = Astral.getChapterById(chId);
    Astral.state.currentChapterId = ch.id;
    Astral.runtime.routeNodes = generateRoute(ch);
    Astral.runtime.routeIndex = 0;
    Astral.runtime.currentNode = Astral.runtime.routeNodes[0];
    Astral.runtime.enemy = null;
    Astral.runtime.bossQueue = [];
    Astral.runtime.currentTrainer = null;
    Astral.runtime.trainerSlots = [];
    Astral.runtime.trainerIndex = 0;
    resetAtbState(true, true);
    Astral.runtime.phase = 'travel';
    Astral.runtime.phaseTimer = 0;
    Astral.runtime.travelProgress = 0;
    if (resetHp) Astral.healAllTeam();
    ensureAliveIndex();
    Astral.Stage && Astral.Stage.resetOffsets();
    Astral.saveGame();
    if (Astral.refreshHud) Astral.refreshHud();
  };

  Astral.switchActiveMaiden = function (idx) {
    const m = Astral.state.team[idx];
    if (!m || m.hp <= 0 || idx === Astral.runtime.activeIndex) return;
    Astral.runtime.activeIndex = idx;
    resetAtbState(true, false);
    // 玩家手动换阵后锁定当前对手，本场不再被自动换阵覆盖
    if (Astral.runtime.enemy && Astral.runtime.phase !== 'travel' && Astral.runtime.phase !== 'center' && Astral.runtime.phase !== 'mystery') {
      Astral.runtime.manualLockEnemy = Astral.runtime.enemy;
    }
    Astral.Stage.emitSendOutBurst(true, m.isShiny);
    Astral.pushLog('手动切换：' + Astral.getSpecies(m.speciesId).name + ' 出战', 'contract');
    if (Astral.refreshHud) Astral.refreshHud();
  };

  function spawnEnemyFromSpec(speciesId, level, isTrainer, forceShiny) {
    const shinyRate = Astral.isBuffActive('macaron') ? 0.05 : 0.02;
    const isShiny = !isTrainer && (forceShiny || Astral.runtime.forceNextShiny || Math.random() < shinyRate);
    if (Astral.runtime.forceNextShiny && !isTrainer) Astral.runtime.forceNextShiny = false;
    const sp = Astral.getSpecies(speciesId);
    const eff = Astral.getEffectiveBaseStats(sp, isShiny, 0);
    const st = Astral.computeOfficialStats(eff, level, 1.0);
    return {
      speciesId: sp.id, level: level, isShiny: isShiny, isTrainer: !!isTrainer,
      hp: st.maxHp, maxHp: st.maxHp, stats: st, status: null
    };
  }

  function showBossCurtain(name, quote, eyebrow) {
    const el = document.getElementById('boss-curtain');
    if (!el) return;
    document.getElementById('boss-eyebrow').textContent = eyebrow || 'TRIAL GUARDIAN';
    document.getElementById('boss-curtain-name').textContent = name;
    document.getElementById('boss-curtain-quote').textContent = quote || '';
    el.classList.remove('hidden');
    setTimeout(function () { el.classList.add('hidden'); }, 2200);
  }

  function triggerNode(node) {
    Astral.runtime.currentNode = node;
    const ch = Astral.getChapterById(Astral.state.currentChapterId);
    if (node.type === 'center') {
      Astral.healAllTeam();
      const keys = Object.keys(Astral.BUFF_SWEETS);
      const sk = keys[Math.floor(Math.random() * keys.length)];
      Astral.state.sweets[sk] = (Astral.state.sweets[sk] || 0) + 1;
      Astral.pushLog('停靠 ' + node.seg.name + '，全员恢复并获赠 ' + Astral.BUFF_SWEETS[sk].name, 'heal');
      if (Astral.Stage && Astral.Stage.emitHealBurst) Astral.Stage.emitHealBurst();
      Astral.runtime.phase = 'center';
      Astral.runtime.phaseTimer = 1.4;
      Astral.saveGame();
    } else if (node.type === 'mystery') {
      const isCoin = Math.random() < 0.6;
      const coins = Math.round((ch.rewardMin * 0.35 + Math.random() * ch.rewardMin * 0.25) * (Astral.isBuffActive('soda') ? 1.35 : 1));
      if (isCoin) {
        Astral.state.coins += coins;
        Astral.pushLog('星海空投：星币 +' + coins.toLocaleString(), 'loot');
      } else {
        const keys = Object.keys(Astral.BUFF_SWEETS);
        const sk = keys[Math.floor(Math.random() * keys.length)];
        Astral.state.sweets[sk] = (Astral.state.sweets[sk] || 0) + 1;
        Astral.pushLog('星海空投：获得 ' + Astral.BUFF_SWEETS[sk].name, 'loot');
      }
      Astral.runtime.mysteryState = { progress: 0, impacted: false };
      Astral.runtime.phase = 'mystery';
      Astral.runtime.phaseTimer = 1.35;
      Astral.saveGame();
    } else if (node.type === 'contractor') {
      const c = buildContractorEncounter(node.seg);
      Astral.runtime.currentTrainer = c;
      Astral.runtime.bossQueue = c.team.map(function (it) { return spawnEnemyFromSpec(it.id, it.lv, true, false); });
      Astral.runtime.trainerSlots = c.team.map(function (_, i) { return i === 0 ? 'active' : 'alive'; });
      Astral.runtime.trainerIndex = 0;
      Astral.runtime.enemy = Astral.runtime.bossQueue.shift();
      Astral.runtime.manualLockEnemy = null;
      Astral.runtime.enemyLagHp = 100;
      resetAtbState(true, true);
      if (Astral.state.settings.autoSwitch) autoDeployBestFighter(Astral.runtime.enemy, true, '智能选人');
      Astral.Stage.emitSendOutBurst(false, false);
      Astral.pushLog('遭遇对方契约师：' + c.name + '（' + c.team.length + '位）', 'boss');
      Astral.runtime.phase = 'encounter';
      Astral.runtime.phaseTimer = 0.85;
    } else if (node.type === 'boss') {
      const b = node.seg.boss;
      Astral.runtime.currentTrainer = b;
      Astral.runtime.bossQueue = b.team.map(function (it) { return spawnEnemyFromSpec(it.id, it.lv, true, false); });
      Astral.runtime.trainerSlots = b.team.map(function (_, i) { return i === 0 ? 'active' : 'alive'; });
      Astral.runtime.trainerIndex = 0;
      Astral.runtime.enemy = Astral.runtime.bossQueue.shift();
      Astral.runtime.manualLockEnemy = null;
      Astral.runtime.enemyLagHp = 100;
      resetAtbState(true, true);
      if (Astral.state.settings.autoSwitch) autoDeployBestFighter(Astral.runtime.enemy, true, '智能选人');
      const eye = ch.isSanctum ? 'LAW MAIDENS' : (ch.isCrown ? 'STARLIGHT ARENA' : 'TRIAL GUARDIAN');
      showBossCurtain(b.name, b.quote, eye);
      Astral.pushLog('挑战强敌：' + b.name, 'boss');
      Astral.runtime.phase = 'boss_intro';
      Astral.runtime.phaseTimer = 2.0;
    } else {
      const pick = pickWeighted(node.seg.spawns || [{ id: 59, weight: 100 }]);
      const lv = node.seg.minLv + Math.floor(Math.random() * (node.seg.maxLv - node.seg.minLv + 1));
      Astral.runtime.currentTrainer = null;
      Astral.runtime.bossQueue = [];
      Astral.runtime.trainerSlots = [];
      Astral.runtime.trainerIndex = 0;
      Astral.runtime.enemy = spawnEnemyFromSpec(pick.id, lv, false, false);
      Astral.runtime.manualLockEnemy = null;
      Astral.runtime.enemyLagHp = 100;
      resetAtbState(true, true);
      if (Astral.state.settings.autoSwitch) autoDeployBestFighter(Astral.runtime.enemy, true, '智能选人');
      Astral.Stage.emitSendOutBurst(false, Astral.runtime.enemy.isShiny);
      Astral.pushLog('遭遇 ' + (Astral.runtime.enemy.isShiny ? '星辉 · ' : '') + Astral.getSpecies(pick.id).name + ' Lv.' + lv, Astral.runtime.enemy.isShiny ? 'loot' : 'battle');
      Astral.runtime.phase = 'encounter';
      Astral.runtime.phaseTimer = 0.6;
    }
    if (Astral.refreshHud) Astral.refreshHud();
  }

  function advanceToNextNode() {
    Astral.tickDormStep(false);
    Astral.runtime.routeIndex += 1;
    if (Astral.runtime.routeIndex >= Astral.runtime.routeNodes.length) {
      // 通关本章！
      const ch = Astral.getChapterById(Astral.state.currentChapterId);
      const reward = Math.round((ch.rewardMin + Math.random() * (ch.rewardMax - ch.rewardMin)) * (Astral.isBuffActive('soda') ? 1.35 : 1));
      Astral.state.coins += reward;
      Astral.state.clearedChapters[ch.id] = true;
      const firstClear = !ch.isDungeon && !Astral.state.crystals[ch.id];
      if (!ch.isDungeon) Astral.state.crystals[ch.id] = true;
      Astral.pushLog('通关 ' + ch.badgeName + '，星币 +' + reward.toLocaleString() + (firstClear ? '（获得世界结晶）' : ''), 'boss');
      if (firstClear && Astral.toast) Astral.toast('获得世界结晶 · ' + ch.badgeName, 'ok');

      // 决定下一章
      let nextId = ch.id;
      if (Astral.state.settings.autoLoop && Astral.state.loopQueue.length > 0) {
        const idx = Astral.state.loopQueue.indexOf(ch.id);
        nextId = Astral.state.loopQueue[(idx + 1) % Astral.state.loopQueue.length];
      } else if (Astral.state.settings.autoAdvance && !ch.isDungeon) {
        const mainIdx = Astral.MAIN_CRYSTAL_IDS.indexOf(ch.id);
        if (mainIdx >= 0 && mainIdx < Astral.MAIN_CRYSTAL_IDS.length - 1) {
          nextId = Astral.MAIN_CRYSTAL_IDS[mainIdx + 1];
        }
      }
      Astral.startChapter(nextId, false);
      return;
    }
    Astral.runtime.phase = 'travel';
    Astral.runtime.travelProgress = 0;
    Astral.runtime.currentNode = Astral.runtime.routeNodes[Astral.runtime.routeIndex];
  }

  function handleTeamWipeout() {
    Astral.pushLog('队伍全员体力耗尽，已返回起点满状态重整', 'warn');
    Astral.runtime.currentTrainer = null;
    Astral.runtime.trainerSlots = [];
    Astral.runtime.trainerIndex = 0;
    resetAtbState(true, true);
    Astral.healAllTeam();
    Astral.startChapter(Astral.state.currentChapterId, true);
  }

  function applyStatusTick(mon, maxHp, isEnemy) {
    if (!mon.status || mon.hp <= 0) return;
    if (mon.status === 'burn' || mon.status === 'poison') {
      const dmg = Math.max(1, Math.floor(maxHp / (mon.status === 'burn' ? 16 : 8)));
      mon.hp = Math.max(0, mon.hp - dmg);
      Astral.Stage.emitHitNumber(isEnemy, String(dmg), mon.status === 'burn' ? '#ff9a62' : '#c97aff', 2);
    }
  }

  function distributeVictoryExp(enemy) {
    const isTrainer = !!enemy.isTrainer;
    Astral.state.team.forEach(function (m, idx) {
      if (m.hp <= 0) return;
      const gain = Astral.calcGen9ExpGain(enemy.speciesId, enemy.level, m, isTrainer, idx !== Astral.runtime.activeIndex);
      Astral.addExpToMaiden(m, gain, false);
    });
  }

  function beginTurnForSide(side) {
    const rt = Astral.runtime;
    if (!ensureAliveIndex()) { handleTeamWipeout(); return; }
    if (!rt.enemy || rt.enemy.hp <= 0) { onEnemyDefeated(); return; }

    const player = Astral.state.team[rt.activeIndex];
    const pStats = Astral.getMaidenStats(player);
    const isPlayer = side === 'player';

    rt.pendingAttacker = isPlayer ? 'player' : 'enemy';
    const atkSp = Astral.getSpecies(isPlayer ? player.speciesId : rt.enemy.speciesId);
    const defSp = Astral.getSpecies(isPlayer ? rt.enemy.speciesId : player.speciesId);
    const aStats = isPlayer ? pStats : rt.enemy.stats;
    const dStats = isPlayer ? rt.enemy.stats : pStats;
    const pick = Astral.pickBestMove({
      attackerSpecies: atkSp, defenderSpecies: defSp,
      attackerLevel: isPlayer ? player.level : rt.enemy.level,
      attackerStats: aStats, defenderStats: dStats,
      attackerStatus: isPlayer ? player.status : rt.enemy.status,
      weather: rt.weather,
      preferredMoveId: isPlayer ? player.lockedMoveId : null
    });
    rt.pendingMove = pick.move;
    rt.pendingResult = Astral.calculateDamage({
      attackerSpecies: atkSp, defenderSpecies: defSp,
      attackerLevel: isPlayer ? player.level : rt.enemy.level,
      attackerStats: aStats, defenderStats: dStats,
      attackerStatus: isPlayer ? player.status : rt.enemy.status,
      move: pick.move, weather: rt.weather
    });
    rt.phase = 'windup';
    rt.phaseTimer = 0.22;
  }

  function executeStrike() {
    const rt = Astral.runtime;
    const player = Astral.state.team[rt.activeIndex];
    if (!player || !rt.enemy) { rt.phase = 'travel'; return; }
    const isP = rt.pendingAttacker === 'player';
    const atkMon = isP ? player : rt.enemy;
    const defMon = isP ? rt.enemy : player;
    const atkSp = Astral.getSpecies(atkMon.speciesId);
    const defSp = Astral.getSpecies(defMon.speciesId);
    const res = rt.pendingResult;
    const mv = rt.pendingMove;

    // 异常控制判定
    if (atkMon.status === 'freeze') {
      if (Math.random() < 0.35) { atkMon.status = null; Astral.pushLog(atkSp.name + ' 解除冰冻', 'battle'); }
      else { Astral.pushLog(atkSp.name + ' 因冰冻无法行动', 'warn'); rt.phase = 'recover'; rt.phaseTimer = 0.35; return; }
    }
    if (atkMon.status === 'para' && Math.random() < 0.25) {
      Astral.pushLog(atkSp.name + ' 因麻痹无法行动', 'warn'); rt.phase = 'recover'; rt.phaseTimer = 0.35; return;
    }

    if (res.isImmune) {
      Astral.Stage.emitHitNumber(isP, '0', '#8d97ad', 2);
    } else {
      defMon.hp = Math.max(0, defMon.hp - res.damage);
      if (mv.type === 'fire' && defMon.status === 'freeze') defMon.status = null;
      Astral.Stage.emitAttackFx(isP, mv.type, res.isCrit);
      // 纯颜色区分伤害类型（暴击金 / 4倍赤红 / 2倍橙红 / 抵抗淡蓝灰 / 普通白），无文字前缀
      let col = '#ffffff';
      let pxSize = 2;
      if (res.isCrit) {
        col = '#ffd94a';
        pxSize = 3;
      } else if (res.effectiveness >= 4) {
        col = '#ff425e';
      } else if (res.effectiveness > 1) {
        col = '#ff8040';
      } else if (res.effectiveness < 1) {
        col = '#7fa6cc';
      }
      Astral.Stage.emitHitNumber(isP, String(res.damage), col, pxSize);
      if (res.recoilDamage > 0) atkMon.hp = Math.max(0, atkMon.hp - res.recoilDamage);
      // 附加异常状态
      if (mv.status && !defMon.status && defMon.hp > 0 && Math.random() < mv.status.chance) {
        const sId = mv.status.id;
        const immune = (sId === 'burn' && defSp.types.indexOf('fire') >= 0) ||
          (sId === 'poison' && (defSp.types.indexOf('poison') >= 0 || defSp.types.indexOf('steel') >= 0)) ||
          (sId === 'para' && defSp.types.indexOf('electric') >= 0) ||
          (sId === 'freeze' && defSp.types.indexOf('ice') >= 0);
        if (!immune) defMon.status = sId;
      }
    }

    const pSt = Astral.getMaidenStats(player);
    applyStatusTick(defMon, isP ? rt.enemy.maxHp : pSt.maxHp, isP);

    rt.phase = 'recover';
    rt.phaseTimer = 0.36;
    if (Astral.refreshHud) Astral.refreshHud();
  }

  function onEnemyDefeated() {
    const rt = Astral.runtime;
    const enemy = rt.enemy;
    if (!enemy) { advanceToNextNode(); return; }
    distributeVictoryExp(enemy);
    const coins = Math.round((45 + enemy.level * 12) * (enemy.isTrainer ? 1.8 : 1) * (Astral.isBuffActive('soda') ? 1.35 : 1));
    Astral.state.coins += coins;

    if (enemy.isTrainer) {
      if (rt.trainerSlots && rt.trainerIndex < rt.trainerSlots.length) {
        rt.trainerSlots[rt.trainerIndex] = 'fainted';
      }
      if (rt.bossQueue.length > 0) {
        rt.trainerIndex += 1;
        if (rt.trainerSlots && rt.trainerIndex < rt.trainerSlots.length) {
          rt.trainerSlots[rt.trainerIndex] = 'active';
        }
        rt.enemy = rt.bossQueue.shift();
        rt.manualLockEnemy = null;
        rt.enemyLagHp = 100;
        resetAtbState(false, true);
        rt.consecutiveSide = null;
        rt.consecutiveCount = 0;
        if (Astral.state.settings.autoSwitch) autoDeployBestFighter(rt.enemy, true, '智能选人');
        Astral.Stage.emitSendOutBurst(false, false);
        rt.phase = 'encounter';
        rt.phaseTimer = 0.65;
        if (Astral.refreshHud) Astral.refreshHud();
        return;
      }
      Astral.pushLog('击败 ' + (rt.currentTrainer ? rt.currentTrainer.name : '强敌') + '，星币 +' + coins, 'boss');
      rt.enemy = null;
      rt.currentTrainer = null;
      rt.trainerSlots = [];
      rt.trainerIndex = 0;
      rt.manualLockEnemy = null;
      advanceToNextNode();
      return;
    }

    // 野生遭遇：展开契约书六芒星收服判定
    const sp = Astral.getSpecies(enemy.speciesId);
    const rar = Astral.RARITY_META[sp.rarity] || Astral.RARITY_META[1];
    let rate = rar.catchBase * (Astral.isBuffActive('nectar') ? 1.3 : 1);
    if (!Astral.state.pokedex[sp.id]) rate = Math.min(0.95, rate + 0.14);
    const success = enemy.isShiny ? Math.random() < Math.max(0.75, rate) : (Math.random() < rate);
    rt.captureState = { progress: 0, success: success, resolved: false, emittedBurst: false, particleAcc: 0 };
    rt.phase = 'capture';
    rt.phaseTimer = 1.38;
  }

  Astral.runOfflineSimulation = function (elapsedSec) {
    const sec = Math.min(Astral.CONFIG.OFFLINE_MAX_SEC, Math.floor(elapsedSec || 0));
    if (sec < 60) return;
    const steps = Math.max(1, Math.floor(sec / 18));
    const ch = Astral.getChapterById(Astral.state.currentChapterId);
    let coins = 0, expTotal = 0, catches = 0, hatched = 0;
    for (let i = 0; i < steps; i++) {
      coins += Math.round((85 + Math.random() * 60) * (ch.rewardMin / 1200) * (Astral.isBuffActive('soda') ? 1.35 : 1));
      const gain = Math.round(90 * (1 + Astral.getCrystalCount() * 0.45));
      expTotal += gain;
      Astral.state.team.forEach(function (m, idx) { Astral.addExpToMaiden(m, idx === 0 ? gain : Math.round(gain * 0.5), true); });
      if (Math.random() < 0.08) {
        const seg = ch.segments.find(function (s) { return s.spawns && s.spawns.length > 0; });
        if (seg) {
          const spId = pickWeighted(seg.spawns).id;
          const r = Astral.tryCaptureAndAdd(spId, seg.minLv, Math.random() < 0.02, true);
          if (r.added) catches += 1;
        }
      }
      hatched += Astral.tickDormStep(true);
    }
    Astral.state.coins += coins;
    Astral.saveGame();
    const mins = Math.floor(sec / 60);
    const body = document.getElementById('offline-body');
    if (body) {
      body.innerHTML =
        '<p class="small-muted">离线巡航时长：<strong>' + (mins >= 60 ? Math.floor(mins / 60) + '小时' + (mins % 60) + '分' : mins + '分钟') + '</strong>（航路推进 ' + steps + ' 步）</p>' +
        '<div class="offline-grid">' +
        '<div class="offline-stat"><strong>+' + coins.toLocaleString() + '</strong><span>星币收益</span></div>' +
        '<div class="offline-stat"><strong>+' + expTotal.toLocaleString() + '</strong><span>主力经验</span></div>' +
        '<div class="offline-stat"><strong>+' + catches + '</strong><span>新缔结契约</span></div>' +
        '<div class="offline-stat"><strong>+' + hatched + '</strong><span>后宅唤醒结晶</span></div>' +
        '</div>';
    }
    document.getElementById('modal-offline').classList.remove('hidden');
  };

  function stepSimulation(dt) {
    const rt = Astral.runtime;
    if (!Astral.state.started || !Astral.state.settings.autoVoyage) return;
    const sDt = dt * (rt.speedMult || 1);

    if (rt.phase === 'travel') {
      rt.travelProgress += sDt * 0.92;
      if (rt.travelProgress >= 1) {
        rt.travelProgress = 0;
        triggerNode(rt.currentNode || rt.routeNodes[rt.routeIndex]);
      }
    } else if (rt.phase === 'center') {
      rt.phaseTimer -= sDt;
      if (rt.phaseTimer <= 0) advanceToNextNode();
    } else if (rt.phase === 'mystery') {
      rt.mysteryState.progress = Math.min(1, rt.mysteryState.progress + sDt / 1.25);
      if (rt.mysteryState.progress >= 0.45 && !rt.mysteryState.impacted) {
        rt.mysteryState.impacted = true;
        Astral.Stage.emitMysteryImpact();
      }
      rt.phaseTimer -= sDt;
      if (rt.phaseTimer <= 0) advanceToNextNode();
    } else if (rt.phase === 'boss_intro' || rt.phase === 'encounter') {
      rt.phaseTimer -= sDt;
      if (rt.phaseTimer <= 0) {
        if (!ensureAliveIndex()) { handleTeamWipeout(); return; }
        rt.phase = 'atb_charge';
      }
    } else if (rt.phase === 'atb_charge') {
      if (!ensureAliveIndex()) { handleTeamWipeout(); return; }
      if (!rt.enemy || rt.enemy.hp <= 0) { onEnemyDefeated(); return; }
      const player = Astral.state.team[rt.activeIndex];
      const pStats = Astral.getMaidenStats(player);
      const rates = computeAtbRates(pStats, player.status, rt.enemy.stats, rt.enemy.status);
      rt.playerAtb += rates.pRate * sDt;
      rt.enemyAtb += rates.eRate * sDt;
      // 隐性防连续行动超过3次保护
      if (rt.consecutiveSide === 'player' && rt.consecutiveCount >= 3 && rt.playerAtb > 99.5) {
        rt.playerAtb = 99.5;
      }
      if (rt.consecutiveSide === 'enemy' && rt.consecutiveCount >= 3 && rt.enemyAtb > 99.5) {
        rt.enemyAtb = 99.5;
      }
      const pReady = rt.playerAtb >= 100;
      const eReady = rt.enemyAtb >= 100;
      if (pReady || eReady) {
        let side;
        if (pReady && eReady) side = rates.pSpe >= rates.eSpe ? 'player' : 'enemy';
        else side = pReady ? 'player' : 'enemy';
        if (side === 'player') rt.playerAtb = 0;
        else rt.enemyAtb = 0;
        if (rt.consecutiveSide === side) rt.consecutiveCount += 1;
        else { rt.consecutiveSide = side; rt.consecutiveCount = 1; }
        beginTurnForSide(side);
      }
    } else if (rt.phase === 'windup') {
      rt.phaseTimer -= sDt;
      if (rt.phaseTimer <= 0) executeStrike();
    } else if (rt.phase === 'recover') {
      rt.phaseTimer -= sDt;
      if (rt.phaseTimer <= 0) {
        if (!ensureAliveIndex()) { handleTeamWipeout(); return; }
        if (!rt.enemy || rt.enemy.hp <= 0) onEnemyDefeated();
        else {
          // 残血安全轮换保护（仅在开启智能选人且玩家未对当前敌人手动锁定时触发）
          if (Astral.state.settings.autoSwitch && rt.manualLockEnemy !== rt.enemy) {
            const cur = Astral.state.team[rt.activeIndex];
            if (cur && cur.hp > 0) {
              const curMax = Astral.getMaidenStats(cur).maxHp;
              if (cur.hp / Math.max(1, curMax) < 0.22) {
                const curScore = evaluateMatchupScore(cur, rt.enemy);
                let safeIdx = -1, safeScore = -1e9;
                for (let i = 0; i < Astral.state.team.length; i++) {
                  if (i === rt.activeIndex) continue;
                  const cand = Astral.state.team[i];
                  if (!cand || cand.hp <= 0) continue;
                  const cMax = Astral.getMaidenStats(cand).maxHp;
                  if (cand.hp / Math.max(1, cMax) < 0.45) continue;
                  const sc = evaluateMatchupScore(cand, rt.enemy);
                  if (sc > safeScore) { safeScore = sc; safeIdx = i; }
                }
                if (safeIdx >= 0 && safeScore >= curScore + 28) {
                  rt.activeIndex = safeIdx;
                  resetAtbState(true, false);
                  const next = Astral.state.team[safeIdx];
                  if (Astral.Stage && Astral.Stage.emitSendOutBurst) Astral.Stage.emitSendOutBurst(true, next.isShiny);
                  Astral.pushLog('智能轮换：' + Astral.getSpecies(next.speciesId).name + ' 接替残血队友', 'contract');
                  if (Astral.refreshHud) Astral.refreshHud();
                }
              }
            }
          }
          rt.phase = 'atb_charge';
        }
      }
    } else if (rt.phase === 'capture') {
      rt.captureState.progress = Math.min(1, rt.captureState.progress + sDt / 1.32);
      rt.phaseTimer -= sDt;
      if (rt.phaseTimer <= 0 && !rt.captureState.resolved) {
        rt.captureState.resolved = true;
        if (rt.captureState.success && rt.enemy) {
          Astral.tryCaptureAndAdd(rt.enemy.speciesId, rt.enemy.level, rt.enemy.isShiny, false);
        } else if (rt.enemy) {
          Astral.pushLog(Astral.getSpecies(rt.enemy.speciesId).name + ' 挣脱了六芒星契约阵', 'warn');
        }
        rt.enemy = null;
        rt.captureState = null;
        advanceToNextNode();
      }
    }
  }

  function loop(nowMs) {
    if (!lastFrameMs) lastFrameMs = nowMs;
    const rawDt = Math.min(0.08, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;
    stepSimulation(rawDt);
    Astral.Stage.renderStage(rawDt);
    if (!document.getElementById('prologue-academy').classList.contains('hidden')) {
      Astral.Stage.renderAcademy(rawDt);
    }
    if (Astral.runtime.activeTab === 'dorm') {
      Astral.Stage.renderDorm(rawDt);
    }
    if (Astral.refreshStageHudFast) Astral.refreshStageHudFast();
    rafId = requestAnimationFrame(loop);
  }

  Astral.startLoop = function () {
    if (rafId) cancelAnimationFrame(rafId);
    lastFrameMs = 0;
    rafId = requestAnimationFrame(loop);
  };
})();
