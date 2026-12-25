// ============================================================================
// 《星海契约 · ASTRAL COVENANT》W-01 苍蓝星海数据库（150图鉴 + No.9001 远神）
// 含互动海图坐标 (mapX, mapY)、航线连线 links 与第九世代 6 种经验曲线
// ============================================================================
(function () {
  const Astral = (window.Astral = window.Astral || {});

  Astral.CUSTOM_SPRITES = {
    1: {
      normal: 'art/sprites/laffey_d_idle.gif',
      shiny: 'art/sprites/laffey_d_idle_shiny.gif',
      sheet: 'art/sprites/laffey_d_sheet.png',
      shinySheet: 'art/sprites/laffey_d_sheet_shiny.png',
      frameSize: 128, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 88
    },
    2: {
      normal: 'art/sprites/laffey_mk2.png',
      shiny: 'art/sprites/laffey_mk2_shiny.png',
      sheet: 'art/sprites/laffey_mk2_sheet.png',
      shinySheet: 'art/sprites/laffey_mk2_sheet_shiny.png',
      frameSize: 128, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 92
    },
    3: {
      normal: 'art/sprites/laffey_ii.png',
      shiny: 'art/sprites/laffey_ii_shiny.png',
      sheet: 'art/sprites/laffey_ii_sheet.png',
      shinySheet: 'art/sprites/laffey_ii_sheet_shiny.png',
      frameSize: 128, frameCount: 16,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 9,10,11,11,12, 0,1,2,1, 13,14,15, 0,3],
      idleFps: 4.8, stageSize: 96
    },
    4: {
      normal: 'art/sprites/javelin.png', shiny: 'art/sprites/javelin_shiny.png',
      sheet: 'art/sprites/javelin_sheet.png', shinySheet: 'art/sprites/javelin_sheet_shiny.png',
      frameSize: 128, frameCount: 9, stageSize: 88
    },
    5: {
      normal: 'art/sprites/javelin_mk2.png', shiny: 'art/sprites/javelin_mk2_shiny.png',
      sheet: 'art/sprites/javelin_mk2_sheet.png', shinySheet: 'art/sprites/javelin_mk2_sheet_shiny.png',
      frameSize: 128, frameCount: 9, stageSize: 92
    },
    6: {
      normal: 'art/sprites/javelin_oath.png', shiny: 'art/sprites/javelin_oath_shiny.png',
      sheet: 'art/sprites/javelin_oath_sheet.png', shinySheet: 'art/sprites/javelin_oath_sheet_shiny.png',
      frameSize: 128, frameCount: 9, stageSize: 96
    },
    7: {
      normal: 'art/sprites/ayanami.png', shiny: 'art/sprites/ayanami_shiny.png',
      sheet: 'art/sprites/ayanami_sheet.png', shinySheet: 'art/sprites/ayanami_sheet_shiny.png',
      frameSize: 128, frameCount: 9, stageSize: 88
    },
    8: {
      normal: 'art/sprites/ayanami_mk2.png', shiny: 'art/sprites/ayanami_mk2_shiny.png',
      sheet: 'art/sprites/ayanami_mk2_sheet.png', shinySheet: 'art/sprites/ayanami_mk2_sheet_shiny.png',
      frameSize: 128, frameCount: 9, stageSize: 92
    },
    9: {
      normal: 'art/sprites/ayanami_oni.png', shiny: 'art/sprites/ayanami_oni_shiny.png',
      sheet: 'art/sprites/ayanami_oni_sheet.png', shinySheet: 'art/sprites/ayanami_oni_sheet_shiny.png',
      frameSize: 128, frameCount: 9, stageSize: 96
    },
    10: {
      normal: 'art/sprites/z23.png', shiny: 'art/sprites/z23_shiny.png',
      sheet: 'art/sprites/z23_sheet.png', shinySheet: 'art/sprites/z23_sheet_shiny.png',
      frameSize: 128, frameCount: 9, stageSize: 88
    },
    11: {
      normal: 'art/sprites/z23_mk2.png', shiny: 'art/sprites/z23_mk2_shiny.png',
      sheet: 'art/sprites/z23_mk2_sheet.png', shinySheet: 'art/sprites/z23_mk2_sheet_shiny.png',
      frameSize: 128, frameCount: 9, stageSize: 92
    },
    12: {
      normal: 'art/sprites/z23_cmdr.png', shiny: 'art/sprites/z23_cmdr_shiny.png',
      sheet: 'art/sprites/z23_cmdr_sheet.png', shinySheet: 'art/sprites/z23_cmdr_sheet_shiny.png',
      frameSize: 128, frameCount: 9, stageSize: 96
    },
    9001: {
      normal: 'art/sprites/yuanshen_idle.gif', shiny: 'art/sprites/yuanshen_idle_shiny.gif',
      sheet: 'art/sprites/yuanshen_sheet.png', shinySheet: 'art/sprites/yuanshen_sheet_shiny.png',
      frameSize: 160, frameCount: 25,
      idleSeq: [0,1,2,1,0,3, 0,1,2,1, 15,16,16,17, 0,1,2,1, 18,19,19,20, 0,3],
      idleFps: 4.8,
      daycareIdleStart: 9, daycareIdleCount: 6,
      daycareSeq: [9,10,11,12,13,14, 9,10,11,12,13,14, 3, 15,16,16,17, 9,10,11,12,13,14, 18,19,19,20],
      daycareFps: 5.0,
      walkStart: 21, walkCount: 4, walkFps: 6.5,
      stageSize: 98
    }
  };

  // 第九世代 6 种累计经验曲线
  Astral.growthTotalExp = function (growth, level) {
    const n = Math.max(1, Math.min(100, level || 1));
    if (n <= 1) return 0;
    const n2 = n * n, n3 = n2 * n;
    if (growth === 'erratic') {
      if (n < 50) return Math.floor((n3 * (100 - n)) / 50);
      if (n < 68) return Math.floor((n3 * (150 - n)) / 100);
      if (n < 98) return Math.floor((n3 * Math.floor((1911 - 10 * n) / 3)) / 500);
      return Math.floor((n3 * (160 - n)) / 100);
    }
    if (growth === 'fast') return Math.floor((4 * n3) / 5);
    if (growth === 'medium_slow') return Math.max(0, Math.floor((6 / 5) * n3 - 15 * n2 + 100 * n - 140));
    if (growth === 'slow') return Math.floor((5 * n3) / 4);
    if (growth === 'fluctuating') {
      if (n < 15) return Math.floor((n3 * (Math.floor((n + 1) / 3) + 24)) / 50);
      if (n < 36) return Math.floor((n3 * (n + 14)) / 50);
      return Math.floor((n3 * (Math.floor(n / 2) + 32)) / 50);
    }
    return n3;
  };

  Astral.getExpToNextLevel = function (level, speciesId) {
    if (level >= 100) return 0;
    const sp = Astral.getSpecies(speciesId);
    const g = (sp && sp.growthRate) || 'medium_fast';
    return Math.max(10, Astral.growthTotalExp(g, level + 1) - Astral.growthTotalExp(g, level));
  };

  function buildLearnset(types, baseAtk, baseSpA, customList) {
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
      fairy:    preferPhy ? ['spirit_break','play_rough'] : ['disarm_voice','draining_kiss','dazzling_gleam','moonblast','starlight_nova']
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
    if (types[1] && byType[types[1]]) add(byType[types[1]][0], 5);
    for (let i = 1; i < pList.length; i++) add(pList[i], lvs[Math.min(i, lvs.length - 1)]);
    if (types[1] && byType[types[1]]) {
      const sList = byType[types[1]];
      if (sList[1]) add(sList[1], 16);
      if (sList[2]) add(sList[2], 32);
      if (sList[3]) add(sList[3], 44);
    }
    const cov = {
      fire: 'flash_cannon', water: 'ice_beam', electric: 'quick_attack', steel: 'fire_punch',
      ice: 'water_pulse', dragon: 'flamethrower', fairy: 'psychic', dark: 'iron_head',
      ghost: 'dark_pulse', psychic: 'dazzling_gleam', fighting: 'stone_edge', ground: 'rock_slide'
    };
    if (cov[types[0]]) add(cov[types[0]], 24);
    out.sort(function (a, b) { return a.lv - b.lv; });
    return out;
  }

  const CUSTOM_LS = {
    1:  [{lv:1,id:'ember'},{lv:1,id:'bullet_punch'},{lv:8,id:'quick_attack'},{lv:14,id:'flame_burst'},{lv:22,id:'flash_cannon'},{lv:32,id:'flamethrower'},{lv:42,id:'steel_beam'},{lv:52,id:'fire_blast'}],
    4:  [{lv:1,id:'aqua_jet'},{lv:1,id:'peck'},{lv:8,id:'water_pulse'},{lv:15,id:'aerial_ace'},{lv:24,id:'waterfall'},{lv:34,id:'acrobatics'},{lv:44,id:'brave_bird'},{lv:54,id:'hydro_pump'}],
    7:  [{lv:1,id:'spark'},{lv:1,id:'bite'},{lv:9,id:'sucker_punch'},{lv:16,id:'night_slash'},{lv:25,id:'wild_charge'},{lv:34,id:'knock_off'},{lv:45,id:'volt_tackle'},{lv:55,id:'dark_pulse'}],
    10: [{lv:1,id:'metal_claw'},{lv:1,id:'ember'},{lv:10,id:'mirror_shot'},{lv:18,id:'iron_head'},{lv:26,id:'flame_burst'},{lv:36,id:'flash_cannon'},{lv:46,id:'flamethrower'},{lv:56,id:'meteor_mash'}],
    149:[{lv:1,id:'confusion'},{lv:1,id:'water_pulse'},{lv:18,id:'psyshock'},{lv:28,id:'surf'},{lv:40,id:'psychic'},{lv:50,id:'hydro_pump'},{lv:60,id:'psystrike'},{lv:70,id:'starlight_nova'}],
    150:[{lv:1,id:'twister'},{lv:1,id:'ember'},{lv:18,id:'dragon_pulse'},{lv:28,id:'flamethrower'},{lv:40,id:'dragon_rush'},{lv:50,id:'fire_blast'},{lv:60,id:'draco_meteor'},{lv:70,id:'outrage'}],
    9001:[{lv:1,id:'disarm_voice'},{lv:1,id:'swift'},{lv:16,id:'draining_kiss'},{lv:26,id:'dazzling_gleam'},{lv:36,id:'play_rough'},{lv:46,id:'moonblast'},{lv:56,id:'psychic'},{lv:66,id:'starlight_nova'}]
  };
  CUSTOM_LS[2] = CUSTOM_LS[3] = CUSTOM_LS[1];
  CUSTOM_LS[5] = CUSTOM_LS[6] = CUSTOM_LS[4];
  CUSTOM_LS[8] = CUSTOM_LS[9] = CUSTOM_LS[7];
  CUSTOM_LS[11] = CUSTOM_LS[12] = CUSTOM_LS[10];

  // [id, name, types, factionKey(仅占位配色), rarity, [HP,Atk,Def,SpA,SpD,Spe], evoLv, evoTo, familyId, growth, baseExp]
  const CORE = [
    [1,  '拉菲',           ['fire','steel'],     'eagle',     3, [58,64,54,72,58,76],   16, 2,  1,  'medium_slow', 92],
    [2,  '拉菲·改',        ['fire','steel'],     'eagle',     4, [72,78,68,92,72,94],   36, 3,  1,  'medium_slow', 158],
    [3,  '拉菲 II',        ['fire','steel'],     'eagle',     5, [88,92,82,118,90,112], null, null, 1,'medium_slow', 245],
    [4,  '标枪',           ['water','flying'],   'royal',     3, [56,66,52,58,60,88],   16, 5,  4,  'medium_slow', 92],
    [5,  '标枪·改',        ['water','flying'],   'royal',     4, [70,84,64,74,72,106],  36, 6,  4,  'medium_slow', 158],
    [6,  '标枪·星穹誓约',  ['water','flying'],   'royal',     5, [84,104,76,92,86,126], null, null, 4,'medium_slow', 245],
    [7,  '绫波',           ['electric','dark'],  'sakura',    3, [50,86,44,64,48,84],   16, 8,  7,  'medium_slow', 92],
    [8,  '绫波·改',        ['electric','dark'],  'sakura',    4, [62,108,54,80,58,100], 36, 9,  7,  'medium_slow', 158],
    [9,  '绫波·鬼神觉醒',  ['electric','dark'],  'sakura',    5, [76,132,66,98,70,118], null, null, 7,'medium_slow', 245],
    [10, 'Z23',            ['steel','fire'],     'ironblood', 3, [60,72,62,68,60,62],   16, 11, 10, 'medium_slow', 94],
    [11, 'Z23·改',         ['steel','fire'],     'ironblood', 4, [76,90,78,86,74,76],   36, 12, 10, 'medium_slow', 160],
    [12, 'Z23·铁血统帅',   ['steel','fire'],     'ironblood', 5, [90,110,94,106,88,92], null, null, 10,'medium_slow', 248],
    [13, '伊丽莎白女王',   ['steel','fairy'],    'royal',     4, [96,82,92,104,98,64],  null, null, 13, 'slow', 210],
    [14, '圣地亚哥',       ['electric','flying'],'eagle',     4, [78,74,76,106,96,102], null, null, 14, 'medium_fast', 200],
    [15, '高雄',           ['dark','steel'],     'sakura',    4, [82,114,82,78,72,94],  null, null, 15, 'medium_fast', 198],
    [16, '爱宕',           ['fire','dark'],      'sakura',    4, [86,102,76,98,82,88],  null, null, 16, 'medium_fast', 198],
    [17, 'U-47',           ['water','dark'],     'ironblood', 4, [74,116,66,78,70,104], null, null, 17, 'medium_fast', 205],
    [18, '维托里奥·维内托',['steel','rock'],    'sardegna',  4, [102,104,104,88,88,68],null, null, 18, 'slow', 215],
    [19, '黎塞留',         ['fire','fairy'],     'iris',      4, [92,86,86,118,98,84],  null, null, 19, 'slow', 220],
    [20, '苏维埃罗西亚',   ['ice','steel'],      'northern',  4, [106,100,106,90,94,58],null, null, 20, 'slow', 220],
    [21, '逸仙',           ['water','rock'],     'dragon',    4, [104,64,118,86,118,52],null, null, 21, 'medium_fast', 205],
    [22, '宁海',           ['fighting','water'], 'dragon',    3, [82,86,84,68,78,66],   null, null, 22, 'medium_fast', 148],
    [23, '平海',           ['fighting','steel'], 'dragon',    3, [80,90,82,66,74,68],   null, null, 23, 'medium_fast', 148],
    [24, '胡德',           ['steel','water'],    'royal',     5, [108,92,90,116,104,80],null, null, 24, 'slow', 260],
    [25, '赤城',           ['fire','flying'],    'sakura',    5, [86,88,78,124,90,108], null, null, 25, 'slow', 265],
    [26, '加贺',           ['ice','flying'],     'sakura',    5, [86,92,82,120,90,104], null, null, 26, 'slow', 265],
    [27, '俾斯麦',         ['steel','dark'],     'ironblood', 5, [112,118,108,98,96,74],null, null, 27, 'slow', 272],
    [28, '新泽西',         ['dragon','electric'],'eagle',     5, [106,112,96,126,96,94],null, null, 28, 'slow', 280],
    [29, '企业',           ['flying','steel'],   'eagle',     5, [96,124,86,114,96,116],null, null, 29, 'slow', 295],
    [149,'观察者·零',      ['psychic','water'],  'law',       5, [116,96,104,142,122,100],null, null, 149,'slow', 310],
    [150,'花园',           ['dragon','fire'],    'law',       5, [110,126,96,138,100,110],null, null, 150,'slow', 310]
  ];

  const EXTRA = [
    ['萨拉托加',['flying','fairy'],'eagle',3], ['列克星敦',['flying','normal'],'eagle',3], ['克利夫兰',['normal','steel'],'eagle',3],
    ['海伦娜',['psychic','water'],'eagle',3], ['蒙彼利埃',['steel','water'],'eagle',3], ['埃尔德里奇',['electric','psychic'],'eagle',4],
    ['独立',['flying','fire'],'eagle',3], ['约克城',['flying','ice'],'eagle',4], ['大黄蜂',['bug','flying'],'eagle',3],
    ['华盛顿',['steel','ground'],'eagle',4], ['南达科他',['steel','fighting'],'eagle',4], ['巴尔的摩',['fighting','steel'],'eagle',4],
    ['布莱默顿',['fire','fighting'],'eagle',3], ['长岛',['ghost','normal'],'eagle',1], ['唐斯',['fire','normal'],'eagle',1],
    ['卡辛',['normal','ground'],'eagle',1], ['弗莱彻',['water','normal'],'eagle',2],
    ['厌战',['steel','fighting'],'royal',5], ['光辉',['fairy','flying'],'royal',4], ['可畏',['ghost','steel'],'royal',4],
    ['贝尔法斯特',['water','fairy'],'royal',4], ['谢菲尔德',['dark','steel'],'royal',3], ['天狼星',['fairy','normal'],'royal',3],
    ['独角兽',['fairy','flying'],'royal',3], ['英王乔治五世',['steel','fire'],'royal',4], ['威尔士亲王',['water','steel'],'royal',3],
    ['约克公爵',['dark','steel'],'royal',4], ['柴郡',['fairy','water'],'royal',4], ['德雷克',['dark','flying'],'royal',4],
    ['小天鹅',['water','normal'],'royal',1], ['命运女神',['fairy','normal'],'royal',2], ['狐提',['normal','flying'],'royal',1],
    ['阿卡司塔',['water','bug'],'royal',1], ['吸血鬼',['dark','ghost'],'royal',2],
    ['长门',['psychic','steel'],'sakura',5], ['信浓',['psychic','flying'],'sakura',5], ['武藏',['electric','steel'],'sakura',5],
    ['翔鹤',['flying','water'],'sakura',4], ['瑞鹤',['flying','fire'],'sakura',4], ['夕立',['fire','fighting'],'sakura',3],
    ['雪风',['fairy','water'],'sakura',4], ['时雨',['water','dark'],'sakura',3], ['大凤',['fire','ghost'],'sakura',4],
    ['天城',['grass','psychic'],'sakura',4], ['三笠',['rock','steel'],'sakura',4], ['吾妻',['dragon','steel'],'sakura',4],
    ['岛风',['electric','normal'],'sakura',4], ['能代',['water','psychic'],'sakura',3], ['龙凤',['dragon','flying'],'sakura',3],
    ['晓',['normal','electric'],'sakura',1], ['响',['ice','normal'],'sakura',2], ['雷',['electric','normal'],'sakura',1],
    ['电',['normal','water'],'sakura',1],
    ['欧根亲王',['steel','ice'],'ironblood',4], ['提尔比茨',['ice','dark'],'ironblood',4], ['罗恩',['dark','fire'],'ironblood',4],
    ['腓特烈大帝',['dragon','dark'],'ironblood',5], ['埃吉尔',['dragon','water'],'ironblood',5], ['奥古斯特',['dragon','flying'],'ironblood',5],
    ['希佩尔',['fire','steel'],'ironblood',3], ['沙恩霍斯特',['rock','steel'],'ironblood',3], ['格奈森瑙',['ghost','steel'],'ironblood',3],
    ['齐柏林伯爵',['dark','flying'],'ironblood',4], ['Z1',['steel','normal'],'ironblood',2], ['Z46',['ice','steel'],'ironblood',3],
    ['U-81',['water','poison'],'ironblood',3], ['U-96',['dark','water'],'ironblood',3], ['U-101',['water','bug'],'ironblood',2],
    ['卡尔斯鲁厄',['normal','rock'],'ironblood',1], ['莱比锡',['poison','steel'],'ironblood',2],
    ['利托里奥',['fire','grass'],'sardegna',4], ['扎拉',['ground','steel'],'sardegna',3], ['波拉',['ground','water'],'sardegna',3],
    ['阿奎拉',['flying','fairy'],'sardegna',4], ['朱利奥·凯撒',['rock','normal'],'sardegna',3], ['帝国',['steel','flying'],'sardegna',4],
    ['龙骑兵',['dragon','normal'],'sardegna',2], ['阿布鲁齐',['fighting','steel'],'sardegna',3], ['特伦托',['grass','normal'],'sardegna',1],
    ['的里雅斯特',['grass','fire'],'sardegna',2], ['庞培',['fire','rock'],'sardegna',3], ['达芬奇',['electric','steel'],'sardegna',3],
    ['让·巴尔',['dark','fire'],'iris',4], ['圣女贞德',['fairy','fire'],'iris',4], ['加斯科涅',['steel','psychic'],'iris',4],
    ['香槟',['psychic','fairy'],'iris',4], ['阿尔及利亚',['fire','rock'],'iris',3], ['恶毒',['dark','normal'],'iris',3],
    ['凯旋',['flying','fairy'],'iris',3], ['敦刻尔克',['rock','fairy'],'iris',3], ['絮库夫',['water','poison'],'iris',2],
    ['埃米尔',['fairy','water'],'iris',2], ['倔强',['fighting','normal'],'iris',2], ['鲁莽',['fire','normal'],'iris',1],
    ['塔什干',['ice','fairy'],'northern',4], ['恰巴耶夫',['ice','psychic'],'northern',3], ['基洛夫',['ice','steel'],'northern',3],
    ['伏尔加',['ice','flying'],'northern',4], ['阿芙乐尔',['ice','fire'],'northern',3], ['苏维埃白俄罗斯',['ice','rock'],'northern',4],
    ['喀琅施塔得',['ice','dark'],'northern',5], ['甘古特',['ice','fighting'],'northern',3], ['水星纪念',['ice','electric'],'northern',2],
    ['明斯克',['ice','water'],'northern',2], ['威严',['ice','normal'],'northern',1], ['灵敏',['bug','ice'],'northern',2],
    ['波尔塔瓦',['ground','ice'],'northern',2],
    ['鞍山',['dragon','fire'],'dragon',3], ['抚顺',['fire','bug'],'dragon',2], ['长春',['dragon','steel'],'dragon',3],
    ['太原',['grass','dragon'],'dragon',2], ['应瑞',['fairy','grass'],'dragon',3], ['肇和',['fire','fairy'],'dragon',3],
    ['哈尔滨',['dragon','water'],'dragon',4], ['镇海',['psychic','water'],'dragon',3], ['海天',['grass','psychic'],'dragon',3],
    ['海圻',['water','normal'],'dragon',2], ['华甲',['ghost','flying'],'dragon',3], ['飞云',['flying','fighting'],'dragon',2]
  ];

  function makeBalancedStats(rarity, idSeed, types) {
    const bstByR = { 1: 315, 2: 390, 3: 465, 4: 530, 5: 600 };
    const target = bstByR[rarity] || 420;
    const w = [1.0, 1.0, 0.95, 1.0, 0.95, 1.0];
    if (types.indexOf('steel') >= 0 || types.indexOf('rock') >= 0) { w[0] += 0.14; w[2] += 0.22; w[5] -= 0.18; }
    if (types.indexOf('flying') >= 0 || types.indexOf('electric') >= 0) { w[5] += 0.24; w[3] += 0.10; w[2] -= 0.12; }
    if (types.indexOf('fire') >= 0 || types.indexOf('dragon') >= 0) { w[1] += 0.14; w[3] += 0.16; }
    if (types.indexOf('psychic') >= 0 || types.indexOf('fairy') >= 0) { w[3] += 0.22; w[4] += 0.16; w[1] -= 0.18; }
    if (types.indexOf('fighting') >= 0 || types.indexOf('dark') >= 0) { w[1] += 0.22; w[5] += 0.12; w[3] -= 0.14; }
    if (types.indexOf('ice') >= 0 || types.indexOf('water') >= 0) { w[0] += 0.10; w[4] += 0.12; }
    if (types.indexOf('grass') >= 0 || types.indexOf('poison') >= 0) { w[0] += 0.10; w[3] += 0.08; w[4] += 0.08; }
    for (let i = 0; i < 6; i++) w[i] = Math.max(0.55, w[i] + (((idSeed * 17 + i * 31) % 19) - 9) * 0.014);
    const sum = w.reduce(function (a, b) { return a + b; }, 0);
    return w.map(function (v) { return Math.max(35, Math.round((v / sum) * target)); });
  }

  const RAW_ALL = CORE.slice();
  EXTRA.forEach(function (f, idx) {
    const id = 30 + idx, rar = f[3];
    const bs = makeBalancedStats(rar, id, f[1]);
    const growth = rar >= 5 ? 'slow' : (rar === 1 ? 'fast' : 'medium_fast');
    const baseExp = rar >= 5 ? 260 : (rar === 4 ? 195 : (rar === 3 ? 145 : (rar === 2 ? 98 : 62)));
    RAW_ALL.push([id, f[0], f[1], f[2], rar, bs, null, null, id, growth, baseExp]);
  });
  RAW_ALL.push([9001, '远神', ['fairy'], 'otherworld', 5, [110,110,110,110,110,110], null, null, 9001, 'slow', 306]);
  RAW_ALL.sort(function (a, b) { return a[0] - b[0]; });

  Astral.SPECIES_BASE_EXP = {};
  Astral.MONSTER_DB = RAW_ALL.map(function (r) {
    const bs = r[5];
    const bst = bs[0] + bs[1] + bs[2] + bs[3] + bs[4] + bs[5];
    let roleLabel = '均衡型';
    if (bs[1] - bs[3] >= 18) roleLabel = '物理爆发';
    else if (bs[3] - bs[1] >= 18) roleLabel = '特殊输出';
    else if (bs[1] >= 85 && bs[3] >= 85) roleLabel = '双刀通才';
    if (bs[2] >= 105 && bs[2] > bs[4] + 18) roleLabel += '·护甲';
    else if (bs[4] >= 105 && bs[4] > bs[2] + 18) roleLabel += '·抗性';
    Astral.SPECIES_BASE_EXP[r[0]] = r[10] || 120;
    return {
      id: r[0],
      world: r[0] === 9001 ? 'otherworld' : 'w01_azure',
      name: r[1],
      types: r[2],
      paletteKey: r[3], // 仅用于未替换立绘时的星辉徽章配色
      rarity: r[4],
      bst: bst,
      roleLabel: roleLabel,
      baseHp: bs[0], baseAtk: bs[1], baseDef: bs[2], baseSpA: bs[3], baseSpD: bs[4], baseSpd: bs[5],
      evolveReq: r[6], evolveTo: r[7], familyId: r[8],
      growthRate: r[9] || 'medium_fast',
      baseExp: r[10] || 120,
      learnset: buildLearnset(r[2], bs[1], bs[3], CUSTOM_LS[r[0]])
    };
  });

  Astral.SPECIES_MAP = {};
  Astral.MONSTER_DB.forEach(function (m) { Astral.SPECIES_MAP[m.id] = m; });
  Astral.getSpecies = function (id) { return Astral.SPECIES_MAP[id] || Astral.MONSTER_DB[0]; };
  Astral.getFamilyChain = function (familyId) {
    return Astral.MONSTER_DB.filter(function (m) { return m.familyId === familyId; });
  };

  // ==========================================================================
  // W-01 苍蓝星海 · 12 座海域节点（含交互式 SVG 海图坐标 0~1000 × 0~480 与航线）
  // ==========================================================================
  Astral.CHAPTERS = [
    {
      id: 'ch1', num: '01', badgeName: '皇冠结晶', subTitle: '皇家近海 · 斯卡帕湾',
      crystalIcon: 'art/icons/ico_crystal_1.png', theme: 'azure_harbor',
      mapX: 105, mapY: 330, links: ['ch2'],
      recLv: 'Lv.6-14', rewardMin: 1200, rewardMax: 1800, totalSteps: 16, unlockReq: null,
      segments: [
        { name: '港区外海航道', theme: 'azure_harbor', steps: [1,7], minLv: 4, maxLv: 9,
          spawns: [{id:59,weight:24},{id:61,weight:22},{id:44,weight:22},{id:45,weight:16},{id:47,weight:16}] },
        { name: '斯卡帕补给港', theme: 'azure_harbor', steps: [8,8], isCenter: true },
        { name: '皇家近海防线', theme: 'azure_harbor', steps: [9,15], minLv: 8, maxLv: 13,
          spawns: [{id:52,weight:24},{id:53,weight:24},{id:60,weight:20},{id:46,weight:18},{id:13,weight:14}] },
        { name: '斯卡帕湾 · 女王殿堂', theme: 'azure_harbor', steps: [16,16], isBoss: true,
          boss: { name: '镇灵者 · 伊丽莎白女王', quote: '本王镇守的皇家近海，岂是新人能轻易跨越的！', paletteKey: 'royal',
            team: [{id:53,lv:12},{id:13,lv:15}] } }
      ]
    },
    {
      id: 'ch2', num: '02', badgeName: '星耀结晶', subTitle: '白鹰西岸 · 圣地亚哥港',
      crystalIcon: 'art/icons/ico_crystal_2.png', theme: 'azure_sunset',
      mapX: 215, mapY: 225, links: ['ch3'],
      recLv: 'Lv.14-21', rewardMin: 2200, rewardMax: 3200, totalSteps: 16, unlockReq: 'ch1',
      segments: [
        { name: '西岸灯塔海峡', theme: 'azure_sunset', steps: [1,7], minLv: 12, maxLv: 17,
          spawns: [{id:32,weight:24},{id:33,weight:22},{id:42,weight:22},{id:43,weight:16},{id:30,weight:16}] },
        { name: '圣地亚哥补给港', theme: 'azure_harbor', steps: [8,8], isCenter: true },
        { name: '星耀防空阵线', theme: 'azure_sunset', steps: [9,15], minLv: 16, maxLv: 20,
          spawns: [{id:31,weight:22},{id:34,weight:20},{id:36,weight:20},{id:38,weight:20},{id:14,weight:18}] },
        { name: '圣地亚哥 · 防空舞台', theme: 'azure_sunset', steps: [16,16], isBoss: true,
          boss: { name: '镇灵者 · 圣地亚哥', quote: 'No.1 的防空弹幕舞台即将开演，接招吧！', paletteKey: 'eagle',
            team: [{id:32,lv:19},{id:14,lv:22}] } }
      ]
    },
    {
      id: 'ch3', num: '03', badgeName: '樱刃结晶', subTitle: '重樱群岛 · 樱花神域',
      crystalIcon: 'art/icons/ico_crystal_3.png', theme: 'sakura_isle',
      mapX: 335, mapY: 320, links: ['ch4', 'sp_sakura_abyss'],
      recLv: 'Lv.20-27', rewardMin: 3600, rewardMax: 5200, totalSteps: 17, unlockReq: 'ch2',
      segments: [
        { name: '落樱海湾参道', theme: 'sakura_isle', steps: [1,8], minLv: 18, maxLv: 23,
          spawns: [{id:79,weight:22},{id:80,weight:20},{id:81,weight:20},{id:82,weight:20},{id:77,weight:18}] },
        { name: '绯樱补给驿站', theme: 'sakura_isle', steps: [9,9], isCenter: true },
        { name: '重樱神域鸟居', theme: 'sakura_isle', steps: [10,16], minLv: 22, maxLv: 26,
          spawns: [{id:69,weight:22},{id:71,weight:20},{id:76,weight:20},{id:70,weight:18},{id:15,weight:20}] },
        { name: '樱花神域 · 双刃试炼', theme: 'sakura_isle', steps: [17,17], isBoss: true,
          boss: { name: '镇灵者 · 高雄 & 爱宕', quote: '重樱之刃从不犹豫，接下我们的连携斩击！', paletteKey: 'sakura',
            team: [{id:15,lv:26},{id:16,lv:28}] } }
      ]
    },
    {
      id: 'ch4', num: '04', badgeName: '深渊结晶', subTitle: '铁血北海 · 潜艇狼群基地',
      crystalIcon: 'art/icons/ico_crystal_4.png', theme: 'iron_storm',
      mapX: 435, mapY: 165, links: ['ch5'],
      recLv: 'Lv.26-34', rewardMin: 5200, rewardMax: 7800, totalSteps: 17, unlockReq: 'ch3',
      segments: [
        { name: '北海迷雾航线', theme: 'iron_storm', steps: [1,8], minLv: 24, maxLv: 30,
          spawns: [{id:10,weight:24},{id:93,weight:20},{id:98,weight:20},{id:99,weight:18},{id:97,weight:18}] },
        { name: '铁血前哨港湾', theme: 'iron_storm', steps: [9,9], isCenter: true },
        { name: '狼群潜航海域', theme: 'iron_storm', steps: [10,16], minLv: 29, maxLv: 33,
          spawns: [{id:89,weight:20},{id:94,weight:20},{id:95,weight:20},{id:96,weight:20},{id:10,weight:20}] },
        { name: '深渊潜艇船坞', theme: 'iron_storm', steps: [17,17], isBoss: true,
          boss: { name: '镇灵者 · U-47', quote: '狼群已锁定你的航迹，能看破水下的奇袭吗？', paletteKey: 'ironblood',
            team: [{id:95,lv:32},{id:96,lv:33},{id:17,lv:35}] } }
      ]
    },
    {
      id: 'ch5', num: '05', badgeName: '帝国结晶', subTitle: '撒丁地中海 · 罗马斗兽场',
      crystalIcon: 'art/icons/ico_crystal_5.png', theme: 'azure_sunset',
      mapX: 555, mapY: 295, links: ['ch6'],
      recLv: 'Lv.33-41', rewardMin: 7500, rewardMax: 11000, totalSteps: 17, unlockReq: 'ch4',
      segments: [
        { name: '地中海阳光航道', theme: 'azure_harbor', steps: [1,8], minLv: 31, maxLv: 37,
          spawns: [{id:106,weight:22},{id:108,weight:22},{id:109,weight:22},{id:104,weight:18},{id:101,weight:16}] },
        { name: '撒丁憩港', theme: 'azure_harbor', steps: [9,9], isCenter: true },
        { name: '罗马荣光水道', theme: 'azure_sunset', steps: [10,16], minLv: 36, maxLv: 40,
          spawns: [{id:100,weight:22},{id:102,weight:20},{id:103,weight:20},{id:107,weight:20},{id:110,weight:18}] },
        { name: '海上斗兽场 · 帝国席', theme: 'azure_sunset', steps: [17,17], isBoss: true,
          boss: { name: '镇灵者 · 维托里奥·维内托', quote: '请见证帝国最华丽的阵列共鸣！', paletteKey: 'sardegna',
            team: [{id:101,lv:39},{id:103,lv:40},{id:18,lv:42}] } }
      ]
    },
    {
      id: 'ch6', num: '06', badgeName: '圣焰结晶', subTitle: '自由鸢尾 · 圣米歇尔山',
      crystalIcon: 'art/icons/ico_crystal_6.png', theme: 'azure_sunset',
      mapX: 660, mapY: 185, links: ['ch7'],
      recLv: 'Lv.39-47', rewardMin: 10500, rewardMax: 15500, totalSteps: 17, unlockReq: 'ch5',
      segments: [
        { name: '圣海朝圣长桥', theme: 'azure_sunset', steps: [1,8], minLv: 37, maxLv: 43,
          spawns: [{id:120,weight:22},{id:121,weight:22},{id:122,weight:22},{id:123,weight:18},{id:119,weight:16}] },
        { name: '鸢尾修道港', theme: 'azure_harbor', steps: [9,9], isCenter: true },
        { name: '圣焰祈愿阶梯', theme: 'azure_sunset', steps: [10,16], minLv: 42, maxLv: 46,
          spawns: [{id:112,weight:20},{id:113,weight:22},{id:116,weight:22},{id:118,weight:18},{id:117,weight:18}] },
        { name: '圣米歇尔山 · 祈焰殿', theme: 'azure_sunset', steps: [17,17], isBoss: true,
          boss: { name: '镇灵者 · 黎塞留', quote: '圣焰将净化一切迷惘，展现你的信念吧！', paletteKey: 'iris',
            team: [{id:113,lv:45},{id:116,lv:46},{id:19,lv:48}] } }
      ]
    },
    {
      id: 'ch7', num: '07', badgeName: '坚冰结晶', subTitle: '北方联合 · 极地冰原',
      crystalIcon: 'art/icons/ico_crystal_7.png', theme: 'polar_ice',
      mapX: 775, mapY: 120, links: ['ch8', 'sp_polar_fortress'],
      recLv: 'Lv.45-53', rewardMin: 14000, rewardMax: 21000, totalSteps: 18, unlockReq: 'ch6',
      segments: [
        { name: '碎冰北洋航道', theme: 'polar_ice', steps: [1,8], minLv: 43, maxLv: 49,
          spawns: [{id:132,weight:22},{id:133,weight:22},{id:134,weight:22},{id:135,weight:18},{id:136,weight:16}] },
        { name: '极地暖炉港', theme: 'polar_ice', steps: [9,9], isCenter: true },
        { name: '霜锋前线冰堡', theme: 'polar_ice', steps: [10,17], minLv: 48, maxLv: 52,
          spawns: [{id:124,weight:20},{id:125,weight:20},{id:126,weight:20},{id:128,weight:20},{id:131,weight:20}] },
        { name: '极地冰原 · 霜冠壁垒', theme: 'polar_ice', steps: [18,18], isBoss: true,
          boss: { name: '镇灵者 · 苏维埃罗西亚', quote: '北境的寒风不会停息，稳住你的阵脚！', paletteKey: 'northern',
            team: [{id:124,lv:51},{id:126,lv:52},{id:20,lv:54}] } }
      ]
    },
    {
      id: 'ch8', num: '08', badgeName: '磐石结晶', subTitle: '东煌海域 · 龙门港',
      crystalIcon: 'art/icons/ico_crystal_8.png', theme: 'sakura_isle',
      mapX: 790, mapY: 315, links: ['ch9'],
      recLv: 'Lv.51-59', rewardMin: 18500, rewardMax: 27000, totalSteps: 18, unlockReq: 'ch7',
      segments: [
        { name: '东煌云雾群岛', theme: 'azure_harbor', steps: [1,8], minLv: 49, maxLv: 55,
          spawns: [{id:138,weight:22},{id:140,weight:22},{id:146,weight:20},{id:148,weight:20},{id:145,weight:16}] },
        { name: '龙门补给码头', theme: 'azure_harbor', steps: [9,9], isCenter: true },
        { name: '磐石关隘海门', theme: 'sakura_isle', steps: [10,17], minLv: 54, maxLv: 58,
          spawns: [{id:137,weight:20},{id:139,weight:20},{id:141,weight:20},{id:142,weight:20},{id:144,weight:20}] },
        { name: '龙门港 · 铁壁三姝', theme: 'sakura_isle', steps: [18,18], isBoss: true,
          boss: { name: '镇灵者 · 逸仙', quote: '山海同心，其利断金。请赐教！', paletteKey: 'dragon',
            team: [{id:22,lv:56},{id:23,lv:56},{id:21,lv:60}] } }
      ]
    },
    {
      id: 'ch9', num: '👑', badgeName: '冠位通行证', subTitle: '星穹竞技场 · 总司令部',
      crystalIcon: 'art/icons/ico_crystal_crown.png', theme: 'mirror_sanctum',
      mapX: 905, mapY: 225, links: ['sp_mirror_sanctum'], isCrown: true,
      recLv: 'Lv.60-74', rewardMin: 35000, rewardMax: 52000, totalSteps: 14, unlockReq: 'ch8',
      segments: [
        { name: '星穹外环 · 荣耀回廊', theme: 'mirror_sanctum', steps: [1,4], minLv: 58, maxLv: 65,
          spawns: [{id:47,weight:22},{id:64,weight:20},{id:86,weight:20},{id:130,weight:18},{id:143,weight:20}] },
        { name: '四柱圣契 · 胡德', theme: 'mirror_sanctum', steps: [5,5], isBoss: true,
          boss: { name: '四天王 · 胡德', quote: '优雅是战场的最高礼仪，请接下跨射齐鸣！', paletteKey: 'royal',
            team: [{id:47,lv:63},{id:24,lv:66}] } },
        { name: '四柱圣契 · 一航战双子', theme: 'mirror_sanctum', steps: [6,6], isBoss: true,
          boss: { name: '四天王 · 赤城 & 加贺', quote: '漫天机影已遮蔽苍穹，迎接先手空袭吧！', paletteKey: 'sakura',
            team: [{id:25,lv:66},{id:26,lv:67}] } },
        { name: '总司令部补给殿', theme: 'mirror_sanctum', steps: [7,7], isCenter: true },
        { name: '四柱圣契 · 俾斯麦', theme: 'mirror_sanctum', steps: [8,8], isBoss: true,
          boss: { name: '四天王 · 俾斯麦', quote: '铁血的意志绝不屈服，证明你的资格吧！', paletteKey: 'ironblood',
            team: [{id:83,lv:67},{id:27,lv:69}] } },
        { name: '四柱圣契 · 新泽西', theme: 'mirror_sanctum', steps: [9,9], isBoss: true,
          boss: { name: '四天王 · 新泽西', quote: '最大最强的黑龙来啦！全弹发射！', paletteKey: 'eagle',
            team: [{id:41,lv:68},{id:28,lv:71}] } },
        { name: '冠位王座前廊', theme: 'mirror_sanctum', steps: [10,13], minLv: 64, maxLv: 70,
          spawns: [{id:48,weight:20},{id:65,weight:20},{id:66,weight:20},{id:87,weight:20},{id:88,weight:20}] },
        { name: '星穹竞技场 · 冠位战', theme: 'mirror_sanctum', steps: [14,14], isBoss: true,
          boss: { name: '世界冠军 · 企业', quote: '终于来到这里了，契约师。以幸运 E 之名，全力一战！', paletteKey: 'eagle',
            team: [{id:24,lv:70},{id:27,lv:72},{id:29,lv:75}] } }
      ]
    },
    // 三大秘境节点
    {
      id: 'sp_sakura_abyss', num: '✿', badgeName: '风暴樱域', subTitle: '秘境海域 · 高阶稀有',
      crystalIcon: 'art/icons/ico_crystal_3.png', theme: 'sakura_isle',
      mapX: 335, mapY: 420, links: [], isDungeon: true,
      recLv: 'Lv.42+', rewardMin: 16000, rewardMax: 24000, totalSteps: 14, unlockReq: 'ch5',
      segments: [
        { name: '暮樱风暴带', theme: 'sakura_isle', steps: [1,6], minLv: 40, maxLv: 46,
          spawns: [{id:67,weight:24},{id:68,weight:24},{id:72,weight:22},{id:73,weight:18},{id:78,weight:12}] },
        { name: '风眼补给港', theme: 'sakura_isle', steps: [7,7], isCenter: true },
        { name: '幽樱神殿深处', theme: 'sakura_isle', steps: [8,14], minLv: 45, maxLv: 52,
          spawns: [{id:64,weight:22},{id:65,weight:18},{id:66,weight:18},{id:75,weight:22},{id:76,weight:20}] }
      ]
    },
    {
      id: 'sp_polar_fortress', num: '❄', badgeName: '冰海要塞', subTitle: '秘境海域 · 极寒精英',
      crystalIcon: 'art/icons/ico_crystal_7.png', theme: 'polar_ice',
      mapX: 645, mapY: 72, links: [], isDungeon: true,
      recLv: 'Lv.52+', rewardMin: 22000, rewardMax: 34000, totalSteps: 14, unlockReq: 'ch7',
      segments: [
        { name: '极光冰障区', theme: 'polar_ice', steps: [1,6], minLv: 50, maxLv: 56,
          spawns: [{id:84,weight:24},{id:92,weight:22},{id:127,weight:22},{id:129,weight:20},{id:130,weight:12}] },
        { name: '冰塞港湾', theme: 'polar_ice', steps: [7,7], isCenter: true },
        { name: '永冻要塞核心', theme: 'polar_ice', steps: [8,14], minLv: 55, maxLv: 62,
          spawns: [{id:86,weight:20},{id:87,weight:20},{id:88,weight:20},{id:130,weight:20},{id:115,weight:20}] }
      ]
    },
    {
      id: 'sp_mirror_sanctum', num: '◈', badgeName: '奇点 · 镜面圣域', subTitle: '法则圣域 · 双法则共鸣',
      crystalIcon: 'art/icons/ico_crystal_crown.png', theme: 'mirror_sanctum',
      mapX: 905, mapY: 390, links: [], isDungeon: true, isSanctum: true,
      recLv: 'Lv.72+', rewardMin: 55000, rewardMax: 95000, totalSteps: 16, unlockReq: 'ch9',
      segments: [
        { name: '镜面外廊 · 记忆残响', theme: 'mirror_sanctum', steps: [1,7], minLv: 68, maxLv: 76,
          spawns: [{id:65,weight:20},{id:66,weight:20},{id:86,weight:20},{id:87,weight:20},{id:88,weight:20}] },
        { name: '圣域星泉', theme: 'mirror_sanctum', steps: [8,8], isCenter: true },
        { name: '奇点核心 · 法则回响', theme: 'mirror_sanctum', steps: [9,15], minLv: 74, maxLv: 82,
          spawns: [{id:28,weight:20},{id:29,weight:20},{id:149,weight:20},{id:150,weight:20},{id:9001,weight:20}] },
        { name: '镜面圣域 · 双法则共鸣', theme: 'mirror_sanctum', steps: [16,16], isBoss: true,
          boss: { name: '法则少女 · 观察者·零 & 花园', quote: '八大结晶已然共鸣，契约师……让我们见证你的万象之道。', paletteKey: 'law',
            team: [{id:149,lv:85},{id:150,lv:88}] } }
      ]
    }
  ];

  Astral.getChapterById = function (chId) {
    return Astral.CHAPTERS.find(function (c) { return c.id === chId; }) || Astral.CHAPTERS[0];
  };
})();
