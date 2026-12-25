// ============================================================================
// 《星海契约 · ASTRAL COVENANT》147 招真像素帧动画特效引擎（VFX Sprite Sheets）
// 全面由 6 张高精二次元像素特效图集驱动 + 离屏 18 属性高质感着色缓存
// ============================================================================
(function () {
  const Astral = (window.Astral = window.Astral || {});

  const SHEET_PATHS = {
    slash:     'art/vfx/vfx_slash_impact.png',    // 384x96 (4x1) 中性白银青斩击与冲击波
    fire:      'art/vfx/vfx_fire_flame.png',      // 384x96 (4x1) 炽焰爆燃与火舌
    water:     'art/vfx/vfx_water_ice.png',       // 384x96 (4x1) 海浪与冰晶爆裂
    thunder:   'art/vfx/vfx_thunder_star.png',    // 384x96 (4x1) 雷电爆裂与金星辉光
    arcane:    'art/vfx/vfx_arcane_nature.png',   // 384x96 (4x1) 秘法旋涡与星界冲击
    shadow:    'art/vfx/vfx_shadow_dragon.png',   // 384x96 (4x1) 暗影龙焰与紫金爆裂
    elements:  'art/vfx/vfx_elements_atlas.png',  // 384x192 (4x2) 8大元素/状态专属像素图集
    particles: 'art/vfx/vfx_particles_atlas.png'  // 384x192 (4x2) 8大高精像素粒子光效图集
  };
  // elements 4x2 图集格索引：
  // 0=(0,0)星芒  1=(1,0)声纳波  2=(2,0)利齿獠牙  3=(3,0)冰晶牢笼
  // 4=(0,1)毒泡泡 5=(1,1)天雷柱  6=(2,1)岩石晶刺  7=(3,1)睡眠Zzz
  // particles 4x2 图集格索引：
  // 0=(0,0)金星芒  1=(1,0)青钻光  2=(2,0)樱花瓣  3=(3,0)冰晶碎
  // 4=(0,1)火余烬  5=(1,1)紫烟团  6=(2,1)金冲击环 7=(3,1)青彗尾

  const SHEETS = {};
  Object.keys(SHEET_PATHS).forEach(function (k) {
    const im = new Image();
    im.src = SHEET_PATHS[k];
    SHEETS[k] = im;
  });

  // 离屏单帧属性着染缓存：key = "sheet_col_row_#RRGGBB_strength"
  const TINT_CACHE = {};

  function getTintedFrame(sheetKey, col, row, tintHex, strength) {
    const img = SHEETS[sheetKey];
    if (!img || !img.complete || img.naturalWidth <= 0) return null;
    if (!tintHex || !strength || strength <= 0.01) {
      return { img: img, sx: col * 96, sy: row * 96, sw: 96, sh: 96 };
    }
    const key = sheetKey + '_' + col + '_' + row + '_' + tintHex + '_' + strength.toFixed(2);
    if (TINT_CACHE[key]) {
      return { img: TINT_CACHE[key], sx: 0, sy: 0, sw: 96, sh: 96 };
    }
    const cv = document.createElement('canvas');
    cv.width = 96; cv.height = 96;
    const c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.drawImage(img, col * 96, row * 96, 96, 96, 0, 0, 96, 96);
    c.globalCompositeOperation = 'source-atop';
    c.globalAlpha = Math.min(0.85, strength);
    c.fillStyle = tintHex;
    c.fillRect(0, 0, 96, 96);
    // 叠加高光保持核心通透不死板
    c.globalCompositeOperation = 'source-atop';
    c.globalAlpha = 0.28;
    c.drawImage(img, col * 96, row * 96, 96, 96, 0, 0, 96, 96);
    TINT_CACHE[key] = cv;
    return { img: cv, sx: 0, sy: 0, sw: 96, sh: 96 };
  }

  function drawFrame(ctx, sheetKey, col, row, cx, cy, size, opts) {
    opts = opts || {};
    const f = getTintedFrame(sheetKey, col, row, opts.tint, opts.tintStr || 0.55);
    if (!f) return false;
    ctx.save();
    if (opts.alpha !== undefined) ctx.globalAlpha *= opts.alpha;
    ctx.translate(Math.round(cx), Math.round(cy));
    if (opts.rot) ctx.rotate(opts.rot);
    if (opts.flipX) ctx.scale(-1, 1);
    if (opts.scaleX || opts.scaleY) ctx.scale(opts.scaleX || 1, opts.scaleY || 1);
    const sz = Math.round(size || 84);
    ctx.drawImage(f.img, f.sx, f.sy, f.sw, f.sh, -sz / 2, -sz / 2, sz, sz);
    ctx.restore();
    return true;
  }

  function drawElement(ctx, idx, cx, cy, size, opts) {
    return drawFrame(ctx, 'elements', idx % 4, Math.floor(idx / 4), cx, cy, size, opts);
  }

  function drawParticle(ctx, idx, cx, cy, size, opts) {
    return drawFrame(ctx, 'particles', idx % 4, Math.floor(idx / 4), cx, cy, size, opts);
  }

  // 18 属性默认着染与推荐图集
  const TYPE_STYLE = {
    normal:   { sheet: 'slash',   tint: null,      tStr: 0,    c2: '#e2e8f0' },
    fire:     { sheet: 'fire',    tint: null,      tStr: 0,    c2: '#ff6b4a' },
    water:    { sheet: 'water',   tint: null,      tStr: 0,    c2: '#3fa4ff' },
    electric: { sheet: 'thunder', tint: null,      tStr: 0,    c2: '#ffd43b' },
    grass:    { sheet: 'arcane',  tint: '#4ade80', tStr: 0.62, c2: '#52d46e' },
    ice:      { sheet: 'water',   tint: '#a5f3fc', tStr: 0.30, c2: '#5ee7ff' },
    fighting: { sheet: 'slash',   tint: '#ff8a3d', tStr: 0.58, c2: '#ff9636' },
    poison:   { sheet: 'arcane',  tint: '#a855f7', tStr: 0.68, c2: '#b563eb' },
    ground:   { sheet: 'slash',   tint: '#d9914b', tStr: 0.62, c2: '#cf9155' },
    flying:   { sheet: 'arcane',  tint: '#bae6fd', tStr: 0.35, c2: '#80bef7' },
    psychic:  { sheet: 'arcane',  tint: '#f472b6', tStr: 0.66, c2: '#ff6ea3' },
    bug:      { sheet: 'arcane',  tint: '#a3e635', tStr: 0.62, c2: '#afd138' },
    rock:     { sheet: 'slash',   tint: '#d6c38d', tStr: 0.55, c2: '#cfc593' },
    ghost:    { sheet: 'shadow',  tint: null,      tStr: 0,    c2: '#9670c2' },
    dragon:   { sheet: 'shadow',  tint: '#818cf8', tStr: 0.28, c2: '#7382ff' },
    dark:     { sheet: 'shadow',  tint: null,      tStr: 0,    c2: '#8c7788' },
    steel:    { sheet: 'slash',   tint: '#94d6ea', tStr: 0.38, c2: '#83c7de' },
    fairy:    { sheet: 'thunder', tint: '#f9a8d4', tStr: 0.55, c2: '#f78ef0' }
  };

  // 147 招全量映射表（每招指定专属视觉家族、图集、着色、体量与节奏）
  const MOVE_VFX_MAP = {
    // 一般 Normal (11 + struggle)
    tackle:         { kind: 'impact_burst', sheet: 'slash', life: 0.38, sz: 82, shake: 4.5 },
    quick_attack:   { kind: 'afterimage_dash', sheet: 'slash', count: 3, life: 0.38, sz: 84, shake: 3.8 },
    slash:          { kind: 'slash_seq', sheet: 'slash', life: 0.38, sz: 96, shake: 4.4 },
    body_slam:      { kind: 'leap_slam', sheet: 'slash', life: 0.46, sz: 108, shake: 6.8 },
    extreme_speed:  { kind: 'afterimage_dash', sheet: 'thunder', count: 5, tint: '#7eeeff', tStr: 0.38, life: 0.44, sz: 98, shake: 5.8 },
    giga_impact:    { kind: 'giga_spiral', sheet: 'arcane', hitSheet: 'slash', tint: '#c084fc', tStr: 0.55, life: 0.62, sz: 128, shake: 9.5 },
    echo_voice:     { kind: 'sonar_wave', el: 1, count: 4, life: 0.50, sz: 78, shake: 2.8 },
    swift:          { kind: 'star_barrage', el: 0, count: 11, life: 0.54, sz: 34, shake: 3.4 },
    hyper_voice:    { kind: 'sonar_wave', el: 1, count: 5, tint: '#e0e7ff', tStr: 0.45, life: 0.52, sz: 96, shake: 5.8 },
    tri_attack:     { kind: 'tri_burst', life: 0.54, sz: 78, shake: 5.2 },
    boomburst:      { kind: 'sonar_wave', el: 1, count: 6, tint: '#fff3bf', tStr: 0.55, life: 0.56, sz: 110, shake: 7.8 },
    struggle:       { kind: 'impact_burst', sheet: 'slash', life: 0.36, sz: 82, shake: 4.6 },

    // 火 Fire (10)
    flame_charge:   { kind: 'afterimage_dash', sheet: 'fire', count: 3, life: 0.44, sz: 90, shake: 4.4 },
    fire_fang:      { kind: 'bite_fang', sheet: 'fire', life: 0.42, sz: 90, shake: 4.6 },
    fire_punch:     { kind: 'dash_burst', sheet: 'fire', life: 0.42, sz: 98, shake: 5.4 },
    blaze_kick:     { kind: 'slash_seq', sheet: 'fire', life: 0.42, sz: 102, shake: 5.8 },
    flare_blitz:    { kind: 'leap_slam', sheet: 'fire', life: 0.52, sz: 122, shake: 8.2 },
    ember:          { kind: 'orb_stream', sheet: 'fire', count: 2, life: 0.40, sz: 62, shake: 3.0 },
    flame_burst:    { kind: 'orb_stream', sheet: 'fire', count: 4, life: 0.46, sz: 78, shake: 4.6 },
    flamethrower:   { kind: 'beam_chain', sheet: 'fire', count: 5, life: 0.52, sz: 74, shake: 5.0 },
    heat_wave:      { kind: 'storm_seq', sheet: 'fire', count: 4, life: 0.54, sz: 94, shake: 5.4 },
    fire_blast:     { kind: 'dai_fire_blast', sheet: 'fire', life: 0.62, sz: 96, shake: 8.2 },

    // 水 Water (10)
    aqua_jet:       { kind: 'afterimage_dash', sheet: 'water', count: 4, life: 0.38, sz: 88, shake: 4.0 },
    razor_shell:    { kind: 'slash_seq', sheet: 'slash', tint: '#38bdf8', tStr: 0.56, life: 0.38, sz: 98, shake: 4.6 },
    waterfall:      { kind: 'sky_drop_seq', sheet: 'water', count: 3, life: 0.52, sz: 108, shake: 6.0 },
    liquidation:    { kind: 'dash_burst', sheet: 'water', life: 0.44, sz: 108, shake: 5.6 },
    aqua_tail:      { kind: 'slash_seq', sheet: 'water', life: 0.42, sz: 106, shake: 5.4 },
    water_gun:      { kind: 'beam_chain', sheet: 'water', count: 4, life: 0.40, sz: 54, shake: 3.0 },
    water_pulse:    { kind: 'sonar_wave', el: 1, tint: '#3fa4ff', tStr: 0.40, count: 4, life: 0.48, sz: 82, shake: 3.8 },
    scald:          { kind: 'beam_chain', sheet: 'water', tint: '#e0f2fe', tStr: 0.45, count: 5, life: 0.48, sz: 70, shake: 4.4 },
    surf:           { kind: 'storm_seq', sheet: 'water', count: 5, life: 0.58, sz: 112, shake: 6.6 },
    hydro_pump:     { kind: 'beam_chain', sheet: 'water', count: 6, life: 0.56, sz: 88, shake: 7.4 },

    // 电 Electric (10)
    spark:          { kind: 'dash_burst', sheet: 'thunder', life: 0.38, sz: 86, shake: 3.8 },
    thunder_punch:  { kind: 'dash_burst', sheet: 'thunder', life: 0.42, sz: 98, shake: 5.4 },
    zing_zap:       { kind: 'dash_burst', sheet: 'thunder', life: 0.44, sz: 104, shake: 5.0 },
    wild_charge:    { kind: 'leap_slam', sheet: 'thunder', life: 0.48, sz: 112, shake: 6.8 },
    volt_tackle:    { kind: 'afterimage_dash', sheet: 'thunder', count: 4, life: 0.52, sz: 118, shake: 8.0 },
    thunder_shock:  { kind: 'sky_pillar', el: 5, sheet: 'thunder', life: 0.40, sz: 82, shake: 3.2 },
    volt_switch:    { kind: 'afterimage_dash', sheet: 'thunder', count: 3, life: 0.42, sz: 92, shake: 4.0 },
    discharge:      { kind: 'storm_seq', sheet: 'thunder', count: 4, life: 0.50, sz: 104, shake: 5.6 },
    thunderbolt:    { kind: 'beam_chain', sheet: 'thunder', count: 5, life: 0.48, sz: 76, shake: 5.8 },
    thunder:        { kind: 'sky_pillar', el: 5, sheet: 'thunder', life: 0.56, sz: 126, shake: 8.6 },

    // 草 Grass (10)
    vine_whip:      { kind: 'slash_seq', sheet: 'slash', tint: '#4ade80', tStr: 0.65, life: 0.36, sz: 88, shake: 3.4 },
    razor_leaf:     { kind: 'star_barrage', el: 0, tint: '#4ade80', tStr: 0.72, count: 7, life: 0.46, sz: 28, shake: 3.6 },
    seed_bomb:      { kind: 'orb_stream', sheet: 'arcane', tint: '#22c55e', tStr: 0.65, count: 2, life: 0.46, sz: 84, shake: 5.0 },
    leaf_blade:     { kind: 'slash_seq', sheet: 'slash', tint: '#22c55e', tStr: 0.68, life: 0.38, sz: 108, shake: 5.4 },
    power_whip:     { kind: 'dash_burst', sheet: 'arcane', tint: '#16a34a', tStr: 0.65, life: 0.46, sz: 112, shake: 6.4 },
    mega_drain:     { kind: 'drain_seq', sheet: 'arcane', tint: '#4ade80', tStr: 0.65, life: 0.52, sz: 82, shake: 2.8 },
    magical_leaf:   { kind: 'star_barrage', el: 0, tint: '#86efac', tStr: 0.55, count: 8, life: 0.48, sz: 30, shake: 3.2 },
    giga_drain:     { kind: 'drain_seq', sheet: 'arcane', tint: '#22c55e', tStr: 0.65, life: 0.56, sz: 96, shake: 3.6 },
    energy_ball:    { kind: 'orb_stream', sheet: 'arcane', tint: '#4ade80', tStr: 0.62, count: 3, life: 0.46, sz: 86, shake: 5.0 },
    leaf_storm:     { kind: 'storm_seq', sheet: 'arcane', tint: '#22c55e', tStr: 0.68, count: 5, life: 0.58, sz: 114, shake: 6.6 },

    // 冰 Ice (9)
    ice_shard:      { kind: 'star_barrage', el: 3, count: 5, life: 0.40, sz: 32, shake: 3.4 },
    ice_fang:       { kind: 'bite_fang', sheet: 'water', tint: '#a5f3fc', tStr: 0.35, life: 0.42, sz: 90, shake: 4.4 },
    ice_punch:      { kind: 'dash_burst', sheet: 'water', tint: '#a5f3fc', tStr: 0.30, life: 0.42, sz: 98, shake: 5.2 },
    icicle_crash:   { kind: 'sky_drop_seq', el: 3, sheet: 'water', count: 3, life: 0.54, sz: 102, shake: 6.4 },
    powder_snow:    { kind: 'storm_seq', sheet: 'water', tint: '#e0f2fe', tStr: 0.45, count: 3, life: 0.44, sz: 78, shake: 2.8 },
    aurora_beam:    { kind: 'beam_chain', sheet: 'arcane', tint: '#c4b5fd', tStr: 0.48, count: 5, life: 0.48, sz: 68, shake: 4.0 },
    freeze_dry:     { kind: 'impact_burst', el: 3, sheet: 'water', life: 0.48, sz: 96, shake: 4.6 },
    ice_beam:       { kind: 'beam_chain', sheet: 'water', tint: '#bae6fd', tStr: 0.35, count: 5, life: 0.50, sz: 72, shake: 5.2 },
    blizzard:       { kind: 'storm_seq', el: 3, sheet: 'water', count: 5, life: 0.58, sz: 112, shake: 7.0 },

    // 格斗 Fighting (8)
    mach_punch:     { kind: 'afterimage_dash', sheet: 'slash', tint: '#ff9636', tStr: 0.58, count: 3, life: 0.34, sz: 88, shake: 4.4 },
    brick_break:    { kind: 'slash_seq', sheet: 'slash', tint: '#f97316', tStr: 0.62, life: 0.38, sz: 102, shake: 5.8 },
    drain_punch:    { kind: 'drain_seq', sheet: 'slash', tint: '#fb923c', tStr: 0.58, life: 0.50, sz: 92, shake: 4.8 },
    cross_chop:     { kind: 'x_slash', sheet: 'slash', tint: '#ea580c', tStr: 0.60, life: 0.40, sz: 108, shake: 6.2 },
    close_combat:   { kind: 'storm_seq', sheet: 'slash', tint: '#ff7b29', tStr: 0.58, count: 4, life: 0.52, sz: 108, shake: 7.6 },
    vacuum_wave:    { kind: 'sonar_wave', el: 1, tint: '#fb923c', tStr: 0.58, count: 3, life: 0.38, sz: 74, shake: 3.6 },
    aura_sphere:    { kind: 'orb_stream', sheet: 'arcane', tint: '#38bdf8', tStr: 0.40, count: 3, life: 0.46, sz: 86, shake: 5.0 },
    focus_blast:    { kind: 'orb_stream', sheet: 'fire', tint: '#ff9636', tStr: 0.35, count: 3, life: 0.54, sz: 116, shake: 7.6 },

    // 毒 Poison (8)
    poison_sting:   { kind: 'star_barrage', el: 4, count: 4, life: 0.38, sz: 28, shake: 2.8 },
    poison_fang:    { kind: 'bite_fang', sheet: 'arcane', tint: '#a855f7', tStr: 0.68, life: 0.42, sz: 90, shake: 4.4 },
    poison_jab:     { kind: 'dash_burst', sheet: 'arcane', tint: '#9333ea', tStr: 0.68, life: 0.38, sz: 92, shake: 4.8 },
    gunk_shot:      { kind: 'orb_stream', el: 4, sheet: 'arcane', tint: '#7e22ce', tStr: 0.72, count: 3, life: 0.50, sz: 98, shake: 6.4 },
    acid:           { kind: 'orb_stream', el: 4, sheet: 'arcane', tint: '#a855f7', tStr: 0.60, count: 2, life: 0.40, sz: 68, shake: 3.0 },
    venoshock:      { kind: 'impact_burst', el: 4, sheet: 'arcane', tint: '#a855f7', tStr: 0.68, life: 0.46, sz: 98, shake: 4.6 },
    sludge_bomb:    { kind: 'orb_stream', el: 4, sheet: 'arcane', tint: '#9333ea', tStr: 0.70, count: 3, life: 0.46, sz: 90, shake: 5.2 },
    sludge_wave:    { kind: 'storm_seq', el: 4, sheet: 'arcane', tint: '#7e22ce', tStr: 0.72, count: 4, life: 0.54, sz: 108, shake: 6.2 },

    // 地面 Ground (6)
    bulldoze:       { kind: 'earth_spikes', el: 6, count: 3, life: 0.46, sz: 90, shake: 6.0 },
    drill_run:      { kind: 'afterimage_dash', sheet: 'slash', tint: '#d97706', tStr: 0.62, count: 3, life: 0.42, sz: 96, shake: 5.6 },
    high_horsepower:{ kind: 'leap_slam', el: 6, sheet: 'slash', tint: '#d97706', tStr: 0.60, life: 0.48, sz: 112, shake: 7.0 },
    earthquake:     { kind: 'earth_spikes', el: 6, count: 5, life: 0.58, sz: 108, shake: 8.8 },
    mud_shot:       { kind: 'orb_stream', sheet: 'slash', tint: '#9a5a26', tStr: 0.68, count: 2, life: 0.42, sz: 72, shake: 3.6 },
    earth_power:    { kind: 'earth_spikes', el: 6, sheet: 'fire', count: 4, life: 0.54, sz: 106, shake: 6.8 },

    // 飞行 Flying (7)
    peck:           { kind: 'impact_burst', sheet: 'slash', life: 0.30, sz: 72, shake: 3.2 },
    aerial_ace:     { kind: 'afterimage_dash', sheet: 'slash', tint: '#bae6fd', tStr: 0.35, count: 3, life: 0.38, sz: 94, shake: 4.6 },
    acrobatics:     { kind: 'dash_burst', sheet: 'arcane', tint: '#7dd3fc', tStr: 0.35, life: 0.40, sz: 94, shake: 4.6 },
    brave_bird:     { kind: 'leap_slam', sheet: 'water', tint: '#e0f2fe', tStr: 0.32, life: 0.52, sz: 120, shake: 8.0 },
    air_cutter:     { kind: 'sonar_wave', el: 1, tint: '#e0f2fe', tStr: 0.35, count: 3, life: 0.38, sz: 76, shake: 3.8 },
    air_slash:      { kind: 'slash_seq', sheet: 'slash', tint: '#7dd3fc', tStr: 0.35, life: 0.38, sz: 104, shake: 4.8 },
    hurricane:      { kind: 'storm_seq', sheet: 'arcane', tint: '#93c5fd', tStr: 0.38, count: 5, life: 0.58, sz: 118, shake: 7.2 },

    // 超能力 Psychic (8)
    zen_headbutt:   { kind: 'dash_burst', sheet: 'arcane', tint: '#f472b6', tStr: 0.62, life: 0.42, sz: 98, shake: 5.6 },
    psycho_cut:     { kind: 'slash_seq', sheet: 'slash', tint: '#ec4899', tStr: 0.65, life: 0.38, sz: 102, shake: 4.8 },
    psychic_fangs:  { kind: 'bite_fang', sheet: 'arcane', tint: '#ec4899', tStr: 0.65, life: 0.42, sz: 92, shake: 5.0 },
    confusion:      { kind: 'impact_burst', sheet: 'arcane', tint: '#f472b6', tStr: 0.62, life: 0.44, sz: 88, shake: 3.2 },
    psybeam:        { kind: 'beam_chain', sheet: 'arcane', tint: '#ec4899', tStr: 0.62, count: 5, life: 0.46, sz: 68, shake: 4.0 },
    psyshock:       { kind: 'impact_burst', sheet: 'arcane', tint: '#db2777', tStr: 0.65, life: 0.46, sz: 108, shake: 5.4 },
    psychic:        { kind: 'storm_seq', sheet: 'arcane', tint: '#f472b6', tStr: 0.64, count: 3, life: 0.50, sz: 112, shake: 5.8 },
    psystrike:      { kind: 'giga_spiral', sheet: 'arcane', hitSheet: 'thunder', tint: '#f472b6', tStr: 0.62, life: 0.56, sz: 120, shake: 7.4 },

    // 虫 Bug (7)
    bug_bite:       { kind: 'bite_fang', sheet: 'arcane', tint: '#84cc16', tStr: 0.65, life: 0.38, sz: 84, shake: 3.8 },
    x_scissor:      { kind: 'x_slash', sheet: 'slash', tint: '#84cc16', tStr: 0.65, life: 0.40, sz: 104, shake: 5.2 },
    leech_life:     { kind: 'drain_seq', sheet: 'arcane', tint: '#84cc16', tStr: 0.65, life: 0.52, sz: 90, shake: 4.4 },
    megahorn:       { kind: 'leap_slam', sheet: 'slash', tint: '#84cc16', tStr: 0.62, life: 0.50, sz: 116, shake: 7.2 },
    silver_wind:    { kind: 'storm_seq', sheet: 'arcane', tint: '#d9f99d', tStr: 0.48, count: 3, life: 0.48, sz: 92, shake: 3.8 },
    signal_beam:    { kind: 'beam_chain', sheet: 'thunder', tint: '#a3e635', tStr: 0.55, count: 5, life: 0.46, sz: 68, shake: 4.2 },
    bug_buzz:       { kind: 'sonar_wave', el: 1, tint: '#a3e635', tStr: 0.65, count: 5, life: 0.50, sz: 90, shake: 4.8 },

    // 岩石 Rock (6)
    rock_throw:     { kind: 'earth_spikes', el: 6, count: 2, life: 0.42, sz: 78, shake: 4.6 },
    rock_slide:     { kind: 'sky_drop_seq', el: 6, sheet: 'slash', tint: '#d6c38d', tStr: 0.55, count: 4, life: 0.54, sz: 98, shake: 6.4 },
    stone_edge:     { kind: 'earth_spikes', el: 6, count: 4, life: 0.50, sz: 108, shake: 7.0 },
    ancient_power:  { kind: 'orb_stream', el: 6, sheet: 'thunder', tint: '#d6c38d', tStr: 0.48, count: 3, life: 0.48, sz: 78, shake: 4.4 },
    power_gem:      { kind: 'star_barrage', el: 0, tint: '#fde047', tStr: 0.35, count: 6, life: 0.46, sz: 34, shake: 4.8 },
    meteor_beam:    { kind: 'beam_chain', sheet: 'thunder', tint: '#e9d5ff', tStr: 0.45, count: 6, life: 0.56, sz: 90, shake: 7.6 },

    // 幽灵 Ghost (7)
    shadow_sneak:   { kind: 'afterimage_dash', sheet: 'shadow', tint: '#7c3aed', tStr: 0.24, count: 4, life: 0.38, sz: 88, shake: 3.8 },
    shadow_claw:    { kind: 'x_slash', sheet: 'shadow', tint: null, tStr: 0, life: 0.40, sz: 104, shake: 5.0 },
    phantom_force:  { kind: 'afterimage_dash', sheet: 'shadow', tint: null, tStr: 0, count: 5, life: 0.52, sz: 114, shake: 6.6 },
    shadow_punch:   { kind: 'dash_burst', sheet: 'arcane', tint: '#7c3aed', tStr: 0.70, life: 0.38, sz: 90, shake: 4.4 },
    hex:            { kind: 'impact_burst', sheet: 'shadow', tint: null, tStr: 0, life: 0.46, sz: 100, shake: 4.6 },
    shadow_ball:    { kind: 'orb_stream', sheet: 'shadow', tint: null, tStr: 0, count: 3, life: 0.48, sz: 96, shake: 5.2 },
    astral_barrage: { kind: 'star_barrage', el: 0, tint: '#c084fc', tStr: 0.55, count: 12, life: 0.58, sz: 38, shake: 7.4 },

    // 龙 Dragon (6)
    dragon_claw:    { kind: 'x_slash', sheet: 'shadow', tint: '#818cf8', tStr: 0.26, life: 0.40, sz: 108, shake: 5.2 },
    dragon_rush:    { kind: 'leap_slam', sheet: 'shadow', tint: '#6366f1', tStr: 0.28, life: 0.50, sz: 120, shake: 7.4 },
    outrage:        { kind: 'giga_spiral', sheet: 'shadow', hitSheet: 'fire', tint: '#f43f5e', tStr: 0.22, life: 0.56, sz: 124, shake: 8.4 },
    twister:        { kind: 'storm_seq', sheet: 'arcane', tint: '#818cf8', tStr: 0.55, count: 3, life: 0.46, sz: 88, shake: 3.8 },
    dragon_pulse:   { kind: 'sonar_wave', el: 1, tint: '#6366f1', tStr: 0.62, count: 4, life: 0.50, sz: 94, shake: 5.6 },
    draco_meteor:   { kind: 'sky_drop_seq', el: 0, sheet: 'fire', count: 5, life: 0.62, sz: 116, shake: 8.8 },

    // 恶 Dark (8)
    sucker_punch:   { kind: 'afterimage_dash', sheet: 'shadow', tint: null, tStr: 0, count: 3, life: 0.34, sz: 94, shake: 5.0 },
    bite:           { kind: 'bite_fang', sheet: 'slash', tint: '#94a3b8', tStr: 0.45, life: 0.38, sz: 88, shake: 4.0 },
    night_slash:    { kind: 'slash_seq', sheet: 'shadow', tint: null, tStr: 0, life: 0.38, sz: 106, shake: 5.0 },
    crunch:         { kind: 'bite_fang', sheet: 'slash', tint: '#a855f7', tStr: 0.55, life: 0.44, sz: 104, shake: 5.6 },
    knock_off:      { kind: 'dash_burst', sheet: 'shadow', tint: null, tStr: 0, life: 0.38, sz: 98, shake: 5.2 },
    snarl:          { kind: 'sonar_wave', el: 1, tint: '#9333ea', tStr: 0.68, count: 4, life: 0.46, sz: 88, shake: 4.0 },
    dark_pulse:     { kind: 'sonar_wave', sheet: 'shadow', el: 1, tint: '#581c87', tStr: 0.45, count: 4, life: 0.50, sz: 98, shake: 5.4 },
    fiery_wrath:    { kind: 'storm_seq', sheet: 'shadow', tint: '#f43f5e', tStr: 0.24, count: 4, life: 0.56, sz: 114, shake: 6.8 },

    // 钢 Steel (8)
    bullet_punch:   { kind: 'afterimage_dash', sheet: 'slash', tint: '#cbd5e1', tStr: 0.32, count: 3, life: 0.34, sz: 88, shake: 4.4 },
    metal_claw:     { kind: 'x_slash', sheet: 'slash', tint: '#94d6ea', tStr: 0.35, life: 0.38, sz: 94, shake: 4.0 },
    smart_strike:   { kind: 'slash_seq', sheet: 'slash', tint: '#38bdf8', tStr: 0.42, life: 0.36, sz: 96, shake: 4.6 },
    iron_head:      { kind: 'dash_burst', sheet: 'slash', tint: '#e2e8f0', tStr: 0.25, life: 0.42, sz: 104, shake: 5.8 },
    meteor_mash:    { kind: 'giga_spiral', sheet: 'thunder', hitSheet: 'slash', life: 0.50, sz: 114, shake: 7.0 },
    mirror_shot:    { kind: 'star_barrage', el: 0, tint: '#e0f2fe', tStr: 0.55, count: 5, life: 0.44, sz: 30, shake: 3.8 },
    flash_cannon:   { kind: 'beam_chain', sheet: 'slash', tint: '#7dd3fc', tStr: 0.38, count: 5, life: 0.50, sz: 80, shake: 5.8 },
    steel_beam:     { kind: 'beam_chain', sheet: 'arcane', tint: '#e0f2fe', tStr: 0.32, count: 6, life: 0.58, sz: 96, shake: 8.4 },

    // 妖精 Fairy (7)
    spirit_break:   { kind: 'dash_burst', sheet: 'thunder', tint: '#f9a8d4', tStr: 0.58, life: 0.42, sz: 98, shake: 5.0 },
    play_rough:     { kind: 'storm_seq', sheet: 'thunder', tint: '#fbcfe8', tStr: 0.55, count: 3, life: 0.48, sz: 98, shake: 5.6 },
    disarm_voice:   { kind: 'sonar_wave', el: 1, tint: '#f9a8d4', tStr: 0.65, count: 4, life: 0.48, sz: 84, shake: 3.0 },
    draining_kiss:  { kind: 'drain_seq', sheet: 'thunder', tint: '#f472b6', tStr: 0.62, life: 0.52, sz: 88, shake: 3.4 },
    dazzling_gleam: { kind: 'storm_seq', sheet: 'thunder', tint: '#fce7f3', tStr: 0.42, count: 4, life: 0.52, sz: 108, shake: 5.6 },
    moonblast:      { kind: 'orb_stream', el: 0, sheet: 'arcane', tint: '#f9a8d4', tStr: 0.58, count: 3, life: 0.58, sz: 112, shake: 6.8 },
    starlight_nova: { kind: 'starlight_nova', sheet: 'thunder', hitSheet: 'arcane', tint: '#fde68a', tStr: 0.25, life: 0.66, sz: 132, shake: 8.4 }
  };

  function seedOffsets(seed, count) {
    const arr = [];
    let s = (seed * 9301 + 49297) % 233280;
    for (let i = 0; i < count; i++) {
      s = (s * 9301 + 49297) % 233280;
      const a = s / 233280;
      s = (s * 9301 + 49297) % 233280;
      arr.push({ a: a, b: s / 233280 });
    }
    return arr;
  }

  function frameOf(p) {
    if (p < 0.25) return 0;
    if (p < 0.52) return 1;
    if (p < 0.78) return 2;
    return 3;
  }

  Astral.MoveVfx = {
    drawFrame: drawFrame,
    drawElement: drawElement,
    drawParticle: drawParticle,
    getSheet: function (k) { return SHEETS[k]; },

    getSpec: function (moveOrId, typeId, isCrit) {
      const id = (moveOrId && typeof moveOrId === 'object') ? moveOrId.id : moveOrId;
      const mapped = id && MOVE_VFX_MAP[id];
      const ts = TYPE_STYLE[typeId] || TYPE_STYLE.normal;
      if (mapped) {
        return Object.assign({
          typeId: typeId || 'normal',
          sheet: mapped.sheet || ts.sheet,
          tint: mapped.tint !== undefined ? mapped.tint : ts.tint,
          tStr: mapped.tStr !== undefined ? mapped.tStr : ts.tStr
        }, mapped, {
          sz: Math.round((mapped.sz || 92) * (isCrit ? 1.15 : 1)),
          shake: (mapped.shake || 4.0) * (isCrit ? 1.25 : 1),
          isCrit: !!isCrit
        });
      }
      return { kind: 'impact_burst', sheet: ts.sheet, tint: ts.tint, tStr: ts.tStr, life: 0.40, sz: 92, shake: isCrit ? 5.6 : 4.0, isCrit: !!isCrit };
    },

    drawEffect: function (ctx, ef, helpers) {
      const p = Math.max(0, Math.min(1, ef.age / ef.life));
      const spec = ef.spec || {};
      const sx = ef.sx, sy = ef.sy, tx = ef.tx, ty = ef.ty;
      const dir = tx >= sx ? 1 : -1;
      const mx = (sx + tx) / 2, my = (sy + ty) / 2;
      const fr = frameOf(p);
      const sz = spec.sz || 92;
      const fOpts = { tint: spec.tint, tintStr: spec.tStr, flipX: dir < 0 };
      const seeds = ef.seeds || (ef.seeds = seedOffsets(ef.seed || 7, 16));
      const fade = p < 0.78 ? 1 : Math.max(0, 1 - (p - 0.78) / 0.22);

      ctx.save();
      ctx.globalAlpha = fade;

      switch (spec.kind) {
        case 'afterimage_dash': {
          const n = spec.count || 4;
          for (let i = 0; i < n; i++) {
            const u = Math.max(0, Math.min(1, p * 1.48 - i * 0.14));
            if (u <= 0 || u >= 1) continue;
            const gx = sx + (tx - sx - dir * 10) * Math.min(1, u * 1.12);
            const gy = sy + 28 - Math.sin(u * Math.PI) * 5;
            if (helpers && helpers.drawGhost && ef.atkSpeciesId) {
              helpers.drawGhost(gx, gy, ef.atkSpeciesId, ef.atkShiny, ef.atkSize || 78, {
                alpha: (1 - u) * 0.56, tint: spec.tint || '#7eeeff', flipX: dir < 0
              });
            }
          }
          // 命中位置播放真像素斩击/爆裂帧
          if (p > 0.20) {
            const hp = (p - 0.20) / 0.80;
            drawFrame(ctx, spec.sheet || 'slash', frameOf(hp), 0, tx, ty, sz, fOpts);
          }
          break;
        }

        case 'giga_spiral': {
          if (p < 0.38) {
            const u = p / 0.38;
            drawFrame(ctx, spec.sheet || 'arcane', u < 0.5 ? 0 : 1, 0, sx, sy, Math.round(sz * (0.7 + u * 0.3)), { tint: spec.tint, tintStr: spec.tStr, rot: u * Math.PI * 2 });
          } else {
            const u = (p - 0.38) / 0.62;
            const bx = sx + (tx - sx) * Math.min(1, u * 2.2);
            const by = sy + (ty - sy) * Math.min(1, u * 2.2);
            if (u < 0.45) drawFrame(ctx, spec.sheet || 'arcane', 1, 0, bx, by, Math.round(sz * 0.72), { tint: spec.tint, tintStr: spec.tStr, rot: u * 8 });
            drawFrame(ctx, spec.hitSheet || 'slash', frameOf(u), 0, tx, ty, sz, { tint: spec.tint, tintStr: spec.tStr * 0.6 });
            drawFrame(ctx, spec.sheet || 'arcane', Math.min(3, frameOf(u) + 1), 0, tx, ty, Math.round(sz * 0.92), { alpha: 0.75, tint: spec.tint, tintStr: spec.tStr });
          }
          break;
        }

        case 'sonar_wave': {
          const count = spec.count || 4;
          for (let i = 0; i < count; i++) {
            const u = p * 1.48 - i * 0.16;
            if (u <= 0 || u >= 1.02) continue;
            const cu = Math.min(1, u);
            const wx = sx + (tx - sx) * cu;
            const wy = sy + (ty - sy) * cu;
            drawElement(ctx, spec.el !== undefined ? spec.el : 1, wx, wy, Math.round(sz * (0.48 + cu * 0.72)), {
              alpha: 1 - cu * 0.68, flipX: dir < 0, tint: spec.tint, tintStr: spec.tStr
            });
          }
          if (p > 0.55) {
            drawFrame(ctx, 'arcane', frameOf((p - 0.55) / 0.45), 0, tx, ty, Math.round(sz * 0.85), { alpha: 0.7, tint: spec.tint, tintStr: spec.tStr });
          }
          break;
        }

        case 'star_barrage': {
          const count = spec.count || 10;
          const elIdx = spec.el !== undefined ? spec.el : 0;
          for (let i = 0; i < count; i++) {
            const delay = (i % 4) * 0.08;
            const u = (p - delay) / (1 - delay);
            if (u <= 0 || u >= 1) continue;
            const spreadY = (seeds[i].a - 0.5) * 62;
            const arcY = Math.sin(u * Math.PI) * ((seeds[i].b - 0.5) * 44);
            const x = sx + (tx - sx) * u;
            const y = sy + (ty - sy) * u + spreadY * (1 - Math.abs(u - 0.5) * 1.15) + arcY;
            const itemSz = Math.round(sz * (0.72 + seeds[i].b * 0.58));
            drawElement(ctx, elIdx, x, y, itemSz, { rot: u * 6 + i, tint: spec.tint, tintStr: spec.tStr });
          }
          if (p > 0.45) {
            drawFrame(ctx, spec.sheet || 'thunder', frameOf((p - 0.45) / 0.55), 0, tx, ty, 74, { alpha: 0.72, tint: spec.tint, tintStr: spec.tStr });
          }
          break;
        }

        case 'beam_chain': {
          const n = spec.count || 5;
          const grow = Math.min(1, p / 0.34);
          for (let i = 0; i < n; i++) {
            const frac = (i + 0.5) / n;
            if (frac > grow) continue;
            const bx = sx + (tx - sx) * frac;
            const by = sy + (ty - sy) * frac + Math.sin(p * 18 + i) * 3;
            const frIdx = (frameOf(p) + i) % 3;
            drawFrame(ctx, spec.sheet || 'fire', frIdx, 0, bx, by, Math.round(sz * (0.76 + frac * 0.28)), fOpts);
          }
          if (p > 0.26) {
            drawFrame(ctx, spec.sheet || 'fire', frameOf((p - 0.26) / 0.74), 0, tx, ty, Math.round(sz * 1.25), fOpts);
          }
          break;
        }

        case 'orb_stream': {
          const n = spec.count || 2;
          for (let i = 0; i < n; i++) {
            const u = Math.min(1, Math.max(0, p * 1.38 - i * 0.14));
            if (u <= 0) continue;
            const bx = sx + (tx - sx) * u;
            const by = sy + (ty - sy) * u - Math.sin(u * Math.PI) * (i % 2 === 0 ? 18 : -10);
            if (u < 0.88) {
              drawFrame(ctx, spec.sheet || 'arcane', u < 0.45 ? 0 : 1, 0, bx, by, Math.round(sz * 0.76), { tint: spec.tint, tintStr: spec.tStr, rot: u * 4 });
            }
          }
          if (p > 0.42) {
            const hp = (p - 0.42) / 0.58;
            drawFrame(ctx, spec.sheet || 'arcane', frameOf(hp), 0, tx, ty, Math.round(sz * 1.15), { tint: spec.tint, tintStr: spec.tStr });
          }
          if (spec.el !== undefined && p > 0.35) {
            drawElement(ctx, spec.el, tx, ty - 6 * p, Math.round(sz * 0.78), { alpha: fade });
          }
          break;
        }

        case 'slash_seq':
        case 'impact_burst':
        case 'dash_burst':
        case 'leap_slam': {
          const u = Math.min(1, p * 1.6);
          if (spec.kind === 'dash_burst' || spec.kind === 'leap_slam') {
            const bx = sx + (tx - sx) * u;
            const by = sy + (ty - sy) * u - (spec.kind === 'leap_slam' ? Math.sin(u * Math.PI) * 34 : 0);
            if (u < 0.85) drawFrame(ctx, spec.sheet || 'slash', 0, 0, bx, by, Math.round(sz * 0.72), fOpts);
          }
          drawFrame(ctx, spec.sheet || 'slash', fr, 0, tx, ty, sz, fOpts);
          if (spec.el !== undefined) {
            drawElement(ctx, spec.el, tx, ty + 4, Math.round(sz * 0.76), { alpha: fade });
          }
          break;
        }

        case 'x_slash': {
          drawFrame(ctx, spec.sheet || 'slash', fr, 0, tx, ty, sz, { tint: spec.tint, tintStr: spec.tStr, rot: 0.25 });
          drawFrame(ctx, spec.sheet || 'slash', fr, 0, tx, ty, Math.round(sz * 0.92), { tint: spec.tint, tintStr: spec.tStr, flipX: true, rot: -0.25 });
          break;
        }

        case 'bite_fang': {
          const snap = Math.sin(Math.min(1, p * 1.9) * Math.PI);
          const scY = 1.25 - snap * 0.45;
          drawElement(ctx, 2, tx, ty, sz, { scaleX: 1.05, scaleY: scY, alpha: fade });
          if (p > 0.28) {
            drawFrame(ctx, spec.sheet || 'fire', frameOf((p - 0.28) / 0.72), 0, tx, ty, Math.round(sz * 1.05), { tint: spec.tint, tintStr: spec.tStr, alpha: 0.88 });
          }
          break;
        }

        case 'sky_pillar': {
          // 苍穹锯齿天雷柱 + 雷星爆发帧
          const drop = Math.min(1, p / 0.24);
          const pillarH = Math.round(160 * drop);
          ctx.save();
          drawElement(ctx, spec.el !== undefined ? spec.el : 5, tx, ty + 18 - pillarH * 0.42, Math.round(sz * 1.18), { alpha: p < 0.72 ? 1 : fade });
          ctx.restore();
          if (p > 0.14) {
            drawFrame(ctx, spec.sheet || 'thunder', frameOf((p - 0.14) / 0.86), 0, tx, ty + 6, Math.round(sz * 1.08), fOpts);
          }
          break;
        }

        case 'sky_drop_seq': {
          const cnt = spec.count || 3;
          for (let i = 0; i < cnt; i++) {
            const u = Math.min(1, Math.max(0, p * 1.38 - i * 0.14));
            if (u <= 0) continue;
            const ox = tx + (seeds[i].a - 0.5) * 58;
            const oy = 36 + (ty + 8 - 36) * u;
            if (spec.el !== undefined) drawElement(ctx, spec.el, ox, oy, Math.round(sz * 0.54), { rot: spec.el === 0 ? u * 5 : 0 });
            else drawFrame(ctx, spec.sheet || 'water', frameOf(u), 0, ox, oy, Math.round(sz * 0.72), fOpts);
          }
          if (p > 0.40) {
            drawFrame(ctx, spec.sheet || 'water', frameOf((p - 0.40) / 0.60), 0, tx, ty + 4, sz, fOpts);
          }
          break;
        }

        case 'earth_spikes': {
          const cnt = spec.count || 4;
          for (let i = 0; i < cnt; i++) {
            const u = Math.min(1, Math.max(0, p * 1.8 - i * 0.12));
            if (u <= 0) continue;
            const ox = tx + (i - (cnt - 1) / 2) * 20;
            const rise = Math.sin(Math.min(1, u) * Math.PI * 0.75);
            drawElement(ctx, spec.el !== undefined ? spec.el : 6, ox, ty + 24 - rise * 22, Math.round(sz * (0.62 + (i % 2) * 0.18)), { alpha: fade });
          }
          if (spec.sheet && p > 0.25) {
            drawFrame(ctx, spec.sheet, frameOf((p - 0.25) / 0.75), 0, tx, ty + 4, Math.round(sz * 0.92), fOpts);
          }
          break;
        }

        case 'dai_fire_blast': {
          // 用 5 团真实像素烈焰 4 帧动画组成「大」字爆燃阵型！
          const pts = [[0, -24], [-28, -2], [0, -2], [28, -2], [-22, 24], [22, 24]];
          const sc = 0.55 + Math.sin(Math.min(1, p * 1.2) * Math.PI * 0.7) * 0.65;
          for (let i = 0; i < pts.length; i++) {
            drawFrame(ctx, 'fire', frameOf(p), 0, tx + pts[i][0] * sc, ty + pts[i][1] * sc, Math.round(58 * sc + 16), { alpha: fade });
          }
          break;
        }

        case 'tri_burst': {
          // 火 + 冰 + 雷 3 张真像素特效图集齐射
          const cols = [['fire', -18], ['water', 0], ['thunder', 18]];
          for (let i = 0; i < 3; i++) {
            const u = Math.min(1, Math.max(0, p * 1.45 - i * 0.08));
            const bx = sx + (tx - sx) * u;
            const by = sy + (ty - sy) * u + cols[i][1] * (1 - u * 0.7);
            drawFrame(ctx, cols[i][0], frameOf(u), 0, bx, by, 68, {});
          }
          break;
        }

        case 'storm_seq': {
          const cnt = spec.count || 4;
          for (let i = 0; i < cnt; i++) {
            const u = (p * 1.35 - i * 0.14);
            if (u <= 0 || u >= 1.1) continue;
            const cu = Math.min(1, u);
            const ox = tx + (seeds[i].a - 0.5) * 62;
            const oy = ty + (seeds[i].b - 0.5) * 44;
            drawFrame(ctx, spec.sheet || 'arcane', frameOf(cu), 0, ox, oy, Math.round(sz * (0.68 + (i % 2) * 0.24)), fOpts);
          }
          if (spec.el !== undefined) {
            drawElement(ctx, spec.el, tx, ty - 6, Math.round(sz * 0.72), { alpha: fade * 0.8 });
          }
          break;
        }

        case 'drain_seq': {
          drawFrame(ctx, spec.sheet || 'arcane', fr, 0, tx, ty, sz, fOpts);
          for (let i = 0; i < 5; i++) {
            const u = Math.max(0, Math.min(1, (p - 0.16 - i * 0.07) / 0.58));
            if (u <= 0 || u >= 1) continue;
            const ox = tx + (sx - tx) * u;
            const oy = ty + (sy - ty) * u + Math.sin(u * Math.PI + i) * 20;
            drawElement(ctx, 0, ox, oy, 20, { tint: spec.tint || '#4ade80', tintStr: 0.78, rot: u * 4 });
          }
          break;
        }

        case 'starlight_nova': {
          if (helpers && helpers.drawHexagram) helpers.drawHexagram(tx, ty + 24, 42 + p * 24, p * 3.0, '#f4d078');
          drawFrame(ctx, 'thunder', fr, 0, tx, ty - 14, Math.round(sz * 1.1), { tint: '#fde68a', tintStr: 0.25 });
          drawFrame(ctx, 'arcane', frameOf((p + 0.12) % 1), 0, tx, ty + 6, Math.round(sz * 1.05), { tint: '#f9a8d4', tintStr: 0.45, alpha: 0.85 });
          for (let i = 0; i < 6; i++) {
            const a = (Math.PI * 2 * i) / 6 + p * 3.6;
            drawElement(ctx, 0, tx + Math.cos(a) * (24 + p * 36), ty + Math.sin(a) * 18 - p * 16, 26, { rot: p * 5 + i });
          }
          break;
        }

        default: {
          drawFrame(ctx, spec.sheet || 'slash', fr, 0, tx, ty, sz, fOpts);
          break;
        }
      }

      ctx.restore();
    }
  };
})();
