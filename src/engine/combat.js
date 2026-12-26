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
    const rt = Astral.runtime;
    const cur = t[rt.activeIndex];
    if (cur && (cur.hp > 0 || rt.koWaitingHp || rt.phase === 'recover' || (rt.phase === 'faint_recall' && rt.faintRecallState && rt.faintRecallState.side === 'player'))) {
      return cur;
    }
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
      attackerStatus: m.status, defenderStatus: enemy.status, weather: rt.weather, preferredMoveId: m.lockedMoveId
    });
    const pDmg = pPick && pPick.preview ? (pPick.preview.damage || 0) : 0;
    const pEff = pPick && pPick.preview ? (pPick.preview.effectiveness !== undefined ? pPick.preview.effectiveness : 1) : 1;

    // 防御端评估：敌方对我方最优招式
    const ePick = Astral.pickBestMove({
      attackerSpecies: eSp, defenderSpecies: pSp,
      attackerLevel: enemy.level, attackerStats: enemy.stats, defenderStats: pStats,
      attackerStatus: enemy.status, defenderStatus: m.status, weather: rt.weather, preferredMoveId: null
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
    if (m.status === 'freeze' || m.status === 'sleep') score -= 30;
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

  function triggerSwitchAnim(side, prevMon, nextMon) {
    if (!nextMon) return;
    if (prevMon) prevMon.confused = 0;
    const isP = side === 'player';
    Astral.runtime.switchAnim = {
      side: side,
      prevSpeciesId: prevMon ? prevMon.speciesId : null,
      prevShiny: prevMon ? !!prevMon.isShiny : false,
      nextSpeciesId: nextMon.speciesId,
      nextShiny: !!nextMon.isShiny,
      progress: 0,
      hasRecall: !!prevMon,
      recallEmitted: false,
      burstEmitted: false
    };
    if (prevMon && Astral.Stage && Astral.Stage.emitRecallBeam) {
      Astral.Stage.emitRecallBeam(isP);
      Astral.runtime.switchAnim.recallEmitted = true;
    }
  }

  function autoDeployBestFighter(enemy, allowKeepCurrent, reasonPrefix) {
    const bestIdx = pickBestFighterIndex(enemy, allowKeepCurrent);
    if (bestIdx < 0) return false;
    if (bestIdx !== Astral.runtime.activeIndex) {
      const prev = Astral.state.team[Astral.runtime.activeIndex];
      Astral.runtime.activeIndex = bestIdx;
      resetAtbState(true, false);
      const next = Astral.state.team[bestIdx];
      triggerSwitchAnim('player', prev && prev.hp > 0 ? prev : null, next);
      Astral.pushLog((reasonPrefix || '智能换阵') + '：' + Astral.formatMaidenName(next.speciesId, next.isShiny) + ' 上阵应战', 'contract');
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
    if (idx >= 0) {
      Astral.runtime.activeIndex = idx;
      resetAtbState(true, false);
      triggerSwitchAnim('player', null, t[idx]);
      return true;
    }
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

  function buildContractorEncounter(zone) {
    const pool = Astral.RIVAL_CONTRACTORS || [];
    const base = pool.length ? pool[Math.floor(Math.random() * pool.length)] : { name: '对方契约师', teamMin: 2, teamMax: 3, quote: '' };
    let size = base.teamMin + Math.floor(Math.random() * (base.teamMax - base.teamMin + 1));
    const spawns = (zone && zone.spawns && zone.spawns.length) ? zone.spawns : [{ id: 59, weight: 100 }];
    const baseMin = (zone && zone.minLv) || 5;
    const baseMax = (zone && zone.maxLv) || (baseMin + 4);
    const playerTeamSize = (Astral.state.team && Astral.state.team.length) || 1;
    let minLv = baseMin;
    let maxLv = baseMax;
    if (baseMax <= 8) {
      size = playerTeamSize <= 1 ? 1 : Math.min(2, size);
      minLv = baseMin;
      maxLv = baseMax;
    } else if (baseMax <= 16) {
      size = Math.min(2, size);
      minLv = baseMin;
      maxLv = baseMax;
    } else if (baseMax <= 35) {
      minLv = baseMin;
      maxLv = Math.min(100, baseMax + 1);
    } else {
      minLv = Math.min(100, baseMin + 1);
      maxLv = Math.min(100, baseMax + 2);
    }
    maxLv = Math.max(minLv, maxLv);
    const team = [];
    for (let i = 0; i < size; i++) {
      const pick = pickWeighted(spawns);
      const lv = minLv + Math.floor(Math.random() * (maxLv - minLv + 1));
      team.push({ id: pick.id, lv: lv });
    }
    return {
      name: base.name,
      quote: base.quote || '',
      gender: base.gender || 'female',
      portrait: base.portrait || 'art/icons/contractor_rival.png',
      isContractor: true,
      team: team
    };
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

  function cancelWipeoutTransition() {
    Astral.runtime.wipeoutAnim = null;
    const cv = document.getElementById('wipeout-transition-canvas');
    if (cv) cv.classList.add('hidden');
  }

  Astral.startChapter = function (chId, resetHp, opts) {
    opts = opts || {};
    cancelWipeoutTransition();
    const reg = Astral.getChapterById(chId);
    const rt = Astral.runtime;
    const targetWorldId = (reg && reg.worldId) || 'w01_azure';
    const prevChapterId = Astral.state.currentChapterId || 'ch1';
    const prevWorldId = (Astral.getChapterById(prevChapterId) && Astral.getChapterById(prevChapterId).worldId) || 'w01_azure';
    if (!opts.skipPoolSwap && Astral.activateWorldPool) {
      const sw = Astral.activateWorldPool(targetWorldId);
      if (sw.needsStarter && Astral.openWorldStarterModal) {
        Astral.openWorldStarterModal(targetWorldId, reg.id, prevChapterId);
        return false;
      }
      if (sw.switched && prevWorldId !== targetWorldId) {
        const wDef = Astral.getWorldDef(targetWorldId);
        const isLinked = Astral.isWorldLinked(targetWorldId);
        Astral.pushLog(
          '已切换至 ' + wDef.code + ' ' + wDef.name + (isLinked ? '（已联通共享池）' : '（独立开荒池，暂不共享他界资产）'),
          'voyage'
        );
      }
    }
    Astral.state.currentChapterId = reg.id;
    rt.raidMode = false;
    rt.raidState = null;
    rt.isRegionTrial = false;
    rt.trialRegionId = null;
    rt.trialWaveIndex = 0;
    rt.trialWaves = [];
    rt.captureState = null;
    rt.treasureState = null;
    rt.zoneShiftState = null;
    rt.wildAppearState = null;
    rt.switchAnim = null;
    rt.faintRecallState = null;
    rt.koWaitingHp = false;
    rt.escapeState = null;
    rt.vsSplashState = null;
    rt.forceNextEvent = null;
    rt.zoneIndex = 0;
    rt.zoneSteps = 0;
    rt.enemy = null;
    rt.bossQueue = [];
    rt.currentTrainer = null;
    rt.trainerSlots = [];
    rt.trainerIndex = 0;
    rt.manualLockEnemy = null;
    if (Astral.hideVsSplash) Astral.hideVsSplash();
    if (Astral.getRegionProgress) Astral.getRegionProgress(reg.id);
    if (!opts.preserveSteps && Astral.resetRegionSteps) {
      Astral.resetRegionSteps(reg.id);
    }
    if (resetHp || !opts.preserveSteps) {
      Astral.state.stepsSinceLastHeal = 0;
    }
    resetAtbState(true, true);
    rt.phase = 'travel';
    rt.phaseTimer = 0;
    rt.travelProgress = 0;
    if (reg && reg.isGauntlet) {
      if (resetHp || !Astral.state.team.some(function (m) { return m && m.hp > 0; })) Astral.healAllTeam();
      Astral.saveGame();
      Astral.challengeRegionBoss(reg.id, true);
      return;
    }
    if (resetHp) Astral.healAllTeam();
    ensureAliveIndex();
    Astral.Stage && Astral.Stage.resetOffsets();
    Astral.saveGame();
    if (Astral.refreshHud) Astral.refreshHud();
  };
  Astral.enterRegion = Astral.startChapter;

  function launchTrialWave(waveIdx) {
    const rt = Astral.runtime;
    const wave = rt.trialWaves[waveIdx];
    const reg = Astral.getChapterById(rt.trialRegionId || Astral.state.currentChapterId);
    if (!wave) return;
    if (wave.healBefore) {
      Astral.healAllTeam();
      Astral.pushLog('星穹休整殿：全员状态已恢复！', 'heal');
    }
    rt.trialWaveIndex = waveIdx;
    const hallMeta = (reg.gauntletHalls && reg.gauntletHalls[wave.stageIdx]) || null;
    const retTotal = (hallMeta && hallMeta.retainerCount) || 2;
    rt.currentTrainer = {
      name: wave.name,
      quote: wave.quote || '',
      isContractor: !!wave.isContractor,
      isRegionTrial: true,
      isGauntlet: !!reg.isGauntlet,
      roleTag: wave.roleTag || (wave.isContractor ? '对方契约师' : '镇灵者'),
      portrait: wave.portrait || 'art/icons/contractor_rival.png',
      stageName: wave.stageName || '',
      stageIdx: wave.stageIdx,
      subIdx: wave.subIdx,
      retainerCount: retTotal,
      isMaster: !!wave.isMaster,
      isChampion: !!wave.isChampion,
      team: wave.team || []
    };
    const enemyTier = (wave.isMaster || reg.isSanctum || reg.isEndgame) ? 'master' : 'trial';
    rt.bossQueue = wave.team.map(function (it) { return spawnEnemyFromSpec(it.id, it.lv, true, false, enemyTier); });
    rt.trainerSlots = wave.team.map(function (_, i) { return i === 0 ? 'active' : 'alive'; });
    rt.trainerIndex = 0;
    rt.enemy = rt.bossQueue.shift();
    if (rt.enemy && Astral.markCodexSeen) Astral.markCodexSeen(rt.enemy.speciesId);
    rt.manualLockEnemy = null;
    rt.enemyLagHp = 100;
    resetAtbState(true, true);
    if (reg.isGauntlet) {
      const subLabel = wave.isMaster ? (wave.isChampion ? '终极冠军战' : '四天王决战') : ('侍从 ' + ((wave.subIdx || 0) + 1) + '/' + retTotal);
      Astral.pushLog((wave.stageName ? (wave.stageName + ' · ') : '') + wave.name + '（连战 ' + (waveIdx + 1) + '/' + rt.trialWaves.length + ' · ' + subLabel + '）', 'boss');
    } else {
      Astral.pushLog('挑战' + (rt.trialWaves.length > 1 ? ('（' + (waveIdx + 1) + '/' + rt.trialWaves.length + '）') : '') + '：' + wave.name, 'boss');
    }
    if (wave.isContractor && (wave.isMaster || !reg.isGauntlet)) {
      rt.vsSplashState = { progress: 0, duration: 1.75, rivalName: wave.name, rivalCount: wave.team.length, sendOutDone: false };
      if (Astral.showVsSplash) Astral.showVsSplash(rt.currentTrainer);
      rt.phase = 'contractor_vs';
      rt.phaseTimer = 1.75;
    } else {
      if (Astral.state.settings.autoSwitch) autoDeployBestFighter(rt.enemy, true, '智能选人');
      const eye = wave.stageName || (reg.isSanctum ? 'LAW MAIDENS' : (reg.isCrown ? 'STARLIGHT ARENA' : 'REGION GUARDIAN'));
      showBossCurtain(wave.name, wave.quote, eye);
      rt.phase = 'boss_intro';
      rt.phaseTimer = reg.isGauntlet ? 1.15 : 1.95;
    }
    if (Astral.refreshHud) Astral.refreshHud();
  }

  Astral.challengeRegionBoss = function (regionId, bypassPrereq) {
    const reg = Astral.getChapterById(regionId);
    if (!reg || !reg.trialBoss || !reg.trialBoss.waves || !reg.trialBoss.waves.length) return false;
    if (!Astral.isChapterUnlocked(reg)) {
      if (Astral.toast) Astral.toast('请先击败前置地域镇灵使解锁本地域', 'warn');
      return false;
    }
    if (!bypassPrereq && !Astral.isRegionTrialReady(reg.id)) {
      const pre = reg.trialPrereq || { minSteps: 4, minZones: 1 };
      if (Astral.toast) Astral.toast('需先探索满 ' + pre.minSteps + ' 步并踏足 ' + pre.minZones + ' 个区域', 'warn');
      return false;
    }
    document.querySelectorAll('.modal-backdrop').forEach(function (el) { el.classList.add('hidden'); });
    if (Astral.switchTab) Astral.switchTab('voyage');
    cancelWipeoutTransition();
    const rt = Astral.runtime;
    const prevChId = Astral.state.currentChapterId || 'ch1';
    const targetWid = (reg && reg.worldId) || 'w01_azure';
    if (Astral.activateWorldPool) {
      const sw = Astral.activateWorldPool(targetWid);
      if (sw.needsStarter && Astral.openWorldStarterModal) {
        Astral.openWorldStarterModal(targetWid, reg.id, prevChId);
        return false;
      }
    }
    if (Astral.state.currentChapterId !== reg.id) {
      Astral.state.currentChapterId = reg.id;
      rt.zoneIndex = 0;
      rt.zoneSteps = 0;
    }
    rt.raidMode = false;
    rt.raidState = null;
    rt.treasureState = null;
    rt.zoneShiftState = null;
    rt.captureState = null;
    rt.isRegionTrial = true;
    rt.trialRegionId = reg.id;
    rt.trialWaves = reg.trialBoss.waves.slice();
    rt.trialWaveIndex = 0;
    Astral.healAllTeam();
    ensureAliveIndex();
    launchTrialWave(0);
    return true;
  };

  Astral.switchActiveMaiden = function (idx) {
    const m = Astral.state.team[idx];
    if (!m || m.hp <= 0 || idx === Astral.runtime.activeIndex) return;
    const prev = Astral.state.team[Astral.runtime.activeIndex];
    Astral.runtime.activeIndex = idx;
    resetAtbState(true, false);
    // 玩家手动换阵后锁定当前对手，本场不再被自动换阵覆盖
    if (Astral.runtime.enemy && Astral.runtime.phase !== 'travel' && Astral.runtime.phase !== 'center' && Astral.runtime.phase !== 'mystery') {
      Astral.runtime.manualLockEnemy = Astral.runtime.enemy;
    }
    triggerSwitchAnim('player', prev && prev.hp > 0 ? prev : null, m);
    Astral.pushLog('手动切换：' + Astral.formatMaidenName(m.speciesId, m.isShiny) + ' 出战', 'contract');
    if (Astral.refreshHud) Astral.refreshHud();
  };

  function spawnEnemyFromSpec(speciesId, level, isTrainer, forceShiny, tier) {
    const curReg = Astral.getCurrentRegion ? Astral.getCurrentRegion() : null;
    const wid = (curReg && curReg.worldId) || undefined;
    const baseRate = (Astral.CONFIG && Astral.CONFIG.SHINY_BASE_RATE) || (1 / 2048);
    const shinyRate = Astral.getWildShinyRate
      ? Astral.getWildShinyRate(speciesId, wid)
      : (Astral.isBuffActive('macaron') ? (baseRate * 2.5) : baseRate);
    const isShiny = !isTrainer && (forceShiny || Astral.runtime.forceNextShiny || Math.random() < shinyRate);
    if (Astral.runtime.forceNextShiny && !isTrainer) Astral.runtime.forceNextShiny = false;
    const sp = Astral.getSpecies(speciesId);
    const eff = Astral.getEffectiveBaseStats(sp, isShiny, 0);
    let statMult = 1.0;
    let hpMult = 1.0;
    if (tier === 'contractor') {
      statMult = 1.04;
    } else if (tier === 'trial') {
      statMult = 1.08;
      hpMult = 1.06;
    } else if (tier === 'master') {
      statMult = 1.12;
      hpMult = 1.10;
    }
    const st = Astral.computeOfficialStats(eff, level, statMult);
    if (hpMult > 1) st.maxHp = Math.round(st.maxHp * hpMult);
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

  function resumeEndlessTravel() {
    const rt = Astral.runtime;
    rt.enemy = null;
    rt.currentTrainer = null;
    rt.trainerSlots = [];
    rt.trainerIndex = 0;
    rt.manualLockEnemy = null;
    rt.treasureState = null;
    rt.zoneShiftState = null;
    rt.captureState = null;
    rt.faintRecallState = null;
    rt.koWaitingHp = false;
    rt.phase = 'travel';
    rt.travelProgress = 0;
    if (Astral.refreshHud) Astral.refreshHud();
  }

  function rollTreasureLoot(reg, zone) {
    const prog = Astral.getRegionProgress(reg.id);
    prog.chestsOpened = (prog.chestsOpened || 0) + 1;
    const roll = Math.random();
    if (roll < 0.50) {
      const mult = 0.28 + (zone.tier || 0) * 0.14 + Math.random() * 0.24;
      const coins = Math.max(200, Math.round(reg.rewardMin * mult * (Astral.isBuffActive('soda') ? 1.35 : 1)));
      Astral.state.coins += coins;
      return { kind: 'coin', text: '星币 +' + coins.toLocaleString() };
    }
    if (roll < 0.78) {
      const keys = Object.keys(Astral.BUFF_SWEETS);
      const sk = keys[Math.floor(Math.random() * keys.length)];
      Astral.state.sweets[sk] = (Astral.state.sweets[sk] || 0) + 1;
      return { kind: 'sweet', text: Astral.BUFF_SWEETS[sk].name + ' ×1' };
    }
    const cry = Astral.getCrystalCount();
    const ek = (cry >= 5 && Math.random() < 0.32) ? 'elixir_l' : ((cry >= 2 && Math.random() < 0.55) ? 'elixir_m' : 'elixir_s');
    Astral.state.elixirs[ek] = (Astral.state.elixirs[ek] || 0) + 1;
    return { kind: 'elixir', text: Astral.ELIXIR_ITEMS[ek].name + ' ×1' };
  }

  function getCruiseHealChance() {
    const cfg = Astral.CONFIG || {};
    const base = typeof cfg.CRUISE_HEAL_BASE_RATE === 'number' ? cfg.CRUISE_HEAL_BASE_RATE : 0.01;
    const maxRate = typeof cfg.CRUISE_HEAL_MAX_RATE === 'number' ? cfg.CRUISE_HEAL_MAX_RATE : 0.03;
    const threshold = typeof cfg.CRUISE_HEAL_LOW_HP_THRESHOLD === 'number' ? cfg.CRUISE_HEAL_LOW_HP_THRESHOLD : 0.40;
    const minGap = typeof cfg.CRUISE_HEAL_MIN_GAP_STEPS === 'number' ? cfg.CRUISE_HEAL_MIN_GAP_STEPS : 10;
    if ((Astral.state.stepsSinceLastHeal || 0) < minGap) return 0;

    const team = Astral.state.team || [];
    let curHp = 0;
    let totalMax = 0;
    for (let i = 0; i < team.length; i++) {
      const m = team[i];
      if (!m) continue;
      const st = Astral.getMaidenStats(m);
      curHp += Math.max(0, m.hp || 0);
      totalMax += Math.max(1, st.maxHp || 1);
    }
    const avgHpRatio = totalMax > 0 ? (curHp / totalMax) : 1;
    if (avgHpRatio >= threshold) return base;
    const t = Math.max(0, Math.min(1, (threshold - avgHpRatio) / threshold));
    return Math.min(maxRate, Math.max(base, base + t * (maxRate - base)));
  }
  Astral.getCruiseHealChance = getCruiseHealChance;

  function triggerExplorationStep() {
    const rt = Astral.runtime;
    const reg = Astral.getCurrentRegion();
    const curZone = Astral.getCurrentZone();
    if (!reg || reg.isGauntlet || !curZone) {
      if (reg && reg.isGauntlet) { Astral.challengeRegionBoss(reg.id, true); return; }
      resumeEndlessTravel();
      return;
    }
    const prog = Astral.getRegionProgress(reg.id);
    rt.zoneSteps = (rt.zoneSteps || 0) + 1;
    prog.steps = (prog.steps || 0) + 1;
    Astral.state.stepsSinceLastHeal = (Astral.state.stepsSinceLastHeal || 0) + 1;
    Astral.tickDormStep(false);

    // 检查是否刚达成镇灵使 / 劲敌挑战前置
    if (!prog.bossDefeated && Astral.isRegionTrialReady(reg.id) && !prog._notifiedReady) {
      prog._notifiedReady = true;
      const pre = reg.trialPrereq || { minSteps: 4 };
      Astral.pushLog('前置达成！可在万界星图中挑战「' + reg.trialBoss.name + '」', 'boss');
      if (Astral.toast) {
        Astral.toast(reg.isHorizon
          ? ('✦ 「' + reg.badgeName + '」探索满 ' + pre.minSteps + ' 步，劲敌契约师现已可挑战！')
          : (reg.isEndgame
              ? ('✦ 「' + reg.badgeName + '」终焉守望者已现身，可前往万界星图发起挑战！')
              : ('✦ 「' + reg.badgeName + '」镇灵使现已可挑战！')), 'ok');
      }
    }

    const forced = rt.forceNextEvent;
    rt.forceNextEvent = null;

    // 1. 区域跃迁判定（探索满足一定步数后有概率发现/进入新区域，不同区域有不同生态）
    const canShift = reg.zones.length > 1;
    const minSteps = curZone.minStepsToAdvance || 4;
    const shiftChance = rt.zoneSteps >= minSteps ? Math.min(0.45, 0.22 + (rt.zoneSteps - minSteps) * 0.06) : 0;
    if (canShift && (forced === 'zone_shift' || (!forced && Math.random() < shiftChance))) {
      let nextIdx;
      if (rt.zoneIndex < reg.zones.length - 1 && Math.random() < 0.78) {
        nextIdx = rt.zoneIndex + 1;
      } else if (reg.zones.length >= 3 && rt.zoneIndex >= 1) {
        // 深层区域与核心区域之间穿梭，避免随机跌回初始区域清空探索步数
        const deeper = [];
        for (let i = 1; i < reg.zones.length; i++) if (i !== rt.zoneIndex) deeper.push(i);
        nextIdx = deeper[Math.floor(Math.random() * deeper.length)];
      } else {
        const cands = [];
        for (let i = 0; i < reg.zones.length; i++) if (i !== rt.zoneIndex) cands.push(i);
        nextIdx = cands[Math.floor(Math.random() * cands.length)];
      }
      const nextZone = reg.zones[nextIdx];
      const isNew = prog.discoveredZones.indexOf(nextZone.id) < 0;
      if (isNew) prog.discoveredZones.push(nextZone.id);
      rt.zoneIndex = nextIdx;
      rt.zoneSteps = 0;
      rt.zoneShiftState = { progress: 0, fromName: curZone.name, toName: nextZone.name, isNew: isNew };
      if (Astral.Stage && Astral.Stage.emitZoneShiftSweep) Astral.Stage.emitZoneShiftSweep();
      Astral.pushLog((isNew ? '发现新区域：' : '进入区域：') + nextZone.name + '（' + nextZone.tierLabel + ' · Lv.' + nextZone.minLv + '-' + nextZone.maxLv + '）', 'voyage');
      if (isNew && Astral.toast) Astral.toast('✦ 发现新区域：' + nextZone.name, 'info');
      rt.phase = 'zone_shift';
      rt.phaseTimer = 1.25;
      Astral.saveGame();
      if (Astral.refreshHud) Astral.refreshHud();
      return;
    }

    // 1.5 新手开局保护（第 1~2 步仅遇低级非克制野生目标，确保首战顺畅建立正反馈）
    const isNewbieSafe = !forced && reg.id === 'ch1' && rt.zoneIndex === 0 && (prog.steps || 0) <= 2 &&
      Astral.state.team && Astral.state.team.length === 1 && (Astral.state.team[0].level || 1) <= 5;
    if (isNewbieSafe) {
      const starterSp = Astral.getSpecies(Astral.state.team[0].speciesId);
      const safePool = (curZone.spawns || []).filter(function (s) {
        const sp = Astral.getSpecies(s.id);
        if (!sp || !starterSp) return false;
        const eMult = Math.max.apply(null, (sp.types || ['normal']).map(function (t) {
          return Astral.getTypeEffectiveness(t, starterSp.types || ['normal']);
        }));
        return eMult < 2;
      });
      const pick = safePool.length ? pickWeighted(safePool) : { id: 27, weight: 100 };
      const lv = 3;
      rt.currentTrainer = null;
      rt.bossQueue = [];
      rt.trainerSlots = [];
      rt.trainerIndex = 0;
      rt.enemy = spawnEnemyFromSpec(pick.id, lv, false, false);
      if (rt.enemy && Astral.markCodexSeen) Astral.markCodexSeen(rt.enemy.speciesId);
      rt.manualLockEnemy = null;
      rt.enemyLagHp = 100;
      resetAtbState(true, true);
      if (Astral.state.settings.autoSwitch) autoDeployBestFighter(rt.enemy, true, '智能选人');
      rt.wildAppearState = { progress: 0, isShiny: !!rt.enemy.isShiny, fxEmitted: false };
      const wName = Astral.formatMaidenName(pick.id, rt.enemy.isShiny);
      Astral.pushLog('遭遇 ' + (rt.enemy.isShiny ? '星辉闪光 · ' : '') + wName + ' Lv.' + lv, rt.enemy.isShiny ? 'loot' : 'battle');
      rt.phase = 'wild_appear';
      rt.phaseTimer = rt.enemy.isShiny ? 1.15 : 0.72;
      if (Astral.refreshHud) Astral.refreshHud();
      return;
    }

    // 2. 随机事件池（宝箱 / 休整 / 契约师 / 野生生态遭遇）
    const roll = Math.random();
    const treasureCut = 0.13;
    const healChance = getCruiseHealChance();
    const healCut = treasureCut + healChance;
    const contractorCut = healCut + 0.18;
    if (forced === 'treasure' || (!forced && roll < treasureCut)) {
      const loot = rollTreasureLoot(reg, curZone);
      rt.treasureState = { progress: 0, opened: false, lootText: loot.text, lootKind: loot.kind };
      Astral.pushLog('发现星海宝箱：' + loot.text, 'loot');
      rt.phase = 'treasure';
      rt.phaseTimer = 1.65;
      Astral.saveGame();
    } else if (!forced && healChance > 0 && roll < healCut) {
      Astral.healAllTeam();
      Astral.state.stepsSinceLastHeal = 0;
      Astral.pushLog('在 ' + curZone.name + ' 遇见星光补给泉，全员体力已恢复', 'heal');
      if (Astral.Stage && Astral.Stage.emitHealBurst) Astral.Stage.emitHealBurst();
      rt.phase = 'center';
      rt.phaseTimer = 1.25;
      Astral.saveGame();
    } else if (forced === 'contractor' || (!forced && roll < contractorCut)) {
      const c = buildContractorEncounter(curZone);
      rt.currentTrainer = c;
      rt.bossQueue = c.team.map(function (it) { return spawnEnemyFromSpec(it.id, it.lv, true, false, 'contractor'); });
      rt.trainerSlots = c.team.map(function (_, i) { return i === 0 ? 'active' : 'alive'; });
      rt.trainerIndex = 0;
      rt.enemy = rt.bossQueue.shift();
      if (rt.enemy && Astral.markCodexSeen) Astral.markCodexSeen(rt.enemy.speciesId);
      rt.manualLockEnemy = null;
      rt.enemyLagHp = 100;
      resetAtbState(true, true);
      const blockedByUi = !!(Astral.isUiBlockingStage && Astral.isUiBlockingStage());
      Astral.pushLog('遭遇对方契约师：' + c.name + '（' + c.team.length + '位）', 'boss');
      if (blockedByUi) {
        if (Astral.state.settings.autoSwitch) autoDeployBestFighter(rt.enemy, true, '智能选人');
        rt.vsSplashState = null;
        rt.phase = 'encounter';
        rt.phaseTimer = 0.45;
      } else {
        rt.vsSplashState = { progress: 0, duration: 1.75, rivalName: c.name, rivalCount: c.team.length, sendOutDone: false };
        if (Astral.showVsSplash) Astral.showVsSplash(c);
        rt.phase = 'contractor_vs';
        rt.phaseTimer = 1.75;
      }
    } else {
      const pick = pickWeighted(curZone.spawns || [{ id: 59, weight: 100 }]);
      const lv = curZone.minLv + Math.floor(Math.random() * (curZone.maxLv - curZone.minLv + 1));
      rt.currentTrainer = null;
      rt.bossQueue = [];
      rt.trainerSlots = [];
      rt.trainerIndex = 0;
      rt.enemy = spawnEnemyFromSpec(pick.id, lv, false, false);
      if (rt.enemy && Astral.markCodexSeen) Astral.markCodexSeen(rt.enemy.speciesId);
      rt.manualLockEnemy = null;
      rt.enemyLagHp = 100;
      resetAtbState(true, true);
      if (Astral.state.settings.autoSwitch) autoDeployBestFighter(rt.enemy, true, '智能选人');
      rt.wildAppearState = { progress: 0, isShiny: !!rt.enemy.isShiny, fxEmitted: false };
      const wName = Astral.formatMaidenName(pick.id, rt.enemy.isShiny);
      Astral.pushLog('遭遇 ' + (rt.enemy.isShiny ? '星辉闪光 · ' : '') + wName + ' Lv.' + lv, rt.enemy.isShiny ? 'loot' : 'battle');
      if (rt.enemy.isShiny && Astral.toast) Astral.toast('★ 遭遇星辉闪光：' + wName + '！', 'ok');
      rt.phase = 'wild_appear';
      rt.phaseTimer = rt.enemy.isShiny ? 1.15 : 0.72;
    }
    if (Astral.refreshHud) Astral.refreshHud();
  }

  function finishRegionTrialVictory() {
    const rt = Astral.runtime;
    const reg = Astral.getChapterById(rt.trialRegionId || Astral.state.currentChapterId);
    const prog = Astral.getRegionProgress(reg.id);
    const reward = Math.round((reg.rewardMin + Math.random() * (reg.rewardMax - reg.rewardMin)) * (Astral.isBuffActive('soda') ? 1.35 : 1));
    Astral.state.coins += reward;
    const wasCleared = !!Astral.state.clearedChapters[reg.id];
    Astral.state.clearedChapters[reg.id] = true;
    const grantsCrystal = !reg.isDungeon && !reg.noCrystal;
    const firstClear = grantsCrystal ? !Astral.state.crystals[reg.id] : (!reg.isDungeon && !wasCleared);
    if (grantsCrystal) Astral.state.crystals[reg.id] = true;
    prog.bossDefeated = true;
    rt.isRegionTrial = false;
    rt.trialWaves = [];
    rt.trialWaveIndex = 0;
    let unlockMsg = '';
    if (firstClear) {
      const nextReg = Astral.CHAPTERS.find(function (c) { return c.unlockReq === reg.id && !c.isDungeon && (c.worldId || 'w01_azure') === (reg.worldId || 'w01_azure'); }) ||
        (reg.id === 'ch_end_sea' ? Astral.getChapterById('sp_mirror_sanctum') : null) ||
        (reg.id === 'w2_ch9' ? Astral.getChapterById('w2_sp_abyss') : null);
      if (nextReg) unlockMsg = '，已解锁「' + nextReg.badgeName + '」';
    }
    if (reg.id === 'ch9' && firstClear) {
      unlockMsg += '，并开启「W-02 绯月忍都」界门（前往万界星图切换）';
    }
    let mergeNote = '';
    if (reg.id === 'w2_ch9' && Astral.mergeWorldIntoLinked) {
      const mr = Astral.mergeWorldIntoLinked('w02_shinobi');
      if (mr && mr.merged) {
        mergeNote = ' · 双界联通！「苍蓝星海」与「绯月忍都」全部资产已永久共享';
        Astral.pushLog('双界联通！已合并 W-01 苍蓝星海与 W-02 绯月忍都的魔力少女、星币、道具与后宅！', 'boss');
        if (Astral.toast) Astral.toast('✦ 双界已永久联通！双界资产现已共享', 'ok');
      }
    }
    const rewardTag = firstClear ? (grantsCrystal ? ('（获得世界结晶' + unlockMsg + '）') : (unlockMsg ? ('（' + unlockMsg.slice(1) + '）') : '')) : '';
    Astral.pushLog('试炼胜利！击败 ' + reg.trialBoss.name + '，星币 +' + reward.toLocaleString() + rewardTag + mergeNote, 'boss');
    if (Astral.toast && !mergeNote) Astral.toast('✦ 征服【' + reg.badgeName + '】' + unlockMsg, 'ok');
    Astral.saveGame();
    if (reg.isGauntlet) {
      Astral.startChapter(Astral.getLatestCruiseChapterId(reg.worldId || 'w01_azure'), true, { skipPoolSwap: true });
      return;
    }
    resumeEndlessTravel();
  }

  function applyWipeoutReset(anim) {
    const rt = Astral.runtime;
    const reg = Astral.getChapterById((anim && anim.regionId) || Astral.state.currentChapterId);
    const wasTrial = !!(anim && anim.wasTrial);
    const wasGauntlet = !!(anim && anim.wasGauntlet);
    rt.isRegionTrial = false;
    rt.trialWaves = [];
    rt.trialWaveIndex = 0;
    rt.currentTrainer = null;
    rt.trainerSlots = [];
    rt.trainerIndex = 0;
    rt.enemy = null;
    rt.bossQueue = [];
    resetAtbState(true, true);
    Astral.healAllTeam();
    Astral.state.stepsSinceLastHeal = 0;
    rt.zoneIndex = 0;
    rt.zoneSteps = 0;
    rt.vsSplashState = null;
    rt.wildAppearState = null;
    rt.switchAnim = null;
    rt.faintRecallState = null;
    rt.koWaitingHp = false;
    rt.escapeState = null;
    if (Astral.hideVsSplash) Astral.hideVsSplash();
    if (wasGauntlet) {
      Astral.pushLog('冠位连战失利！队伍全员失去战斗能力，已返回「' + (reg ? reg.badgeName : '冠位通行证') + '」起点（第一殿）从头开始挑战', 'warn');
      if (Astral.toast) Astral.toast('冠位连战失利，已返回起点从头挑战', 'warn');
      Astral.saveGame();
      if (Astral.refreshHud) Astral.refreshHud();
      return;
    }
    if (reg && Astral.resetRegionSteps) Astral.resetRegionSteps(reg.id);
    const initZone = reg && reg.zones && reg.zones[0] ? reg.zones[0].name : '初始区域';
    Astral.pushLog((wasTrial ? '试炼失利，' : '队伍全员失去战斗能力，') + '已返回「' + initZone + '」满状态重整，本地域探索步数已清空', 'warn');
    if (wasTrial && Astral.toast) {
      Astral.toast(reg && reg.isHorizon
        ? '劲敌试炼失利，已返回初始区域休整'
        : (reg && reg.isEndgame ? '终焉守望试炼失利，已返回初始区域休整' : '镇灵使试炼失利，已返回初始区域休整'), 'warn');
    }
    rt.travelProgress = 0;
    Astral.saveGame();
    if (Astral.refreshHud) Astral.refreshHud();
  }

  function handleTeamWipeout() {
    const rt = Astral.runtime;
    if (rt.phase === 'wipeout_transition' && rt.wipeoutAnim) return;
    const reg = Astral.getCurrentRegion();
    const wasTrial = !!rt.isRegionTrial;
    const wasGauntlet = !!(reg && reg.isGauntlet);
    const targetName = wasGauntlet
      ? ((reg ? reg.badgeName : '冠位通行证') + ' · 第一殿')
      : ((reg && reg.zones && reg.zones[0]) ? reg.zones[0].name : '初始区域');
    if (Astral.hideVsSplash) Astral.hideVsSplash();
    rt.vsSplashState = null;
    rt.faintRecallState = null;
    rt.koWaitingHp = false;
    rt.wipeoutAnim = {
      elapsed: 0,
      closeDur: 0.72,
      holdDur: 0.62,
      openDur: 0.72,
      swapped: false,
      wasGauntlet: wasGauntlet,
      wasTrial: wasTrial,
      targetName: targetName,
      regionId: reg ? reg.id : 'ch1'
    };
    rt.phase = 'wipeout_transition';
    if (Astral.refreshHud) Astral.refreshHud();
  }
  Astral.triggerWipeoutTransition = handleTeamWipeout;

  function applyMoveStatuses(atkMon, defMon, mv, defSp) {
    if (!mv) return;
    if (mv.status && !defMon.status && defMon.hp > 0 && Math.random() < mv.status.chance) {
      const sId = mv.status.id;
      const immune = (sId === 'burn' && defSp.types.indexOf('fire') >= 0) ||
        (sId === 'poison' && (defSp.types.indexOf('poison') >= 0 || defSp.types.indexOf('steel') >= 0)) ||
        (sId === 'para' && defSp.types.indexOf('electric') >= 0) ||
        (sId === 'freeze' && defSp.types.indexOf('ice') >= 0);
      if (!immune) {
        defMon.status = sId;
        if (sId === 'sleep') defMon.sleepTurns = 1 + Math.floor(Math.random() * 3);
      }
    }
    if (mv.confuseChance && !(defMon.confused > 0) && defMon.hp > 0 && Math.random() < mv.confuseChance) {
      defMon.confused = 2 + Math.floor(Math.random() * 4);
      Astral.pushLog(defSp.name + ' 陷入混乱！', 'warn');
    }
    if (mv.selfConfuseChance && !(atkMon.confused > 0) && atkMon.hp > 0 && Math.random() < mv.selfConfuseChance) {
      atkMon.confused = 2 + Math.floor(Math.random() * 4);
      Astral.pushLog(Astral.getSpecies(atkMon.speciesId).name + ' 因反噬陷入混乱！', 'warn');
    }
  }

  function applyStatusTick(mon, maxHp, isEnemy) {
    if (!mon.status || mon.hp <= 0) return;
    if (mon.status === 'burn' || mon.status === 'poison') {
      const dmg = Math.max(1, Math.round(maxHp * 0.06));
      mon.hp = Math.max(0, mon.hp - dmg);
      if (Astral.Stage && Astral.Stage.emitStatusTickFx) {
        Astral.Stage.emitStatusTickFx({ isEnemy: isEnemy }, mon.status);
      }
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
      defenderStatus: isPlayer ? rt.enemy.status : player.status,
      weather: rt.weather,
      preferredMoveId: isPlayer ? player.lockedMoveId : null
    });
    rt.pendingMove = pick.move;
    rt.pendingResult = Astral.calculateDamage({
      attackerSpecies: atkSp, defenderSpecies: defSp,
      attackerLevel: isPlayer ? player.level : rt.enemy.level,
      attackerStats: aStats, defenderStats: dStats,
      attackerStatus: isPlayer ? player.status : rt.enemy.status,
      defenderStatus: isPlayer ? rt.enemy.status : player.status,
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

    const pSt = Astral.getMaidenStats(player);
    const atkStats = isP ? pSt : rt.enemy.stats;
    const atkTargetSpec = { isEnemy: !isP };

    const enterRecoverPhase = function (normalTimer) {
      const curP = Astral.state.team[rt.activeIndex];
      const anyKo = (curP && curP.hp <= 0) || (rt.enemy && rt.enemy.hp <= 0);
      rt.koWaitingHp = !!anyKo;
      rt.phase = 'recover';
      rt.phaseTimer = anyKo ? 0.64 : normalTimer;
      if (Astral.refreshHud) Astral.refreshHud();
    };

    // 异常控制判定（冰冻 / 睡眠 / 麻痹 / 混乱）
    if (atkMon.status === 'freeze') {
      if (Math.random() < 0.35) { atkMon.status = null; Astral.pushLog(atkSp.name + ' 解除冰冻', 'battle'); }
      else {
        if (Astral.Stage && Astral.Stage.emitStatusActionFx) Astral.Stage.emitStatusActionFx(atkTargetSpec, 'freeze_struggle');
        Astral.pushLog(atkSp.name + ' 因冰冻无法行动', 'warn');
        applyStatusTick(atkMon, atkStats.maxHp, !isP);
        enterRecoverPhase(0.38); return;
      }
    }
    if (atkMon.status === 'sleep') {
      if (!atkMon.sleepTurns || atkMon.sleepTurns <= 0) atkMon.sleepTurns = 1;
      atkMon.sleepTurns -= 1;
      if (atkMon.sleepTurns <= 0) {
        atkMon.status = null;
        Astral.pushLog(atkSp.name + ' 从沉睡中醒来了！', 'battle');
      } else {
        Astral.pushLog(atkSp.name + ' 正在沉睡中无法行动', 'warn');
        applyStatusTick(atkMon, atkStats.maxHp, !isP);
        enterRecoverPhase(0.36); return;
      }
    }
    if (atkMon.status === 'para' && Math.random() < 0.25) {
      if (Astral.Stage && Astral.Stage.emitStatusActionFx) Astral.Stage.emitStatusActionFx(atkTargetSpec, 'para_shock');
      Astral.pushLog(atkSp.name + ' 因麻痹无法行动', 'warn');
      applyStatusTick(atkMon, atkStats.maxHp, !isP);
      enterRecoverPhase(0.38); return;
    }
    if (atkMon.confused > 0) {
      atkMon.confused -= 1;
      if (atkMon.confused <= 0) {
        Astral.pushLog(atkSp.name + ' 解除混乱', 'battle');
      } else if (Math.random() < 0.33) {
        const selfDmg = Astral.calculateConfusionSelfDamage(atkMon, atkStats);
        atkMon.hp = Math.max(0, atkMon.hp - selfDmg);
        if (Astral.Stage && Astral.Stage.emitStatusActionFx) Astral.Stage.emitStatusActionFx(atkTargetSpec, 'confuse_hit');
        Astral.Stage.emitHitNumber(!isP, String(selfDmg), '#ffd670', 2);
        Astral.pushLog(atkSp.name + ' 陷入混乱，攻击了自己（-' + selfDmg + '）', 'warn');
        applyStatusTick(atkMon, atkStats.maxHp, !isP);
        enterRecoverPhase(0.38);
        return;
      }
    }

    if (res.isImmune) {
      Astral.Stage.emitHitNumber(isP, '0', '#8d97ad', 2);
    } else {
      defMon.hp = Math.max(0, defMon.hp - res.damage);
      if (mv.type === 'fire' && defMon.status === 'freeze') defMon.status = null;
      Astral.Stage.emitAttackFx(isP, mv.type, res.isCrit, mv, atkMon);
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
      // 附加异常状态（含睡眠 / 混乱）
      applyMoveStatuses(atkMon, defMon, mv, defSp);
    }

    applyStatusTick(defMon, isP ? rt.enemy.maxHp : pSt.maxHp, isP);

    enterRecoverPhase(0.36);
  }

  function startFaintRecall(side, speciesId, isShiny, onDone) {
    const rt = Astral.runtime;
    rt.faintRecallState = {
      side: side,
      speciesId: speciesId,
      isShiny: !!isShiny,
      progress: 0,
      duration: 0.90,
      beamEmitted: false,
      onDone: onDone
    };
    rt.phase = 'faint_recall';
    if (Astral.refreshHud) Astral.refreshHud();
  }

  function finishEnemyDefeated() {
    const rt = Astral.runtime;
    const enemy = rt.enemy;
    if (!enemy) { resumeEndlessTravel(); return; }
    distributeVictoryExp(enemy);
    const coins = Math.round((45 + enemy.level * 12) * (enemy.isTrainer ? 1.8 : 1) * (Astral.isBuffActive('soda') ? 1.35 : 1));
    Astral.state.coins += coins;

    if (enemy.isTrainer) {
      if (rt.bossQueue.length > 0) {
        rt.trainerIndex += 1;
        if (rt.trainerSlots && rt.trainerIndex < rt.trainerSlots.length) {
          rt.trainerSlots[rt.trainerIndex] = 'active';
        }
        rt.enemy = rt.bossQueue.shift();
        if (rt.enemy && Astral.markCodexSeen) Astral.markCodexSeen(rt.enemy.speciesId);
        rt.manualLockEnemy = null;
        rt.enemyLagHp = 100;
        resetAtbState(false, true);
        rt.consecutiveSide = null;
        rt.consecutiveCount = 0;
        if (Astral.state.settings.autoSwitch) autoDeployBestFighter(rt.enemy, true, '智能选人');
        triggerSwitchAnim('enemy', null, rt.enemy);
        rt.phase = 'encounter';
        rt.phaseTimer = 0.72;
        if (Astral.refreshHud) Astral.refreshHud();
        return;
      }
      if (rt.isRegionTrial) {
        if (rt.trialWaveIndex + 1 < rt.trialWaves.length) {
          const doneWave = rt.trialWaves[rt.trialWaveIndex];
          Astral.pushLog('击败 ' + (rt.currentTrainer ? rt.currentTrainer.name : '强敌') + '，星币 +' + coins, 'boss');
          let capRaised = false;
          let eRes = null;
          if (doneWave && doneWave.isMaster && !doneWave.isChampion && typeof doneWave.stageIdx === 'number') {
            const reg = Astral.getChapterById(rt.trialRegionId || Astral.state.currentChapterId);
            const wid = (reg && reg.worldId) || Astral.getCurrentWorldId();
            eRes = Astral.markEliteDefeated ? Astral.markEliteDefeated(wid, doneWave.stageIdx) : null;
            capRaised = !!(eRes && eRes.raised);
            if (capRaised) {
              Astral.pushLog('初次击败 ' + doneWave.name + '！等级上限突破至 Lv.' + eRes.newCap + '！', 'boss');
              Astral.saveGame();
            }
          }
          if (doneWave && doneWave.healAfter) {
            Astral.healAllTeam();
            if (Astral.Stage && Astral.Stage.emitHealBurst) Astral.Stage.emitHealBurst();
            Astral.pushLog('击败 ' + doneWave.name + '！星穹休整殿开启，全队状态已完全恢复！', 'heal');
            if (Astral.toast) {
              if (capRaised) {
                Astral.toast('✦ 初次击败 ' + doneWave.name + '！等级上限提升至 Lv.' + eRes.newCap + '，全队已满状态恢复！', 'ok');
              } else {
                Astral.toast('✦ 击败 ' + doneWave.name + '，全队已满状态恢复！', 'ok');
              }
            }
          } else if (capRaised && Astral.toast) {
            Astral.toast('✦ 初次击败 ' + doneWave.name + '！等级上限提升至 Lv.' + eRes.newCap + '！', 'ok');
          }
          if (capRaised && Astral.refreshHud) Astral.refreshHud();
          launchTrialWave(rt.trialWaveIndex + 1);
          return;
        }
        finishRegionTrialVictory();
        return;
      }
      Astral.pushLog('击败 ' + (rt.currentTrainer ? rt.currentTrainer.name : '强敌') + '，星币 +' + coins, 'boss');
      resumeEndlessTravel();
      return;
    }

    // 野生遭遇：展开契约书六芒星收服判定（严格随稀有度递减，最高不超过 60%）
    const rate = Astral.calcCaptureRate(enemy.speciesId, enemy.isShiny);
    const success = Math.random() < rate;
    rt.captureState = { progress: 0, success: success, resolved: false, emittedBurst: false, particleAcc: 0 };
    rt.phase = 'capture';
    rt.phaseTimer = 1.38;
  }

  function onEnemyDefeated() {
    const rt = Astral.runtime;
    const enemy = rt.enemy;
    if (!enemy) { resumeEndlessTravel(); return; }
    if (enemy.isTrainer) {
      if (rt.trainerSlots && rt.trainerIndex < rt.trainerSlots.length) {
        rt.trainerSlots[rt.trainerIndex] = 'fainted';
      }
      Astral.pushLog(Astral.formatMaidenName(enemy.speciesId, enemy.isShiny) + ' 失去战斗能力，已被收回', 'battle');
      startFaintRecall('enemy', enemy.speciesId, enemy.isShiny, 'enemy_trainer_faint');
      return;
    }
    finishEnemyDefeated();
  }

  Astral.calcCaptureRate = function (speciesId, isShiny) {
    const sp = Astral.getSpecies(speciesId);
    const rar = Astral.RARITY_META[sp.rarity] || Astral.RARITY_META[1];
    const maxRate = (Astral.CONFIG && Astral.CONFIG.MAX_CAPTURE_RATE) || 0.60;
    let rate = rar.catchBase;
    if (Astral.isBuffActive('nectar')) rate *= 1.3;
    if (!Astral.state.pokedex[sp.id]) rate *= 1.15;
    if (isShiny) rate *= 1.25;
    return Math.min(maxRate, Math.max(0.001, rate));
  };

  Astral.runOfflineSimulation = function (elapsedSec) {
    const sec = Math.min(Astral.CONFIG.OFFLINE_MAX_SEC, Math.floor(elapsedSec || 0));
    if (sec < 60) return;
    const steps = Math.max(1, Math.floor(sec / 18));
    const ch = Astral.getChapterById(Astral.state.currentChapterId);
    const prog = Astral.getRegionProgress(ch.id);
    let coins = 0, expTotal = 0, catches = 0, hatched = 0;
    for (let i = 0; i < steps; i++) {
      prog.steps = (prog.steps || 0) + 1;
      coins += Math.round((85 + Math.random() * 60) * (ch.rewardMin / 1200) * (Astral.isBuffActive('soda') ? 1.35 : 1));
      const gain = Math.round(90 * (1 + Astral.getCrystalCount() * 0.45));
      expTotal += gain;
      Astral.state.team.forEach(function (m, idx) {
        const isMain = idx === 0;
        const lv = Math.max(1, m.level || 1);
        const segMult = lv < 50 ? 1.10 : (1.0 / (1.0 + (lv - 49) * 0.022));
        const subMult = isMain ? 1.0 : (lv < 50 ? 0.45 : 0.35);
        Astral.addExpToMaiden(m, Math.max(1, Math.round(gain * segMult * subMult)), true);
      });
      if (Math.random() < 0.22 && ch.zones && ch.zones.length) {
        const z = ch.zones[Math.floor(Math.random() * ch.zones.length)];
        if (z && z.spawns && z.spawns.length) {
          const spId = pickWeighted(z.spawns).id;
          if (Astral.markCodexSeen) Astral.markCodexSeen(spId);
          const baseRate = (Astral.CONFIG && Astral.CONFIG.SHINY_BASE_RATE) || (1 / 2048);
          const offShinyRate = Astral.getWildShinyRate
            ? Astral.getWildShinyRate(spId, ch.worldId || 'w01_azure')
            : (baseRate * (Astral.isBuffActive('macaron') ? 2.5 : 1));
          const offShiny = Math.random() < offShinyRate;
          if (Math.random() < Astral.calcCaptureRate(spId, offShiny)) {
            const r = Astral.tryCaptureAndAdd(spId, z.minLv, offShiny, true);
            if (r.added) catches += 1;
          }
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

  const YUANSHEN_RAID_CFG = {
    raidId: 'yuanshen', sourceRegionId: null,
    speciesId: 9001, bossSpeciesId: 9001, level: 100, bossLv: 100, name: '远神',
    spaceName: '星穹神域', worldLabel: 'EX 异界神域',
    title: '星穹神域 · 远神降临',
    curtainTitle: '异界古神 · 远神 Lv.100',
    curtainQuote: '跨越万界星穹而来的旅人啊，让我见证你们全员的羁绊吧。',
    curtainEyebrow: 'EX-RAID · CELESTIAL SANCTUM',
    bgKey: 'raid_yuanshen', icon: 'art/icons/ico_evt_yuanshen_raid.png',
    aoeMoves: ['starlight_nova', 'dazzling_gleam']
  };

  Astral.getRaidConfig = function (eventOrOpts) {
    if (eventOrOpts === 'sp_mirror_sanctum' || (eventOrOpts && eventOrOpts.raidId === 'mirror_sanctum')) {
      return Astral.getMirrorSanctumBoss ? Astral.getMirrorSanctumBoss() : YUANSHEN_RAID_CFG;
    }
    if (eventOrOpts && typeof eventOrOpts === 'object' && eventOrOpts.bossSpeciesId) {
      return eventOrOpts;
    }
    return YUANSHEN_RAID_CFG;
  };

  function resolveLiveRaidConfig(cfg) {
    if (cfg && cfg.raidId === 'mirror_sanctum' && Astral.getMirrorSanctumBoss) {
      return Astral.getMirrorSanctumBoss();
    }
    return cfg || YUANSHEN_RAID_CFG;
  }

  function spawnRaidBoss(cfg) {
    const liveCfg = resolveLiveRaidConfig(cfg);
    const bid = (liveCfg && (liveCfg.bossSpeciesId || liveCfg.speciesId)) || 9001;
    const blv = (liveCfg && (liveCfg.bossLv || liveCfg.level)) || 100;
    const baseRate = (Astral.CONFIG && Astral.CONFIG.SHINY_BASE_RATE) || (1 / 2048);
    const shinyRate = Astral.isBuffActive('macaron') ? (baseRate * 2.5) : baseRate;
    const isShiny = !!(Astral.runtime.forceNextShiny || Math.random() < shinyRate);
    if (Astral.runtime.forceNextShiny) Astral.runtime.forceNextShiny = false;
    const sp = Astral.getSpecies(bid);
    const eff = Astral.getEffectiveBaseStats(sp, isShiny, 0);
    const st = Astral.computeOfficialStats(eff, blv, 1.0);
    const bossMaxHp = Math.round(st.maxHp * 6);
    return {
      speciesId: sp.id, level: blv, isShiny: isShiny, isTrainer: false, isRaidBoss: true,
      hp: bossMaxHp, maxHp: bossMaxHp, stats: st, status: null
    };
  }

  function healRaidTeam() {
    const rTeam = Astral.getRaidTeam();
    rTeam.forEach(function (m) {
      if (!m) return;
      const st = Astral.getMaidenStats(m);
      m.hp = st.maxHp;
      m.status = null;
      m.sleepTurns = 0;
      m.confused = 0;
    });
  }

  Astral.evaluateMaidenVsRaidBoss = function (m, bossSp, bossLv, bossStats) {
    const mSp = Astral.getSpecies(m.speciesId);
    const mStats = Astral.getMaidenStats(m);
    const clamp = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };

    const pPick = Astral.pickBestMove({
      attackerSpecies: mSp, defenderSpecies: bossSp,
      attackerLevel: m.level, attackerStats: mStats, defenderStats: bossStats,
      attackerStatus: null, defenderStatus: null, weather: 'clear', preferredMoveId: m.lockedMoveId
    });
    const pDmg = pPick && pPick.preview ? Math.max(1, pPick.preview.damage || 1) : 1;
    const pEff = pPick && pPick.preview && pPick.preview.effectiveness !== undefined ? pPick.preview.effectiveness : 1;
    const moveName = (pPick && pPick.move && pPick.move.name) || '';

    const ePick = Astral.pickBestMove({
      attackerSpecies: bossSp, defenderSpecies: mSp,
      attackerLevel: bossLv, attackerStats: bossStats, defenderStats: mStats,
      attackerStatus: null, defenderStatus: null, weather: 'clear', preferredMoveId: null
    });
    const eDmg = ePick && ePick.preview ? Math.max(1, ePick.preview.damage || 1) : 1;
    const eEff = ePick && ePick.preview && ePick.preview.effectiveness !== undefined ? ePick.preview.effectiveness : 1;

    const rateFactor = clamp(Math.pow(Math.max(5, mStats.spe) / Math.max(10, bossStats.spe), 0.72), 0.52, 1.56);
    const effMult = pEff >= 4 ? 1.35 : (pEff >= 2 ? 1.22 : (pEff === 0 ? 0.05 : (pEff < 1 ? 0.85 : 1)));
    const dps = pDmg * rateFactor * effMult;
    const hitsSurvived = mStats.maxHp / Math.max(1, eDmg);
    const defBonus = eEff <= 0.5 ? 1.18 : (eEff >= 2 ? 0.82 : 1);
    const score = dps * Math.min(7.5, Math.max(0.6, hitsSurvived)) * defBonus + m.level * 12 + (m.isShiny ? 25 : 0);
    const tankScore = hitsSurvived * (eEff <= 0.5 ? 1.25 : 1);

    let tag = '主力输出';
    if (pEff >= 2) {
      const atkSpType = (pPick && pPick.move && pPick.move.type) || null;
      const tMeta = atkSpType && Astral.TYPES && Astral.TYPES[atkSpType];
      tag = tMeta ? (tMeta.name + '系克制') : '属性克制';
    } else if (eEff <= 0.5) tag = '属性抗性';
    else if (dps >= 45) tag = '高爆发输出';

    return { maiden: m, score: score, dps: dps, tankScore: tankScore, pEff: pEff, eEff: eEff, tag: tag, moveName: moveName };
  };

  Astral.recommendBestRaidSquad = function (bossSpeciesId, bossLv) {
    const bid = bossSpeciesId || 9001;
    const blv = bossLv || 100;
    const bossSp = Astral.getSpecies(bid);
    const bEff = Astral.getEffectiveBaseStats(bossSp, false, 0);
    const bossStats = Astral.computeOfficialStats(bEff, blv, 1.0);
    const roster = Astral.getClearedWorldsRoster ? Astral.getClearedWorldsRoster() : Astral.getAllOwned();
    const evaluated = roster.map(function (m) {
      return Astral.evaluateMaidenVsRaidBoss(m, bossSp, blv, bossStats);
    }).sort(function (a, b) { return b.score - a.score; });

    const picked = [];
    const usedKeys = {};
    for (let i = 0; i < evaluated.length && picked.length < 6; i++) {
      const m = evaluated[i].maiden;
      const key = m.speciesId + '_' + (m.isShiny ? '1' : '0');
      if (usedKeys[key]) continue;
      usedKeys[key] = true;
      picked.push(evaluated[i]);
    }
    // 前排(0..2)放最能抗的 3 名，后排(3..5)放输出最高的 3 名
    const frontCount = Math.min(3, picked.length);
    const byTank = picked.slice().sort(function (a, b) { return b.tankScore - a.tankScore; });
    const front = byTank.slice(0, frontCount);
    const frontSet = {};
    front.forEach(function (it) { frontSet[it.maiden.uid] = true; });
    const back = picked.filter(function (it) { return !frontSet[it.maiden.uid]; }).sort(function (a, b) { return b.dps - a.dps; });
    const ordered = front.concat(back);
    return {
      uids: ordered.map(function (it) { return it.maiden.uid; }),
      items: ordered
    };
  };

  function ensureRaidAllyMaps(rs) {
    if (!rs.allyAtb) rs.allyAtb = {};
    if (!rs.allyOffsets) rs.allyOffsets = {};
    const rTeam = Astral.getRaidTeam();
    rTeam.forEach(function (m) {
      if (rs.allyAtb[m.uid] === undefined) rs.allyAtb[m.uid] = 0;
      if (!rs.allyOffsets[m.uid]) rs.allyOffsets[m.uid] = { x: 0, y: 0, flash: 0 };
    });
  }

  function restartRaidAttempt(reasonMsg, isWipeout) {
    const rt = Astral.runtime;
    const rs = rt.raidState;
    if (!rt.raidMode || !rs) return;
    const prevBid = rs.config && (rs.config.bossSpeciesId || rs.config.speciesId);
    const nextCfg = resolveLiveRaidConfig(rs.config);
    const nextBid = nextCfg.bossSpeciesId || nextCfg.speciesId;
    if (prevBid && nextBid && prevBid !== nextBid) {
      Astral.pushLog('昼夜法则切换！' + nextCfg.spaceName + '坐镇 Boss 已切换为「' + nextCfg.name + '」', 'boss');
    }
    rs.config = nextCfg;
    healRaidTeam();
    rs.attempts += 1;
    rs.allyAtb = {};
    rs.allyOffsets = {};
    rs.allyRecallAnims = {};
    rs.bossAtb = 0;
    rs.bossOffset = { x: 0, y: 0, flash: 0 };
    rs.pendingSide = null;
    rs.pendingAllyIdx = -1;
    rs.pendingTargets = [];
    rs.pendingMove = null;
    rs.pendingResults = [];
    rs.isBossAoe = false;
    ensureRaidAllyMaps(rs);
    resetAtbState(true, true);
    rt.captureState = null;
    rt.enemy = spawnRaidBoss(rs.config);
    if (rt.enemy && Astral.markCodexSeen) Astral.markCodexSeen(rt.enemy.speciesId);
    rt.enemyLagHp = 100;
    if (Astral.Stage && Astral.Stage.emitRaidSendOutBursts) Astral.Stage.emitRaidSendOutBursts();
    rt.phase = 'raid_intro';
    rt.phaseTimer = 0.65;
    Astral.pushLog((reasonMsg || '挑战重整') + '，正在发起第 ' + rs.attempts + ' 次挑战', isWipeout ? 'warn' : 'boss');
    if (Astral.refreshHud) Astral.refreshHud();
  }

  Astral.enterYuanshenRaid = function (selectedUids, raidCfg) {
    if (!Astral.state.started) return;
    const liveCfg = resolveLiveRaidConfig(raidCfg || YUANSHEN_RAID_CFG);
    const roster = Astral.getClearedWorldsRoster ? Astral.getClearedWorldsRoster() : Astral.getAllOwned();
    let raidTeam = [];
    if (Array.isArray(selectedUids) && selectedUids.length > 0) {
      const seen = {};
      selectedUids.forEach(function (uid) {
        if (raidTeam.length >= 6 || seen[uid]) return;
        const found = roster.find(function (m) { return m && m.uid === uid; });
        if (found) { seen[uid] = true; raidTeam.push(found); }
      });
    } else {
      raidTeam = roster.slice(0, 6);
    }
    if (raidTeam.length === 0) {
      if (Astral.toast) Astral.toast('已通关世界暂无可出战角色', 'warn');
      return;
    }
    Astral.state.lastRaidUids = raidTeam.map(function (m) { return m.uid; });
    Astral.saveGame();
    // 关闭弹窗并切回主舞台
    document.querySelectorAll('.modal-backdrop').forEach(function (el) { el.classList.add('hidden'); });
    if (Astral.switchTab) Astral.switchTab('voyage');
    cancelWipeoutTransition();
    const rt = Astral.runtime;
    const prevSnapshot = {
      chId: Astral.state.currentChapterId || 'ch1',
      zIdx: rt.zoneIndex || 0,
      zSteps: rt.zoneSteps || 0
    };
    rt.raidMode = true;
    rt.currentTrainer = null;
    rt.bossQueue = [];
    rt.trainerSlots = [];
    rt.trainerIndex = 0;
    rt.manualLockEnemy = null;
    rt.captureState = null;
    const rs = {
      config: liveCfg,
      attempts: 1,
      bossScale: 1.30,
      prevChapterId: prevSnapshot.chId,
      prevZoneIndex: prevSnapshot.zIdx,
      prevZoneSteps: prevSnapshot.zSteps,
      team: raidTeam,
      allyAtb: {},
      allyOffsets: {},
      allyRecallAnims: {},
      bossAtb: 0,
      bossOffset: { x: 0, y: 0, flash: 0 },
      pendingSide: null,
      pendingAllyIdx: -1,
      pendingTargets: [],
      pendingMove: null,
      pendingResults: [],
      isBossAoe: false
    };
    rt.raidState = rs;
    healRaidTeam();
    ensureRaidAllyMaps(rs);
    rt.enemy = spawnRaidBoss(liveCfg);
    if (rt.enemy && Astral.markCodexSeen) Astral.markCodexSeen(rt.enemy.speciesId);
    rt.enemyLagHp = 100;
    resetAtbState(true, true);
    if (Astral.Stage && Astral.Stage.emitRaidSendOutBursts) Astral.Stage.emitRaidSendOutBursts();
    const bossSp = Astral.getSpecies(rt.enemy.speciesId);
    const bossName = (bossSp && bossSp.name) || liveCfg.name || '远神';
    showBossCurtain(liveCfg.curtainTitle, liveCfg.curtainQuote, liveCfg.curtainEyebrow);
    rt.phase = 'raid_intro';
    rt.phaseTimer = 1.9;
    Astral.pushLog('踏入' + liveCfg.spaceName + '：全员出击挑战 Lv.' + rt.enemy.level + ' ' + bossName + '（第 1 次）', 'boss');
    if (Astral.refreshHud) Astral.refreshHud();
  };
  Astral.enterBossRaid = Astral.enterYuanshenRaid;

  Astral.exitYuanshenRaid = function (returnToLatest) {
    const rt = Astral.runtime;
    const spaceName = (rt.raidState && rt.raidState.config && rt.raidState.config.spaceName) || '星穹神域';
    const prev = rt.raidState ? {
      chId: rt.raidState.prevChapterId,
      zIdx: rt.raidState.prevZoneIndex,
      zSteps: rt.raidState.prevZoneSteps
    } : null;
    const curCh = Astral.getChapterById((prev && prev.chId) || Astral.state.currentChapterId || 'ch1');
    const curWid = (curCh && curCh.worldId) || 'w01_azure';
    rt.raidMode = false;
    rt.raidState = null;
    rt.enemy = null;
    rt.captureState = null;
    rt.faintRecallState = null;
    rt.koWaitingHp = false;
    if (returnToLatest) {
      const targetChId = Astral.getLatestCruiseChapterId(curWid);
      Astral.startChapter(targetChId, true, { skipPoolSwap: true });
      const ch = Astral.getChapterById(targetChId);
      Astral.pushLog('已离开' + spaceName + '，返回 ' + ch.badgeName + ' · ' + ch.subTitle + ' 巡航', 'voyage');
      if (Astral.refreshHud) Astral.refreshHud();
      return;
    }
    const restoreChId = (prev && prev.chId) || Astral.state.currentChapterId || 'ch1';
    const restoreReg = Astral.getChapterById(restoreChId);
    const maxZ = (restoreReg && restoreReg.zones && restoreReg.zones.length) ? restoreReg.zones.length - 1 : 0;
    Astral.state.currentChapterId = restoreReg ? restoreReg.id : restoreChId;
    rt.zoneIndex = (prev && typeof prev.zIdx === 'number') ? Math.max(0, Math.min(maxZ, prev.zIdx)) : 0;
    rt.zoneSteps = (prev && typeof prev.zSteps === 'number') ? Math.max(0, prev.zSteps) : 0;
    rt.isRegionTrial = false;
    rt.trialWaves = [];
    rt.trialWaveIndex = 0;
    rt.currentTrainer = null;
    rt.bossQueue = [];
    rt.trainerSlots = [];
    rt.trainerIndex = 0;
    rt.manualLockEnemy = null;
    rt.phase = 'travel';
    rt.phaseTimer = 0;
    rt.travelProgress = 0;
    ensureAliveIndex();
    if (Astral.Stage && Astral.Stage.resetOffsets) Astral.Stage.resetOffsets();
    const restoreZone = (restoreReg && restoreReg.zones) ? restoreReg.zones[rt.zoneIndex] : null;
    Astral.pushLog('已撤离' + spaceName + '，返回 ' + (restoreReg ? restoreReg.badgeName : restoreChId) + (restoreZone ? (' · ' + restoreZone.name) : '') + ' 继续巡航', 'voyage');
    Astral.saveGame();
    if (Astral.refreshHud) Astral.refreshHud();
  };

  function getRaidDamageColor(res) {
    if (res.isCrit) return { color: '#ffd94a', px: 3 };
    if (res.effectiveness >= 4) return { color: '#ff425e', px: 2 };
    if (res.effectiveness > 1) return { color: '#ff8040', px: 2 };
    if (res.effectiveness < 1) return { color: '#7fa6cc', px: 2 };
    return { color: '#ffffff', px: 2 };
  }

  function executeRaidStrike() {
    const rt = Astral.runtime;
    const rs = rt.raidState;
    if (!rt.raidMode || !rs || !rt.enemy) return;
    const bossAn = Astral.Stage.getRaidAnchors();

    if (rs.pendingSide === 'player') {
      const m = Astral.getRaidTeam()[rs.pendingAllyIdx];
      if (!m || m.hp <= 0) { rt.phase = 'raid_recover'; rt.phaseTimer = 0.2; return; }
      const slot = bossAn.allySlots[rs.pendingAllyIdx] || bossAn.allySlots[0];
      const off = rs.allyOffsets[m.uid] || (rs.allyOffsets[m.uid] = { x: 0, y: 0, flash: 0, tintAlpha: 0, tintColor: '#b95cff', shake: 0 });
      const mv = rs.pendingMove;
      const res = rs.pendingResults[0];
      const mTarget = { raidSlotIdx: rs.pendingAllyIdx };
      const mSt = Astral.getMaidenStats(m);
      if (m.status === 'freeze') {
        if (Math.random() < 0.35) { m.status = null; Astral.pushLog(Astral.getSpecies(m.speciesId).name + ' 解除冰冻', 'battle'); }
        else {
          if (Astral.Stage && Astral.Stage.emitStatusActionFx) Astral.Stage.emitStatusActionFx(mTarget, 'freeze_struggle');
          Astral.pushLog(Astral.getSpecies(m.speciesId).name + ' 因冰冻无法行动', 'warn');
          rt.phase = 'raid_recover'; rt.phaseTimer = 0.26; return;
        }
      }
      if (m.status === 'sleep') {
        if (!m.sleepTurns || m.sleepTurns <= 0) m.sleepTurns = 1;
        m.sleepTurns -= 1;
        if (m.sleepTurns <= 0) { m.status = null; Astral.pushLog(Astral.getSpecies(m.speciesId).name + ' 醒来了！', 'battle'); }
        else { Astral.pushLog(Astral.getSpecies(m.speciesId).name + ' 正在沉睡中', 'warn'); rt.phase = 'raid_recover'; rt.phaseTimer = 0.24; return; }
      }
      if (m.status === 'para' && Math.random() < 0.25) {
        if (Astral.Stage && Astral.Stage.emitStatusActionFx) Astral.Stage.emitStatusActionFx(mTarget, 'para_shock');
        Astral.pushLog(Astral.getSpecies(m.speciesId).name + ' 因麻痹无法行动', 'warn'); rt.phase = 'raid_recover'; rt.phaseTimer = 0.26; return;
      }
      if (m.confused > 0) {
        m.confused -= 1;
        if (m.confused <= 0) Astral.pushLog(Astral.getSpecies(m.speciesId).name + ' 解除混乱', 'battle');
        else if (Math.random() < 0.33) {
          const selfDmg = Astral.calculateConfusionSelfDamage(m, mSt);
          m.hp = Math.max(0, m.hp - selfDmg);
          if (Astral.Stage && Astral.Stage.emitStatusActionFx) Astral.Stage.emitStatusActionFx(mTarget, 'confuse_hit');
          Astral.Stage.emitRaidHitNumber(slot.x - 28, slot.footY - 46, String(selfDmg), '#ffd670', 2, -1);
          rt.phase = 'raid_recover'; rt.phaseTimer = 0.26; return;
        }
      }
      off.x = 24;
      if (res.isImmune) {
        Astral.Stage.emitRaidHitNumber(bossAn.boss.x + 36, bossAn.boss.footY - 94, '0', '#8d97ad', 2, 1);
      } else {
        rt.enemy.hp = Math.max(0, rt.enemy.hp - res.damage);
        if (mv.type === 'fire' && rt.enemy.status === 'freeze') rt.enemy.status = null;
        rs.bossOffset.flash = 1.0;
        rs.bossOffset.x = 10;
        Astral.Stage.emitRaidAttackFx(slot.x + 18, slot.y - 30, bossAn.boss.x, bossAn.boss.footY - 64, mv.type, res.isCrit, false, mv, m);
        const dc = getRaidDamageColor(res);
        Astral.Stage.emitRaidHitNumber(bossAn.boss.x + 36, bossAn.boss.footY - 94, String(res.damage), dc.color, dc.px, 1);
        if (res.recoilDamage > 0) m.hp = Math.max(0, m.hp - res.recoilDamage);
        applyMoveStatuses(m, rt.enemy, mv, Astral.getSpecies(rt.enemy.speciesId));
      }
      if (rt.enemy.status && (rt.enemy.status === 'burn' || rt.enemy.status === 'poison') && rt.enemy.hp > 0) {
        const tick = Math.max(1, Math.round(rt.enemy.maxHp * 0.03));
        rt.enemy.hp = Math.max(0, rt.enemy.hp - tick);
        if (Astral.Stage && Astral.Stage.emitStatusTickFx) Astral.Stage.emitStatusTickFx({ isRaidBoss: true }, rt.enemy.status);
        Astral.Stage.emitRaidHitNumber(bossAn.boss.x + 36, bossAn.boss.footY - 78, String(tick), rt.enemy.status === 'burn' ? '#ff9a62' : '#c97aff', 2, 1);
      }
    } else {
      const mv = rs.pendingMove;
      const bName = (Astral.getSpecies(rt.enemy.speciesId) || {}).name || 'Boss';
      if (rt.enemy.status === 'freeze') {
        if (Math.random() < 0.35) { rt.enemy.status = null; Astral.pushLog(bName + ' 解除冰冻', 'battle'); }
        else {
          if (Astral.Stage && Astral.Stage.emitStatusActionFx) Astral.Stage.emitStatusActionFx({ isRaidBoss: true }, 'freeze_struggle');
          Astral.pushLog(bName + ' 因冰冻无法行动', 'warn'); rt.phase = 'raid_recover'; rt.phaseTimer = 0.26; return;
        }
      }
      if (rt.enemy.status === 'sleep') {
        if (!rt.enemy.sleepTurns || rt.enemy.sleepTurns <= 0) rt.enemy.sleepTurns = 1;
        rt.enemy.sleepTurns -= 1;
        if (rt.enemy.sleepTurns <= 0) { rt.enemy.status = null; Astral.pushLog(bName + ' 醒来了！', 'battle'); }
        else { Astral.pushLog(bName + ' 正在沉睡中', 'warn'); rt.phase = 'raid_recover'; rt.phaseTimer = 0.24; return; }
      }
      if (rt.enemy.status === 'para' && Math.random() < 0.25) {
        if (Astral.Stage && Astral.Stage.emitStatusActionFx) Astral.Stage.emitStatusActionFx({ isRaidBoss: true }, 'para_shock');
        Astral.pushLog(bName + ' 因麻痹无法行动', 'warn'); rt.phase = 'raid_recover'; rt.phaseTimer = 0.26; return;
      }
      if (rt.enemy.confused > 0) {
        rt.enemy.confused -= 1;
        if (rt.enemy.confused <= 0) Astral.pushLog(bName + ' 解除混乱', 'battle');
        else if (Math.random() < 0.33) {
          const selfDmg = Astral.calculateConfusionSelfDamage(rt.enemy, rt.enemy.stats);
          rt.enemy.hp = Math.max(0, rt.enemy.hp - selfDmg);
          if (Astral.Stage && Astral.Stage.emitStatusActionFx) Astral.Stage.emitStatusActionFx({ isRaidBoss: true }, 'confuse_hit');
          Astral.Stage.emitRaidHitNumber(bossAn.boss.x + 36, bossAn.boss.footY - 94, String(selfDmg), '#ffd670', 2, 1);
          rt.phase = 'raid_recover'; rt.phaseTimer = 0.26; return;
        }
      }
      rs.bossOffset.x = -26;
      for (let i = 0; i < rs.pendingTargets.length; i++) {
        const tIdx = rs.pendingTargets[i];
        const m = Astral.getRaidTeam()[tIdx];
        if (!m || m.hp <= 0) continue;
        const slot = bossAn.allySlots[tIdx] || bossAn.allySlots[0];
        const off = rs.allyOffsets[m.uid] || (rs.allyOffsets[m.uid] = { x: 0, y: 0, flash: 0, tintAlpha: 0, tintColor: '#b95cff', shake: 0 });
        const res = rs.pendingResults[i];
        const dmg = res.isImmune ? 0 : (rs.isBossAoe ? Math.max(1, Math.round(res.damage * 0.55)) : res.damage);
        if (res.isImmune) {
          Astral.Stage.emitRaidHitNumber(slot.x - 28, slot.footY - 46, '0', '#8d97ad', 2, -1);
        } else {
          const wasAlive = m.hp > 0;
          m.hp = Math.max(0, m.hp - dmg);
          off.flash = 1.0;
          off.x = -10;
          Astral.Stage.emitRaidAttackFx(bossAn.boss.x - 24, bossAn.boss.footY - 64, slot.x, slot.footY - 26, mv.type, res.isCrit, rs.isBossAoe, mv, rt.enemy);
          const dc = getRaidDamageColor(res);
          Astral.Stage.emitRaidHitNumber(slot.x - 28, slot.footY - 46, String(dmg), dc.color, dc.px, -1);
          applyMoveStatuses(rt.enemy, m, mv, Astral.getSpecies(m.speciesId));
          if (wasAlive && m.hp <= 0) {
            rs.allyRecallAnims = rs.allyRecallAnims || {};
            rs.allyRecallAnims[m.uid] = { progress: 0, duration: 0.88, hpWait: 0.58, beamEmitted: false, done: false };
          }
        }
        if (m.status && (m.status === 'burn' || m.status === 'poison') && m.hp > 0) {
          const mst = Astral.getMaidenStats(m);
          const tick = Math.max(1, Math.round(mst.maxHp * 0.06));
          m.hp = Math.max(0, m.hp - tick);
          if (Astral.Stage && Astral.Stage.emitStatusTickFx) Astral.Stage.emitStatusTickFx({ raidSlotIdx: tIdx }, m.status);
          Astral.Stage.emitRaidHitNumber(slot.x - 28, slot.footY - 34, String(tick), m.status === 'burn' ? '#ff9a62' : '#c97aff', 2, -1);
          if (m.hp <= 0) {
            rs.allyRecallAnims = rs.allyRecallAnims || {};
            rs.allyRecallAnims[m.uid] = { progress: 0, duration: 0.88, hpWait: 0.58, beamEmitted: false, done: false };
          }
        }
      }
    }

    const anyRaidKo = (rt.enemy && rt.enemy.hp <= 0) || !Astral.getRaidTeam().some(function (m) { return m && m.hp > 0; });
    rt.koWaitingHp = !!anyRaidKo;
    rt.phase = 'raid_recover';
    rt.phaseTimer = anyRaidKo ? 0.64 : 0.28;
    if (Astral.refreshHud) Astral.refreshHud();
  }

  function onRaidBossDefeated() {
    const rt = Astral.runtime;
    const rs = rt.raidState;
    if (!rt.enemy || !rs) return;
    const bId = rt.enemy.speciesId;
    const bLv = rt.enemy.level || 100;
    const bName = (Astral.getSpecies(bId) || {}).name || 'Boss';
    const linkedCap = Astral.getLevelCap('w01_azure');
    Astral.getRaidTeam().forEach(function (m) {
      if (m.hp <= 0) return;
      const gain = Astral.calcGen9ExpGain(bId, bLv, m, true, false);
      Astral.addExpToMaiden(m, gain, false, linkedCap);
    });
    const coins = Math.round(3500 * (Astral.isBuffActive('soda') ? 1.35 : 1));
    if (Astral.addCoinsToLinkedPool) Astral.addCoinsToLinkedPool(coins);
    else Astral.state.coins += coins;
    if (rs.config && rs.config.sourceRegionId === 'sp_mirror_sanctum') {
      Astral.state.clearedChapters.sp_mirror_sanctum = true;
      const spProg = Astral.getRegionProgress('sp_mirror_sanctum');
      if (spProg) spProg.bossDefeated = true;
      Astral.saveGame();
    }
    // 严格引用神话基础捕获率 1%（且受全局最高捕获率约束）
    const raidRate = Math.min((Astral.CONFIG && Astral.CONFIG.MAX_CAPTURE_RATE) || 0.60, (Astral.RARITY_META[6] && Astral.RARITY_META[6].catchBase) || 0.01);
    const success = rt.forceRaidCatch ? true : (Math.random() < raidRate);
    rt.forceRaidCatch = false;
    rt.captureState = { progress: 0, success: success, resolved: false, emittedBurst: false, particleAcc: 0 };
    rt.phase = 'raid_capture';
    rt.phaseTimer = 1.42;
    Astral.pushLog('击败 Lv.' + bLv + ' ' + bName + '（星币 +' + coins.toLocaleString() + '）！展开星穹契约…', 'boss');
    if (Astral.refreshHud) Astral.refreshHud();
  }

  function stepRaidSimulation(sDt, rawDt) {
    const rt = Astral.runtime;
    const rs = rt.raidState;
    if (!rs) return;
    ensureRaidAllyMaps(rs);

    // 推进共斗中阵亡队友的扣血等待 → 失力下沉 → 星光收回动画
    const recDt = rawDt * Math.min(1.5, rt.speedMult || 1);
    let hasPendingAllDeadRecall = false;
    if (rs.allyRecallAnims) {
      const ran = Astral.Stage && Astral.Stage.getRaidAnchors ? Astral.Stage.getRaidAnchors() : null;
      Astral.getRaidTeam().forEach(function (m, idx) {
        const rec = m && rs.allyRecallAnims[m.uid];
        if (!rec || rec.done) return;
        hasPendingAllDeadRecall = true;
        if (rec.hpWait > 0) {
          rec.hpWait = Math.max(0, rec.hpWait - rawDt * Math.min(1.2, rt.speedMult || 1));
          return;
        }
        rec.progress = Math.min(1, rec.progress + recDt / rec.duration);
        if (rec.progress >= 0.34 && !rec.beamEmitted) {
          rec.beamEmitted = true;
          const slot = ran && ran.allySlots && ran.allySlots[idx];
          if (slot && Astral.Stage && Astral.Stage.emitRaidAllyRecallFx) {
            Astral.Stage.emitRaidAllyRecallFx(slot.x, slot.footY);
          }
        }
        if (rec.progress >= 1) rec.done = true;
      });
    }

    if (rt.phase === 'raid_intro') {
      rt.phaseTimer -= sDt;
      if (rt.phaseTimer <= 0) {
        if (!rt.enemy) rt.enemy = spawnRaidBoss(rs.config);
        rt.phase = 'raid_atb';
      }
    } else if (rt.phase === 'raid_atb') {
      if (!rt.enemy || rt.enemy.hp <= 0) { onRaidBossDefeated(); return; }
      const rTeam = Astral.getRaidTeam();
      const aliveIdxs = [];
      for (let i = 0; i < rTeam.length; i++) {
        if (rTeam[i] && rTeam[i].hp > 0) aliveIdxs.push(i);
      }
      if (aliveIdxs.length === 0) {
        restartRaidAttempt('全员力竭，已满状态重整', true);
        return;
      }

      const bSpe = Math.max(5, rt.enemy.stats.spe * (rt.enemy.status === 'para' ? 0.5 : 1));
      let speSum = bSpe;
      const allyStats = {};
      aliveIdxs.forEach(function (idx) {
        const m = rTeam[idx];
        const st = Astral.getMaidenStats(m);
        const sp = Math.max(5, st.spe * (m.status === 'para' ? 0.5 : 1));
        allyStats[idx] = { st: st, spe: sp };
        speSum += sp;
      });
      const refSpe = Math.max(10, speSum / (aliveIdxs.length + 1));
      const clamp = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };

      aliveIdxs.forEach(function (idx) {
        const m = rTeam[idx];
        const rate = 68 * clamp(Math.pow(allyStats[idx].spe / refSpe, 0.72), 0.52, 1.56);
        rs.allyAtb[m.uid] = (rs.allyAtb[m.uid] || 0) + rate * sDt;
        if (rt.consecutiveSide === 'player' && rt.consecutiveCount >= 3 && rs.allyAtb[m.uid] > 99.5) {
          rs.allyAtb[m.uid] = 99.5;
        }
      });

      const bossRate = 155 * clamp(Math.pow(bSpe / refSpe, 0.72), 0.52, 1.56);
      rs.bossAtb = (rs.bossAtb || 0) + bossRate * sDt;
      if (rt.consecutiveSide === 'enemy' && rt.consecutiveCount >= 3 && rs.bossAtb > 99.5) {
        rs.bossAtb = 99.5;
      }

      // 选择行动者
      let bestAllyIdx = -1;
      let bestAllyAtb = 99.999;
      aliveIdxs.forEach(function (idx) {
        const m = rTeam[idx];
        const val = rs.allyAtb[m.uid] || 0;
        if (val >= 100 && val > bestAllyAtb) {
          bestAllyAtb = val;
          bestAllyIdx = idx;
        }
      });
      const bossReady = rs.bossAtb >= 100;
      if (bestAllyIdx >= 0 || bossReady) {
        let pickSide;
        if (bestAllyIdx >= 0 && bossReady) {
          pickSide = allyStats[bestAllyIdx].spe >= bSpe ? 'player' : 'enemy';
        } else {
          pickSide = bestAllyIdx >= 0 ? 'player' : 'enemy';
        }

        if (rt.consecutiveSide === pickSide) rt.consecutiveCount += 1;
        else { rt.consecutiveSide = pickSide; rt.consecutiveCount = 1; }

        if (pickSide === 'player') {
          const m = rTeam[bestAllyIdx];
          rs.allyAtb[m.uid] = 0;
          const pSp = Astral.getSpecies(m.speciesId);
          const eSp = Astral.getSpecies(rt.enemy.speciesId);
          const pick = Astral.pickBestMove({
            attackerSpecies: pSp, defenderSpecies: eSp,
            attackerLevel: m.level, attackerStats: allyStats[bestAllyIdx].st, defenderStats: rt.enemy.stats,
            attackerStatus: m.status, weather: rt.weather, preferredMoveId: m.lockedMoveId
          });
          const res = Astral.calculateDamage({
            attackerSpecies: pSp, defenderSpecies: eSp,
            attackerLevel: m.level, attackerStats: allyStats[bestAllyIdx].st, defenderStats: rt.enemy.stats,
            attackerStatus: m.status, move: pick.move, weather: rt.weather
          });
          rs.pendingSide = 'player';
          rs.pendingAllyIdx = bestAllyIdx;
          rs.pendingTargets = [];
          rs.pendingMove = pick.move;
          rs.pendingResults = [res];
          rs.isBossAoe = false;
        } else {
          rs.bossAtb = 0;
          const bSp = Astral.getSpecies(rt.enemy.speciesId);
          const doAoe = aliveIdxs.length >= 2 && Math.random() < 0.38;
          if (doAoe) {
            const aoePool = (rs.config && Array.isArray(rs.config.aoeMoves) && rs.config.aoeMoves.length)
              ? rs.config.aoeMoves
              : ['starlight_nova', 'dazzling_gleam'];
            const mvId = aoePool[Math.floor(Math.random() * aoePool.length)];
            const mvDef = (Astral.MOVE_POOL && (Astral.MOVE_POOL[mvId] || Astral.MOVE_POOL.dazzling_gleam)) || Astral.STRUGGLE_MOVE;
            const mv = Object.assign({ id: mvId }, mvDef);
            rs.pendingSide = 'enemy';
            rs.pendingAllyIdx = -1;
            rs.pendingTargets = aliveIdxs.slice();
            rs.pendingMove = mv;
            rs.isBossAoe = true;
            rs.pendingResults = rs.pendingTargets.map(function (tIdx) {
              const tm = rTeam[tIdx];
              return Astral.calculateDamage({
                attackerSpecies: bSp, defenderSpecies: Astral.getSpecies(tm.speciesId),
                attackerLevel: 100, attackerStats: rt.enemy.stats, defenderStats: allyStats[tIdx].st,
                attackerStatus: rt.enemy.status, move: mv, weather: rt.weather
              });
            });
          } else {
            const tIdx = aliveIdxs[Math.floor(Math.random() * aliveIdxs.length)];
            const tm = rTeam[tIdx];
            const dSp = Astral.getSpecies(tm.speciesId);
            const pick = Astral.pickBestMove({
              attackerSpecies: bSp, defenderSpecies: dSp,
              attackerLevel: 100, attackerStats: rt.enemy.stats, defenderStats: allyStats[tIdx].st,
              attackerStatus: rt.enemy.status, weather: rt.weather, preferredMoveId: null
            });
            const res = Astral.calculateDamage({
              attackerSpecies: bSp, defenderSpecies: dSp,
              attackerLevel: 100, attackerStats: rt.enemy.stats, defenderStats: allyStats[tIdx].st,
              attackerStatus: rt.enemy.status, move: pick.move, weather: rt.weather
            });
            rs.pendingSide = 'enemy';
            rs.pendingAllyIdx = -1;
            rs.pendingTargets = [tIdx];
            rs.pendingMove = pick.move;
            rs.isBossAoe = false;
            rs.pendingResults = [res];
          }
        }
        rt.phase = 'raid_windup';
        rt.phaseTimer = 0.18;
      }
    } else if (rt.phase === 'raid_windup') {
      rt.phaseTimer -= sDt;
      if (rt.phaseTimer <= 0) executeRaidStrike();
    } else if (rt.phase === 'raid_recover') {
      const rRecDt = rt.koWaitingHp ? (rawDt * Math.min(1.2, rt.speedMult || 1)) : sDt;
      rt.phaseTimer -= rRecDt;
      if (rt.phaseTimer <= 0) {
        if (!rt.enemy || rt.enemy.hp <= 0) {
          rt.koWaitingHp = false;
          onRaidBossDefeated();
        } else if (!Astral.getRaidTeam().some(function (m) { return m && m.hp > 0; })) {
          if (hasPendingAllDeadRecall) return;
          rt.koWaitingHp = false;
          restartRaidAttempt('全员力竭，已满状态重整', true);
        } else {
          rt.koWaitingHp = false;
          rt.phase = 'raid_atb';
        }
      }
    } else if (rt.phase === 'raid_capture') {
      if (rt.captureState) rt.captureState.progress = Math.min(1, rt.captureState.progress + sDt / 1.35);
      rt.phaseTimer -= sDt;
      if (rt.phaseTimer <= 0 && rt.captureState && !rt.captureState.resolved) {
        rt.captureState.resolved = true;
        const capId = rt.enemy ? rt.enemy.speciesId : 9001;
        const capLv = rt.enemy ? (rt.enemy.level || 100) : 100;
        const capName = (Astral.getSpecies(capId) || {}).name || 'Boss';
        if (rt.captureState.success && rt.enemy) {
          const attempts = rs.attempts;
          if (Astral.addMaidenToLinkedPool) Astral.addMaidenToLinkedPool(capId, capLv, rt.enemy.isShiny, false);
          else Astral.tryCaptureAndAdd(capId, capLv, rt.enemy.isShiny, false);
          if (Astral.toast) Astral.toast('✦ 成功捕捉 Lv.' + capLv + ' ' + capName + '！（共历经 ' + attempts + ' 次挑战）正在返回最新海域', 'ok');
          Astral.pushLog('成功收服 Lv.' + capLv + ' ' + capName + '（共挑战 ' + attempts + ' 次），返回最新海域巡航', 'contract');
          Astral.exitYuanshenRaid(true);
        } else {
          restartRaidAttempt(capName + '挣脱了星穹契约（第 ' + rs.attempts + ' 次）', false);
        }
      }
    }
  }

  function stepSimulation(dt) {
    const rt = Astral.runtime;
    if (!Astral.state.started) return;
    // 全队力竭返回起点像素风过场（独立实时推进，避免暂停或倍速导致黑屏卡住/过快）
    if (rt.phase === 'wipeout_transition' && rt.wipeoutAnim) {
      const anim = rt.wipeoutAnim;
      const wDt = Math.min(0.05, dt) * Math.min(1.25, Math.max(1, (rt.speedMult || 1) * 0.5));
      anim.elapsed += wDt;
      if (anim.elapsed >= anim.closeDur && !anim.swapped) {
        anim.swapped = true;
        applyWipeoutReset(anim);
      }
      if (anim.elapsed >= anim.closeDur + anim.holdDur + anim.openDur) {
        const wasGauntlet = !!anim.wasGauntlet;
        cancelWipeoutTransition();
        if (wasGauntlet) {
          Astral.challengeRegionBoss(Astral.state.currentChapterId, true);
        } else {
          rt.phase = 'travel';
          rt.travelProgress = 0;
          if (Astral.refreshHud) Astral.refreshHud();
        }
      }
      return;
    }
    if (!Astral.state.settings.autoVoyage) return;
    const sDt = dt * (rt.speedMult || 1);
    if (rt.raidMode && rt.raidState) {
      stepRaidSimulation(sDt, dt);
      return;
    }
    if (!Astral.state.team || Astral.state.team.length === 0) return;

    // 推进收回/派出角色过渡动画（与主战斗阶段并行平滑运行）
    if (rt.switchAnim) {
      rt.switchAnim.progress += dt / 0.56;
      const hitAt = rt.switchAnim.hasRecall ? 0.48 : 0.24;
      if (rt.switchAnim.progress >= hitAt && !rt.switchAnim.burstEmitted) {
        rt.switchAnim.burstEmitted = true;
        if (Astral.Stage && Astral.Stage.emitSendOutBurst) {
          Astral.Stage.emitSendOutBurst(rt.switchAnim.side === 'player', rt.switchAnim.nextShiny);
        }
      }
      if (rt.switchAnim.progress >= 1) rt.switchAnim = null;
    }

    if (rt.phase === 'gauntlet_restart') {
      rt.phaseTimer -= sDt;
      if (rt.phaseTimer <= 0) {
        Astral.challengeRegionBoss(Astral.state.currentChapterId, true);
      }
    } else if (rt.phase === 'travel') {
      rt.travelProgress += sDt * 0.92;
      if (rt.travelProgress >= 1) {
        rt.travelProgress = 0;
        triggerExplorationStep();
      }
    } else if (rt.phase === 'center') {
      rt.phaseTimer -= sDt;
      if (rt.phaseTimer <= 0) resumeEndlessTravel();
    } else if (rt.phase === 'treasure' && rt.treasureState) {
      rt.treasureState.progress = Math.min(1, rt.treasureState.progress + sDt / 1.6);
      if (rt.treasureState.progress >= 0.46 && !rt.treasureState.opened) {
        rt.treasureState.opened = true;
        if (Astral.Stage && Astral.Stage.emitTreasureBurst) Astral.Stage.emitTreasureBurst();
      }
      rt.phaseTimer -= sDt;
      if (rt.phaseTimer <= 0) resumeEndlessTravel();
    } else if (rt.phase === 'zone_shift' && rt.zoneShiftState) {
      rt.zoneShiftState.progress = Math.min(1, rt.zoneShiftState.progress + sDt / 1.2);
      rt.phaseTimer -= sDt;
      if (rt.phaseTimer <= 0) resumeEndlessTravel();
    } else if (rt.phase === 'wild_appear' && rt.wildAppearState) {
      const dur = rt.wildAppearState.isShiny ? 1.15 : 0.72;
      rt.wildAppearState.progress = Math.min(1, rt.wildAppearState.progress + sDt / dur);
      if (rt.wildAppearState.progress >= 0.36 && !rt.wildAppearState.fxEmitted) {
        rt.wildAppearState.fxEmitted = true;
        if (Astral.Stage && Astral.Stage.emitWildAppearFx && rt.enemy) {
          const sp = Astral.getSpecies(rt.enemy.speciesId);
          Astral.Stage.emitWildAppearFx(!!rt.enemy.isShiny, sp.types && sp.types[0]);
        }
      }
      rt.phaseTimer -= sDt;
      if (rt.phaseTimer <= 0) {
        rt.wildAppearState = null;
        if (!ensureAliveIndex()) { handleTeamWipeout(); return; }
        rt.phase = 'atb_charge';
      }
    } else if (rt.phase === 'contractor_vs' && rt.vsSplashState) {
      // VS 亮相过场适当阻尼倍速，确保 3 倍速下仍清晰有张力
      const vsDt = dt * Math.min(1.5, rt.speedMult || 1);
      rt.vsSplashState.progress = Math.min(1, rt.vsSplashState.progress + vsDt / rt.vsSplashState.duration);
      if (Astral.updateVsSplash) Astral.updateVsSplash(rt.vsSplashState.progress);
      rt.phaseTimer -= vsDt;
      if (rt.phaseTimer <= 0) {
        if (Astral.hideVsSplash) Astral.hideVsSplash();
        rt.vsSplashState = null;
        if (Astral.state.settings.autoSwitch) autoDeployBestFighter(rt.enemy, true, '智能选人');
        triggerSwitchAnim('enemy', null, rt.enemy);
        rt.phase = 'encounter';
        rt.phaseTimer = 0.58;
        if (Astral.refreshHud) Astral.refreshHud();
      }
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
      const recDt = rt.koWaitingHp ? (dt * Math.min(1.2, rt.speedMult || 1)) : sDt;
      rt.phaseTimer -= recDt;
      if (rt.phaseTimer <= 0) {
        rt.koWaitingHp = false;
        const curP = Astral.state.team[rt.activeIndex];
        if (curP && curP.hp <= 0) {
          Astral.pushLog(Astral.formatMaidenName(curP.speciesId, curP.isShiny) + ' 失去战斗能力，收回休息', 'warn');
          startFaintRecall('player', curP.speciesId, curP.isShiny, 'player_faint');
          return;
        }
        if (!rt.enemy || rt.enemy.hp <= 0) {
          onEnemyDefeated();
          return;
        }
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
                const prev = Astral.state.team[rt.activeIndex];
                rt.activeIndex = safeIdx;
                resetAtbState(true, false);
                const next = Astral.state.team[safeIdx];
                triggerSwitchAnim('player', prev && prev.hp > 0 ? prev : null, next);
                Astral.pushLog('智能轮换：' + Astral.formatMaidenName(next.speciesId, next.isShiny) + ' 接替残血队友', 'contract');
                if (Astral.refreshHud) Astral.refreshHud();
              }
            }
          }
        }
        rt.phase = 'atb_charge';
      }
    } else if (rt.phase === 'faint_recall' && rt.faintRecallState) {
      const fr = rt.faintRecallState;
      const frDt = dt * Math.min(1.5, rt.speedMult || 1);
      fr.progress = Math.min(1, fr.progress + frDt / (fr.duration || 0.90));
      if (fr.progress >= 0.34 && !fr.beamEmitted) {
        fr.beamEmitted = true;
        if (Astral.Stage && Astral.Stage.emitDefeatRecallFx) {
          Astral.Stage.emitDefeatRecallFx(fr.side === 'player');
        }
        if (Astral.refreshHud) Astral.refreshHud();
      }
      if (fr.progress >= 1) {
        const doneType = fr.onDone;
        rt.faintRecallState = null;
        if (doneType === 'player_faint') {
          if (!ensureAliveIndex()) { handleTeamWipeout(); return; }
          const nextP = Astral.state.team[rt.activeIndex];
          if (!rt.switchAnim && nextP) triggerSwitchAnim('player', null, nextP);
          if (!rt.enemy || rt.enemy.hp <= 0) { onEnemyDefeated(); return; }
          rt.phase = 'encounter';
          rt.phaseTimer = 0.56;
          if (Astral.refreshHud) Astral.refreshHud();
        } else if (doneType === 'enemy_trainer_faint') {
          finishEnemyDefeated();
        } else {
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
          rt.enemy = null;
          rt.captureState = null;
          resumeEndlessTravel();
        } else if (rt.enemy) {
          Astral.pushLog(Astral.formatMaidenName(rt.enemy.speciesId, rt.enemy.isShiny) + ' 挣脱契约逃走了！', 'warn');
          rt.captureState = null;
          rt.escapeState = { progress: 0, burstEmitted: false, dustAcc: 0 };
          rt.phase = 'capture_escape';
          rt.phaseTimer = 0.86;
          if (Astral.refreshHud) Astral.refreshHud();
        } else {
          rt.enemy = null;
          rt.captureState = null;
          resumeEndlessTravel();
        }
      }
    } else if (rt.phase === 'capture_escape' && rt.escapeState) {
      rt.escapeState.progress = Math.min(1, rt.escapeState.progress + sDt / 0.82);
      if (!rt.escapeState.burstEmitted && rt.escapeState.progress >= 0.08) {
        rt.escapeState.burstEmitted = true;
        if (Astral.Stage && Astral.Stage.emitEscapeBurst) Astral.Stage.emitEscapeBurst();
      }
      rt.phaseTimer -= sDt;
      if (rt.phaseTimer <= 0) {
        rt.escapeState = null;
        rt.enemy = null;
        resumeEndlessTravel();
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
