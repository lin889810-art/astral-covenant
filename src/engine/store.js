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
    codexCollapsed: { w03_clockwork: true, w04_skysea: true, w05_cyber: true },
    archiveCollapsed: false,
    forceNextShiny: false,
    raidMode: false,
    raidState: null,
    forceRaidCatch: false,
    phase: 'travel', // travel | encounter | windup | strike | recover | capture | boss_intro | center | mystery | wipeout | raid_intro | raid_atb | raid_windup | raid_recover | raid_capture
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
    zoneIndex: 0,
    zoneSteps: 0,
    isRegionTrial: false,
    trialRegionId: null,
    trialWaveIndex: 0,
    trialWaves: [],
    treasureState: null,
    zoneShiftState: null,
    wildAppearState: null,
    switchAnim: null,
    faintRecallState: null,
    koWaitingHp: false,
    escapeState: null,
    wipeoutAnim: null,
    vsSplashState: null,
    forceNextEvent: null,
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
      saveVersion: (Astral.CONFIG && Astral.CONFIG.SAVE_VERSION) || 3,
      started: false,
      contractor: { name: '星海旅人', gender: 'male', avatarId: '', appearanceId: '', frameId: 'frame_astral_gold', titleId: 'title_contractor' },
      coins: 3000,
      arcadeTokens: 0,
      lastRaidUids: [],
      arcadeStats: {
        slotSpins: 0,
        slotSpentCoins: 0,
        slotWonTokens: 0,
        slotJackpots: 0,
        pachinkoDrops: 0,
        pachinkoSpentTokens: 0,
        pachinkoWonTokens: 0,
        pachinkoBestHit: 0
      },
      currentChapterId: 'ch1',
      activePoolKey: 'linked',
      linkedWorlds: { w01_azure: true },
      worldPools: {},
      crystals: {},
      clearedChapters: {},
      eliteDefeated: {},
      claimedTitles: {},
      claimedEvents: {},
      starlightCharms: {},
      regionProgress: {},
      stepsSinceLastHeal: 0,
      loopQueue: [],
      team: [],
      archive: [],
      nextUid: 1,
      pokedex: {},
      pokedexSeen: {},
      pokedexShiny: {},
      pokedexCounts: {},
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
      const legacyKeys = (Astral.CONFIG && Astral.CONFIG.LEGACY_SAVE_KEYS) || [];
      legacyKeys.forEach(function (k) {
        if (k && k !== SAVE_KEY) { try { localStorage.removeItem(k); } catch (e) {} }
      });
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      const minVer = (Astral.CONFIG && Astral.CONFIG.SAVE_VERSION) || 3;
      if ((data.saveVersion || 0) < minVer) {
        try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
        return false;
      }
      const base = createDefaultState();
      Astral.state = Object.assign(base, data);
      Astral.state.saveVersion = minVer;
      Astral.state.contractor = Object.assign(base.contractor, data.contractor || {});
      Astral.ensureContractorCosmetics();
      Astral.state.elixirs = Object.assign(base.elixirs, data.elixirs || {});
      Astral.state.sweets = Object.assign(base.sweets, data.sweets || {});
      Astral.state.settings = Object.assign(base.settings, data.settings || {});
      if (typeof Astral.state.arcadeTokens !== 'number' || isNaN(Astral.state.arcadeTokens)) Astral.state.arcadeTokens = 0;
      Astral.state.arcadeStats = Object.assign(base.arcadeStats, data.arcadeStats || {});
      if (!Astral.state.regionProgress || typeof Astral.state.regionProgress !== 'object') Astral.state.regionProgress = {};
      if (!Astral.state.eliteDefeated || typeof Astral.state.eliteDefeated !== 'object') Astral.state.eliteDefeated = {};
      if (!Astral.state.claimedTitles || typeof Astral.state.claimedTitles !== 'object') Astral.state.claimedTitles = {};
      if (!Astral.state.claimedEvents || typeof Astral.state.claimedEvents !== 'object') Astral.state.claimedEvents = {};
      if (!Astral.state.starlightCharms || typeof Astral.state.starlightCharms !== 'object') Astral.state.starlightCharms = {};
      if (typeof Astral.state.stepsSinceLastHeal !== 'number' || isNaN(Astral.state.stepsSinceLastHeal) || Astral.state.stepsSinceLastHeal < 0) Astral.state.stepsSinceLastHeal = 0;
      if (!Astral.state.pokedex || typeof Astral.state.pokedex !== 'object') Astral.state.pokedex = {};
      if (!Astral.state.pokedexSeen || typeof Astral.state.pokedexSeen !== 'object') Astral.state.pokedexSeen = {};
      Object.keys(Astral.state.pokedex).forEach(function (id) {
        if (Astral.state.pokedex[id]) Astral.state.pokedexSeen[id] = true;
      });
      if (!Astral.state.pokedexCounts || typeof Astral.state.pokedexCounts !== 'object') Astral.state.pokedexCounts = {};
      if (!Astral.state.activePoolKey) Astral.state.activePoolKey = 'linked';
      if (!Astral.state.linkedWorlds || typeof Astral.state.linkedWorlds !== 'object') Astral.state.linkedWorlds = { w01_azure: true };
      Astral.state.linkedWorlds.w01_azure = true;
      if (!Astral.state.worldPools || typeof Astral.state.worldPools !== 'object') Astral.state.worldPools = {};
      if (!Astral.state.dorm || !Array.isArray(Astral.state.dorm.slots)) Astral.state.dorm = base.dorm;
      // 兼容旧存档：后宅现已全局通用，取各世界池中的最高解锁槽位数
      Object.keys(Astral.state.worldPools).forEach(function (pk) {
        const snap = Astral.state.worldPools[pk];
        if (snap && snap.dorm && typeof snap.dorm.unlocked === 'number') {
          Astral.state.dorm.unlocked = Math.max(Astral.state.dorm.unlocked || 1, snap.dorm.unlocked);
        }
      });
      if (!Array.isArray(Astral.state.lastRaidUids)) Astral.state.lastRaidUids = [];
      while (Astral.state.dorm.slots.length < 4) Astral.state.dorm.slots.push({ uid: null, steps: 0 });
      if (Astral.getMaidenStats) {
        const clampHp = function (arr) {
          if (!Array.isArray(arr)) return;
          arr.forEach(function (m) {
            if (!m) return;
            if (m.speciesId !== 9001 && m.lockedMoveId === 'starlight_nova') m.lockedMoveId = null;
            if (typeof m.hp !== 'number') return;
            const maxHp = Astral.getMaidenStats(m).maxHp;
            if (m.hp > maxHp) m.hp = maxHp;
          });
        };
        clampHp(Astral.state.team);
        clampHp(Astral.state.archive);
        Object.keys(Astral.state.worldPools).forEach(function (pk) {
          const snap = Astral.state.worldPools[pk];
          if (snap) {
            clampHp(snap.team);
            clampHp(snap.archive);
          }
        });
      }
      if (Astral.state.currentChapterId === 'sp_mirror_sanctum') {
        Astral.state.currentChapterId = 'ch_end_sea';
      }
      Astral.syncStarlightCharms(true);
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
      const minVer = (Astral.CONFIG && Astral.CONFIG.SAVE_VERSION) || 3;
      if ((parsed.saveVersion || 0) < minVer) {
        return { ok: false, msg: '该存档为旧版本数据，本次大更新已重置档位，请重新启航' };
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

  function clonePoolSnapshot(src) {
    return JSON.parse(JSON.stringify({
      coins: typeof src.coins === 'number' ? src.coins : 3000,
      arcadeTokens: typeof src.arcadeTokens === 'number' ? src.arcadeTokens : 0,
      elixirs: src.elixirs || { elixir_s: 2, elixir_m: 0, elixir_l: 0 },
      sweets: src.sweets || { nectar: 1, milktea: 1, soda: 0, blacktea: 0, macaron: 0 },
      activeBuffs: src.activeBuffs || {},
      team: Array.isArray(src.team) ? src.team : [],
      archive: Array.isArray(src.archive) ? src.archive : []
    }));
  }

  function createFreshIsolatedPool() {
    return {
      coins: 3000,
      arcadeTokens: 0,
      elixirs: { elixir_s: 2, elixir_m: 0, elixir_l: 0 },
      sweets: { nectar: 1, milktea: 1, soda: 0, blacktea: 0, macaron: 0 },
      activeBuffs: {},
      team: [],
      archive: []
    };
  }

  Astral.getWorldDef = function (worldId) {
    const id = worldId || 'w01_azure';
    return (Astral.MULTIVERSE_WORLDS || []).find(function (w) { return w.id === id; }) || Astral.MULTIVERSE_WORLDS[0];
  };

  Astral.getCurrentWorldId = function () {
    const ch = Astral.getChapterById ? Astral.getChapterById(Astral.state.currentChapterId || 'ch1') : null;
    return (ch && ch.worldId) || 'w01_azure';
  };

  Astral.isWorldUnlocked = function (worldId) {
    const w = Astral.getWorldDef(worldId);
    if (!w || !w.unlocked) return false;
    if (!w.unlockReq) return true;
    return !!(Astral.state.crystals[w.unlockReq] || Astral.state.clearedChapters[w.unlockReq]);
  };

  Astral.isWorldLinked = function (worldId) {
    const wid = worldId || 'w01_azure';
    if (wid === 'w01_azure') return true;
    if (!Astral.state.linkedWorlds || typeof Astral.state.linkedWorlds !== 'object') {
      Astral.state.linkedWorlds = { w01_azure: true };
    }
    return !!Astral.state.linkedWorlds[wid];
  };

  Astral.getPoolKeyForWorld = function (worldId) {
    const wid = worldId || 'w01_azure';
    return Astral.isWorldLinked(wid) ? 'linked' : wid;
  };

  Astral.isWorldPoolInitialized = function (worldId) {
    const wid = worldId || 'w01_azure';
    if (Astral.isWorldLinked(wid)) return true;
    const key = Astral.getPoolKeyForWorld(wid);
    if ((Astral.state.activePoolKey || 'linked') === key) {
      return Array.isArray(Astral.state.team) && Astral.state.team.length > 0;
    }
    const snap = Astral.state.worldPools && Astral.state.worldPools[key];
    return !!(snap && Array.isArray(snap.team) && snap.team.length > 0);
  };

  Astral.activateWorldPool = function (worldId) {
    const wid = worldId || 'w01_azure';
    const targetKey = Astral.getPoolKeyForWorld(wid);
    if (!Astral.state.worldPools || typeof Astral.state.worldPools !== 'object') Astral.state.worldPools = {};
    const curKey = Astral.state.activePoolKey || 'linked';
    if (targetKey === curKey) {
      return {
        switched: false,
        poolKey: targetKey,
        linked: targetKey === 'linked',
        needsStarter: targetKey !== 'linked' && (!Astral.state.team || Astral.state.team.length === 0)
      };
    }
    // 保存当前池快照
    Astral.state.worldPools[curKey] = clonePoolSnapshot(Astral.state);
    // 读取目标池快照或新建独立开荒池
    const nextPool = Astral.state.worldPools[targetKey]
      ? clonePoolSnapshot(Astral.state.worldPools[targetKey])
      : createFreshIsolatedPool();
    Astral.state.coins = nextPool.coins;
    Astral.state.arcadeTokens = nextPool.arcadeTokens || 0;
    Astral.state.elixirs = nextPool.elixirs;
    Astral.state.sweets = nextPool.sweets;
    Astral.state.activeBuffs = nextPool.activeBuffs;
    Astral.state.team = nextPool.team;
    Astral.state.archive = nextPool.archive;
    Astral.state.activePoolKey = targetKey;
    Astral.runtime.activeIndex = 0;
    Astral.reconcileDormActors();
    Astral.saveGame();
    return {
      switched: true,
      prevKey: curKey,
      poolKey: targetKey,
      linked: targetKey === 'linked',
      needsStarter: targetKey !== 'linked' && Astral.state.team.length === 0
    };
  };

  Astral.initIsolatedWorldStarter = function (worldId, speciesId) {
    const wid = worldId || 'w02_shinobi';
    Astral.activateWorldPool(wid);
    const sp = Astral.getSpecies(speciesId);
    if (!sp) return null;
    if (Astral.state.team.length === 0) {
      const m = Astral.createMaiden(sp.id, 5, false, true);
      Astral.state.team.push(m);
      Astral.markCodexCaught(sp.id, false, true);
      Astral.runtime.activeIndex = 0;
      Astral.saveGame();
      return m;
    }
    return Astral.state.team[0];
  };

  Astral.mergeWorldIntoLinked = function (worldId) {
    const wid = worldId || 'w02_shinobi';
    if (!Astral.state.linkedWorlds || typeof Astral.state.linkedWorlds !== 'object') {
      Astral.state.linkedWorlds = { w01_azure: true };
    }
    if (Astral.state.linkedWorlds[wid]) return { merged: false };
    Astral.state.linkedWorlds[wid] = true;
    if (!Astral.state.worldPools || typeof Astral.state.worldPools !== 'object') Astral.state.worldPools = {};

    const curKey = Astral.state.activePoolKey || 'linked';
    let otherPool = null;
    if (curKey === wid) {
      // 玩家当前处于该独立世界刚通关：把已联通池（W-01等）并入当前状态
      otherPool = Astral.state.worldPools['linked'] ? clonePoolSnapshot(Astral.state.worldPools['linked']) : null;
    } else if (Astral.state.worldPools[wid]) {
      otherPool = clonePoolSnapshot(Astral.state.worldPools[wid]);
    }

    if (otherPool) {
      Astral.state.coins = (Astral.state.coins || 0) + (otherPool.coins || 0);
      Astral.state.arcadeTokens = (Astral.state.arcadeTokens || 0) + (otherPool.arcadeTokens || 0);
      Object.keys(otherPool.elixirs || {}).forEach(function (k) {
        Astral.state.elixirs[k] = (Astral.state.elixirs[k] || 0) + (otherPool.elixirs[k] || 0);
      });
      Object.keys(otherPool.sweets || {}).forEach(function (k) {
        Astral.state.sweets[k] = (Astral.state.sweets[k] || 0) + (otherPool.sweets[k] || 0);
      });
      Object.keys(otherPool.activeBuffs || {}).forEach(function (k) {
        Astral.state.activeBuffs[k] = Math.max(Astral.state.activeBuffs[k] || 0, otherPool.activeBuffs[k] || 0);
      });
      const seenUids = {};
      Astral.state.team.forEach(function (m) { if (m) seenUids[m.uid] = true; });
      Astral.state.archive.forEach(function (m) { if (m) seenUids[m.uid] = true; });
      const incoming = (otherPool.team || []).concat(otherPool.archive || []);
      incoming.forEach(function (m) {
        if (!m) return;
        if (seenUids[m.uid]) m.uid = Astral.state.nextUid++;
        seenUids[m.uid] = true;
        Astral.state.archive.push(m);
      });
    }

    Astral.state.activePoolKey = 'linked';
    delete Astral.state.worldPools[wid];
    Astral.state.worldPools['linked'] = clonePoolSnapshot(Astral.state);
    Astral.reconcileDormActors();
    Astral.saveGame();
    return { merged: true };
  };

  Astral.getWorldCrystalIds = function (worldId) {
    const wid = worldId || Astral.getCurrentWorldId();
    const map = Astral.WORLD_CRYSTAL_IDS || {};
    return map[wid] || Astral.MAIN_CRYSTAL_IDS || [];
  };

  Astral.getCrystalCount = function (worldId) {
    const ids = Astral.getWorldCrystalIds(worldId);
    let c = 0;
    ids.forEach(function (id) { if (Astral.state.crystals[id]) c++; });
    return c;
  };

  Astral.getTotalCrystalCount = function () {
    const map = Astral.WORLD_CRYSTAL_IDS || { w01_azure: Astral.MAIN_CRYSTAL_IDS || [] };
    let total = 0;
    Object.keys(map).forEach(function (wid) {
      map[wid].forEach(function (cid) { if (Astral.state.crystals[cid]) total++; });
    });
    return total;
  };

  Astral.getEliteDefeatedCount = function (worldId) {
    const wid = worldId || Astral.getCurrentWorldId();
    const crownId = wid === 'w02_shinobi' ? 'w2_ch9' : 'ch9';
    if (Astral.state.crystals[crownId] || Astral.state.clearedChapters[crownId]) return 4;
    const rec = (Astral.state.eliteDefeated && Astral.state.eliteDefeated[wid]) || {};
    let c = 0;
    for (let i = 0; i < 4; i++) {
      if (rec[i]) c++;
    }
    return c;
  };

  Astral.isEliteStageDefeated = function (worldId, stageIdx) {
    const wid = worldId || Astral.getCurrentWorldId();
    const crownId = wid === 'w02_shinobi' ? 'w2_ch9' : 'ch9';
    if (Astral.state.crystals[crownId] || Astral.state.clearedChapters[crownId]) return true;
    return !!(Astral.state.eliteDefeated && Astral.state.eliteDefeated[wid] && Astral.state.eliteDefeated[wid][stageIdx]);
  };

  Astral.markEliteDefeated = function (worldId, stageIdx) {
    if (typeof stageIdx !== 'number' || stageIdx < 0 || stageIdx > 3) {
      return { isFirst: false, prevCap: Astral.getLevelCap(worldId), newCap: Astral.getLevelCap(worldId), raised: false };
    }
    const wid = worldId || Astral.getCurrentWorldId();
    if (!Astral.state.eliteDefeated || typeof Astral.state.eliteDefeated !== 'object') {
      Astral.state.eliteDefeated = {};
    }
    if (!Astral.state.eliteDefeated[wid] || typeof Astral.state.eliteDefeated[wid] !== 'object') {
      Astral.state.eliteDefeated[wid] = {};
    }
    const prevCap = Astral.getLevelCap(wid);
    const isFirst = !Astral.state.eliteDefeated[wid][stageIdx];
    Astral.state.eliteDefeated[wid][stageIdx] = true;
    const newCap = Astral.getLevelCap(wid);
    return { isFirst: isFirst, prevCap: prevCap, newCap: newCap, raised: newCap > prevCap };
  };

  function calcSingleWorldCap(w) {
    const crownId = w === 'w02_shinobi' ? 'w2_ch9' : 'ch9';
    if (Astral.state.crystals[crownId] || Astral.state.clearedChapters[crownId]) return 100;
    const ids = Astral.getWorldCrystalIds(w);
    let baseCount = 0;
    ids.forEach(function (id) {
      if (id !== crownId && Astral.state.crystals[id]) baseCount++;
    });
    let cap = Astral.CRYSTAL_LEVEL_CAPS[Math.min(8, baseCount)] || 20;
    const e4 = Astral.getEliteDefeatedCount(w);
    if (e4 > 0) {
      const eCaps = Astral.ELITE_LEVEL_CAPS || [75, 82, 88, 94, 100];
      cap = Math.max(cap, eCaps[Math.min(4, e4)] || 100);
    }
    return cap;
  }

  Astral.getLevelCap = function (worldId) {
    const wid = worldId || Astral.getCurrentWorldId();
    let cap = calcSingleWorldCap(wid);
    if (Astral.isWorldLinked(wid)) {
      Object.keys(Astral.state.linkedWorlds || { w01_azure: true }).forEach(function (lw) {
        if (Astral.state.linkedWorlds[lw]) {
          cap = Math.max(cap, calcSingleWorldCap(lw));
        }
      });
    }
    return cap;
  };

  Astral.isChapterUnlocked = function (ch) {
    if (!ch || !ch.unlockReq) return true;
    return !!(Astral.state.crystals[ch.unlockReq] || Astral.state.clearedChapters[ch.unlockReq]);
  };

  Astral.getCurrentRegion = function () {
    return Astral.getChapterById(Astral.state.currentChapterId || 'ch1');
  };

  Astral.getCurrentZone = function () {
    const reg = Astral.getCurrentRegion();
    const zones = (reg && reg.zones) || [];
    if (!zones.length) return null;
    const idx = Math.max(0, Math.min(zones.length - 1, Astral.runtime.zoneIndex || 0));
    return zones[idx];
  };

  Astral.getRegionProgress = function (regionId) {
    if (!Astral.state.regionProgress || typeof Astral.state.regionProgress !== 'object') {
      Astral.state.regionProgress = {};
    }
    const reg = Astral.getChapterById(regionId);
    const firstZoneId = (reg && reg.zones && reg.zones[0]) ? reg.zones[0].id : null;
    if (!Astral.state.regionProgress[regionId]) {
      Astral.state.regionProgress[regionId] = {
        steps: 0,
        discoveredZones: firstZoneId ? [firstZoneId] : [],
        chestsOpened: 0,
        bossDefeated: !!(Astral.state.crystals[regionId] || Astral.state.clearedChapters[regionId])
      };
    }
    const p = Astral.state.regionProgress[regionId];
    if (!Array.isArray(p.discoveredZones)) p.discoveredZones = [];
    if (firstZoneId && p.discoveredZones.indexOf(firstZoneId) < 0) p.discoveredZones.push(firstZoneId);
    if (Astral.state.crystals[regionId] || Astral.state.clearedChapters[regionId]) p.bossDefeated = true;
    return p;
  };

  Astral.isRegionTrialReady = function (regionId) {
    const reg = Astral.getChapterById(regionId);
    if (!reg || !Astral.isChapterUnlocked(reg)) return false;
    if (reg.isGauntlet || reg.isSanctumRaid) return true;
    const prog = Astral.getRegionProgress(reg.id);
    if (prog.bossDefeated) return true;
    const pre = reg.trialPrereq || { minSteps: 4, minZones: 1 };
    return (prog.steps || 0) >= (pre.minSteps || 0) && prog.discoveredZones.length >= (pre.minZones || 1);
  };

  Astral.formatMaidenName = function (speciesOrId, isShiny) {
    const sp = (typeof speciesOrId === 'object' && speciesOrId) ? speciesOrId : Astral.getSpecies(speciesOrId);
    return (isShiny ? '★' : '') + (sp ? sp.name : '未知');
  };

  // ---------------- 契约师装扮（头像 / 形象 / 头像框） ----------------
  Astral.ensureContractorCosmetics = function () {
    if (!Astral.state.contractor || typeof Astral.state.contractor !== 'object') {
      Astral.state.contractor = { name: '星海旅人', gender: 'male' };
    }
    const c = Astral.state.contractor;
    const isFemale = c.gender === 'female';
    if (!c.avatarId || !(Astral.COSMETIC_AVATARS || []).some(function (a) { return a.id === c.avatarId; })) {
      c.avatarId = isFemale ? 'avatar_player_f' : 'avatar_player_m';
    }
    if (!c.appearanceId || !(Astral.COSMETIC_APPEARANCES || []).some(function (a) { return a.id === c.appearanceId; })) {
      c.appearanceId = isFemale ? 'app_player_f' : 'app_player_m';
    }
    if (!c.frameId) c.frameId = 'frame_astral_gold';
    const hasFrame = (Astral.COSMETIC_FRAMES || []).some(function (f) { return f.id === c.frameId; });
    if (!hasFrame) c.frameId = 'frame_astral_gold';
    if (!c.titleId) c.titleId = 'title_contractor';
    const hasTitle = (Astral.TITLE_REGISTRY || []).some(function (t) { return t.id === c.titleId; });
    if (!hasTitle) c.titleId = 'title_contractor';
    return c;
  };

  Astral.syncContractorDefaultByGender = function (gender) {
    const c = Astral.ensureContractorCosmetics();
    c.gender = gender === 'female' ? 'female' : 'male';
    c.avatarId = c.gender === 'female' ? 'avatar_player_f' : 'avatar_player_m';
    c.appearanceId = c.gender === 'female' ? 'app_player_f' : 'app_player_m';
  };

  Astral.getPlayerAvatar = function () {
    const c = Astral.ensureContractorCosmetics();
    const id = c.avatarId || '';
    const list = Astral.COSMETIC_AVATARS || [];
    const found = list.find(function (a) { return a.id === id; });
    return found || list[0] || { id: 'avatar_player_m', name: '星海青年', img: 'art/icons/contractor_player_m.png' };
  };

  Astral.getPlayerAppearance = function () {
    const c = Astral.ensureContractorCosmetics();
    const list = Astral.COSMETIC_APPEARANCES || [];
    const found = list.find(function (a) { return a.id === c.appearanceId; });
    return found || list[0] || { id: 'app_player_m', name: '星海青年', img: 'art/icons/contractor_player_m.png', flipForVs: false };
  };

  Astral.getPlayerFrame = function () {
    const c = Astral.ensureContractorCosmetics();
    const list = Astral.COSMETIC_FRAMES || [];
    const found = list.find(function (f) { return f.id === c.frameId; });
    return found || list[0] || { id: 'frame_astral_gold', name: '星海鎏金', cls: 'frame-astral-gold' };
  };

  Astral.isTitleUnlocked = function (titleDef) {
    if (!titleDef) return false;
    const k = titleDef.condKey || 'default';
    if (k === 'default') return true;
    const codexCount = Object.keys(Astral.state.pokedex || {}).filter(function (id) { return Astral.state.pokedex[id]; }).length;
    const shinyCount = Object.keys(Astral.state.pokedexShiny || {}).filter(function (id) { return Astral.state.pokedexShiny[id]; }).length;
    if (k === 'crystal_1') return Astral.getTotalCrystalCount() >= 1;
    if (k === 'crystal_9') return Astral.getCrystalCount('w01_azure') >= 9;
    if (k === 'codex_10') return codexCount >= 10;
    if (k === 'codex_40') return codexCount >= 40;
    if (k === 'codex_80') return codexCount >= 80;
    if (k === 'elite_1') {
      return (Astral.getEliteDefeatedCount && (Astral.getEliteDefeatedCount('w01_azure') >= 1 || Astral.getEliteDefeatedCount('w02_shinobi') >= 1));
    }
    if (k === 'arcade_10') return !!(Astral.state.arcadeStats && (Astral.state.arcadeStats.slotSpins || 0) >= 10);
    if (k === 'shiny_1') return shinyCount >= 1 || Astral.getAllOwned().some(function (m) { return !!m.isShiny; });
    if (k === 'coins_50k') return (Astral.state.coins || 0) >= 50000;
    if (k === 'dorm_2') return (Astral.state.dorm && Astral.state.dorm.unlocked >= 2);
    if (k === 'zones_2') {
      const rp = Astral.state.regionProgress || {};
      return Object.keys(rp).some(function (rid) { return rp[rid] && Array.isArray(rp[rid].discoveredZones) && rp[rid].discoveredZones.length >= 2; });
    }
    if (k === 'caught_9001') return !!(Astral.state.pokedex && Astral.state.pokedex[9001]);
    return false;
  };

  Astral.isTitleRewardClaimed = function (titleId) {
    return !!(Astral.state.claimedTitles && Astral.state.claimedTitles[titleId]);
  };

  Astral.claimTitleReward = function (titleId) {
    const t = (Astral.TITLE_REGISTRY || []).find(function (x) { return x.id === titleId; });
    if (!t || !t.reward) return { ok: false, msg: '无可用奖励' };
    if (!Astral.isTitleUnlocked(t)) return { ok: false, msg: '尚未解锁该称号' };
    if (!Astral.state.claimedTitles || typeof Astral.state.claimedTitles !== 'object') Astral.state.claimedTitles = {};
    if (Astral.state.claimedTitles[titleId]) return { ok: false, msg: '奖励已领取' };
    const r = t.reward;
    if (r.coins) Astral.state.coins = (Astral.state.coins || 0) + r.coins;
    if (r.tokens) Astral.state.arcadeTokens = (Astral.state.arcadeTokens || 0) + r.tokens;
    if (r.elixir_s) Astral.state.elixirs.elixir_s = (Astral.state.elixirs.elixir_s || 0) + r.elixir_s;
    if (r.elixir_m) Astral.state.elixirs.elixir_m = (Astral.state.elixirs.elixir_m || 0) + r.elixir_m;
    if (r.elixir_l) Astral.state.elixirs.elixir_l = (Astral.state.elixirs.elixir_l || 0) + r.elixir_l;
    if (r.sweet) Astral.state.sweets[r.sweet] = (Astral.state.sweets[r.sweet] || 0) + (r.qty || 1);
    Astral.state.claimedTitles[titleId] = true;
    Astral.saveGame();
    if (Astral.pushLog) Astral.pushLog('领取称号「' + t.name + '」里程碑奖励：' + r.text, 'loot');
    return { ok: true, text: r.text };
  };

  Astral.recommendBestTrialSquad = function (regionId) {
    const reg = Astral.getChapterById ? Astral.getChapterById(regionId) : null;
    if (!reg || !reg.trialBoss || !reg.trialBoss.waves || !reg.trialBoss.waves.length) {
      return { ok: false, msg: '未找到试炼信息' };
    }
    const pool = (Astral.state.team || []).concat(Astral.state.archive || []);
    if (!pool.length) return { ok: false, msg: '当前世界暂无可用角色' };

    // 收集目标对手阵容（冠位殿堂取五殿首领代表，普通地域取镇灵使队伍）
    const targets = [];
    if (reg.isGauntlet) {
      reg.trialBoss.waves.forEach(function (w) {
        if (w.isMaster && Array.isArray(w.team)) w.team.forEach(function (it) { targets.push(it.id); });
      });
    } else {
      const w0 = reg.trialBoss.waves[reg.trialBoss.waves.length - 1];
      if (w0 && Array.isArray(w0.team)) w0.team.forEach(function (it) { targets.push(it.id); });
    }
    const themeType = reg.trialBoss.typeTheme || null;
    const scored = pool.map(function (m) {
      const sp = Astral.getSpecies(m.speciesId);
      const eff = Astral.getEffectiveBaseStats(sp, m.isShiny, 0);
      const st = Astral.computeOfficialStats(eff, m.level || 1, 1.0);
      const statScore = (st.atk + st.spa + st.spe * 0.9 + st.maxHp * 0.6 + st.def * 0.4 + st.spd * 0.4);
      let offBonus = 1;
      let defBonus = 1;
      if (targets.length && Astral.getTypeEffectiveness) {
        let sumOff = 0;
        let sumDef = 0;
        const myTypes = (sp && sp.types) || ['normal'];
        targets.forEach(function (tid) {
          const tsp = Astral.getSpecies(tid);
          if (!tsp) return;
          const bestHit = Math.max.apply(null, myTypes.map(function (mt) { return Astral.getTypeEffectiveness(mt, tsp.types || ['normal']); }));
          const worstTaken = Math.max.apply(null, (tsp.types || ['normal']).map(function (et) { return Astral.getTypeEffectiveness(et, myTypes); }));
          sumOff += bestHit;
          sumDef += (worstTaken <= 0.5 ? 1.35 : (worstTaken >= 2 ? 0.72 : 1));
        });
        offBonus = 0.7 + (sumOff / targets.length) * 0.45;
        defBonus = sumDef / targets.length;
      } else if (themeType && Astral.getTypeEffectiveness) {
        const myTypes = (sp && sp.types) || ['normal'];
        const bestHit = Math.max.apply(null, myTypes.map(function (mt) { return Astral.getTypeEffectiveness(mt, [themeType]); }));
        offBonus = bestHit >= 2 ? 1.55 : (bestHit <= 0.5 ? 0.75 : 1);
      }
      return { maiden: m, score: statScore * offBonus * defBonus };
    }).sort(function (a, b) { return b.score - a.score; });

    const chosen = [];
    const chosenKeys = {};
    const chosenUids = {};
    for (let i = 0; i < scored.length && chosen.length < 6; i++) {
      const m = scored[i].maiden;
      const k = m.speciesId + '_' + (m.isShiny ? '1' : '0');
      if (chosenKeys[k]) continue;
      chosenKeys[k] = true;
      chosenUids[m.uid] = true;
      chosen.push(m);
    }
    const rest = pool.filter(function (m) { return !chosenUids[m.uid]; });
    Astral.state.team = chosen;
    Astral.state.archive = rest;
    Astral.runtime.activeIndex = 0;
    Astral.saveGame();
    if (Astral.refreshHud) Astral.refreshHud();
    if (Astral.runtime.activeTab === 'squad' && Astral.renderSquadView) Astral.renderSquadView();
    const names = chosen.slice(0, 3).map(function (m) { return Astral.formatMaidenName(m.speciesId, m.isShiny); }).join(' / ');
    return { ok: true, count: chosen.length, names: names };
  };

  Astral.getPlayerTitle = function () {
    const c = Astral.ensureContractorCosmetics();
    const list = Astral.TITLE_REGISTRY || [];
    const found = list.find(function (t) { return t.id === c.titleId; });
    return (found && Astral.isTitleUnlocked(found)) ? found : (list[0] || { id: 'title_contractor', name: '星海契约师' });
  };

  Astral.setContractorCosmetic = function (kind, id) {
    const c = Astral.ensureContractorCosmetics();
    if (kind === 'avatar') {
      const validPreset = (Astral.COSMETIC_AVATARS || []).some(function (a) { return a.id === id; });
      if (!validPreset) return false;
      c.avatarId = id;
    } else if (kind === 'appearance') {
      const valid = (Astral.COSMETIC_APPEARANCES || []).some(function (a) { return a.id === id; });
      if (!valid) return false;
      c.appearanceId = id;
    } else if (kind === 'frame') {
      const valid = (Astral.COSMETIC_FRAMES || []).some(function (f) { return f.id === id; });
      if (!valid) return false;
      c.frameId = id;
    } else if (kind === 'title') {
      const found = (Astral.TITLE_REGISTRY || []).find(function (t) { return t.id === id; });
      if (!found || !Astral.isTitleUnlocked(found)) return false;
      c.titleId = id;
    } else {
      return false;
    }
    Astral.saveGame();
    return true;
  };

  Astral.resetRegionSteps = function (regionId) {
    const prog = Astral.getRegionProgress(regionId);
    prog.steps = 0;
    prog._notifiedReady = false;
    return prog;
  };

  Astral.getLatestUnlockedChapterId = function (worldId) {
    const wid = worldId || Astral.getCurrentWorldId();
    const list = (Astral.CHAPTERS || []).filter(function (c) { return (c.worldId || 'w01_azure') === wid; });
    let latest = list.length ? list[0].id : 'ch1';
    for (let i = 0; i < list.length; i++) {
      if (Astral.isChapterUnlocked(list[i])) latest = list[i].id;
    }
    return latest;
  };

  Astral.getLatestCruiseChapterId = function (worldId) {
    const wid = worldId || Astral.getCurrentWorldId();
    const list = (Astral.CHAPTERS || []).filter(function (c) { return (c.worldId || 'w01_azure') === wid; });
    let latest = list.length ? list[0].id : 'ch1';
    for (let i = 0; i < list.length; i++) {
      const ch = list[i];
      if (ch.zones && ch.zones.length > 0 && Astral.isChapterUnlocked(ch)) latest = ch.id;
    }
    return latest;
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
      isFavorite: false,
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

  Astral.findOwnedAnywhereByUid = function (uid) {
    const live = Astral.findOwnedByUid(uid);
    if (live) {
      return { maiden: live, poolKey: Astral.state.activePoolKey || 'linked', isLive: true };
    }
    const pools = Astral.state.worldPools || {};
    const keys = Object.keys(pools);
    for (let i = 0; i < keys.length; i++) {
      const pk = keys[i];
      const p = pools[pk];
      if (!p) continue;
      const list = (p.team || []).concat(p.archive || []);
      const hit = list.find(function (m) { return m && m.uid === uid; });
      if (hit) return { maiden: hit, poolKey: pk, isLive: false };
    }
    return null;
  };

  Astral.findMaidenForDorm = function (uid) {
    const found = Astral.findOwnedAnywhereByUid(uid);
    return found ? found.maiden : null;
  };

  Astral.getLinkedPoolRef = function () {
    if ((Astral.state.activePoolKey || 'linked') === 'linked') {
      return { isLive: true, pool: Astral.state };
    }
    if (!Astral.state.worldPools || typeof Astral.state.worldPools !== 'object') Astral.state.worldPools = {};
    if (!Astral.state.worldPools.linked) Astral.state.worldPools.linked = createFreshIsolatedPool();
    return { isLive: false, pool: Astral.state.worldPools.linked };
  };

  Astral.getClearedWorldsRoster = function () {
    const ref = Astral.getLinkedPoolRef();
    const p = ref.pool || {};
    return (p.team || []).concat(p.archive || []);
  };

  Astral.getRaidTeam = function () {
    const rt = Astral.runtime;
    if (rt && rt.raidMode && rt.raidState && Array.isArray(rt.raidState.team) && rt.raidState.team.length > 0) {
      return rt.raidState.team;
    }
    return Astral.state.team || [];
  };

  Astral.addCoinsToLinkedPool = function (amount) {
    const ref = Astral.getLinkedPoolRef();
    ref.pool.coins = (ref.pool.coins || 0) + (amount || 0);
  };

  Astral.addMaidenToLinkedPool = function (speciesId, level, isShiny, silent) {
    if ((Astral.state.activePoolKey || 'linked') === 'linked') {
      return Astral.tryCaptureAndAdd(speciesId, level, isShiny, silent);
    }
    const ref = Astral.getLinkedPoolRef();
    const lp = ref.pool;
    const sp = Astral.getSpecies(speciesId);
    Astral.markCodexCaught(speciesId, isShiny, silent);
    const m = Astral.createMaiden(speciesId, level, isShiny, false);
    const key = speciesId + '_' + (isShiny ? '1' : '0');
    const dupInTeam = (lp.team || []).some(function (x) {
      return x && (x.speciesId + '_' + (x.isShiny ? '1' : '0')) === key;
    });
    if ((lp.team || []).length < Astral.CONFIG.MAX_TEAM_SIZE && !dupInTeam) {
      lp.team.push(m);
    } else {
      lp.archive.push(m);
    }
    if (!silent) Astral.pushLog('已将 ' + (isShiny ? '星辉 · ' : '') + sp.name + ' 收入已联通世界档案库', 'contract');
    Astral.saveGame();
    return { added: true, maiden: m };
  };

  Astral.isEventClaimed = function (eventId) {
    if (Astral.state.claimedEvents && Astral.state.claimedEvents[eventId]) return true;
    if (eventId === 'evt_witch_companion' && Astral.state.pokedex && Astral.state.pokedex[9002]) return true;
    return false;
  };

  Astral.claimWitchCompanionEvent = function () {
    if (Astral.isEventClaimed('evt_witch_companion')) {
      if (Astral.renderEventsView) Astral.renderEventsView();
      return { ok: false, reason: 'already_claimed' };
    }
    if (!Astral.state.claimedEvents || typeof Astral.state.claimedEvents !== 'object') {
      Astral.state.claimedEvents = {};
    }
    Astral.state.claimedEvents.evt_witch_companion = true;
    const res = Astral.addMaidenToLinkedPool(9002, 5, false, false);
    const inLinked = (Astral.state.activePoolKey || 'linked') === 'linked';
    Astral.saveGame();
    if (Astral.renderEventsView) Astral.renderEventsView();
    if (Astral.refreshHud) Astral.refreshHud();
    if (Astral.refreshTicker) Astral.refreshTicker();
    if (Astral.renderSquadView && Astral.runtime.activeTab === 'squad') Astral.renderSquadView();
    const msg = inLinked
      ? '✦ 已领取 Lv.5 伊蕾娜，已加入第一世界「苍蓝星海」编队/档案库！'
      : '✦ 已领取 Lv.5 伊蕾娜，已存入第一世界「苍蓝星海」编队/档案库（返回第一世界或通关当前世界即可使用）！';
    if (Astral.toast) Astral.toast(msg, 'reward');
    return { ok: true, result: res };
  };

  Astral.isInDorm = function (uid) {
    return Astral.state.dorm.slots.some(function (s) { return s.uid === uid; });
  };

  Astral.getCharmByWorld = function (worldId) {
    return (Astral.STARLIGHT_CHARMS || []).find(function (c) { return c.worldId === worldId; }) || null;
  };

  Astral.getWorldCodexProgress = function (worldId) {
    if (!worldId || worldId === 'otherworld') return { caught: 0, total: 0, complete: false };
    let total = 0;
    let caught = 0;
    (Astral.MONSTER_DB || []).forEach(function (sp) {
      if (sp && sp.world === worldId) {
        total += 1;
        if (Astral.state.pokedex && Astral.state.pokedex[sp.id]) caught += 1;
      }
    });
    return { caught: caught, total: total, complete: total > 0 && caught >= total };
  };

  Astral.hasStarlightCharm = function (worldId) {
    if (!worldId || worldId === 'otherworld') return false;
    if (Astral.state.starlightCharms && Astral.state.starlightCharms[worldId]) return true;
    return Astral.getWorldCodexProgress(worldId).complete;
  };

  Astral.checkAndGrantStarlightCharm = function (worldId, silent) {
    if (!worldId || worldId === 'otherworld') return false;
    const charm = Astral.getCharmByWorld(worldId);
    if (!charm || !charm.unlocked) return false;
    if (!Astral.state.starlightCharms || typeof Astral.state.starlightCharms !== 'object') {
      Astral.state.starlightCharms = {};
    }
    if (Astral.state.starlightCharms[worldId]) return false;
    const prog = Astral.getWorldCodexProgress(worldId);
    if (!prog.complete) return false;
    Astral.state.starlightCharms[worldId] = true;
    Astral.saveGame();
    if (!silent) {
      Astral.pushLog('集齐【' + charm.worldLabel + '】全图鉴，获得珍藏「' + charm.name + '」！', 'loot');
      if (Astral.toast) Astral.toast('✦ 获得珍藏【' + charm.name + '】！', 'ok');
    }
    return true;
  };

  Astral.syncStarlightCharms = function (silent) {
    let granted = 0;
    (Astral.STARLIGHT_CHARMS || []).forEach(function (charm) {
      if (charm && charm.unlocked && Astral.checkAndGrantStarlightCharm(charm.worldId, silent)) {
        granted += 1;
      }
    });
    return granted;
  };

  // 计算野生遭遇闪光概率：对应世界星辉御守对非神话野生遭遇翻倍（神话除外）
  Astral.getWildShinyRate = function (speciesId, worldIdOverride) {
    const baseRate = (Astral.CONFIG && Astral.CONFIG.SHINY_BASE_RATE) || (1 / 2048);
    let rate = baseRate;
    if (Astral.isBuffActive && Astral.isBuffActive('macaron')) rate *= 2.5;
    const sp = speciesId ? Astral.getSpecies(speciesId) : null;
    const isMythic = !!(sp && (sp.rarity || 1) >= 6);
    const wid = worldIdOverride || (sp && sp.world) || (Astral.getCurrentWorldId ? Astral.getCurrentWorldId() : 'w01_azure');
    if (!isMythic && wid && wid !== 'otherworld' && Astral.hasStarlightCharm(wid)) {
      rate *= 2;
    }
    return rate;
  };

  // 仅记录遭遇/目击（不点亮图鉴、不计入全图鉴与星辉御守）
  Astral.markCodexSeen = function (speciesId) {
    if (!speciesId) return false;
    if (!Astral.state.pokedexSeen || typeof Astral.state.pokedexSeen !== 'object') {
      Astral.state.pokedexSeen = {};
    }
    if (Astral.state.pokedexSeen[speciesId]) return false;
    Astral.state.pokedexSeen[speciesId] = true;
    return true;
  };

  Astral.markCodexCaught = function (speciesId, isShiny, silent) {
    const wasCaught = !!Astral.state.pokedex[speciesId];
    Astral.state.pokedex[speciesId] = true;
    Astral.state.pokedexSeen = Astral.state.pokedexSeen || {};
    Astral.state.pokedexSeen[speciesId] = true;
    Astral.state.pokedexCounts = Astral.state.pokedexCounts || {};
    Astral.state.pokedexCounts[speciesId] = (Astral.state.pokedexCounts[speciesId] || 0) + 1;
    if (isShiny) Astral.state.pokedexShiny[speciesId] = true;
    if (!wasCaught && !silent && Astral.state.settings.newCodexPopup && Astral.showNewCodexPopup) {
      const anyModalOpen = document.querySelector('.modal-backdrop:not(.hidden)');
      if (Astral.runtime.activeTab === 'voyage' && !anyModalOpen) {
        Astral.showNewCodexPopup(speciesId, isShiny);
      } else {
        Astral.pushLog('图鉴新收录：' + (isShiny ? '星辉 · ' : '') + Astral.getSpecies(speciesId).name, 'contract');
      }
    }
    if (!wasCaught && Astral.getSpecies) {
      const sp = Astral.getSpecies(speciesId);
      if (sp && sp.world && sp.world !== 'otherworld') {
        Astral.checkAndGrantStarlightCharm(sp.world, silent);
      }
    }
    return !wasCaught;
  };

  Astral.getSpeciesCaughtCount = function (speciesId) {
    const recorded = (Astral.state.pokedexCounts && Astral.state.pokedexCounts[speciesId]) || 0;
    const ownedNow = Astral.getAllOwned().filter(function (m) { return m.speciesId === speciesId; }).length;
    return Math.max(recorded, ownedNow, Astral.state.pokedex[speciesId] ? 1 : 0);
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
      m.sleepTurns = 0;
      m.confused = 0;
    });
  };

  // 分段经验获取（50 级前顺畅加快，50 级后阶梯沉淀并限制越级暴涨）
  Astral.calcGen9ExpGain = function (defSpeciesId, defLevel, participant, isTrainer, isSharedSub) {
    const baseExp = Astral.SPECIES_BASE_EXP[defSpeciesId] || 120;
    const lp = Math.max(1, participant.level || 1);
    const l = Math.max(1, defLevel || 1);
    let exp = (baseExp * l) / 5;
    if (isSharedSub) exp *= (lp < 50 ? 0.45 : 0.35);
    let scale = Math.pow((2 * l + 10) / (l + lp + 10), 2.5);
    if (lp >= 50 && scale > 2.0) scale = 2.0;
    exp = exp * scale;
    if (lp < 50) {
      exp *= 1.12;
    } else {
      exp *= 1.0 / (1.0 + (lp - 49) * 0.022);
    }
    exp = Math.floor(exp) + 1;
    if (isTrainer) exp = Math.floor(exp * 1.35);
    if (participant.isPartner) exp = Math.floor(exp * (4915 / 4096));
    if (Astral.isBuffActive('milktea')) exp = Math.floor(exp * 1.3);
    return Math.max(1, exp);
  };

  Astral.addExpToMaiden = function (m, amount, silent, capOverride) {
    if (!m || amount <= 0) return;
    const cap = (typeof capOverride === 'number' && capOverride > 0) ? capOverride : Astral.getLevelCap();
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

  Astral.useElixirMax = function (uid) {
    const m = Astral.findOwnedByUid(uid);
    const cap = Math.min(100, Astral.getLevelCap());
    if (!m) return { ok: false, msg: '无效目标' };
    if (m.level >= cap) return { ok: false, msg: '已达当前结晶等级上限 Lv.' + cap };
    let remainingExp = 0;
    for (let lv = m.level; lv < cap; lv++) {
      remainingExp += Astral.getExpToNextLevel(lv, m.speciesId);
    }
    remainingExp -= (m.exp || 0);
    if (remainingExp <= 0) return { ok: false, msg: '已达当前结晶等级上限 Lv.' + cap };

    let totalExp = 0;
    let usedCount = 0;
    const descOrder = ['elixir_l', 'elixir_m', 'elixir_s'];
    descOrder.forEach(function (id) {
      const item = Astral.ELIXIR_ITEMS[id];
      if (!item) return;
      while (remainingExp >= item.exp && (Astral.state.elixirs[id] || 0) > 0) {
        Astral.state.elixirs[id] -= 1;
        totalExp += item.exp;
        remainingExp -= item.exp;
        usedCount += 1;
      }
    });

    const ascOrder = ['elixir_s', 'elixir_m', 'elixir_l'];
    while (remainingExp > 0) {
      let pickId = null;
      for (let i = 0; i < ascOrder.length; i++) {
        const id = ascOrder[i];
        if (Astral.ELIXIR_ITEMS[id] && (Astral.state.elixirs[id] || 0) > 0) {
          pickId = id;
          break;
        }
      }
      if (!pickId) break;
      const item = Astral.ELIXIR_ITEMS[pickId];
      Astral.state.elixirs[pickId] -= 1;
      totalExp += item.exp;
      remainingExp -= item.exp;
      usedCount += 1;
    }

    if (usedCount === 0) return { ok: false, msg: '暂无可用经验补给' };
    Astral.addExpToMaiden(m, totalExp, false);
    Astral.saveGame();
    return { ok: true, usedCount: usedCount, totalExp: totalExp, msg: '已消耗 ' + usedCount + ' 份补给，注入 +' + totalExp.toLocaleString() + ' 经验' };
  };

  Astral.toggleFavoriteMaiden = function (uid) {
    const m = Astral.findOwnedByUid(uid);
    if (!m) return { ok: false };
    m.isFavorite = !m.isFavorite;
    Astral.saveGame();
    return { ok: true, isFavorite: m.isFavorite };
  };

  Astral.releaseMaiden = function (uid) {
    const m = Astral.findOwnedByUid(uid);
    if (!m) return { ok: false, msg: '未找到该少女' };
    if (m.isFavorite) return { ok: false, msg: '已收藏的少女无法解除契约，请先取消星标' };
    if (Astral.isInDorm(uid)) return { ok: false, msg: '正在星海后宅休整中，请先移出后宅' };

    const teamIdx = Astral.state.team.findIndex(function (x) { return x.uid === uid; });
    const archIdx = Astral.state.archive.findIndex(function (x) { return x.uid === uid; });
    if (teamIdx >= 0) {
      if (Astral.state.team.length <= 1) return { ok: false, msg: '出战编队至少保留 1 位少女' };
      Astral.state.team.splice(teamIdx, 1);
      if (Astral.runtime.activeIndex >= Astral.state.team.length) Astral.runtime.activeIndex = 0;
    } else if (archIdx >= 0) {
      Astral.state.archive.splice(archIdx, 1);
    } else {
      return { ok: false, msg: '未找到该少女' };
    }

    const sp = Astral.getSpecies(m.speciesId);
    const coins = Math.max(150, m.level * 25 + (sp.rarity || 1) * 120);
    Astral.state.coins = (Astral.state.coins || 0) + coins;
    const hasFamilyPeer = Astral.getAllOwned().some(function (o) {
      return Astral.getSpecies(o.speciesId).familyId === sp.familyId;
    });
    const famExp = hasFamilyPeer ? Astral.convertExcessToFamilyExp(m.speciesId, 0.8, true) : 0;
    Astral.saveGame();
    Astral.pushLog('与 ' + Astral.formatMaidenName(sp, m.isShiny) + ' 解除契约，返还 ' + coins.toLocaleString() + ' 星币', 'info');
    return {
      ok: true,
      coins: coins,
      famExp: famExp,
      msg: '已解除契约，返还 ' + coins.toLocaleString() + ' 星币' + (famExp > 0 ? ('，同家族共享 +' + famExp + ' 经验') : '')
    };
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
      const found = Astral.findOwnedAnywhereByUid(s.uid);
      if (!found) { s.uid = null; continue; }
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
      const found = Astral.findOwnedAnywhereByUid(s.uid);
      if (!found) { s.uid = null; continue; }
      if (!found.isLive) continue; // 跨世界角色保留在槽位中，但不向当前未联通世界溢出经验与结晶
      const m = found.maiden;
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
        if (baseId === 9002) {
          const bonusExp = Math.max(80, Math.round(baseExp * 2.5));
          Astral.addExpToMaiden(m, bonusExp, silent);
          if (!silent && Astral.runtime.activeTab === 'dorm') {
            Astral.spawnDormEmote(i, '旅伴共鸣 +' + bonusExp + ' EXP', '#c48aff');
          }
          continue;
        }
        const baseRate = Astral.CONFIG.SHINY_BASE_RATE || (1 / 2048);
        const shiny = Math.random() < (baseRate * (Astral.isBuffActive('macaron') ? 2.5 : 1));
        const res = Astral.tryCaptureAndAdd(baseId, 1, shiny, silent);
        hatched += 1;
        if (!silent && Astral.runtime.activeTab === 'dorm') {
          Astral.spawnDormEmote(i, res.added ? ('唤醒 ' + Astral.formatMaidenName(baseId, shiny)) : '转为家族经验', '#f4d078');
        }
      }
    }
    return hatched;
  };
})();
