// ============================================================================
// 《星海契约 · ASTRAL COVENANT》状态存储、经验成长、后宅AI与离线结算
// ============================================================================
(function () {
  const Astral = (window.Astral = window.Astral || {});
  const SAVE_KEY = Astral.CONFIG.SAVE_KEY;
  let isWiping = false;

  Astral.runtime = {
    activeTab: 'voyage',
    selectedWorldId: 'w01_azure',
    codexCollapsed: { w02_clockwork: true, w03_skysea: true, w04_cyber: true },
    archiveCollapsed: false,
    forceNextShiny: false,
    phase: 'travel', // travel | encounter | windup | strike | recover | capture | boss_intro | center | mystery | wipeout
    phaseTimer: 0,
    travelProgress: 0,
    speedMult: 1,
    activeIndex: 0,
    manualLockEnemy: null,
    enemy: null,
    bossQueue: [],
    currentTrainer: null,
    trainerSlots: [],
    trainerIndex: 0,
    currentNode: null,
    routeNodes: [],
    routeIndex: 0,
    pendingMove: null,
    pendingAttacker: null,
    pendingResult: null,
    captureState: null,
    mysteryState: null,
    weather: 'clear',
    playerLagHp: 100,
    enemyLagHp: 100,
    playerAtb: 0,
    enemyAtb: 0,
    consecutiveSide: null,
    consecutiveCount: 0,
    dormActors: [],
    dormEmotes: [],
    logHistory: [],
    tickerLines: ['准备启航，探索 W-01 苍蓝星海…', '', '', '']
  };

  function createDefaultState() {
    return {
      started: false,
      contractor: { name: '星海旅人', gender: 'male' },
      coins: 3000,
      currentChapterId: 'ch1',
      crystals: {},
      clearedChapters: {},
      loopQueue: [],
      team: [],
      archive: [],
      nextUid: 1,
      pokedex: {},
      pokedexShiny: {},
      elixirs: { elixir_s: 2, elixir_m: 0, elixir_l: 0 },
      sweets: { nectar: 1, milktea: 1, soda: 0, blacktea: 0, macaron: 0 },
      activeBuffs: {},
      dorm: {
        unlocked: 1,
        slots: [
          { uid: null, steps: 0 },
          { uid: null, steps: 0 },
          { uid: null, steps: 0 },
          { uid: null, steps: 0 }
        ]
      },
      settings: {
        autoVoyage: true,
        autoAdvance: true,
        autoLoop: false,
        autoSwitch: true,
        newCodexPopup: true,
        keepDup: false
      },
      lastSaveAt: Date.now()
    };
  }

  Astral.state = createDefaultState();

  Astral.saveGame = function () {
    if (isWiping) return;
    Astral.state.lastSaveAt = Date.now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(Astral.state)); } catch (e) {}
  };

  Astral.wipeSave = function () {
    isWiping = true;
    window.removeEventListener('beforeunload', Astral.saveGame);
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    location.reload();
  };

  Astral.loadGame = function () {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      const base = createDefaultState();
      Astral.state = Object.assign(base, data);
      Astral.state.contractor = Object.assign(base.contractor, data.contractor || {});
      Astral.state.elixirs = Object.assign(base.elixirs, data.elixirs || {});
      Astral.state.sweets = Object.assign(base.sweets, data.sweets || {});
      Astral.state.settings = Object.assign(base.settings, data.settings || {});
      if (!Astral.state.dorm || !Array.isArray(Astral.state.dorm.slots)) Astral.state.dorm = base.dorm;
      while (Astral.state.dorm.slots.length < 4) Astral.state.dorm.slots.push({ uid: null, steps: 0 });
      Astral.reconcileDormActors();
      return true;
    } catch (e) {
      return false;
    }
  };

  Astral.exportSaveJson = function () {
    Astral.saveGame();
    return JSON.stringify(Astral.state, null, 2);
  };

  Astral.importSaveJson = function (jsonText) {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.team)) {
        return { ok: false, msg: '存档格式无效' };
      }
      localStorage.setItem(SAVE_KEY, JSON.stringify(parsed));
      isWiping = true;
      window.removeEventListener('beforeunload', Astral.saveGame);
      location.reload();
      return { ok: true };
    } catch (e) {
      return { ok: false, msg: 'JSON 解析失败' };
    }
  };

  Astral.getCrystalCount = function () {
    let c = 0;
    Astral.MAIN_CRYSTAL_IDS.forEach(function (id) { if (Astral.state.crystals[id]) c++; });
    return c;
  };

  Astral.getLevelCap = function () {
    const idx = Math.min(Astral.CRYSTAL_LEVEL_CAPS.length - 1, Astral.getCrystalCount());
    return Astral.CRYSTAL_LEVEL_CAPS[idx];
  };

  Astral.isChapterUnlocked = function (ch) {
    if (!ch || !ch.unlockReq) return true;
    return !!(Astral.state.crystals[ch.unlockReq] || Astral.state.clearedChapters[ch.unlockReq]);
  };

  Astral.getMaidenStats = function (m) {
    const sp = Astral.getSpecies(m.speciesId);
    const eff = Astral.getEffectiveBaseStats(sp, !!m.isShiny);
    return Astral.computeOfficialStats(eff, m.level, 1.0);
  };

  Astral.createMaiden = function (speciesId, level, isShiny, isPartner) {
    const sp = Astral.getSpecies(speciesId);
    const lv = Math.max(1, Math.min(100, level || 1));
    const m = {
      uid: Astral.state.nextUid++,
      speciesId: sp.id,
      level: lv,
      exp: 0,
      isShiny: !!isShiny,
      isPartner: !!isPartner,
      lockedMoveId: null,
      status: null,
      hp: 10
    };
    m.hp = Astral.getMaidenStats(m).maxHp;
    return m;
  };

  Astral.getAllOwned = function () {
    return Astral.state.team.concat(Astral.state.archive);
  };

  Astral.findOwnedByUid = function (uid) {
    return Astral.getAllOwned().find(function (m) { return m.uid === uid; }) || null;
  };

  Astral.isInDorm = function (uid) {
    return Astral.state.dorm.slots.some(function (s) { return s.uid === uid; });
  };

  Astral.markCodexCaught = function (speciesId, isShiny, silent) {
    const wasCaught = !!Astral.state.pokedex[speciesId];
    Astral.state.pokedex[speciesId] = true;
    if (isShiny) Astral.state.pokedexShiny[speciesId] = true;
    if (!wasCaught && !silent && Astral.state.settings.newCodexPopup && Astral.showNewCodexPopup) {
      const anyModalOpen = document.querySelector('.modal-backdrop:not(.hidden)');
      if (Astral.runtime.activeTab === 'voyage' && !anyModalOpen) {
        Astral.showNewCodexPopup(speciesId, isShiny);
      } else {
        Astral.pushLog('图鉴新收录：' + (isShiny ? '星辉 · ' : '') + Astral.getSpecies(speciesId).name, 'contract');
      }
    }
    return !wasCaught;
  };

  Astral.pushLog = function (msg, tag) {
    const now = new Date();
    const t = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    const clean = String(msg || '').replace(/^[\s⛵⚓🎁⚔️🏆⚠✨👑🍵✦]+/, '').trim();
    Astral.runtime.logHistory.unshift({ time: t, text: clean, tag: tag || 'info' });
    if (Astral.runtime.logHistory.length > Astral.CONFIG.LOG_HISTORY_MAX) Astral.runtime.logHistory.pop();
    Astral.runtime.tickerLines.unshift(clean);
    if (Astral.runtime.tickerLines.length > 4) Astral.runtime.tickerLines.length = 4;
    if (Astral.refreshTicker) Astral.refreshTicker();
  };

  // 同队同名同态限 1 位（常规与星辉异化分别算）
  Astral.hasSameKeyInTeam = function (speciesId, isShiny, ignoreUid) {
    const key = speciesId + '_' + (isShiny ? '1' : '0');
    return Astral.state.team.some(function (m) {
      if (ignoreUid && m.uid === ignoreUid) return false;
      return (m.speciesId + '_' + (m.isShiny ? '1' : '0')) === key;
    });
  };

  Astral.getFamilyOwnedCount = function (familyId) {
    return Astral.getAllOwned().filter(function (m) {
      return Astral.getSpecies(m.speciesId).familyId === familyId;
    }).length;
  };

  Astral.getFamilyCap = function (familyId) {
    const size = Astral.getFamilyChain(familyId).length;
    return size + 1 + (Astral.state.settings.keepDup ? 1 : 0);
  };

  Astral.convertExcessToFamilyExp = function (speciesId, mult, silent) {
    const sp = Astral.getSpecies(speciesId);
    const amount = Math.max(80, Math.round((sp.baseExp || 120) * (mult || 1.2) * 1.8));
    Astral.getAllOwned().forEach(function (m) {
      if (Astral.getSpecies(m.speciesId).familyId === sp.familyId) {
        Astral.addExpToMaiden(m, amount, silent);
      }
    });
    return amount;
  };

  Astral.tryCaptureAndAdd = function (speciesId, level, isShiny, silent) {
    const sp = Astral.getSpecies(speciesId);
    Astral.markCodexCaught(speciesId, isShiny, silent);
    const cap = Astral.getFamilyCap(sp.familyId);
    const owned = Astral.getFamilyOwnedCount(sp.familyId);
    if (owned >= cap) {
      const exp = Astral.convertExcessToFamilyExp(speciesId, 1.4, silent);
      if (!silent) Astral.pushLog(sp.name + ' 超出家族上限，已转化为同家族 +' + exp + ' 经验', 'loot');
      return { added: false, convertedExp: exp };
    }
    const m = Astral.createMaiden(speciesId, level, isShiny, false);
    if (Astral.state.team.length < Astral.CONFIG.MAX_TEAM_SIZE && !Astral.hasSameKeyInTeam(speciesId, isShiny, null)) {
      Astral.state.team.push(m);
      if (!silent) Astral.pushLog('契约缔结：' + (isShiny ? '星辉 · ' : '') + sp.name + ' 已加入出战编队', 'contract');
    } else {
      Astral.state.archive.push(m);
      if (!silent) Astral.pushLog('契约缔结：' + (isShiny ? '星辉 · ' : '') + sp.name + ' 已归档入库', 'contract');
    }
    return { added: true, maiden: m };
  };

  Astral.healAllTeam = function () {
    Astral.state.team.forEach(function (m) {
      const st = Astral.getMaidenStats(m);
      m.hp = st.maxHp;
      m.status = null;
    });
  };

  // 第九世代单次战斗经验计算（无未进化额外加成）
  Astral.calcGen9ExpGain = function (defSpeciesId, defLevel, participant, isTrainer, isSharedSub) {
    const baseExp = Astral.SPECIES_BASE_EXP[defSpeciesId] || 120;
    const lp = Math.max(1, participant.level || 1);
    const l = Math.max(1, defLevel || 1);
    let exp = (baseExp * l) / 5;
    if (isSharedSub) exp *= 0.5;
    const scale = Math.pow((2 * l + 10) / (l + lp + 10), 2.5);
    exp = Math.floor(exp * scale) + 1;
    if (isTrainer) exp = Math.floor(exp * 1.5);
    if (participant.isPartner) exp = Math.floor(exp * (4915 / 4096));
    if (Astral.isBuffActive('milktea')) exp = Math.floor(exp * 1.3);
    return Math.max(1, exp);
  };

  Astral.addExpToMaiden = function (m, amount, silent) {
    if (!m || amount <= 0) return;
    const cap = Astral.getLevelCap();
    if (m.level >= cap || m.level >= 100) return;
    m.exp = (m.exp || 0) + amount;
    let evolvedName = null;
    while (m.level < cap && m.level < 100) {
      const need = Astral.getExpToNextLevel(m.level, m.speciesId);
      if (m.exp < need) break;
      m.exp -= need;
      m.level += 1;
      const st = Astral.getMaidenStats(m);
      m.hp = Math.min(st.maxHp, m.hp + Math.max(2, Math.round(st.maxHp * 0.08)));
      // 检查形态蜕变
      const sp = Astral.getSpecies(m.speciesId);
      if (sp.evolveReq && sp.evolveTo && m.level >= sp.evolveReq) {
        const nextSp = Astral.getSpecies(sp.evolveTo);
        if (nextSp && nextSp.id === sp.evolveTo) {
          m.speciesId = nextSp.id;
          evolvedName = sp.name + ' → ' + nextSp.name;
          Astral.markCodexCaught(nextSp.id, m.isShiny, silent);
          const nst = Astral.getMaidenStats(m);
          m.hp = nst.maxHp;
        }
      }
    }
    if (m.level >= cap) m.exp = 0;
    if (evolvedName && !silent) {
      Astral.pushLog('形态蜕变：' + evolvedName, 'boss');
      if (Astral.toast) Astral.toast('形态蜕变：' + evolvedName, 'ok');
      if (Astral.Stage && Astral.Stage.emitSendOutBurst) Astral.Stage.emitSendOutBurst(true, m.isShiny);
    }
  };

  Astral.useElixir = function (uid, itemId) {
    const m = Astral.findOwnedByUid(uid);
    const item = Astral.ELIXIR_ITEMS[itemId];
    if (!m || !item) return { ok: false, msg: '无效目标或道具' };
    if ((Astral.state.elixirs[itemId] || 0) <= 0) return { ok: false, msg: '道具数量不足' };
    if (m.level >= Astral.getLevelCap()) return { ok: false, msg: '已达当前结晶等级上限 Lv.' + Astral.getLevelCap() };
    Astral.state.elixirs[itemId] -= 1;
    Astral.addExpToMaiden(m, item.exp, false);
    Astral.saveGame();
    return { ok: true, msg: '已注入 +' + item.exp.toLocaleString() + ' 经验' };
  };

  // 增益茶点
  Astral.isBuffActive = function (id) {
    const expAt = Astral.state.activeBuffs[id] || 0;
    return expAt > Date.now();
  };

  Astral.useSweet = function (id) {
    const sw = Astral.BUFF_SWEETS[id];
    if (!sw) return { ok: false, msg: '未知茶点' };
    if ((Astral.state.sweets[id] || 0) <= 0) return { ok: false, msg: '数量不足' };
    Astral.state.sweets[id] -= 1;
    const base = Math.max(Date.now(), Astral.state.activeBuffs[id] || 0);
    Astral.state.activeBuffs[id] = base + sw.dur * 1000;
    Astral.saveGame();
    Astral.pushLog('享用了 ' + sw.name + '，增益已激活', 'heal');
    return { ok: true };
  };

  Astral.buyShopItem = function (kind, id) {
    if (kind === 'elixir') {
      const it = Astral.ELIXIR_ITEMS[id];
      if (!it) return { ok: false, msg: '未知道具' };
      if (Astral.getCrystalCount() < it.crystalReq) return { ok: false, msg: '需要 ' + it.crystalReq + ' 枚主线结晶' };
      if (Astral.state.coins < it.price) return { ok: false, msg: '星币不足' };
      Astral.state.coins -= it.price;
      Astral.state.elixirs[id] = (Astral.state.elixirs[id] || 0) + 1;
    } else if (kind === 'sweet') {
      const it = Astral.BUFF_SWEETS[id];
      const price = 2800;
      if (!it || Astral.state.coins < price) return { ok: false, msg: '星币不足' };
      Astral.state.coins -= price;
      Astral.state.sweets[id] = (Astral.state.sweets[id] || 0) + 1;
    }
    Astral.saveGame();
    return { ok: true };
  };

  // ---------------- 编队拖拽与调序 ----------------
  Astral.swapTeamSlots = function (idxA, idxB) {
    const t = Astral.state.team;
    if (idxA < 0 || idxB < 0 || idxA >= t.length || idxB >= t.length || idxA === idxB) return false;
    const tmp = t[idxA];
    t[idxA] = t[idxB];
    t[idxB] = tmp;
    Astral.saveGame();
    return true;
  };

  Astral.deployFromArchive = function (uid, targetSlotIdx) {
    const aIdx = Astral.state.archive.findIndex(function (m) { return m.uid === uid; });
    if (aIdx < 0) return { ok: false, msg: '不在档案库中' };
    const m = Astral.state.archive[aIdx];
    const replacing = (targetSlotIdx !== undefined && targetSlotIdx >= 0 && targetSlotIdx < Astral.state.team.length)
      ? Astral.state.team[targetSlotIdx] : null;
    if (Astral.hasSameKeyInTeam(m.speciesId, m.isShiny, replacing ? replacing.uid : null)) {
      return { ok: false, msg: '同队已有同名同态少女' };
    }
    if (replacing) {
      Astral.state.archive[aIdx] = replacing;
      Astral.state.team[targetSlotIdx] = m;
    } else if (Astral.state.team.length < Astral.CONFIG.MAX_TEAM_SIZE) {
      Astral.state.archive.splice(aIdx, 1);
      Astral.state.team.push(m);
    } else {
      return { ok: false, msg: '编队已满（请拖到某个槽位替换）' };
    }
    Astral.saveGame();
    return { ok: true };
  };

  Astral.removeFromTeamToArchive = function (uid) {
    if (Astral.state.team.length <= 1) return { ok: false, msg: '编队至少保留 1 位少女' };
    const idx = Astral.state.team.findIndex(function (m) { return m.uid === uid; });
    if (idx < 0) return { ok: false, msg: '不在出战编队中' };
    const [m] = Astral.state.team.splice(idx, 1);
    Astral.state.archive.push(m);
    if (Astral.runtime.activeIndex >= Astral.state.team.length) Astral.runtime.activeIndex = 0;
    Astral.saveGame();
    return { ok: true };
  };

  // ---------------- 星海后宅（4 空位 + 漫步 AI + 25 步共鸣唤醒 + 家族共享经验） ----------------
  Astral.unlockDormSlot = function (slotIdx) {
    if (slotIdx !== Astral.state.dorm.unlocked) return { ok: false, msg: '请按顺序解锁' };
    const cost = Astral.DORM_SLOT_COSTS[slotIdx] || 0;
    if (Astral.state.coins < cost) return { ok: false, msg: '星币不足，需要 ' + cost.toLocaleString() };
    Astral.state.coins -= cost;
    Astral.state.dorm.unlocked += 1;
    Astral.saveGame();
    return { ok: true };
  };

  Astral.assignDormSlot = function (slotIdx, uid) {
    if (slotIdx < 0 || slotIdx >= Astral.state.dorm.unlocked) return { ok: false, msg: '空位未解锁' };
    if (uid && !Astral.findOwnedByUid(uid)) return { ok: false, msg: '少女不存在' };
    if (uid && Astral.isInDorm(uid)) return { ok: false, msg: '已在后宅其他空位中' };
    Astral.state.dorm.slots[slotIdx] = { uid: uid || null, steps: 0 };
    Astral.reconcileDormActors();
    Astral.saveGame();
    return { ok: true };
  };

  Astral.swapDormSlots = function (idxA, idxB) {
    if (idxA < 0 || idxB < 0 || idxA >= Astral.state.dorm.unlocked || idxB >= Astral.state.dorm.unlocked || idxA === idxB) {
      return { ok: false, msg: '无法交换未解锁空位' };
    }
    const tmp = Astral.state.dorm.slots[idxA];
    Astral.state.dorm.slots[idxA] = Astral.state.dorm.slots[idxB];
    Astral.state.dorm.slots[idxB] = tmp;
    Astral.reconcileDormActors();
    Astral.saveGame();
    return { ok: true };
  };

  Astral.assignFirstFreeDormSlot = function (uid) {
    for (let i = 0; i < Astral.state.dorm.unlocked; i++) {
      const s = Astral.state.dorm.slots[i];
      if (!s || !s.uid) return Astral.assignDormSlot(i, uid);
    }
    return { ok: false, msg: '已解锁露台空位已满，请拖到具体槽位替换或先解锁新空位' };
  };

  Astral.reconcileDormActors = function () {
    const existing = {};
    Astral.runtime.dormActors.forEach(function (a) { existing[a.slotIdx] = a; });
    const next = [];
    for (let i = 0; i < 4; i++) {
      const s = Astral.state.dorm.slots[i];
      if (!s || !s.uid) continue;
      const m = Astral.findOwnedByUid(s.uid);
      if (!m) { s.uid = null; continue; }
      if (existing[i] && existing[i].uid === s.uid) {
        next.push(existing[i]);
      } else {
        next.push({
          slotIdx: i, uid: s.uid,
          x: 140 + i * 118 + (Math.random() * 24 - 12),
          y: 168 + (i % 2) * 16,
          tx: 140 + i * 118,
          facing: i % 2 === 0 ? 1 : -1,
          walking: false,
          timer: 1.5 + Math.random() * 2.5
        });
      }
    }
    Astral.runtime.dormActors = next;
  };

  Astral.spawnDormEmote = function (slotIdx, text, color) {
    const actor = Astral.runtime.dormActors.find(function (a) { return a.slotIdx === slotIdx; });
    if (!actor) return;
    Astral.runtime.dormEmotes.push({ x: actor.x, y: actor.y - 54, text: text, color: color || '#5ce6ff', life: 1.8, maxLife: 1.8 });
  };

  Astral.tickDormStep = function (silent) {
    const need = Astral.CONFIG.DORM_CRYSTAL_STEPS || 25;
    let hatched = 0;
    for (let i = 0; i < Astral.state.dorm.unlocked; i++) {
      const s = Astral.state.dorm.slots[i];
      if (!s || !s.uid) continue;
      const m = Astral.findOwnedByUid(s.uid);
      if (!m) { s.uid = null; continue; }
      const sp = Astral.getSpecies(m.speciesId);
      const fam = Astral.getFamilyChain(sp.familyId);
      const baseExp = Math.max(24, Math.round(28 + m.level * 5));
      Astral.addExpToMaiden(m, baseExp, silent);
      Astral.getAllOwned().forEach(function (other) {
        if (other.uid !== m.uid && Astral.getSpecies(other.speciesId).familyId === sp.familyId) {
          Astral.addExpToMaiden(other, Math.max(12, Math.round(baseExp * 0.5)), silent);
        }
      });
      if (!silent && Astral.runtime.activeTab === 'dorm') Astral.spawnDormEmote(i, '+' + baseExp + ' EXP', '#5ce085');

      s.steps = (s.steps || 0) + 1;
      if (s.steps >= need) {
        s.steps = 0;
        const baseId = fam.length > 0 ? fam[0].id : sp.id;
        const shiny = Math.random() < (Astral.isBuffActive('macaron') ? 0.06 : 0.02);
        const res = Astral.tryCaptureAndAdd(baseId, 1, shiny, silent);
        hatched += 1;
        if (!silent && Astral.runtime.activeTab === 'dorm') {
          Astral.spawnDormEmote(i, res.added ? ('唤醒 ' + Astral.getSpecies(baseId).name) : '转为家族经验', '#f4d078');
        }
      }
    }
    return hatched;
  };
})();
