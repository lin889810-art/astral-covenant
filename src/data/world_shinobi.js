// ============================================================================
// 《星海契约 · ASTRAL COVENANT》W-02 绯月忍都数据库（No.201 ~ No.261 占位图鉴 + 13 地域）
// 设定铁律：所有对魔忍/魔族均为魔力少女；所有镇灵使/劲敌/侍卫/四天王/冠军均为女性契约师
// ============================================================================
(function () {
  const Astral = (window.Astral = window.Astral || {});

  function buildShinobiLearnset(types, baseAtk, baseSpA, customList) {
    if (customList && customList.length > 0) return customList;
    const preferPhy = baseAtk >= baseSpA;
    const byType = {
      normal:   preferPhy ? ['tackle','quick_attack','slash','body_slam','extreme_speed'] : ['echo_voice','swift','tri_attack','hyper_voice','boomburst'],
      fire:     preferPhy ? ['flame_charge','fire_fang','fire_punch','blaze_kick','flare_blitz'] : ['ember','flame_burst','flamethrower','heat_wave','fire_blast'],
      water:    preferPhy ? ['aqua_jet','razor_shell','waterfall','liquidation','aqua_tail'] : ['water_gun','water_pulse','scald','surf','hydro_pump'],
      electric: preferPhy ? ['spark','thunder_punch','zing_zap','wild_charge','volt_tackle'] : ['thunder_shock','volt_switch','discharge','thunderbolt','thunder'],
      grass:    preferPhy ? ['vine_whip','razor_leaf','seed_bomb','leaf_blade','power_whip'] : ['mega_drain','magical_leaf','giga_drain','energy_ball','leaf_storm'],
      ice:      preferPhy ? ['ice_shard','ice_fang','ice_punch','icicle_crash'] : ['powder_snow','aurora_beam','freeze_dry','ice_beam','blizzard'],
      fighting: preferPhy ? ['mach_punch','brick_break','drain_punch','cross_chop','close_combat'] : ['vacuum_wave','aura_sphere','focus_blast'],
      poison:   preferPhy ? ['poison_sting','poison_fang','poison_jab','gunk_shot'] : ['acid','venoshock','sludge_bomb','sludge_wave'],
      ground:   preferPhy ? ['bulldoze','drill_run','high_horsepower','earthquake'] : ['mud_shot','earth_power'],
      flying:   preferPhy ? ['peck','aerial_ace','acrobatics','brave_bird'] : ['air_cutter','air_slash','hurricane'],
      psychic:  preferPhy ? ['psycho_cut','zen_headbutt','psychic_fangs'] : ['confusion','psybeam','psyshock','psychic','psystrike'],
      bug:      preferPhy ? ['bug_bite','x_scissor','leech_life','megahorn'] : ['silver_wind','signal_beam','bug_buzz'],
      rock:     preferPhy ? ['rock_throw','rock_slide','stone_edge'] : ['ancient_power','power_gem','meteor_beam'],
      ghost:    preferPhy ? ['shadow_sneak','shadow_punch','shadow_claw','phantom_force'] : ['hex','shadow_ball','astral_barrage'],
      dragon:   preferPhy ? ['dragon_claw','dragon_rush','outrage'] : ['twister','dragon_pulse','draco_meteor'],
      dark:     preferPhy ? ['bite','sucker_punch','night_slash','crunch','knock_off'] : ['snarl','dark_pulse','fiery_wrath'],
      steel:    preferPhy ? ['bullet_punch','metal_claw','smart_strike','iron_head','meteor_mash'] : ['mirror_shot','flash_cannon','steel_beam'],
      fairy:    preferPhy ? ['spirit_break','play_rough'] : ['disarm_voice','draining_kiss','dazzling_gleam','moonblast']
    };
    const lvs = [1, 10, 18, 28, 38, 48];
    const out = [], used = {};
    const add = function (id, lv) {
      if (!id || !Astral.MOVE_POOL[id] || used[id]) return;
      used[id] = true;
      out.push({ lv: lv, id: id });
    };
    const pList = byType[types[0]] || byType.normal;
    add(pList[0], 1);
    if (types[1] && byType[types[1]]) {
      add(byType[types[1]][0], 5);
    } else {
      add('quick_attack', 5);
    }
    for (let i = 1; i < pList.length; i++) add(pList[i], lvs[Math.min(i, lvs.length - 1)]);
    if (types[1] && byType[types[1]]) {
      const sList = byType[types[1]];
      if (sList[1]) add(sList[1], 16);
      if (sList[2]) add(sList[2], 32);
      if (sList[3]) add(sList[3], 44);
    } else {
      const cov = {
        fire: 'flash_cannon', water: 'ice_beam', electric: 'quick_attack', steel: 'fire_punch',
        ice: 'water_pulse', dragon: 'flamethrower', fairy: 'psychic', dark: 'iron_head',
        ghost: 'dark_pulse', psychic: 'dazzling_gleam', fighting: 'stone_edge', ground: 'rock_slide',
        normal: 'body_slam', flying: 'air_slash', poison: 'sludge_bomb', rock: 'rock_slide', grass: 'energy_ball'
      };
      if (cov[types[0]]) add(cov[types[0]], 24);
    }
    out.sort(function (a, b) { return a.lv - b.lv; });
    return out;
  }

  // [id, name, types, paletteKey, rarity, [HP,Atk,Def,SpA,SpD,Spd], evolveReq, evolveTo, familyId, growth, baseExp]
  const SHINOBI_RAW = [
    // 御三家（3段进化）
    [201, '井河浅葱',             ['electric'],          'gosha',       2, [50,60,46,48,44,66],    16, 202, 201, 'medium_slow', 64],
    [202, '井河浅葱·迅雷',        ['electric','steel'],  'gosha',       3, [66,80,60,64,56,86],    36, 203, 201, 'medium_slow', 142],
    [203, '井河浅葱·雷切极意',    ['electric','steel'],  'gosha',       4, [80,108,74,82,70,110],  null,null,201, 'medium_slow', 236],

    [204, '井河樱',               ['fighting'],          'gosha',       2, [48,64,44,46,42,70],    16, 205, 204, 'medium_slow', 64],
    [205, '井河樱·影舞',          ['fighting','ghost'],  'gosha',       3, [64,84,56,60,54,94],    36, 206, 204, 'medium_slow', 142],
    [206, '井河樱·幻影破魔',      ['fighting','ghost'],  'gosha',       4, [76,112,68,78,68,122],  null,null,204, 'medium_slow', 236],

    [207, '水城不知火',           ['water'],             'gosha',       2, [54,48,48,62,56,48],    16, 208, 207, 'medium_slow', 65],
    [208, '水城不知火·幻潮',      ['water','psychic'],   'gosha',       3, [70,64,60,84,74,62],    36, 209, 207, 'medium_slow', 144],
    [209, '水城不知火·苍月幻影',  ['water','psychic'],   'gosha',       4, [84,80,72,108,98,84],   null,null,207, 'medium_slow', 238],

    // 三段家族（210~218）
    [210, '八津紫',               ['fighting'],          'gosha',       2, [58,68,54,40,48,42],    20, 211, 210, 'medium_fast', 74],
    [211, '八津紫·裂界',          ['fighting','dark'],   'gosha',       3, [76,90,70,50,60,54],    38, 212, 210, 'medium_fast', 150],
    [212, '八津紫·修罗巨斧',      ['fighting','dark'],   'gosha',       4, [102,130,96,68,80,74],  null,null,210, 'medium_fast', 242],

    [213, '甲河凛',               ['electric'],          'gosha',       2, [50,46,46,66,52,62],    20, 214, 213, 'medium_fast', 80],
    [214, '甲河凛·紫电',          ['electric','psychic'],'gosha',       3, [64,60,58,88,68,84],    38, 215, 213, 'medium_fast', 156],
    [215, '甲河凛·雷煌天翼',      ['electric','psychic'],'gosha',       4, [78,76,72,114,88,104],  null,null,213, 'medium_fast', 234],

    [216, '水城雪风',             ['electric'],          'gosha',       2, [48,52,44,60,50,68],    20, 217, 216, 'medium_fast', 80],
    [217, '水城雪风·迅电',        ['electric','fairy'],  'gosha',       3, [62,70,56,82,64,88],    38, 218, 216, 'medium_fast', 156],
    [218, '水城雪风·苍雷双枪',    ['electric','fairy'],  'gosha',       4, [76,88,68,108,80,114],  null,null,216, 'medium_fast', 234],

    // 二段家族（219~254）
    [219, '艾米丽·西蒙斯',        ['steel'],             'tma_tech',    2, [58,50,62,66,58,48],    28, 220, 219, 'medium_fast', 92],
    [220, '艾米丽·武装展开',      ['steel','electric'],  'tma_tech',    4, [84,72,90,104,88,74],   null,null,219, 'medium_fast', 218],

    [221, '高坂静流',             ['poison'],            'gosha',       2, [54,56,50,60,56,58],    28, 222, 221, 'medium_fast', 88],
    [222, '高坂静流·翠影花葬',    ['grass','poison'],    'gosha',       4, [80,82,70,94,84,88],    null,null,221, 'medium_fast', 208],

    [223, '心愿寺红',             ['fire'],              'gosha',       2, [54,70,52,54,46,66],    30, 224, 223, 'medium_fast', 94],
    [224, '心愿寺红·绯红剑鬼',    ['fire','steel'],      'gosha',       4, [78,112,76,82,68,106],  null,null,223, 'medium_fast', 226],

    [225, '菲利西亚',             ['ghost'],             'demon',       2, [52,62,48,62,50,70],    30, 226, 225, 'medium_fast', 94],
    [226, '菲利西亚·猩红夜宴',    ['dark','ghost'],      'demon',       4, [76,100,68,102,74,106], null,null,225, 'medium_fast', 228],

    [227, '神村舞华',             ['fire'],              'gosha',       2, [56,68,50,62,48,60],    30, 228, 227, 'medium_fast', 94],
    [228, '神村舞华·爆炎武装',    ['fire','fighting'],   'gosha',       4, [84,106,74,98,70,92],   null,null,227, 'medium_fast', 226],

    [229, '上原凛子',             ['ghost'],             'gosha',       1, [44,58,42,42,40,56],    22, 230, 229, 'fast',        64],
    [230, '上原凛子·瞬斩',        ['ghost','steel'],     'gosha',       3, [68,94,64,64,58,94],    null,null,229, 'fast',        156],

    [231, '神无月空',             ['flying'],            'gosha',       1, [44,52,40,50,42,62],    22, 232, 231, 'fast',        64],
    [232, '神无月空·疾风羽刃',    ['flying','electric'], 'gosha',       3, [64,84,60,80,62,100],   null,null,231, 'fast',        158],

    [233, '诺亚·布朗',            ['psychic'],           'tma_tech',    1, [48,40,46,56,50,44],    24, 234, 233, 'fast',        66],
    [234, '诺亚·布朗·拟态',       ['psychic','dark'],    'tma_tech',    3, [74,60,68,90,82,72],    null,null,233, 'fast',        158],

    [235, '桐生佐马子',           ['psychic'],           'tma_tech',    2, [52,50,58,60,52,42],    26, 236, 235, 'medium_fast', 76],
    [236, '桐生佐马子·机巧核',    ['steel','psychic'],   'tma_tech',    3, [76,74,88,92,80,62],    null,null,235, 'medium_fast', 166],

    [237, '蛇子',                 ['poison'],            'gosha',       1, [44,54,42,48,42,56],    22, 238, 237, 'fast',        64],
    [238, '蛇子·影毒',            ['poison','dark'],     'gosha',       3, [66,86,64,78,62,90],    null,null,237, 'fast',        156],

    [239, '扶桑·影忍',            ['normal'],            'gosha',       1, [44,48,42,38,40,50],    22, 240, 239, 'fast',        56],
    [240, '扶桑·影忍·暗步',       ['normal','ghost'],    'gosha',       2, [66,76,62,56,60,80],    null,null,239, 'fast',        138],

    [241, '时子',                 ['ghost'],             'gosha',       2, [48,42,48,62,60,52],    26, 242, 241, 'medium_fast', 76],
    [242, '时子·时砂夜蝶',        ['psychic','ghost'],   'gosha',       3, [70,64,70,96,88,80],    null,null,241, 'medium_fast', 166],

    [243, '紫水',                 ['water'],             'tma_tech',    2, [54,52,60,54,54,42],    26, 244, 243, 'medium_fast', 76],
    [244, '紫水·武装甲壳',        ['water','steel'],     'tma_tech',    3, [82,80,90,78,80,62],    null,null,243, 'medium_fast', 166],

    [245, '索拉',                 ['electric'],          'gosha',       1, [44,50,40,54,44,58],    24, 246, 245, 'fast',        64],
    [246, '索拉·星羽',            ['electric','flying'], 'gosha',       3, [64,76,58,88,64,96],    null,null,245, 'fast',        158],

    [247, '艾蕾娜',               ['poison'],            'nomad',       2, [48,58,46,54,48,62],    28, 248, 247, 'medium_fast', 78],
    [248, '艾蕾娜·暗夜蔷薇',      ['dark','poison'],     'nomad',       3, [74,90,68,82,70,92],    null,null,247, 'medium_fast', 170],

    [249, '莉娜',                 ['fire'],              'nomad',       2, [48,46,44,64,54,58],    28, 250, 249, 'medium_fast', 78],
    [250, '莉娜·绯幻舞姬',        ['fire','psychic'],    'nomad',       3, [70,68,64,98,82,88],    null,null,249, 'medium_fast', 168],

    [251, '莱娜',                 ['steel'],             'nomad',       2, [52,58,56,50,52,48],    28, 252, 251, 'medium_fast', 78],
    [252, '莱娜·霜刃猎手',        ['ice','steel'],       'nomad',       3, [80,90,82,74,74,76],    null,null,251, 'medium_fast', 170],

    [253, '米拉贝尔',             ['fire'],              'tma_tech',    2, [56,58,62,60,54,42],    28, 254, 253, 'medium_fast', 88],
    [254, '米拉贝尔·重装炮塔',    ['steel','fire'],      'tma_tech',    4, [86,90,96,96,78,64],    null,null,253, 'medium_fast', 216],

    // 五大 UR 王牌（255~259，rarity 5，BST 606~618）
    [255, '英格丽德',             ['dark','steel'],      'demon',       5, [96,126,96,94,88,108],  null,null,255, 'slow',        292], // BST 608
    [256, '阿斯塔录',             ['fire','dark'],       'demon',       5, [104,100,90,130,96,90], null,null,256, 'slow',        296], // BST 610
    [257, '鬼崎绮罗罗',           ['ice','ghost'],       'demon',       5, [100,118,98,112,92,88], null,null,257, 'slow',        294], // BST 608
    [258, '安涅罗洁',             ['psychic','dragon'],  'demon',       5, [98,96,88,132,102,96],  null,null,258, 'slow',        298], // BST 612
    [259, '莉莉姆',               ['dark','fairy'],      'demon',       5, [106,102,96,130,104,80],null,null,259, 'slow',        302], // BST 618

    // 两位法则少女（260~261，rarity 6，BST 680）
    [260, '绯月真祖 · 始源',      ['dark','fairy'],      'crimson_law', 6, [114,106,98,142,118,102],null,null,260,'slow',        312], // BST 680
    [261, '破魔雷神 · 零式',      ['electric','dragon'], 'crimson_law', 6, [108,130,96,134,100,112],null,null,261,'slow',        312]  // BST 680
  ];

  const SHINOBI_CUSTOM_LS = {
    203: [{lv:1,id:'quick_attack'},{lv:16,id:'thunder_punch'},{lv:28,id:'smart_strike'},{lv:38,id:'zing_zap'},{lv:48,id:'iron_head'},{lv:60,id:'volt_tackle'}],
    206: [{lv:1,id:'shadow_sneak'},{lv:16,id:'brick_break'},{lv:28,id:'shadow_claw'},{lv:38,id:'drain_punch'},{lv:48,id:'phantom_force'},{lv:60,id:'close_combat'}],
    209: [{lv:1,id:'water_pulse'},{lv:16,id:'psybeam'},{lv:28,id:'scald'},{lv:38,id:'psyshock'},{lv:48,id:'surf'},{lv:60,id:'psystrike'}],
    255: [{lv:1,id:'night_slash'},{lv:22,id:'iron_head'},{lv:36,id:'sucker_punch'},{lv:48,id:'crunch'},{lv:60,id:'meteor_mash'},{lv:70,id:'knock_off'}],
    256: [{lv:1,id:'flame_burst'},{lv:22,id:'snarl'},{lv:36,id:'flamethrower'},{lv:48,id:'dark_pulse'},{lv:60,id:'heat_wave'},{lv:70,id:'fire_blast'}],
    257: [{lv:1,id:'ice_shard'},{lv:22,id:'shadow_claw'},{lv:36,id:'icicle_crash'},{lv:48,id:'shadow_ball'},{lv:60,id:'freeze_dry'},{lv:70,id:'blizzard'}],
    258: [{lv:1,id:'psybeam'},{lv:22,id:'twister'},{lv:36,id:'psyshock'},{lv:48,id:'dragon_pulse'},{lv:60,id:'psychic'},{lv:70,id:'draco_meteor'}],
    259: [{lv:1,id:'disarm_voice'},{lv:22,id:'snarl'},{lv:36,id:'dazzling_gleam'},{lv:48,id:'dark_pulse'},{lv:60,id:'moonblast'},{lv:70,id:'fiery_wrath'}],
    260: [{lv:1,id:'dark_pulse'},{lv:28,id:'dazzling_gleam'},{lv:44,id:'fiery_wrath'},{lv:58,id:'moonblast'},{lv:72,id:'astral_barrage'},{lv:84,id:'psystrike'}],
    261: [{lv:1,id:'thunderbolt'},{lv:28,id:'dragon_claw'},{lv:44,id:'discharge'},{lv:58,id:'outrage'},{lv:72,id:'thunder'},{lv:84,id:'draco_meteor'}]
  };

  SHINOBI_RAW.forEach(function (r) {
    const bs = r[5];
    const bst = bs[0] + bs[1] + bs[2] + bs[3] + bs[4] + bs[5];
    let roleLabel = '均衡型';
    if (bs[1] - bs[3] >= 18) roleLabel = '物理爆发';
    else if (bs[3] - bs[1] >= 18) roleLabel = '特殊输出';
    else if (bs[1] >= 85 && bs[3] >= 85) roleLabel = '双刀通才';
    if (bs[2] >= 105 && bs[2] > bs[4] + 18) roleLabel += '·护甲';
    else if (bs[4] >= 105 && bs[4] > bs[2] + 18) roleLabel += '·抗性';
    Astral.SPECIES_BASE_EXP[r[0]] = r[10] || 120;
    const entry = {
      id: r[0],
      world: 'w02_shinobi',
      name: r[1],
      types: r[2],
      paletteKey: r[3],
      rarity: r[4],
      bst: bst,
      roleLabel: roleLabel,
      baseHp: bs[0], baseAtk: bs[1], baseDef: bs[2], baseSpA: bs[3], baseSpD: bs[4], baseSpd: bs[5],
      evolveReq: r[6], evolveTo: r[7], familyId: r[8],
      growthRate: r[9] || 'medium_fast',
      baseExp: r[10] || 120,
      learnset: buildShinobiLearnset(r[2], bs[1], bs[3], SHINOBI_CUSTOM_LS[r[0]])
    };
    Astral.MONSTER_DB.push(entry);
    Astral.SPECIES_MAP[entry.id] = entry;
  });

  Astral.MONSTER_DB.sort(function (a, b) { return a.id - b.id; });

  // ==========================================================================
  // W-02 绯月忍都 · 13 座地域
  // 8 主线镇灵契约师 + 断界长廊（50步劲敌契约师） + 绯月冠位通行证（五殿15连战） + 3 秘境/圣域
  // ==========================================================================
  const F_PORTRAIT = 'art/icons/contractor_rival.png';
  const SHINOBI_CHAPTERS = [
    {
      id: 'w2_ch1', num: '01', worldId: 'w02_shinobi',
      badgeName: '破魔结晶', regionName: '五车学园 · 破魔训练场', subTitle: '五车学园 · 破魔训练场',
      crystalIcon: 'art/icons/ico_crystal_3.png', theme: 'sakura_isle',
      mapX: 105, mapY: 330, links: ['w2_ch2'],
      recLv: 'Lv.4-20', rewardMin: 1900, rewardMax: 2700, unlockReq: 'ch9',
      trialPrereq: { minSteps: 4, minZones: 1 },
      zones: [
        { id: 'w2_c1_z0', name: '樱门演武场', tier: 0, tierLabel: '初始区域', theme: 'sakura_isle', minLv: 3, maxLv: 6, minStepsToAdvance: 4,
          ecologyDesc: '五车学园晨雾缭绕的外庭，年轻的破魔少女在此晨练。',
          spawns: [{id:229,weight:28},{id:239,weight:26},{id:237,weight:24},{id:245,weight:22}] },
        { id: 'w2_c1_z1', name: '竹林结界道', tier: 1, tierLabel: '深层区域', theme: 'sakura_isle', minLv: 7, maxLv: 11, minStepsToAdvance: 5,
          ecologyDesc: '布满符印的幽静竹林，常见隐蔽型与暗步少女。',
          spawns: [{id:231,weight:26},{id:229,weight:24},{id:210,weight:26},{id:239,weight:24}] },
        { id: 'w2_c1_z2', name: '破魔本堂前庭', tier: 2, tierLabel: '核心区域', theme: 'azure_sunset', minLv: 11, maxLv: 15, minStepsToAdvance: 6,
          ecologyDesc: '学园高层检阅之所，蜕变少女与力战型新生汇聚。',
          spawns: [{id:210,weight:28},{id:230,weight:24},{id:240,weight:24},{id:221,weight:24}] }
      ],
      trialBoss: {
        name: '镇灵契约师 · 绫音', roleLabel: '地域镇灵契约师',
        typeTheme: 'fighting', typeThemeLabel: '格斗系',
        isContractor: true, gender: 'female', portrait: F_PORTRAIT,
        quote: '初来绯月忍都的旅人，先让我的破魔小队检验你的指挥吧。', paletteKey: 'gosha',
        waves: [{ name: '镇灵契约师 · 绫音', isContractor: true, gender: 'female', portrait: F_PORTRAIT, quote: '初来绯月忍都的旅人，先让我的破魔小队检验你的指挥吧。', team: [{id:204,lv:17},{id:210,lv:20}] }]
      }
    },
    {
      id: 'w2_ch2', num: '02', worldId: 'w02_shinobi',
      badgeName: '紫电结晶', regionName: '暗街霓虹 · 紫电高架', subTitle: '暗街霓虹 · 紫电高架',
      crystalIcon: 'art/icons/ico_crystal_2.png', theme: 'iron_storm',
      mapX: 215, mapY: 225, links: ['w2_ch3'],
      recLv: 'Lv.12-26', rewardMin: 2900, rewardMax: 4300, unlockReq: 'w2_ch1',
      trialPrereq: { minSteps: 5, minZones: 2 },
      zones: [
        { id: 'w2_c2_z0', name: '新宿雨夜后巷', tier: 0, tierLabel: '初始区域', theme: 'iron_storm', minLv: 12, maxLv: 16, minStepsToAdvance: 4,
          ecologyDesc: '霓虹映照积水的暗巷，疾电与侦察型少女暗中巡逻。',
          spawns: [{id:245,weight:28},{id:231,weight:26},{id:237,weight:24},{id:240,weight:22}] },
        { id: 'w2_c2_z1', name: '高压变电中庭', tier: 1, tierLabel: '深层区域', theme: 'iron_storm', minLv: 16, maxLv: 20, minStepsToAdvance: 5,
          ecologyDesc: '电流嗡鸣的高架中庭，雷系少女常在此汲取灵压。',
          spawns: [{id:213,weight:26},{id:246,weight:24},{id:232,weight:26},{id:216,weight:24}] },
        { id: 'w2_c2_z2', name: '紫电屋顶回廊', tier: 2, tierLabel: '核心区域', theme: 'azure_sunset', minLv: 19, maxLv: 23, minStepsToAdvance: 6,
          ecologyDesc: '俯瞰不夜城的摩天回廊，精英雷遁与御三家少女盘踞于此。',
          spawns: [{id:213,weight:22},{id:214,weight:22},{id:246,weight:20},{id:217,weight:22},{id:201,weight:7},{id:204,weight:7}] }
      ],
      trialBoss: {
        name: '镇灵契约师 · 玲奈', roleLabel: '地域镇灵契约师',
        typeTheme: 'flying', typeThemeLabel: '飞行系',
        isContractor: true, gender: 'female', portrait: F_PORTRAIT,
        quote: '霓虹之下速度决定一切，你能追上她们的雷影吗？', paletteKey: 'gosha',
        waves: [{ name: '镇灵契约师 · 玲奈', isContractor: true, gender: 'female', portrait: F_PORTRAIT, quote: '霓虹之下速度决定一切，你能追上她们的雷影吗？', team: [{id:231,lv:23},{id:246,lv:26}] }]
      }
    },
    {
      id: 'w2_ch3', num: '03', worldId: 'w02_shinobi',
      badgeName: '幻雷结晶', regionName: '旧都地下 · 幻雷地铁', subTitle: '旧都地下 · 幻雷地铁',
      crystalIcon: 'art/icons/ico_crystal_4.png', theme: 'iron_storm',
      mapX: 315, mapY: 130, links: ['w2_ch4'],
      recLv: 'Lv.18-32', rewardMin: 4200, rewardMax: 6000, unlockReq: 'w2_ch2',
      trialPrereq: { minSteps: 5, minZones: 2 },
      zones: [
        { id: 'w2_c3_z0', name: '废弃站台外环', tier: 0, tierLabel: '初始区域', theme: 'iron_storm', minLv: 18, maxLv: 22, minStepsToAdvance: 4,
          ecologyDesc: '回荡着电弧余音的旧站台，幽影与疾风少女频繁现身。',
          spawns: [{id:231,weight:26},{id:232,weight:24},{id:233,weight:26},{id:241,weight:24}] },
        { id: 'w2_c3_z1', name: '幽蓝电缆隧洞', tier: 1, tierLabel: '深层区域', theme: 'polar_ice', minLv: 22, maxLv: 26, minStepsToAdvance: 5,
          ecologyDesc: '光线稀薄的地下隧洞，充斥着拟态与超能少女。',
          spawns: [{id:216,weight:26},{id:234,weight:24},{id:243,weight:26},{id:242,weight:24}] },
        { id: 'w2_c3_z2', name: '幻雷核心变电所', tier: 2, tierLabel: '核心区域', theme: 'mirror_sanctum', minLv: 26, maxLv: 30, minStepsToAdvance: 6,
          ecologyDesc: '旧都灵压汇聚的地下枢纽，雪风与幻电主力守护此地。',
          spawns: [{id:217,weight:24},{id:214,weight:22},{id:244,weight:22},{id:246,weight:22},{id:207,weight:10}] }
      ],
      trialBoss: {
        name: '镇灵契约师 · 枫华', roleLabel: '地域镇灵契约师',
        typeTheme: 'electric', typeThemeLabel: '电系',
        isContractor: true, gender: 'female', portrait: F_PORTRAIT,
        quote: '地下轨道的每一束雷光，都会封锁你的退路。', paletteKey: 'gosha',
        waves: [{ name: '镇灵契约师 · 枫华', isContractor: true, gender: 'female', portrait: F_PORTRAIT, quote: '地下轨道的每一束雷光，都会封锁你的退路。', team: [{id:213,lv:28},{id:216,lv:30},{id:217,lv:32}] }]
      }
    },
    {
      id: 'w2_ch4', num: '04', worldId: 'w02_shinobi',
      badgeName: '机巧结晶', regionName: '重工特区 · 机巧船坞', subTitle: '重工特区 · 机巧船坞',
      crystalIcon: 'art/icons/ico_crystal_5.png', theme: 'iron_storm',
      mapX: 430, mapY: 225, links: ['w2_ch5'],
      recLv: 'Lv.25-38', rewardMin: 6000, rewardMax: 8400, unlockReq: 'w2_ch3',
      trialPrereq: { minSteps: 5, minZones: 2 },
      zones: [
        { id: 'w2_c4_z0', name: '钢材装卸码头', tier: 0, tierLabel: '初始区域', theme: 'iron_storm', minLv: 25, maxLv: 29, minStepsToAdvance: 4,
          ecologyDesc: '巨型机械臂林立的港区外环，武装与钢系少女活跃。',
          spawns: [{id:235,weight:26},{id:243,weight:26},{id:253,weight:24},{id:233,weight:24}] },
        { id: 'w2_c4_z1', name: '自动装配中枢', tier: 1, tierLabel: '深层区域', theme: 'iron_storm', minLv: 29, maxLv: 33, minStepsToAdvance: 5,
          ecologyDesc: '机械轰鸣不息的流水线核心，高阶机巧与幻潮少女在此巡检。',
          spawns: [{id:236,weight:24},{id:244,weight:24},{id:219,weight:22},{id:234,weight:18},{id:208,weight:12}] },
        { id: 'w2_c4_z2', name: '重装机甲试验场', tier: 2, tierLabel: '核心区域', theme: 'mirror_sanctum', minLv: 33, maxLv: 37, minStepsToAdvance: 6,
          ecologyDesc: '特区最深处的保密靶场，出没武装展开态与重炮主力。',
          spawns: [{id:219,weight:26},{id:220,weight:22},{id:254,weight:26},{id:236,weight:26}] }
      ],
      trialBoss: {
        name: '镇灵契约师 · 克洛伊', roleLabel: '地域镇灵契约师',
        typeTheme: 'psychic', typeThemeLabel: '超能系',
        isContractor: true, gender: 'female', portrait: F_PORTRAIT,
        quote: '血肉之躯终有极限，让机巧武装给你上一课。', paletteKey: 'tma_tech',
        waves: [{ name: '镇灵契约师 · 克洛伊', isContractor: true, gender: 'female', portrait: F_PORTRAIT, quote: '血肉之躯终有极限，让机巧武装给你上一课。', team: [{id:233,lv:34},{id:235,lv:35},{id:234,lv:36},{id:236,lv:38}] }]
      }
    },
    {
      id: 'w2_ch5', num: '05', worldId: 'w02_shinobi',
      badgeName: '翠影结晶', regionName: '雾隐溪谷 · 翠影古林', subTitle: '雾隐溪谷 · 翠影古林',
      crystalIcon: 'art/icons/ico_crystal_6.png', theme: 'sakura_isle',
      mapX: 545, mapY: 315, links: ['w2_ch6', 'w2_sp_sword'],
      recLv: 'Lv.32-45', rewardMin: 8600, rewardMax: 11800, unlockReq: 'w2_ch4',
      trialPrereq: { minSteps: 5, minZones: 2 },
      zones: [
        { id: 'w2_c5_z0', name: '浓雾药草坡', tier: 0, tierLabel: '初始区域', theme: 'sakura_isle', minLv: 32, maxLv: 37, minStepsToAdvance: 4,
          ecologyDesc: '终年弥漫草木清香的山坡，毒草与影遁少女常于雾中穿梭。',
          spawns: [{id:237,weight:22},{id:238,weight:28},{id:221,weight:26},{id:241,weight:24}] },
        { id: 'w2_c5_z1', name: '古藤吊桥峡', tier: 1, tierLabel: '深层区域', theme: 'sakura_isle', minLv: 36, maxLv: 41, minStepsToAdvance: 5,
          ecologyDesc: '悬于溪谷之上的隐秘峡道，擅长埋伏与剧毒的少女驻守。',
          spawns: [{id:238,weight:26},{id:247,weight:24},{id:242,weight:26},{id:222,weight:24}] },
        { id: 'w2_c5_z2', name: '翠影花葬秘庭', tier: 2, tierLabel: '核心区域', theme: 'mirror_sanctum', minLv: 40, maxLv: 44, minStepsToAdvance: 6,
          ecologyDesc: '深林尽头的幽暗花庭，高阶翠影少女守护着古林灵脉。',
          spawns: [{id:222,weight:28},{id:248,weight:26},{id:238,weight:22},{id:211,weight:24}] }
      ],
      trialBoss: {
        name: '镇灵契约师 · 翠莲', roleLabel: '地域镇灵契约师',
        typeTheme: 'poison', typeThemeLabel: '毒系',
        isContractor: true, gender: 'female', portrait: F_PORTRAIT,
        quote: '吸入雾林花香的一刻，胜负就已经写下了。', paletteKey: 'gosha',
        waves: [{ name: '镇灵契约师 · 翠莲', isContractor: true, gender: 'female', portrait: F_PORTRAIT, quote: '吸入雾林花香的一刻，胜负就已经写下了。', team: [{id:237,lv:40},{id:221,lv:41},{id:247,lv:42},{id:238,lv:43},{id:222,lv:45}] }]
      }
    },
    {
      id: 'w2_ch6', num: '06', worldId: 'w02_shinobi',
      badgeName: '绯刃结晶', regionName: '赤月剑冢 · 绯刃废城', subTitle: '赤月剑冢 · 绯刃废城',
      crystalIcon: 'art/icons/ico_crystal_7.png', theme: 'azure_sunset',
      mapX: 655, mapY: 205, links: ['w2_ch7'],
      recLv: 'Lv.39-50', rewardMin: 11800, rewardMax: 16200, unlockReq: 'w2_ch5',
      trialPrereq: { minSteps: 5, minZones: 2 },
      zones: [
        { id: 'w2_c6_z0', name: '断刀古阶梯', tier: 0, tierLabel: '初始区域', theme: 'azure_sunset', minLv: 39, maxLv: 43, minStepsToAdvance: 4,
          ecologyDesc: '插满残剑的红月山阶，锐意凌厉的剑客少女栖息于此。',
          spawns: [{id:223,weight:24},{id:230,weight:26},{id:251,weight:24},{id:242,weight:26}] },
        { id: 'w2_c6_z1', name: '绯红天守残垣', tier: 1, tierLabel: '深层区域', theme: 'iron_storm', minLv: 43, maxLv: 47, minStepsToAdvance: 5,
          ecologyDesc: '血月照耀的废城高台，烈焰与时砂少女交错游走。',
          spawns: [{id:242,weight:24},{id:252,weight:28},{id:249,weight:24},{id:224,weight:24}] },
        { id: 'w2_c6_z2', name: '剑鬼试炼祭台', tier: 2, tierLabel: '核心区域', theme: 'mirror_sanctum', minLv: 46, maxLv: 50, minStepsToAdvance: 6,
          ecologyDesc: '绯刃剑气凝聚的核心祭台，高稀有度斩击少女镇守。',
          spawns: [{id:224,weight:28},{id:250,weight:24},{id:212,weight:24},{id:242,weight:24}] }
      ],
      trialBoss: {
        name: '镇灵契约师 · 薇薇安', roleLabel: '地域镇灵契约师',
        typeTheme: 'steel', typeThemeLabel: '钢系',
        isContractor: true, gender: 'female', portrait: F_PORTRAIT,
        quote: '剑锋所指无坚不摧，迎战我的绯刃剑鬼阵列！', paletteKey: 'gosha',
        waves: [{ name: '镇灵契约师 · 薇薇安', isContractor: true, gender: 'female', portrait: F_PORTRAIT, quote: '剑锋所指无坚不摧，迎战我的绯刃剑鬼阵列！', team: [{id:219,lv:45},{id:230,lv:46},{id:251,lv:47},{id:202,lv:48},{id:252,lv:49},{id:224,lv:50}] }]
      }
    },
    {
      id: 'w2_ch7', num: '07', worldId: 'w02_shinobi',
      badgeName: '幽冥结晶', regionName: '夜宴黑市 · 幽冥魔街', subTitle: '夜宴黑市 · 幽冥魔街',
      crystalIcon: 'art/icons/ico_crystal_8.png', theme: 'polar_ice',
      mapX: 730, mapY: 335, links: ['w2_ch8', 'w2_sp_nomad'],
      recLv: 'Lv.45-55', rewardMin: 16200, rewardMax: 22400, unlockReq: 'w2_ch6',
      trialPrereq: { minSteps: 5, minZones: 2 },
      zones: [
        { id: 'w2_c7_z0', name: '黑雾灯笼巷', tier: 0, tierLabel: '初始区域', theme: 'polar_ice', minLv: 45, maxLv: 49, minStepsToAdvance: 4,
          ecologyDesc: '幽暗无光的魔界黑市外巷，流浪系与暗影少女暗中交易。',
          spawns: [{id:248,weight:28},{id:250,weight:26},{id:225,weight:22},{id:234,weight:24}] },
        { id: 'w2_c7_z1', name: '绯幕地下拍卖场', tier: 1, tierLabel: '深层区域', theme: 'mirror_sanctum', minLv: 49, maxLv: 52, minStepsToAdvance: 5,
          ecologyDesc: '华丽诡谲的地下穹顶，聚集着魅影与超能型高阶少女。',
          spawns: [{id:250,weight:26},{id:248,weight:24},{id:226,weight:26},{id:234,weight:24}] },
        { id: 'w2_c7_z2', name: '猩红夜宴大厅', tier: 2, tierLabel: '核心区域', theme: 'raid_yuanshen', minLv: 52, maxLv: 55, minStepsToAdvance: 6,
          ecologyDesc: '唯有强者受邀踏入的深处殿堂，夜宴之主静待访客。',
          spawns: [{id:226,weight:28},{id:250,weight:24},{id:248,weight:22},{id:215,weight:26}] }
      ],
      trialBoss: {
        name: '镇灵契约师 · 瑟拉菲娜', roleLabel: '地域镇灵契约师',
        typeTheme: 'ghost', typeThemeLabel: '幽灵系',
        isContractor: true, gender: 'female', portrait: F_PORTRAIT,
        quote: '欢迎光临猩红夜宴，今晚的筹码便是你的契约书。', paletteKey: 'demon',
        waves: [{ name: '镇灵契约师 · 瑟拉菲娜', isContractor: true, gender: 'female', portrait: F_PORTRAIT, quote: '欢迎光临猩红夜宴，今晚的筹码便是你的契约书。', team: [{id:205,lv:50},{id:225,lv:51},{id:230,lv:52},{id:242,lv:53},{id:206,lv:54},{id:226,lv:55}] }]
      }
    },
    {
      id: 'w2_ch8', num: '08', worldId: 'w02_shinobi',
      badgeName: '业火结晶', regionName: '绯焰炼狱 · 业火炉心', subTitle: '绯焰炼狱 · 业火炉心',
      crystalIcon: 'art/icons/ico_crystal_1.png', theme: 'iron_storm',
      mapX: 810, mapY: 165, links: ['w2_horizon'],
      recLv: 'Lv.52-61', rewardMin: 22000, rewardMax: 30000, unlockReq: 'w2_ch7',
      trialPrereq: { minSteps: 5, minZones: 2 },
      zones: [
        { id: 'w2_c8_z0', name: '熔铁外环长桥', tier: 0, tierLabel: '初始区域', theme: 'iron_storm', minLv: 51, maxLv: 55, minStepsToAdvance: 4,
          ecologyDesc: '炙热火星翻涌的钢骨长桥，重装炮击与炎拳少女守备。',
          spawns: [{id:227,weight:22},{id:254,weight:28},{id:224,weight:26},{id:220,weight:24}] },
        { id: 'w2_c8_z1', name: '炎魔锻造工坊', tier: 1, tierLabel: '深层区域', theme: 'azure_sunset', minLv: 54, maxLv: 58, minStepsToAdvance: 5,
          ecologyDesc: '流淌赤金魔焰的巨型炉坊，高火力少女在此锤炼武装。',
          spawns: [{id:254,weight:28},{id:228,weight:26},{id:220,weight:24},{id:252,weight:22}] },
        { id: 'w2_c8_z2', name: '业火核心穹顶', tier: 2, tierLabel: '核心区域', theme: 'raid_yuanshen', minLv: 57, maxLv: 61, minStepsToAdvance: 6,
          ecologyDesc: '直面绯月核心的高温圣殿，爆炎与雷煌主力齐聚。',
          spawns: [{id:228,weight:28},{id:254,weight:24},{id:218,weight:24},{id:212,weight:24}] }
      ],
      trialBoss: {
        name: '镇灵契约师 · 绯月凛', roleLabel: '地域镇灵契约师',
        typeTheme: 'fire', typeThemeLabel: '火系',
        isContractor: true, gender: 'female', portrait: F_PORTRAIT,
        quote: '八枚结晶的最后一道业火门扉，烧尽你的犹豫吧！', paletteKey: 'demon',
        waves: [{ name: '镇灵契约师 · 绯月凛', isContractor: true, gender: 'female', portrait: F_PORTRAIT, quote: '八枚结晶的最后一道业火门扉，烧尽你的犹豫吧！', team: [{id:223,lv:55},{id:249,lv:56},{id:227,lv:57},{id:250,lv:58},{id:254,lv:59},{id:228,lv:60}] }]
      }
    },
    {
      id: 'w2_horizon', num: '∞', worldId: 'w02_shinobi',
      badgeName: '断界长廊', regionName: '绯月彼端 · 断界长廊', subTitle: '终途地域 · 50步劲敌试炼',
      crystalIcon: 'art/icons/ico_stargate.png', theme: 'mirror_sanctum',
      mapX: 878, mapY: 270, links: ['w2_ch9'],
      noCrystal: true, isHorizon: true,
      recLv: 'Lv.62-75', rewardMin: 28000, rewardMax: 42000, unlockReq: 'w2_ch8',
      trialPrereq: { minSteps: 50, minZones: 1 },
      zones: [
        { id: 'w2_hz_z0', name: '断界星廊 · 初段', tier: 0, tierLabel: '初始区域', theme: 'mirror_sanctum', minLv: 61, maxLv: 66, minStepsToAdvance: 6,
          ecologyDesc: '通往绯月五殿的寂静长廊，驻守高阶影忍与雷光主力。',
          spawns: [{id:212,weight:25},{id:215,weight:25},{id:218,weight:25},{id:220,weight:25}] },
        { id: 'w2_hz_z1', name: '绯月裂隙 · 中段', tier: 1, tierLabel: '深层区域', theme: 'raid_yuanshen', minLv: 65, maxLv: 70, minStepsToAdvance: 8,
          ecologyDesc: '魔力与星光剧烈交汇的裂隙带，常见三段满阶少女。',
          spawns: [{id:203,weight:25},{id:206,weight:25},{id:209,weight:25},{id:224,weight:25}] },
        { id: 'w2_hz_z2', name: '冠位门扉 · 终段', tier: 2, tierLabel: '核心区域', theme: 'raid_yuanshen', minLv: 69, maxLv: 74, minStepsToAdvance: 10,
          ecologyDesc: '绯月冠位通行证的最后前廊，探索满 50 步方可迎战劲敌契约师。',
          spawns: [{id:226,weight:25},{id:228,weight:25},{id:254,weight:25},{id:222,weight:25}] }
      ],
      trialBoss: {
        name: '劲敌契约师 · 雾香', roleLabel: '劲敌契约师',
        isContractor: true, gender: 'female', portrait: F_PORTRAIT,
        quote: '能独自闯到这里算你厉害……但在跨进绯月五殿前，先赢过我！', paletteKey: 'gosha',
        waves: [{ name: '劲敌契约师 · 雾香', isContractor: true, gender: 'female', portrait: F_PORTRAIT, quote: '能独自闯到这里算你厉害……但在跨进绯月五殿前，先赢过我！', team: [{id:212,lv:70},{id:215,lv:72},{id:218,lv:73},{id:203,lv:75}] }]
      }
    },
    {
      id: 'w2_ch9', num: '09', worldId: 'w02_shinobi',
      badgeName: '绯月冠位通行证', regionName: '绯月五殿 · 冠位通行证', subTitle: '五殿15连战 · 联通界门',
      crystalIcon: 'art/icons/ico_crystal_crown.png', theme: 'raid_yuanshen',
      mapX: 938, mapY: 145, links: ['w2_sp_abyss'],
      isCrown: true, isGauntlet: true,
      recLv: 'Lv.70-100', rewardMin: 60000, rewardMax: 95000, unlockReq: 'w2_horizon',
      trialPrereq: { minSteps: 0, minZones: 0 },
      zones: [],
      gauntletHalls: [
        { stageIdx: 0, hallName: '第一殿 · 黑钢暗刃殿', masterName: '四天王 · 赛琳', roleTag: '四天王', typeTheme: 'steel', typeThemeLabel: '钢系', aceId: 255, aceName: '英格丽德', aceLv: 75, unlockCap: 82, retainerCount: 2, healAfter: true },
        { stageIdx: 1, hallName: '第二殿 · 狱炎魔都殿', masterName: '四天王 · 卡蜜拉', roleTag: '四天王', typeTheme: 'fire', typeThemeLabel: '火系', aceId: 256, aceName: '阿斯塔录', aceLv: 82, unlockCap: 88, retainerCount: 2, healAfter: true },
        { stageIdx: 2, hallName: '第三殿 · 冻夜冥冰殿', masterName: '四天王 · 冰织', roleTag: '四天王', typeTheme: 'ghost', typeThemeLabel: '幽灵系', aceId: 257, aceName: '鬼崎绮罗罗', aceLv: 88, unlockCap: 94, retainerCount: 2, healAfter: true },
        { stageIdx: 3, hallName: '第四殿 · 幻龙星穹殿', masterName: '四天王 · 雷音', roleTag: '四天王', typeTheme: 'psychic', typeThemeLabel: '超能系', aceId: 258, aceName: '安涅罗洁', aceLv: 94, unlockCap: 100, retainerCount: 2, healAfter: true },
        { stageIdx: 4, hallName: '最终殿 · 绯月冠位王座', masterName: '绯月冠军 · 莉莉安', roleTag: '绯月冠军', typeTheme: null, typeThemeLabel: '无属性倾向', aceId: 259, aceName: '莉莉姆', aceLv: 100, unlockCap: null, retainerCount: 2, healAfter: false }
      ],
      trialBoss: {
        name: '绯月四天王 & 绯月冠军', roleLabel: '五殿15连战', isContractor: true, gender: 'female',
        portrait: F_PORTRAIT,
        quote: '突破绯月五殿试炼，以绯月冠位连通双界星轨！', paletteKey: 'demon',
        waves: [
          // 第一殿 · 黑钢暗刃殿（赛琳 · 钢系 · 英格丽德 Lv.75）
          { stageIdx: 0, stageName: '第一殿 · 黑钢暗刃殿', subIdx: 0, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: F_PORTRAIT, name: '暗刃侍从 · 汐音', quote: '请先领教黑钢暗刃的外廊守卫。', team: [{id:202,lv:67},{id:219,lv:68},{id:230,lv:68},{id:236,lv:69}] },
          { stageIdx: 0, stageName: '第一殿 · 黑钢暗刃殿', subIdx: 1, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: F_PORTRAIT, name: '暗刃首席 · 璃月', quote: '跨过我，赛琳大人就在殿后等着你。', team: [{id:203,lv:68},{id:220,lv:69},{id:244,lv:69},{id:252,lv:70}] },
          { stageIdx: 0, stageName: '第一殿 · 黑钢暗刃殿', subIdx: 2, roleTag: '四天王', isContractor: true, isMaster: true, healAfter: true, aceId: 255, portrait: F_PORTRAIT, name: '四天王 · 赛琳', quote: '以黑钢与夜幕之名，「英格丽德」，斩落一切！', team: [{id:203,lv:71},{id:220,lv:72},{id:224,lv:73},{id:252,lv:73},{id:254,lv:74},{id:255,lv:75}] },
          // 第二殿 · 狱炎魔都殿（卡蜜拉 · 火系 · 阿斯塔录 Lv.82）
          { stageIdx: 1, stageName: '第二殿 · 狱炎魔都殿', subIdx: 0, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: F_PORTRAIT, name: '狱炎侍从 · 炽羽', quote: '感受来自绯焰深处的灼热压力吧。', team: [{id:223,lv:73},{id:227,lv:74},{id:249,lv:74},{id:253,lv:75}] },
          { stageIdx: 1, stageName: '第二殿 · 狱炎魔都殿', subIdx: 1, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: F_PORTRAIT, name: '狱炎首席 · 玛利亚', quote: '很好！卡蜜拉大人的炎座就在前方。', team: [{id:224,lv:74},{id:228,lv:75},{id:250,lv:75},{id:254,lv:76}] },
          { stageIdx: 1, stageName: '第二殿 · 狱炎魔都殿', subIdx: 2, roleTag: '四天王', isContractor: true, isMaster: true, healAfter: true, aceId: 256, portrait: F_PORTRAIT, name: '四天王 · 卡蜜拉', quote: '炽热魔焰已然苏醒——「阿斯塔录」，降临！', team: [{id:223,lv:77},{id:250,lv:78},{id:224,lv:79},{id:254,lv:80},{id:228,lv:81},{id:256,lv:82}] },
          // 第三殿 · 冻夜冥冰殿（冰织 · 幽灵系 · 鬼崎绮罗罗 Lv.88）
          { stageIdx: 2, stageName: '第三殿 · 冻夜冥冰殿', subIdx: 0, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: F_PORTRAIT, name: '冥冰侍从 · 凛雪', quote: '踏入冻夜回廊，每一步都格外冰冷。', team: [{id:205,lv:79},{id:225,lv:80},{id:240,lv:80},{id:241,lv:81}] },
          { stageIdx: 2, stageName: '第三殿 · 冻夜冥冰殿', subIdx: 1, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: F_PORTRAIT, name: '冥冰首席 · 雪乃', quote: '挺住这份寒意，去面对冰织大人吧。', team: [{id:206,lv:80},{id:226,lv:81},{id:230,lv:81},{id:242,lv:82}] },
          { stageIdx: 2, stageName: '第三殿 · 冻夜冥冰殿', subIdx: 2, roleTag: '四天王', isContractor: true, isMaster: true, healAfter: true, aceId: 257, portrait: F_PORTRAIT, name: '四天王 · 冰织', quote: '冥霜凝结万籁寂静——「鬼崎绮罗罗」，出阵！', team: [{id:205,lv:83},{id:230,lv:84},{id:242,lv:85},{id:206,lv:86},{id:226,lv:87},{id:257,lv:88}] },
          // 第四殿 · 幻龙星穹殿（雷音 · 超能系 · 安涅罗洁 Lv.94）
          { stageIdx: 3, stageName: '第四殿 · 幻龙星穹殿', subIdx: 0, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: F_PORTRAIT, name: '星穹侍从 · 奏鸣', quote: '精神与星念交织，你能保持清醒吗？', team: [{id:208,lv:85},{id:214,lv:86},{id:234,lv:86},{id:236,lv:87}] },
          { stageIdx: 3, stageName: '第四殿 · 幻龙星穹殿', subIdx: 1, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: F_PORTRAIT, name: '星穹首席 · 艾莉丝', quote: '最后一道门扉已开，雷音大人正在等你！', team: [{id:209,lv:86},{id:215,lv:87},{id:242,lv:87},{id:250,lv:88}] },
          { stageIdx: 3, stageName: '第四殿 · 幻龙星穹殿', subIdx: 2, roleTag: '四天王', isContractor: true, isMaster: true, healAfter: true, aceId: 258, portrait: F_PORTRAIT, name: '四天王 · 雷音', quote: '以幻龙与星念之名——迎战我与「安涅罗洁」！', team: [{id:234,lv:89},{id:236,lv:90},{id:242,lv:91},{id:209,lv:92},{id:215,lv:93},{id:258,lv:94}] },
          // 最终殿 · 绯月冠位王座（莉莉安 · 无属性倾向 · 唯一 Lv.100 压轴 莉莉姆）
          { stageIdx: 4, stageName: '最终殿 · 绯月冠位王座', subIdx: 0, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: F_PORTRAIT, name: '绯月近卫 · 魅影', quote: '这里是绯月王座外廊，止步于此吧。', team: [{id:212,lv:90},{id:222,lv:91},{id:246,lv:91},{id:252,lv:92}] },
          { stageIdx: 4, stageName: '最终殿 · 绯月冠位王座', subIdx: 1, roleTag: '殿堂侍从', isContractor: true, isMaster: false, portrait: F_PORTRAIT, name: '绯月首席 · 芙蕾雅', quote: '去吧，莉莉安陛下已在绯月王座等候！', team: [{id:203,lv:91},{id:209,lv:92},{id:228,lv:92},{id:254,lv:93}] },
          { stageIdx: 4, stageName: '最终殿 · 绯月冠位王座', subIdx: 2, roleTag: '绯月冠军', isContractor: true, isMaster: true, isChampion: true, aceId: 259, portrait: F_PORTRAIT, name: '绯月冠军 · 莉莉安', quote: '跨越孤立而登临此巅，真令人惊喜！以「莉莉姆」之名，开启双界联通的终极一战！', team: [{id:218,lv:94},{id:222,lv:95},{id:255,lv:96},{id:256,lv:97},{id:258,lv:98},{id:259,lv:100}] }
        ]
      }
    },
    // 三大秘境 / 法则圣域
    {
      id: 'w2_sp_sword', num: '刃', worldId: 'w02_shinobi',
      badgeName: '断刃秘境', regionName: '秘境地域 · 断刃秘境', subTitle: '秘境 · 忍道修炼场',
      crystalIcon: 'art/icons/ico_crystal_5.png', theme: 'sakura_isle',
      mapX: 335, mapY: 420, links: [], isDungeon: true,
      recLv: 'Lv.43-54', rewardMin: 21000, rewardMax: 31000, unlockReq: 'w2_ch5',
      trialPrereq: { minSteps: 5, minZones: 2 },
      zones: [
        { id: 'w2_sw_z0', name: '古刀试炼场', tier: 0, tierLabel: '初始区域', theme: 'sakura_isle', minLv: 43, maxLv: 47, minStepsToAdvance: 4,
          ecologyDesc: '藏匿于雾林深处的旧剑道场，常见疾斩少女。',
          spawns: [{id:230,weight:26},{id:232,weight:26},{id:223,weight:24},{id:240,weight:24}] },
        { id: 'w2_sw_z1', name: '影雷鸣剑廊', tier: 1, tierLabel: '深层区域', theme: 'iron_storm', minLv: 47, maxLv: 51, minStepsToAdvance: 5,
          ecologyDesc: '雷弧劈落的古木回廊，迅雷与幻潮少女交锋于此。',
          spawns: [{id:202,weight:24},{id:205,weight:24},{id:208,weight:18},{id:214,weight:17},{id:217,weight:17}] },
        { id: 'w2_sw_z2', name: '断刃极意碑', tier: 2, tierLabel: '核心区域', theme: 'mirror_sanctum', minLv: 50, maxLv: 54, minStepsToAdvance: 6,
          ecologyDesc: '刻满古老忍术的石碑前，高阶御三家形态现身。',
          spawns: [{id:203,weight:26},{id:206,weight:26},{id:209,weight:24},{id:224,weight:24}] }
      ],
      trialBoss: {
        name: '秘境契约师 · 夕雾', roleLabel: '秘境镇灵契约师',
        isContractor: true, gender: 'female', portrait: F_PORTRAIT,
        quote: '能否承接断刃秘境的迅雷剑意，就看这一战了！', paletteKey: 'gosha',
        waves: [{ name: '秘境契约师 · 夕雾', isContractor: true, gender: 'female', portrait: F_PORTRAIT, quote: '能否承接断刃秘境的迅雷剑意，就看这一战了！', team: [{id:202,lv:50},{id:205,lv:52},{id:203,lv:54}] }]
      }
    },
    {
      id: 'w2_sp_nomad', num: '夜', worldId: 'w02_shinobi',
      badgeName: '暗曜魔窟', regionName: '秘境地域 · 暗曜魔窟', subTitle: '秘境 · 魔族禁地',
      crystalIcon: 'art/icons/ico_crystal_7.png', theme: 'polar_ice',
      mapX: 645, mapY: 72, links: [], isDungeon: true,
      recLv: 'Lv.56-65', rewardMin: 29000, rewardMax: 43000, unlockReq: 'w2_ch7',
      trialPrereq: { minSteps: 5, minZones: 2 },
      zones: [
        { id: 'w2_nm_z0', name: '黑曜石阶窟', tier: 0, tierLabel: '初始区域', theme: 'polar_ice', minLv: 55, maxLv: 59, minStepsToAdvance: 4,
          ecologyDesc: '魔气缭绕的黑曜洞穴，流浪系高阶少女盘踞。',
          spawns: [{id:248,weight:28},{id:250,weight:26},{id:252,weight:24},{id:244,weight:22}] },
        { id: 'w2_nm_z1', name: '猩红魔晶矿脉', tier: 1, tierLabel: '深层区域', theme: 'raid_yuanshen', minLv: 58, maxLv: 62, minStepsToAdvance: 5,
          ecologyDesc: '闪烁暗紫光辉的晶洞，武装与夜宴少女在此活跃。',
          spawns: [{id:254,weight:26},{id:220,weight:26},{id:226,weight:24},{id:228,weight:24}] },
        { id: 'w2_nm_z2', name: '暗曜王座前室', tier: 2, tierLabel: '核心区域', theme: 'raid_yuanshen', minLv: 61, maxLv: 65, minStepsToAdvance: 6,
          ecologyDesc: '压迫感十足的魔窟最深处，极少数传说少女偶尔现身。',
          spawns: [{id:255,weight:22},{id:256,weight:20},{id:226,weight:28},{id:254,weight:30}] }
      ],
      trialBoss: {
        name: '秘境契约师 · 莫妮卡', roleLabel: '秘境镇灵契约师',
        isContractor: true, gender: 'female', portrait: F_PORTRAIT,
        quote: '敢擅闯暗曜魔窟的人，必须付出应有的代价。', paletteKey: 'demon',
        waves: [{ name: '秘境契约师 · 莫妮卡', isContractor: true, gender: 'female', portrait: F_PORTRAIT, quote: '敢擅闯暗曜魔窟的人，必须付出应有的代价。', team: [{id:254,lv:60},{id:256,lv:62},{id:255,lv:64}] }]
      }
    },
    {
      id: 'w2_sp_abyss', num: '❖', worldId: 'w02_shinobi',
      badgeName: '绯月真源 · 深渊圣域', regionName: '法则圣域 · 绯月真源', subTitle: '法则圣域 · 双法则共鸣',
      crystalIcon: 'art/icons/ico_crystal_crown.png', theme: 'raid_yuanshen',
      mapX: 918, mapY: 395, links: [], isDungeon: true, isSanctum: true,
      recLv: 'Lv.78-100', rewardMin: 72000, rewardMax: 115000, unlockReq: 'w2_ch9',
      trialPrereq: { minSteps: 6, minZones: 2 },
      zones: [
        { id: 'w2_ab_z0', name: '血月外廊 · 影之回响', tier: 0, tierLabel: '初始区域', theme: 'mirror_sanctum', minLv: 78, maxLv: 84, minStepsToAdvance: 4,
          ecologyDesc: '倒映绯月的寂静回廊，驻守高阶魔族与机巧体。',
          spawns: [{id:255,weight:24},{id:256,weight:24},{id:257,weight:26},{id:258,weight:26}] },
        { id: 'w2_ab_z1', name: '真源裂隙 · 雷月交界', tier: 1, tierLabel: '深层区域', theme: 'raid_yuanshen', minLv: 84, maxLv: 90, minStepsToAdvance: 5,
          ecologyDesc: '魔血与雷霆法则交错之地，王牌少女现身频繁。',
          spawns: [{id:259,weight:28},{id:260,weight:24},{id:261,weight:24},{id:255,weight:24}] },
        { id: 'w2_ab_z2', name: '双法则核心深渊', tier: 2, tierLabel: '核心区域', theme: 'raid_yuanshen', minLv: 90, maxLv: 96, minStepsToAdvance: 6,
          ecologyDesc: '绯月忍都的世界本源，两位法则少女在此共鸣守候。',
          spawns: [{id:260,weight:36},{id:261,weight:36},{id:259,weight:28}] }
      ],
      trialBoss: {
        name: '法则少女 · 绯月真祖 & 破魔雷神', roleLabel: '法则终极试炼',
        quote: '双界既已联通，契约师……让我们见证你的忍道与星穹之道。', paletteKey: 'crimson_law',
        waves: [{ name: '法则少女 · 绯月真祖 & 破魔雷神', quote: '双界既已联通，契约师……让我们见证你的忍道与星穹之道。', team: [{id:259,lv:94},{id:260,lv:97},{id:261,lv:100}] }]
      }
    }
  ];

  SHINOBI_CHAPTERS.forEach(function (ch) {
    Astral.CHAPTERS.push(ch);
  });
})();
