// ============================================================================
// 《星海契约 · ASTRAL COVENANT》全局配置与跨万界常量定义
// ============================================================================
(function () {
  const Astral = (window.Astral = window.Astral || {});

  Astral.CONFIG = {
    SAVE_KEY: 'astral_covenant_v3',
    SAVE_VERSION: 3,
    LEGACY_SAVE_KEYS: ['astral_covenant_v1', 'astral_covenant_v2'],
    OFFLINE_MAX_SEC: 8 * 3600,
    DORM_CRYSTAL_STEPS: 25,
    MAX_TEAM_SIZE: 6,
    MAX_CAPTURE_RATE: 0.60,
    LOG_HISTORY_MAX: 80,
    SHINY_BASE_RATE: 1 / 2048,
    CRUISE_HEAL_BASE_RATE: 0.01,
    CRUISE_HEAL_LOW_HP_THRESHOLD: 0.40,
    CRUISE_HEAL_MAX_RATE: 0.03,
    CRUISE_HEAL_MIN_GAP_STEPS: 10,
    STAGE_LW: 640,
    STAGE_LH: 360,
    DORM_LW: 640,
    DORM_LH: 220
  };

  Astral.MAIN_CRYSTAL_IDS = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9'];
  Astral.WORLD_CRYSTAL_IDS = {
    w01_azure: ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9'],
    w02_shinobi: ['w2_ch1', 'w2_ch2', 'w2_ch3', 'w2_ch4', 'w2_ch5', 'w2_ch6', 'w2_ch7', 'w2_ch8', 'w2_ch9']
  };
  Astral.CRYSTAL_LEVEL_CAPS = [20, 26, 32, 38, 45, 50, 55, 60, 75, 100];
  Astral.ELITE_LEVEL_CAPS = [75, 82, 88, 94, 100];
  Astral.DORM_SLOT_COSTS = [0, 10000, 30000, 80000];

  Astral.MULTIVERSE_WORLDS = [
    {
      id: 'w01_azure',
      code: 'W-01',
      name: '苍蓝星海',
      enName: 'Azure Sea',
      badge: '初始世界',
      accent: '#5ce6ff',
      glow: 'rgba(92,230,255,0.45)',
      icon: 'art/icons/ico_crystal_1.png',
      idRange: 'No.001 ~ No.150',
      unlocked: true,
      crownId: 'ch9',
      starters: [1, 4, 7, 10],
      desc: '蔚蓝覆盖七成以上的海洋世界，承载海洋记忆与钢铁炮火的少女们踏浪而行。'
    },
    {
      id: 'w02_shinobi',
      code: 'W-02',
      name: '绯月忍都',
      enName: 'Crimson Shinobi',
      badge: '独立开荒',
      accent: '#ff4f8b',
      glow: 'rgba(255,79,139,0.48)',
      icon: 'art/icons/ico_crystal_3.png',
      idRange: 'No.201 ~ No.261',
      unlocked: true,
      unlockReq: 'ch9',
      crownId: 'w2_ch9',
      starters: [201, 204, 207],
      desc: '绯红之月长悬的暗夜忍都，破魔忍刃与幽暗魔血交织。未通关绯月冠位通行证前，与已联通世界保持资产隔离。'
    },
    {
      id: 'w03_clockwork',
      code: 'W-03',
      name: '蒸汽齿轮界',
      enName: 'Clockwork Spire',
      badge: '筹备中',
      accent: '#f4b56a',
      glow: 'rgba(244,181,106,0.3)',
      icon: 'art/icons/ico_stargate.png',
      idRange: '待开放',
      unlocked: false,
      desc: '由巨型发条塔楼、黄铜齿轮与蒸汽飞艇构筑的幻想都城。'
    },
    {
      id: 'w04_skysea',
      code: 'W-04',
      name: '浮空云海界',
      enName: 'Celestia Cloudsea',
      badge: '筹备中',
      accent: '#8be9fd',
      glow: 'rgba(139,233,253,0.3)',
      icon: 'art/icons/ico_stargate.png',
      idRange: '待开放',
      unlocked: false,
      desc: '悬浮于无尽云海之上的浮岛文明与翼族少女的国度。'
    },
    {
      id: 'w05_cyber',
      code: 'W-05',
      name: '赛博灵脉界',
      enName: 'Neon Vein',
      badge: '筹备中',
      accent: '#c084fc',
      glow: 'rgba(192,132,252,0.3)',
      icon: 'art/icons/ico_stargate.png',
      idRange: '待开放',
      unlocked: false,
      desc: '霓虹数据流与古老灵脉交织的近未来不夜城。'
    },
    {
      id: 'otherworld',
      code: 'EX',
      name: '天外来客',
      enName: 'Beyond Stars',
      badge: '跨界奇遇',
      accent: '#f5b8ff',
      glow: 'rgba(245,184,255,0.45)',
      icon: 'art/icons/ico_crystal_crown.png',
      idRange: 'No.9001 ~ No.9002',
      unlocked: true,
      desc: '跨越源初星海洋流降临于此世的异界访客。'
    }
  ];

  // 内部阵营配色元数据（仅用于轻量化晶体徽章占位与章节boss视觉配色，不在少女卡片/详情文字展示）
  Astral.FACTION_PALETTES = {
    eagle:      { color: '#4dabf7', dark: '#142d57', accent: '#ffe066', mark: '★' },
    royal:      { color: '#74a7ff', dark: '#19244d', accent: '#ffd43b', mark: '♛' },
    sakura:     { color: '#ff85b3', dark: '#4c1833', accent: '#fff0f6', mark: '✿' },
    ironblood:  { color: '#ff6b6b', dark: '#38151d', accent: '#ffd43b', mark: '✠' },
    sardegna:   { color: '#69db7c', dark: '#153b25', accent: '#ffd43b', mark: '⚜' },
    iris:       { color: '#ffd43b', dark: '#1f3059', accent: '#fff9db', mark: '✝' },
    northern:   { color: '#66d9e8', dark: '#163547', accent: '#f8f9fa', mark: '❄' },
    dragon:     { color: '#ffa94d', dark: '#4d1f18', accent: '#ffe066', mark: '龍' },
    law:        { color: '#b197fc', dark: '#24184a', accent: '#5ce6ff', mark: '◈' },
    gosha:       { color: '#ff4f8b', dark: '#361329', accent: '#ffd966', mark: '月' },
    tma_tech:    { color: '#38bdf8', dark: '#11284a', accent: '#93c5fd', mark: '⚙' },
    nomad:       { color: '#f97316', dark: '#3d1c12', accent: '#fde047', mark: '刃' },
    demon:       { color: '#a855f7', dark: '#26113a', accent: '#ff6b9d', mark: '鬼' },
    crimson_law: { color: '#ff3b7f', dark: '#2b0d24', accent: '#ffe066', mark: '❖' },
    otherworld: { color: '#f5b8ff', dark: '#321c54', accent: '#ffd43b', mark: '✦' }
  };

  Astral.RARITY_META = {
    1: { name: '常规', color: '#aeb9d6', symbol: '●', catchBase: 0.45 },
    2: { name: '少见', color: '#5ce085', symbol: '◆', catchBase: 0.30 },
    3: { name: '稀有', color: '#56b4ff', symbol: '▲', catchBase: 0.18 },
    4: { name: '史诗', color: '#c48aff', symbol: '★', catchBase: 0.10 },
    5: { name: '传奇', color: '#ffd966', symbol: '✦', catchBase: 0.04 },
    6: { name: '神话', color: '#ff6b9d', symbol: '❖', catchBase: 0.01 }
  };

  Astral.ELIXIR_ITEMS = {
    elixir_s: { id: 'elixir_s', name: '星辉露珠 S',  exp: 800,   price: 1200,  crystalReq: 0, icon: 'art/icons/ico_elixir_s.png', color: '#5ce085', desc: '注入 +800 经验值' },
    elixir_m: { id: 'elixir_m', name: '星辉结晶 L',  exp: 10000, price: 8500,  crystalReq: 2, icon: 'art/icons/ico_elixir_m.png', color: '#56b4ff', desc: '注入 +10,000 经验值' },
    elixir_l: { id: 'elixir_l', name: '星穹圣露 XL', exp: 30000, price: 24000, crystalReq: 5, icon: 'art/icons/ico_elixir_l.png', color: '#c48aff', desc: '注入 +30,000 经验值' }
  };

  Astral.BUFF_SWEETS = {
    nectar:   { id: 'nectar',   name: '绯红蜜露',   icon: 'art/icons/ico_sweet_1.png', dur: 1800, desc: '30分钟 · 契约收服率 ×1.3' },
    milktea:  { id: 'milktea',  name: '星芒奶茶',   icon: 'art/icons/ico_sweet_2.png', dur: 1800, desc: '30分钟 · 全队经验 +30%' },
    soda:     { id: 'soda',     name: '苍海苏打',   icon: 'art/icons/ico_sweet_3.png', dur: 1800, desc: '30分钟 · 航路星币 +35%' },
    blacktea: { id: 'blacktea', name: '幻境红茶',   icon: 'art/icons/ico_sweet_4.png', dur: 1800, desc: '30分钟 · 未收录遭遇率 ×3' },
    macaron:  { id: 'macaron',  name: '星辉气泡饮', icon: 'art/icons/ico_sweet_5.png', dur: 1800, desc: '30分钟 · ★星辉闪光遭遇率 ×2.5' }
  };

  // 常规航路漫游对手契约师池（全员女性；右上角以精雕星辉结晶显示剩余可战魔力少女）
  Astral.RIVAL_CONTRACTORS = [
    { id: 'rival_rena',      name: '星航见习 · 蕾娜',   gender: 'female', portrait: 'art/icons/contractor_rival.png', teamMin: 2, teamMax: 3, quote: '航道相遇也是缘分，让我见识一下你的编队吧。' },
    { id: 'rival_lillian',   name: '海图学者 · 莉莉安', gender: 'female', portrait: 'art/icons/contractor_rival.png', teamMin: 2, teamMax: 3, quote: '顺便记录两组新的共鸣样本。' },
    { id: 'rival_catherine', name: '近海巡查 · 凯瑟琳', gender: 'female', portrait: 'art/icons/contractor_rival.png', teamMin: 2, teamMax: 4, quote: '前方海域风急浪高，先通过我的例行校验。' },
    { id: 'rival_noelle',    name: '银翼契约师 · 诺艾尔', gender: 'female', portrait: 'art/icons/contractor_rival.png', teamMin: 3, teamMax: 4, quote: '别大意，我的少女们正保持最佳状态。' },
    { id: 'rival_aotsuki',   name: '绯樱游学者 · 苍月', gender: 'female', portrait: 'art/icons/contractor_rival.png', teamMin: 2, teamMax: 4, quote: '愿这场交锋如同海上的落樱般干脆利落。' },
    { id: 'rival_grace',     name: '铁幕观测官 · 格蕾丝', gender: 'female', portrait: 'art/icons/contractor_rival.png', teamMin: 3, teamMax: 4, quote: '以钢铁与纪律衡量你的航行水准。' },
    { id: 'rival_sofia',     name: '极光旅人 · 索菲亚', gender: 'female', portrait: 'art/icons/contractor_rival.png', teamMin: 2, teamMax: 3, quote: '北洋的寒风会筛选出真正的契约师。' },
    { id: 'rival_eileen',    name: '星穹游侠 · 艾琳',   gender: 'female', portrait: 'art/icons/contractor_rival.png', teamMin: 3, teamMax: 4, quote: '星轨让我们在此交汇，全力以赴吧。' }
  ];

  // 契约师装扮注册表（头像 / 形象 / 头像框）
  Astral.COSMETIC_AVATARS = [
    { id: 'avatar_player_m',     name: '星海青年',   tag: '经典', img: 'art/icons/contractor_player_m.png', desc: '踏入苍蓝星海的年轻契约师。' },
    { id: 'avatar_player_f',     name: '星海少女',   tag: '经典', img: 'art/icons/contractor_player_f.png', desc: '持握星图典籍的学院少女契约师。' },
    { id: 'avatar_rival_f',      name: '绯红游侠',   tag: '劲敌', img: 'art/icons/contractor_rival.png',    desc: '航道间飒爽果决的女性契约师剪影。' }
  ];

  Astral.COSMETIC_APPEARANCES = [
    { id: 'app_player_m',      name: '星海青年',         tag: '契约师', img: 'art/icons/contractor_player_m.png', flipForVs: false, desc: '学院星海制服（男）· 信息卡与对决亮相同步。' },
    { id: 'app_player_f',      name: '星海少女',         tag: '契约师', img: 'art/icons/contractor_player_f.png', flipForVs: false, desc: '学院星海制服（女）· 信息卡与对决亮相同步。' },
    { id: 'app_rival_f',       name: '绯红游侠',         tag: '劲敌',   img: 'art/icons/contractor_rival.png',    flipForVs: true,  desc: '绯红金边游侠披风 · 信息卡与对决亮相同步。' }
  ];

  Astral.COSMETIC_FRAMES = [
    { id: 'frame_astral_gold',    name: '星海鎏金', cls: 'frame-astral-gold',    rarity: '经典', desc: '学院颁发的鎏金双环徽框，温润典雅。' },
    { id: 'frame_azure_orbit',    name: '苍蓝星轨', cls: 'frame-azure-orbit',    rarity: '海图', desc: '如星海航道般流转清澈青蓝光环。' },
    { id: 'frame_sakura_bloom',   name: '绯樱流光', cls: 'frame-sakura-bloom',   rarity: '风雅', desc: '绯粉与柔金交织的落樱华彩饰框。' },
    { id: 'frame_crimson_crest',  name: '绯红战徽', cls: 'frame-crimson-crest',  rarity: '对决', desc: '为锐意交锋的契约师锻造的赤金战纹框。' },
    { id: 'frame_polar_prism',    name: '极光霜晶', cls: 'frame-polar-prism',    rarity: '极境', desc: '北洋坚冰与极光折射出的棱面冰晶框。' },
    { id: 'frame_celestial_void', name: '星穹神域', cls: 'frame-celestial-void', rarity: '传说', desc: '紫金神域星环呼吸微光，象征无尽万界。' }
  ];

  // 拾星珍藏 · 称号注册表（佩戴后同步展示在契约师信息卡与对决亮相过场，含一次性里程碑奖励）
  Astral.TITLE_REGISTRY = [
    { id: 'title_contractor',    name: '星海契约师', rarity: '经典', condKey: 'default',    condText: '启航即可获得',             reward: { coins: 1000, text: '星币 +1,000' } },
    { id: 'title_pioneer',       name: '苍蓝初航者', rarity: '探索', condKey: 'crystal_1',  condText: '获得任意 1 枚苍蓝结晶',     reward: { coins: 3000, text: '星币 +3,000' } },
    { id: 'title_collector_10',  name: '拾星旅者',   rarity: '收录', condKey: 'codex_10',   condText: '图鉴收录 10 位少女',       reward: { sweet: 'nectar', qty: 1, text: '绯红蜜露 ×1' } },
    { id: 'title_collector_40',  name: '星海博学者', rarity: '收录', condKey: 'codex_40',   condText: '图鉴收录 40 位少女',       reward: { elixir_m: 2, text: '星辉结晶 L ×2' } },
    { id: 'title_codex_80',      name: '万象典藏家', rarity: '收录', condKey: 'codex_80',   condText: '图鉴收录 80 位少女',       reward: { elixir_l: 2, text: '星穹圣露 XL ×2' } },
    { id: 'title_shiny_blessed', name: '星辉眷顾者', rarity: '稀有', condKey: 'shiny_1',    condText: '收录任意 ★星辉闪光形态少女', reward: { sweet: 'macaron', qty: 2, text: '星辉气泡饮 ×2' } },
    { id: 'title_elite_breaker', name: '破壁先锋',   rarity: '挑战', condKey: 'elite_1',    condText: '初次击败任意 1 位四天王',   reward: { elixir_l: 1, text: '星穹圣露 XL ×1' } },
    { id: 'title_crown',         name: '冠位征服者', rarity: '传说', condKey: 'crystal_9',  condText: '集齐 W-01 全部 9 枚苍蓝结晶', reward: { coins: 20000, text: '星币 +20,000' } },
    { id: 'title_wealthy',       name: '富甲星海',   rarity: '财富', condKey: 'coins_50k',  condText: '持有星币达到 50,000',       reward: { sweet: 'milktea', qty: 2, text: '星芒奶茶 ×2' } },
    { id: 'title_dorm_master',   name: '后宅主理人', rarity: '生活', condKey: 'dorm_2',     condText: '解锁至少 2 个星海后宅空位', reward: { elixir_s: 5, text: '星辉露珠 S ×5' } },
    { id: 'title_explorer',      name: '深海拓荒者', rarity: '探索', condKey: 'zones_2',    condText: '任一地域发现 2 个以上区域', reward: { sweet: 'soda', qty: 1, text: '苍海苏打 ×1' } },
    { id: 'title_arcade_fan',    name: '星海游乐达人', rarity: '游乐', condKey: 'arcade_10', condText: '星海游戏厅累计转动 10 次老虎机', reward: { tokens: 30, text: '游戏币 +30' } },
    { id: 'title_yuanshen',      name: '远神缔约者', rarity: '神域', condKey: 'caught_9001', condText: '收录异界古神「远神」',     reward: { coins: 50000, text: '星币 +50,000' } }
  ];

  // 分世界「星辉御守」珍藏（集齐对应世界全图鉴解锁，仅对该世界野生非神话遭遇闪光概率 ×2）
  Astral.STARLIGHT_CHARMS = [
    {
      id: 'charm_w01_azure', worldId: 'w01_azure', name: '碧蓝御守', worldLabel: 'W-01 苍蓝星海',
      icon: 'art/icons/ico_charm_azure.png', accent: '#5ce6ff',
      effectText: 'W-01 野生闪光率 ×2（神话除外）', unlocked: true
    },
    {
      id: 'charm_w02_shinobi', worldId: 'w02_shinobi', name: '绯月御守', worldLabel: 'W-02 绯月忍都',
      icon: 'art/icons/ico_charm_crimson.png', accent: '#ff5c98',
      effectText: 'W-02 野生闪光率 ×2（神话除外）', unlocked: true
    },
    {
      id: 'charm_w03_clockwork', worldId: 'w03_clockwork', name: '齿轮御守', worldLabel: 'W-03 蒸汽齿轮界',
      icon: 'art/icons/ico_charm_locked.png', accent: '#f4b56a',
      effectText: 'W-03 野生闪光率 ×2（神话除外）', unlocked: false
    },
    {
      id: 'charm_w04_skysea', worldId: 'w04_skysea', name: '云海御守', worldLabel: 'W-04 浮空云海界',
      icon: 'art/icons/ico_charm_locked.png', accent: '#8be9fd',
      effectText: 'W-04 野生闪光率 ×2（神话除外）', unlocked: false
    },
    {
      id: 'charm_w05_cyber', worldId: 'w05_cyber', name: '灵脉御守', worldLabel: 'W-05 赛博灵脉界',
      icon: 'art/icons/ico_charm_locked.png', accent: '#c084fc',
      effectText: 'W-05 野生闪光率 ×2（神话除外）', unlocked: false
    }
  ];

  // 可拓展星海活动注册表（后续新增真实活动只需在此追加配置并挂载 onAction 回调）
  Astral.EVENTS_REGISTRY = [
    {
      id: 'evt_yuanshen_raid',
      category: 'challenge',
      categoryLabel: '高难挑战',
      featured: true,
      title: '星穹神域 · 远神降临',
      subtitle: 'Lv.100 全员共斗讨伐',
      status: '进行中',
      period: '常驻挑战',
      icon: 'art/icons/ico_evt_yuanshen_raid.png',
      bgPreview: 'art/bg/bg_raid_yuanshen.png',
      bossPortrait: 'art/sprites/yuanshen_idle.gif',
      accent: '#f4d078',
      tags: ['Lv.100 远神', '全员讨伐'],
      desc: '踏入独立星穹神域，全员合力迎战 100 级异界古神「远神」。',
      rewards: ['art/icons/ico_evt_yuanshen_raid.png', 'art/icons/ico_crystal_crown.png', 'art/icons/ico_starcoin.png'],
      actionLabel: '进入挑战空间',
      onAction: function () {
        if (Astral.openRaidPrepModal) Astral.openRaidPrepModal('evt_yuanshen_raid');
        else if (Astral.enterYuanshenRaid) Astral.enterYuanshenRaid();
      }
    },
    {
      id: 'evt_witch_companion',
      category: 'checkin',
      categoryLabel: '限定赠礼',
      featured: true,
      featuredTheme: 'witch',
      title: '魔女旅伴',
      subtitle: '异界旅人魔女 · 限时邀约',
      status: '可领取',
      period: '限领 1 次',
      icon: 'art/sprites/elaina.png',
      bossPortrait: 'art/sprites/elaina_idle.gif',
      accent: '#c48aff',
      tags: ['Lv.5 伊蕾娜', '传奇 · 恶 / 超能'],
      desc: '戴着三角魔女帽、胸佩星芒胸针的灰发旅人魔女「伊蕾娜」途经苍蓝星海，邀你同行。',
      rewards: ['art/sprites/elaina.png', 'art/icons/ico_crystal_crown.png'],
      actionLabel: '领取 Lv.5 伊蕾娜',
      isVisible: function () {
        return !(Astral.isEventClaimed && Astral.isEventClaimed('evt_witch_companion'));
      },
      onAction: function () {
        if (Astral.claimWitchCompanionEvent) Astral.claimWitchCompanionEvent();
      }
    },
    {
      id: 'evt_astral_arcade',
      category: 'arcade',
      categoryLabel: '游乐常驻',
      title: '星海游戏厅',
      subtitle: '老虎机 · 弹珠台 · 景品兑换',
      status: '常驻开放',
      period: '永久常驻',
      icon: 'art/icons/ico_evt_arcade.png',
      accent: '#5ce6ff',
      desc: '投入星币转动老虎机赢取游戏币，再使用游戏币畅玩物理弹珠台或直接兑换景品与限定契约。',
      rewards: ['art/icons/ico_elixir_l.png', 'art/icons/ico_sweet_5.png', 'art/icons/ico_crystal_crown.png'],
      onAction: function () { if (Astral.Arcade && Astral.Arcade.open) Astral.Arcade.open(); }
    },
    {
      id: 'evt_voyage_checkin',
      category: 'checkin',
      categoryLabel: '福利签到',
      title: '星海启航签到',
      subtitle: '累计航行补给',
      status: '即将开启',
      period: '敬请期待',
      icon: 'art/icons/ico_starcoin.png',
      accent: '#f4d078',
      desc: '每日启航即可领取星币、星辉露珠与限定星海茶点，累计七日可获星穹圣露 XL。',
      rewards: ['art/icons/ico_starcoin.png', 'art/icons/ico_elixir_m.png', 'art/icons/ico_elixir_l.png']
    },
    {
      id: 'evt_limited_tide',
      category: 'limited',
      categoryLabel: '限时海域',
      title: '限时海域 · 异界星潮',
      subtitle: '跨界探索航线',
      status: '筹备中',
      period: '待定档期',
      icon: 'art/icons/ico_stargate.png',
      accent: '#5ce6ff',
      desc: '异界洋流打开期间，可进入特别海域收集活动代币并在工坊兑换稀缺星海物资。',
      rewards: ['art/icons/ico_elixir_l.png', 'art/icons/ico_sweet_5.png', 'art/icons/ico_crystal_crown.png']
    },
    {
      id: 'evt_coin_festival',
      category: 'buff',
      categoryLabel: '增益庆典',
      title: '航路星币庆典',
      subtitle: '全海域收益翻倍',
      status: '筹备中',
      period: '周末轮替',
      icon: 'art/icons/ico_sweet_3.png',
      accent: '#5ce085',
      desc: '庆典期间所有主线与支线海域通关及战斗掉落的星币收益额外提升。',
      rewards: ['art/icons/ico_starcoin.png', 'art/icons/ico_sweet_3.png', 'art/icons/ico_sweet_2.png']
    },
    {
      id: 'evt_shiny_resonance',
      category: 'buff',
      categoryLabel: '增益庆典',
      title: '星辉共鸣 UP',
      subtitle: '异化遭遇祈愿',
      status: '筹备中',
      period: '星象轮替',
      icon: 'art/icons/ico_crystal_crown.png',
      accent: '#c48aff',
      desc: '星海极光强盛之期，野生遭遇及后宅唤醒结晶出现星辉闪光形态的概率大幅提升。',
      rewards: ['art/icons/ico_sweet_5.png', 'art/icons/ico_crystal_crown.png', 'art/icons/ico_starcoin.png']
    }
  ];
})();
