// ============================================================================
// 《星海契约 · ASTRAL COVENANT》18属性矩阵、技能池、官方能力与伤害公式
// ============================================================================
(function () {
  const Astral = (window.Astral = window.Astral || {});

  Astral.TYPES = {
    normal:   { id: 'normal',   name: '一般',   color: '#b4b8c4', bg: '#505669', fx: '#eef2ff' },
    fire:     { id: 'fire',     name: '火',     color: '#ff6b4a', bg: '#912a1c', fx: '#ffb266' },
    water:    { id: 'water',    name: '水',     color: '#3fa4ff', bg: '#164d8f', fx: '#7dd3fc' },
    electric: { id: 'electric', name: '电',     color: '#ffd43b', bg: '#946d00', fx: '#fff080' },
    grass:    { id: 'grass',    name: '草',     color: '#52d46e', bg: '#216330', fx: '#98f5ab' },
    ice:      { id: 'ice',      name: '冰',     color: '#5ee7ff', bg: '#136e85', fx: '#cbf8ff' },
    fighting: { id: 'fighting', name: '格斗',   color: '#ff9636', bg: '#8f4408', fx: '#ffc580' },
    poison:   { id: 'poison',   name: '毒',     color: '#b563eb', bg: '#57227a', fx: '#dfb0ff' },
    ground:   { id: 'ground',   name: '地面',   color: '#cf9155', bg: '#693d16', fx: '#edc092' },
    flying:   { id: 'flying',   name: '飞行',   color: '#80bef7', bg: '#37618f', fx: '#d2ecff' },
    psychic:  { id: 'psychic',  name: '超能力', color: '#ff6ea3', bg: '#8c224a', fx: '#ffadc9' },
    bug:      { id: 'bug',      name: '虫',     color: '#afd138', bg: '#4f630d', fx: '#dcf768' },
    rock:     { id: 'rock',     name: '岩石',   color: '#cfc593', bg: '#665f3d', fx: '#ebe5c5' },
    ghost:    { id: 'ghost',    name: '幽灵',   color: '#9670c2', bg: '#402a5c', fx: '#cfb8f0' },
    dragon:   { id: 'dragon',   name: '龙',     color: '#7382ff', bg: '#2d3694', fx: '#adb8ff' },
    dark:     { id: 'dark',     name: '恶',     color: '#8c7788', bg: '#382d36', fx: '#c2aec0' },
    steel:    { id: 'steel',    name: '钢',     color: '#83c7de', bg: '#315969', fx: '#c8eefc' },
    fairy:    { id: 'fairy',    name: '妖精',   color: '#f78ef0', bg: '#853380', fx: '#ffc9fa' }
  };

  Astral.TYPE_ORDER = [
    'normal', 'fire', 'water', 'electric', 'grass', 'ice',
    'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
    'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
  ];

  // 第六世代+ 标准 18 属性克制矩阵
  Astral.TYPE_CHART = {
    normal:   { rock: 0.5, ghost: 0, steel: 0.5 },
    fire:     { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
    water:    { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
    electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
    grass:    { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
    ice:      { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
    fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
    poison:   { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
    ground:   { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
    flying:   { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
    psychic:  { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
    bug:      { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
    rock:     { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
    ghost:    { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
    dragon:   { dragon: 2, steel: 0.5, fairy: 0 },
    dark:     { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
    steel:    { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
    fairy:    { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 }
  };

  Astral.STATUS_META = {
    burn:    { id: 'burn',    name: '灼伤', short: '灼', color: '#ff8a5b', bg: '#73210b', desc: '每回合损失 6% 最大HP（团队Boss 3%），物攻 ×0.75；火系免疫' },
    poison:  { id: 'poison',  name: '中毒', short: '毒', color: '#d082ff', bg: '#4e1669', desc: '每回合损失 6% 最大HP（团队Boss 3%），特攻 ×0.75；毒/钢系免疫' },
    para:    { id: 'para',    name: '麻痹', short: '麻', color: '#ffd43b', bg: '#694e00', desc: '速度减半，25%概率无法行动；电系免疫' },
    freeze:  { id: 'freeze',  name: '冰冻', short: '冻', color: '#74e1ff', bg: '#10496e', desc: '无法行动，物防 ×0.75，每回合35%解冻，受火系即解；冰系免疫' },
    sleep:   { id: 'sleep',   name: '睡眠', short: '眠', color: '#b4c6fc', bg: '#263466', desc: '持续1~3回合无法行动，特防 ×0.75' },
    confuse: { id: 'confuse', name: '混乱', short: '乱', color: '#ffd670', bg: '#73295d', desc: '持续2~5回合，33%概率自伤（40威力无属性物理），可与主异常叠加' }
  };

  //（已移除阶位觉醒系统）

  // 146 招通用技能池
  Astral.MOVE_POOL = {
    // 一般 Normal (11)
    tackle:         { name: '撞击',     type: 'normal',   cat: 'physical', power: 40 },
    quick_attack:   { name: '电光一闪', type: 'normal',   cat: 'physical', power: 40, priority: 1 },
    slash:          { name: '劈开',     type: 'normal',   cat: 'physical', power: 70, highCrit: true },
    body_slam:      { name: '泰山压顶', type: 'normal',   cat: 'physical', power: 85, status: { id: 'para', chance: 0.25 } },
    extreme_speed:  { name: '神速',     type: 'normal',   cat: 'physical', power: 80, priority: 2 },
    giga_impact:    { name: '终极冲击', type: 'normal',   cat: 'physical', power: 115 },
    echo_voice:     { name: '回声',     type: 'normal',   cat: 'special',  power: 45, status: { id: 'sleep', chance: 0.12 } },
    swift:          { name: '高速星星', type: 'normal',   cat: 'special',  power: 60 },
    hyper_voice:    { name: '巨声',     type: 'normal',   cat: 'special',  power: 90 },
    tri_attack:     { name: '三重攻击', type: 'normal',   cat: 'special',  power: 80, status: { id: 'burn', chance: 0.18 } },
    boomburst:      { name: '爆音波',   type: 'normal',   cat: 'special',  power: 110 },
    // 火 Fire (10)
    flame_charge:   { name: '蓄能焰袭', type: 'fire',     cat: 'physical', power: 50 },
    fire_fang:      { name: '火焰牙',   type: 'fire',     cat: 'physical', power: 65, status: { id: 'burn', chance: 0.10 } },
    fire_punch:     { name: '火焰拳',   type: 'fire',     cat: 'physical', power: 75, status: { id: 'burn', chance: 0.10 } },
    blaze_kick:     { name: '火焰踢',   type: 'fire',     cat: 'physical', power: 85, highCrit: true, status: { id: 'burn', chance: 0.10 } },
    flare_blitz:    { name: '闪焰冲锋', type: 'fire',     cat: 'physical', power: 110, status: { id: 'burn', chance: 0.10 } },
    ember:          { name: '火花',     type: 'fire',     cat: 'special',  power: 40, status: { id: 'burn', chance: 0.10 } },
    flame_burst:    { name: '烈焰溅射', type: 'fire',     cat: 'special',  power: 70 },
    flamethrower:   { name: '喷射火焰', type: 'fire',     cat: 'special',  power: 90, status: { id: 'burn', chance: 0.10 } },
    heat_wave:      { name: '热风',     type: 'fire',     cat: 'special',  power: 95, status: { id: 'burn', chance: 0.10 } },
    fire_blast:     { name: '大字爆炎', type: 'fire',     cat: 'special',  power: 110, status: { id: 'burn', chance: 0.15 } },
    // 水 Water (10)
    aqua_jet:       { name: '水流喷射', type: 'water',    cat: 'physical', power: 40, priority: 1 },
    razor_shell:    { name: '贝壳刃',   type: 'water',    cat: 'physical', power: 75 },
    waterfall:      { name: '攀瀑',     type: 'water',    cat: 'physical', power: 80 },
    liquidation:    { name: '水流裂破', type: 'water',    cat: 'physical', power: 85 },
    aqua_tail:      { name: '水流尾',   type: 'water',    cat: 'physical', power: 90 },
    water_gun:      { name: '水枪',     type: 'water',    cat: 'special',  power: 40 },
    water_pulse:    { name: '水之波动', type: 'water',    cat: 'special',  power: 60, confuseChance: 0.20 },
    scald:          { name: '热水',     type: 'water',    cat: 'special',  power: 80, status: { id: 'burn', chance: 0.30 } },
    surf:           { name: '冲浪',     type: 'water',    cat: 'special',  power: 90 },
    hydro_pump:     { name: '水炮',     type: 'water',    cat: 'special',  power: 110 },
    // 电 Electric (10)
    spark:          { name: '电光',     type: 'electric', cat: 'physical', power: 65, status: { id: 'para', chance: 0.25 } },
    thunder_punch:  { name: '雷电拳',   type: 'electric', cat: 'physical', power: 75, status: { id: 'para', chance: 0.10 } },
    zing_zap:       { name: '麻麻刺刺', type: 'electric', cat: 'physical', power: 80, status: { id: 'para', chance: 0.15 } },
    wild_charge:    { name: '疯狂伏特', type: 'electric', cat: 'physical', power: 90 },
    volt_tackle:    { name: '伏特攻击', type: 'electric', cat: 'physical', power: 110, status: { id: 'para', chance: 0.10 } },
    thunder_shock:  { name: '电击',     type: 'electric', cat: 'special',  power: 40, status: { id: 'para', chance: 0.10 } },
    volt_switch:    { name: '伏特替换', type: 'electric', cat: 'special',  power: 70 },
    discharge:      { name: '放电',     type: 'electric', cat: 'special',  power: 80, status: { id: 'para', chance: 0.25 } },
    thunderbolt:    { name: '十万伏特', type: 'electric', cat: 'special',  power: 90, status: { id: 'para', chance: 0.10 } },
    thunder:        { name: '打雷',     type: 'electric', cat: 'special',  power: 110, status: { id: 'para', chance: 0.25 } },
    // 草 Grass (10)
    vine_whip:      { name: '藤鞭',     type: 'grass',    cat: 'physical', power: 45 },
    razor_leaf:     { name: '飞叶快刀', type: 'grass',    cat: 'physical', power: 55, highCrit: true },
    seed_bomb:      { name: '种子炸弹', type: 'grass',    cat: 'physical', power: 80 },
    leaf_blade:     { name: '叶刃',     type: 'grass',    cat: 'physical', power: 90, highCrit: true },
    power_whip:     { name: '强力鞭打', type: 'grass',    cat: 'physical', power: 110 },
    mega_drain:     { name: '超级吸取', type: 'grass',    cat: 'special',  power: 45 },
    magical_leaf:   { name: '魔法叶',   type: 'grass',    cat: 'special',  power: 60 },
    giga_drain:     { name: '终极吸取', type: 'grass',    cat: 'special',  power: 75 },
    energy_ball:    { name: '能量球',   type: 'grass',    cat: 'special',  power: 90 },
    leaf_storm:     { name: '飞叶风暴', type: 'grass',    cat: 'special',  power: 110 },
    // 冰 Ice (9)
    ice_shard:      { name: '冰砾',     type: 'ice',      cat: 'physical', power: 40, priority: 1 },
    ice_fang:       { name: '冰冻牙',   type: 'ice',      cat: 'physical', power: 65, status: { id: 'freeze', chance: 0.10 } },
    ice_punch:      { name: '冰冻拳',   type: 'ice',      cat: 'physical', power: 75, status: { id: 'freeze', chance: 0.10 } },
    icicle_crash:   { name: '冰柱坠击', type: 'ice',      cat: 'physical', power: 85, status: { id: 'freeze', chance: 0.10 } },
    powder_snow:    { name: '细雪',     type: 'ice',      cat: 'special',  power: 40, status: { id: 'freeze', chance: 0.10 } },
    aurora_beam:    { name: '极光束',   type: 'ice',      cat: 'special',  power: 65 },
    freeze_dry:     { name: '冷冻干燥', type: 'ice',      cat: 'special',  power: 70, status: { id: 'freeze', chance: 0.10 } },
    ice_beam:       { name: '冰冻光束', type: 'ice',      cat: 'special',  power: 90, status: { id: 'freeze', chance: 0.10 } },
    blizzard:       { name: '暴风雪',   type: 'ice',      cat: 'special',  power: 110, status: { id: 'freeze', chance: 0.15 } },
    // 格斗 Fighting (8)
    mach_punch:     { name: '音速拳',   type: 'fighting', cat: 'physical', power: 40, priority: 1 },
    brick_break:    { name: '劈瓦',     type: 'fighting', cat: 'physical', power: 75 },
    drain_punch:    { name: '吸取拳',   type: 'fighting', cat: 'physical', power: 75 },
    cross_chop:     { name: '十字劈',   type: 'fighting', cat: 'physical', power: 95, highCrit: true },
    close_combat:   { name: '近身战',   type: 'fighting', cat: 'physical', power: 110 },
    vacuum_wave:    { name: '真空波',   type: 'fighting', cat: 'special',  power: 40, priority: 1 },
    aura_sphere:    { name: '波导弹',   type: 'fighting', cat: 'special',  power: 80 },
    focus_blast:    { name: '真气弹',   type: 'fighting', cat: 'special',  power: 110 },
    // 毒 Poison (8)
    poison_sting:   { name: '毒针',     type: 'poison',   cat: 'physical', power: 35, status: { id: 'poison', chance: 0.25 } },
    poison_fang:    { name: '剧毒牙',   type: 'poison',   cat: 'physical', power: 55, status: { id: 'poison', chance: 0.30 } },
    poison_jab:     { name: '毒击',     type: 'poison',   cat: 'physical', power: 80, status: { id: 'poison', chance: 0.25 } },
    gunk_shot:      { name: '垃圾射击', type: 'poison',   cat: 'physical', power: 105, status: { id: 'poison', chance: 0.25 } },
    acid:           { name: '溶解液',   type: 'poison',   cat: 'special',  power: 40 },
    venoshock:      { name: '毒液冲击', type: 'poison',   cat: 'special',  power: 65 },
    sludge_bomb:    { name: '污泥炸弹', type: 'poison',   cat: 'special',  power: 90, status: { id: 'poison', chance: 0.25 } },
    sludge_wave:    { name: '污泥波',   type: 'poison',   cat: 'special',  power: 95, status: { id: 'poison', chance: 0.15 } },
    // 地面 Ground (6)
    bulldoze:       { name: '重踏',     type: 'ground',   cat: 'physical', power: 60 },
    drill_run:      { name: '直冲钻',   type: 'ground',   cat: 'physical', power: 80, highCrit: true },
    high_horsepower:{ name: '十万马力', type: 'ground',   cat: 'physical', power: 95 },
    earthquake:     { name: '地震',     type: 'ground',   cat: 'physical', power: 100 },
    mud_shot:       { name: '泥巴射击', type: 'ground',   cat: 'special',  power: 55 },
    earth_power:    { name: '大地之力', type: 'ground',   cat: 'special',  power: 90 },
    // 飞行 Flying (7)
    peck:           { name: '啄',       type: 'flying',   cat: 'physical', power: 40 },
    aerial_ace:     { name: '燕返',     type: 'flying',   cat: 'physical', power: 60 },
    acrobatics:     { name: '杂技',     type: 'flying',   cat: 'physical', power: 75 },
    brave_bird:     { name: '勇鸟猛攻', type: 'flying',   cat: 'physical', power: 110 },
    air_cutter:     { name: '空气利刃', type: 'flying',   cat: 'special',  power: 60, highCrit: true },
    air_slash:      { name: '空气斩',   type: 'flying',   cat: 'special',  power: 75 },
    hurricane:      { name: '暴风',     type: 'flying',   cat: 'special',  power: 110, confuseChance: 0.30 },
    // 超能力 Psychic (8)
    zen_headbutt:   { name: '意念头锤', type: 'psychic',  cat: 'physical', power: 80 },
    psycho_cut:     { name: '精神利刃', type: 'psychic',  cat: 'physical', power: 70, highCrit: true },
    psychic_fangs:  { name: '精神之牙', type: 'psychic',  cat: 'physical', power: 85 },
    confusion:      { name: '念力',     type: 'psychic',  cat: 'special',  power: 50, confuseChance: 0.15 },
    psybeam:        { name: '幻象光线', type: 'psychic',  cat: 'special',  power: 65, confuseChance: 0.15 },
    psyshock:       { name: '精神冲击', type: 'psychic',  cat: 'special',  power: 80 },
    psychic:        { name: '精神强念', type: 'psychic',  cat: 'special',  power: 90 },
    psystrike:      { name: '精神击破', type: 'psychic',  cat: 'special',  power: 105 },
    // 虫 Bug (7)
    bug_bite:       { name: '虫咬',     type: 'bug',      cat: 'physical', power: 60 },
    x_scissor:      { name: '十字剪',   type: 'bug',      cat: 'physical', power: 80 },
    leech_life:     { name: '吸血',     type: 'bug',      cat: 'physical', power: 80 },
    megahorn:       { name: '超级角击', type: 'bug',      cat: 'physical', power: 110 },
    silver_wind:    { name: '银色旋风', type: 'bug',      cat: 'special',  power: 60 },
    signal_beam:    { name: '信号光束', type: 'bug',      cat: 'special',  power: 75, confuseChance: 0.15 },
    bug_buzz:       { name: '虫鸣',     type: 'bug',      cat: 'special',  power: 90 },
    // 岩石 Rock (6)
    rock_throw:     { name: '落石',     type: 'rock',     cat: 'physical', power: 50 },
    rock_slide:     { name: '岩崩',     type: 'rock',     cat: 'physical', power: 75 },
    stone_edge:     { name: '尖石攻击', type: 'rock',     cat: 'physical', power: 100, highCrit: true },
    ancient_power:  { name: '原始之力', type: 'rock',     cat: 'special',  power: 60 },
    power_gem:      { name: '力量宝石', type: 'rock',     cat: 'special',  power: 80 },
    meteor_beam:    { name: '流星光束', type: 'rock',     cat: 'special',  power: 110 },
    // 幽灵 Ghost (7)
    shadow_sneak:   { name: '影子偷袭', type: 'ghost',    cat: 'physical', power: 40, priority: 1 },
    shadow_claw:    { name: '暗影爪',   type: 'ghost',    cat: 'physical', power: 70, highCrit: true },
    phantom_force:  { name: '潜灵奇袭', type: 'ghost',    cat: 'physical', power: 90 },
    shadow_punch:   { name: '暗影拳',   type: 'ghost',    cat: 'physical', power: 60 },
    hex:            { name: '祸不单行', type: 'ghost',    cat: 'special',  power: 65 },
    shadow_ball:    { name: '暗影球',   type: 'ghost',    cat: 'special',  power: 80 },
    astral_barrage: { name: '星碎',     type: 'ghost',    cat: 'special',  power: 105 },
    // 龙 Dragon (6)
    dragon_claw:    { name: '龙爪',     type: 'dragon',   cat: 'physical', power: 80 },
    dragon_rush:    { name: '龙之俯冲', type: 'dragon',   cat: 'physical', power: 95 },
    outrage:        { name: '逆鳞',     type: 'dragon',   cat: 'physical', power: 110, selfConfuseChance: 0.30 },
    twister:        { name: '龙卷风',   type: 'dragon',   cat: 'special',  power: 45 },
    dragon_pulse:   { name: '龙之波动', type: 'dragon',   cat: 'special',  power: 85 },
    draco_meteor:   { name: '流星群',   type: 'dragon',   cat: 'special',  power: 115 },
    // 恶 Dark (8)
    sucker_punch:   { name: '突袭',     type: 'dark',     cat: 'physical', power: 70, priority: 1 },
    bite:           { name: '咬住',     type: 'dark',     cat: 'physical', power: 60 },
    night_slash:    { name: '暗袭要害', type: 'dark',     cat: 'physical', power: 70, highCrit: true },
    crunch:         { name: '咬碎',     type: 'dark',     cat: 'physical', power: 80 },
    knock_off:      { name: '拍落',     type: 'dark',     cat: 'physical', power: 85 },
    snarl:          { name: '大声咆哮', type: 'dark',     cat: 'special',  power: 55 },
    dark_pulse:     { name: '恶之波动', type: 'dark',     cat: 'special',  power: 80 },
    fiery_wrath:    { name: '怒火中烧', type: 'dark',     cat: 'special',  power: 95 },
    // 钢 Steel (8)
    bullet_punch:   { name: '子弹拳',   type: 'steel',    cat: 'physical', power: 40, priority: 1 },
    metal_claw:     { name: '金属爪',   type: 'steel',    cat: 'physical', power: 50 },
    smart_strike:   { name: '修长之角', type: 'steel',    cat: 'physical', power: 70 },
    iron_head:      { name: '铁头',     type: 'steel',    cat: 'physical', power: 80 },
    meteor_mash:    { name: '彗星拳',   type: 'steel',    cat: 'physical', power: 95 },
    mirror_shot:    { name: '镜光射击', type: 'steel',    cat: 'special',  power: 65 },
    flash_cannon:   { name: '加农光炮', type: 'steel',    cat: 'special',  power: 80 },
    steel_beam:     { name: '铁蹄光线', type: 'steel',    cat: 'special',  power: 110 },
    // 妖精 Fairy (7)
    spirit_break:   { name: '灵魂冲击', type: 'fairy',    cat: 'physical', power: 75 },
    play_rough:     { name: '嬉闹',     type: 'fairy',    cat: 'physical', power: 90 },
    disarm_voice:   { name: '魅惑之声', type: 'fairy',    cat: 'special',  power: 45, status: { id: 'sleep', chance: 0.18 } },
    draining_kiss:  { name: '吸取之吻', type: 'fairy',    cat: 'special',  power: 55 },
    dazzling_gleam: { name: '魔法闪耀', type: 'fairy',    cat: 'special',  power: 80 },
    moonblast:      { name: '月亮之力', type: 'fairy',    cat: 'special',  power: 95 },
    starlight_nova: { name: '星穹赞歌', type: 'fairy',    cat: 'special',  power: 110 }
  };

  Astral.STRUGGLE_MOVE = {
    id: 'struggle',
    name: '挣扎',
    type: 'normal',
    cat: 'physical',
    power: 50,
    isTypelessStruggle: true
  };

  Astral.getTypeEffectiveness = function (atkType, defTypes) {
    let mult = 1.0;
    const chart = Astral.TYPE_CHART[atkType] || {};
    (defTypes || ['normal']).forEach(function (dt) {
      if (chart[dt] !== undefined) mult *= chart[dt];
    });
    return mult;
  };

  Astral.getEffectiveBaseStats = function (species, isShiny) {
    const mult = isShiny ? 1.10 : 1.0;
    return {
      baseHp:  Math.round(species.baseHp  * mult),
      baseAtk: Math.round(species.baseAtk * mult),
      baseDef: Math.round(species.baseDef * mult),
      baseSpA: Math.round(species.baseSpA * mult),
      baseSpD: Math.round(species.baseSpD * mult),
      baseSpd: Math.round(species.baseSpd * mult)
    };
  };

  // 第三世代+ 官方公式（IV=0, EV=0, 性格=1.0）
  Astral.computeOfficialStats = function (effBase, level, natureMult) {
    const lv = Math.max(1, Math.min(100, level || 1));
    const nm = natureMult || 1.0;
    const calc = function (b) { return Math.floor((Math.floor((2 * b * lv) / 100) + 5) * nm); };
    return {
      maxHp: Math.floor((2 * effBase.baseHp * lv) / 100) + lv + 10,
      atk: calc(effBase.baseAtk),
      def: calc(effBase.baseDef),
      spa: calc(effBase.baseSpA),
      spd: calc(effBase.baseSpD),
      spe: calc(effBase.baseSpd)
    };
  };

  Astral.getAllLearnableMoves = function (species) {
    const list = [];
    const seen = {};
    const ls = (species && Array.isArray(species.learnset) && species.learnset.length > 0)
      ? species.learnset
      : [{ lv: 1, id: 'tackle' }, { lv: 12, id: 'swift' }];
    ls.forEach(function (entry) {
      const def = Astral.MOVE_POOL[entry.id];
      if (!def || seen[entry.id]) return;
      seen[entry.id] = true;
      list.push(Object.assign({ id: entry.id, learnLv: entry.lv || 1 }, def));
    });
    list.sort(function (a, b) {
      if (a.learnLv !== b.learnLv) return a.learnLv - b.learnLv;
      return a.power - b.power;
    });
    return list;
  };

  Astral.getMonsterMoves = function (species, level) {
    const lv = Math.max(1, level || 1);
    const learned = Astral.getAllLearnableMoves(species).filter(function (m) { return m.learnLv <= lv; });
    if (learned.length === 0) return [Object.assign({ id: 'tackle', learnLv: 1 }, Astral.MOVE_POOL.tackle)];
    return learned.length <= 4 ? learned : learned.slice(learned.length - 4);
  };

  // 第五世代+ 官方伤害公式
  Astral.calculateDamage = function (params) {
    const atkSp = params.attackerSpecies;
    const defSp = params.defenderSpecies;
    const lv = params.attackerLevel;
    const aStats = params.attackerStats;
    const dStats = params.defenderStats;
    const move = params.move;
    const weather = params.weather || 'clear';

    const isPhysical = move.cat === 'physical';
    const atkStatus = params.attackerStatus || null;
    const defStatus = params.defenderStatus || null;
    // 按策划清单：灼伤物攻×0.75、中毒特攻×0.75、冰冻物防×0.75、睡眠特防×0.75
    const atkEff = atkStatus === 'burn' ? Math.max(1, Math.floor(aStats.atk * 0.75)) : aStats.atk;
    const spaEff = atkStatus === 'poison' ? Math.max(1, Math.floor(aStats.spa * 0.75)) : aStats.spa;
    const defEff = defStatus === 'freeze' ? Math.max(1, Math.floor(dStats.def * 0.75)) : dStats.def;
    const spdEff = defStatus === 'sleep' ? Math.max(1, Math.floor(dStats.spd * 0.75)) : dStats.spd;
    const A = isPhysical ? atkEff : spaEff;
    const D = Math.max(1, isPhysical ? defEff : spdEff);
    const effectiveness = move.isTypelessStruggle ? 1.0 : Astral.getTypeEffectiveness(move.type, defSp.types);

    if (effectiveness === 0) {
      return {
        damage: 0, isImmune: true, category: move.cat, stab: 1,
        effectiveness: 0, weatherMod: 1, burnMod: 1, isCrit: false, recoilDamage: 0
      };
    }

    const levelFactor = Math.floor((2 * lv) / 5) + 2;
    const baseDamage = Math.floor(Math.floor(levelFactor * move.power * (A / D)) / 50) + 2;

    let weatherMod = 1.0;
    if (weather === 'rain' || weather === 'storm') {
      if (move.type === 'water') weatherMod = 1.5;
      else if (move.type === 'fire') weatherMod = 0.5;
    } else if (weather === 'sun') {
      if (move.type === 'fire') weatherMod = 1.5;
      else if (move.type === 'water') weatherMod = 0.5;
    }

    const stab = (!move.isTypelessStruggle && atkSp.types.indexOf(move.type) !== -1) ? 1.5 : 1.0;
    const burnMod = 1.0; // 已改为直接影响物攻能力值 ×0.75
    const isCrit = (!params.forceNoCrit && !move.isTypelessStruggle) && (Math.random() < (move.highCrit ? 0.125 : 0.042));
    const critMod = isCrit ? 1.5 : 1.0;
    const randomRoll = (params.fixedRandom !== undefined ? params.fixedRandom : (85 + Math.floor(Math.random() * 16))) / 100;

    const damage = Math.max(1, Math.floor(baseDamage * weatherMod * critMod * randomRoll * stab * effectiveness * burnMod));
    const recoilDamage = move.isTypelessStruggle ? Math.max(1, Math.floor(aStats.maxHp / 4)) : 0;

    return {
      damage: damage, isImmune: false, category: move.cat, stab: stab,
      effectiveness: effectiveness, weatherMod: weatherMod, burnMod: burnMod,
      isCrit: isCrit, critMod: critMod, recoilDamage: recoilDamage
    };
  };

  // 混乱自伤：40 威力无属性物理伤害（同样受自身灼伤物攻×0.75与冰冻物防×0.75影响）
  Astral.calculateConfusionSelfDamage = function (mon, stats) {
    const lv = Math.max(1, Math.min(100, (mon && mon.level) || 1));
    const st = stats || Astral.getMaidenStats(mon);
    const A = mon && mon.status === 'burn' ? Math.max(1, Math.floor(st.atk * 0.75)) : st.atk;
    const D = mon && mon.status === 'freeze' ? Math.max(1, Math.floor(st.def * 0.75)) : Math.max(1, st.def);
    const levelFactor = Math.floor((2 * lv) / 5) + 2;
    const baseDamage = Math.floor(Math.floor(levelFactor * 40 * (A / D)) / 50) + 2;
    const roll = (85 + Math.floor(Math.random() * 16)) / 100;
    return Math.max(1, Math.floor(baseDamage * roll));
  };

  Astral.pickBestMove = function (params) {
    const moves = Astral.getMonsterMoves(params.attackerSpecies, params.attackerLevel);
    if (params.preferredMoveId) {
      const locked = moves.find(function (m) { return m.id === params.preferredMoveId; });
      if (locked) {
        const res = Astral.calculateDamage(Object.assign({}, params, { move: locked, forceNoCrit: true, fixedRandom: 100 }));
        if (!res.isImmune) return { move: locked, preview: res };
      }
    }
    let bestMove = null, bestPreview = null, bestScore = -1;
    for (let i = 0; i < moves.length; i++) {
      const mv = moves[i];
      const res = Astral.calculateDamage(Object.assign({}, params, { move: mv, forceNoCrit: true, fixedRandom: 93 }));
      if (res.isImmune) continue;
      const score = res.damage * (mv.highCrit ? 1.06 : 1.02) * (mv.priority ? 1.04 : 1.0);
      if (score > bestScore) { bestScore = score; bestMove = mv; bestPreview = res; }
    }
    if (!bestMove) {
      const sp = Astral.calculateDamage(Object.assign({}, params, { move: Astral.STRUGGLE_MOVE, forceNoCrit: true, fixedRandom: 93 }));
      return { move: Astral.STRUGGLE_MOVE, preview: sp };
    }
    return { move: bestMove, preview: bestPreview };
  };

  Astral.getEffectivenessLabel = function (mult) {
    if (mult === 0)   return { text: '无效 ×0', cls: 'eff-0' };
    if (mult >= 4)    return { text: '四倍克制 ×4', cls: 'eff-4' };
    if (mult > 1)     return { text: '克制 ×2', cls: 'eff-2' };
    if (mult <= 0.25) return { text: '微弱 ×0.25', cls: 'eff-05' };
    if (mult < 1)     return { text: '抵抗 ×0.5', cls: 'eff-05' };
    return { text: '', cls: 'eff-1' };
  };
})();
