// ============================================================================
// 《星海契约 · ASTRAL COVENANT》HD-2D 主舞台与星海后宅渲染引擎
// 主舞台: 逻辑 640×360 -> 物理 1280×720（2× 锐利无锯齿）
// 后宅露台: 逻辑 640×220 -> 物理 1280×440（2× 锐利无锯齿）
// ============================================================================
(function () {
  const Astral = (window.Astral = window.Astral || {});
  const LW = Astral.CONFIG.STAGE_LW;
  const LH = Astral.CONFIG.STAGE_LH;
  const DLW = Astral.CONFIG.DORM_LW;
  const DLH = Astral.CONFIG.DORM_LH;

  const IMG_CACHE = {};
  const CREST_CACHE = {};
  const CREST_URL_CACHE = {};

  function loadImg(path) {
    if (!path) return null;
    if (!IMG_CACHE[path]) {
      const img = new Image();
      img.src = path;
      IMG_CACHE[path] = img;
    }
    return IMG_CACHE[path];
  }

  // 预加载场景底图与契约书图标
  const BG_PATHS = {
    azure_harbor: 'art/bg/bg_voyage_azure.png',
    azure_sunset: 'art/bg/bg_voyage_azure.png',
    sakura_isle: 'art/bg/bg_voyage_sakura.png',
    iron_storm: 'art/bg/bg_voyage_iron.png',
    polar_ice: 'art/bg/bg_voyage_polar.png',
    mirror_sanctum: 'art/bg/bg_voyage_sanctum.png',
    raid_yuanshen: 'art/bg/bg_raid_yuanshen.png',
    academy: 'art/bg/bg_academy.png',
    dorm: 'art/bg/bg_dorm_terrace.png'
  };
  Object.keys(BG_PATHS).forEach(function (k) { loadImg(BG_PATHS[k]); });
  const GRIMOIRE_ICO_PATH = 'art/icons/ico_grimoire.png';
  const CAPTURE_BOOK_SHEET = 'art/icons/grimoire_capture_sheet.png';
  const TREASURE_CHEST_SHEET = 'art/icons/treasure_chest_sheet.png';
  loadImg(GRIMOIRE_ICO_PATH);
  loadImg(CAPTURE_BOOK_SHEET);
  loadImg(TREASURE_CHEST_SHEET);

  function getCustomSprite(speciesId, isShiny) {
    const entry = Astral.CUSTOM_SPRITES[speciesId];
    if (!entry) return null;
    return {
      entry: entry,
      staticPath: (isShiny && entry.shiny) ? entry.shiny : entry.normal,
      sheetPath: (isShiny && entry.shinySheet) ? entry.shinySheet : entry.sheet
    };
  }

  // 轻量化星辉菱晶徽章占位图（No.013~150 未替换专属立绘前使用）
  function buildCrystalCrestCanvas(speciesId, isShiny) {
    const key = speciesId + '_' + (isShiny ? '1' : '0');
    if (CREST_CACHE[key]) return CREST_CACHE[key];
    const sp = Astral.getSpecies(speciesId);
    const pal = Astral.FACTION_PALETTES[sp.paletteKey] || Astral.FACTION_PALETTES.eagle;
    const t1 = Astral.TYPES[sp.types[0]] || Astral.TYPES.normal;
    const cv = document.createElement('canvas');
    cv.width = 96; cv.height = 96;
    const c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;

    const rimCol = isShiny ? '#ffd966' : pal.accent;
    const coreMid = isShiny ? '#c48a18' : t1.bg;
    const coreGlow = isShiny ? '#fff3bf' : t1.color;
    const cx = 48, cy = 46;

    // 柔和外光环
    const grad = c.createRadialGradient(cx, cy, 8, cx, cy, 42);
    grad.addColorStop(0, isShiny ? 'rgba(255,217,102,0.5)' : 'rgba(92,230,255,0.32)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = grad;
    c.fillRect(0, 0, 96, 96);

    // 外圈星轨圆环
    c.strokeStyle = rimCol;
    c.lineWidth = 2;
    c.beginPath(); c.arc(cx, cy, 34, 0, Math.PI * 2); c.stroke();

    // 菱形晶石主体
    c.beginPath();
    c.moveTo(cx, cy - 30); c.lineTo(cx + 26, cy); c.lineTo(cx, cy + 30); c.lineTo(cx - 26, cy);
    c.closePath();
    c.fillStyle = pal.dark; c.fill();
    c.strokeStyle = rimCol; c.lineWidth = 2.5; c.stroke();

    // 内层折射晶面
    c.beginPath();
    c.moveTo(cx, cy - 22); c.lineTo(cx + 18, cy); c.lineTo(cx, cy + 22); c.lineTo(cx - 18, cy);
    c.closePath();
    c.fillStyle = coreMid; c.fill();

    c.beginPath();
    c.moveTo(cx, cy - 22); c.lineTo(cx + 14, cy - 2); c.lineTo(cx, cy + 4); c.lineTo(cx - 14, cy - 2);
    c.closePath();
    c.fillStyle = coreGlow; c.globalAlpha = 0.72; c.fill(); c.globalAlpha = 1;

    // 中央符号与异色星粒
    c.fillStyle = 'rgba(0,0,0,0.45)';
    c.font = 'bold 21px "Microsoft YaHei", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(pal.mark, cx, cy + 4);
    c.fillStyle = '#fff';
    c.fillText(pal.mark, cx, cy + 2);

    if (isShiny) {
      c.fillStyle = '#fff9db';
      c.fillRect(74, 16, 4, 12); c.fillRect(70, 20, 12, 4);
      c.fillRect(18, 66, 3, 9); c.fillRect(15, 69, 9, 3);
    }

    CREST_CACHE[key] = cv;
    return cv;
  }

  Astral.getSpriteUrl = function (speciesId, isShiny) {
    const cs = getCustomSprite(speciesId, isShiny);
    if (cs && cs.staticPath) return cs.staticPath;
    const key = speciesId + '_' + (isShiny ? '1' : '0');
    if (!CREST_URL_CACHE[key]) {
      CREST_URL_CACHE[key] = buildCrystalCrestCanvas(speciesId, isShiny).toDataURL('image/png');
    }
    return CREST_URL_CACHE[key];
  };

  // ---------------- 粒子、跳字、镜头震动 ----------------
  let timeSec = 0;
  let shakeAmp = 0;
  let flashAlpha = 0;
  let flashColor = '#ffffff';
  const particles = [];
  const effects = [];
  const floatTexts = [];
  const ambientSeeds = [];
  for (let i = 0; i < 48; i++) {
    ambientSeeds.push({ x: Math.random() * LW, y: Math.random() * LH, spd: 8 + Math.random() * 20, sz: i % 5 === 0 ? 2 : 1, phase: Math.random() * Math.PI * 2 });
  }
  let lightningTimer = 4.2;
  let lightningAlpha = 0;

  // 长卷背景无缝循环推进滚动与跨区交叉淡入淡出状态
  let bgScrollX = 0;
  let bgScrollVel = 0;
  let ambientScrollX = 0;
  let curBgPath = '';
  let prevBgPath = '';
  let prevBgScrollX = 0;
  let bgFade = 1;
  const _preloadedCh = {};

  function resolveStageBgPath(ch, curZone, segTheme, rt) {
    if (ch && ch.isGauntlet && ch.gauntletHalls && ch.gauntletHalls.length) {
      const idx = (rt && rt.currentTrainer && rt.currentTrainer.isGauntlet && typeof rt.currentTrainer.stageIdx === 'number')
        ? Math.max(0, Math.min(ch.gauntletHalls.length - 1, rt.currentTrainer.stageIdx))
        : 0;
      if (ch.gauntletHalls[idx] && ch.gauntletHalls[idx].bg) return ch.gauntletHalls[idx].bg;
    }
    if (curZone && curZone.bg) return curZone.bg;
    return BG_PATHS[segTheme] || BG_PATHS.azure_harbor;
  }

  function preloadChapterZoneBgs(ch) {
    if (!ch || !ch.id || _preloadedCh[ch.id]) return;
    _preloadedCh[ch.id] = true;
    if (ch.zones) ch.zones.forEach(function (z) { if (z && z.bg) loadImg(z.bg); });
    if (ch.gauntletHalls) ch.gauntletHalls.forEach(function (h) { if (h && h.bg) loadImg(h.bg); });
  }

  function drawStageBgLayer(ctx, img, scrollX, alpha) {
    if (!img || !img.complete || img.naturalWidth <= 0) return false;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    const loopW = Math.round((img.naturalWidth / img.naturalHeight) * LH);
    if (loopW > LW + 8) {
      const sx = Math.floor(((scrollX % loopW) + loopW) % loopW);
      let x = -sx;
      while (x < LW) {
        ctx.drawImage(img, x, 0, loopW, LH);
        x += loopW;
      }
    } else {
      ctx.drawImage(img, 0, 0, LW, LH);
    }
    ctx.restore();
    return true;
  }

  let playerOffset = { x: 0, y: 0, scale: 1, flash: 0, alpha: 1, tintAlpha: 0, tintColor: '#b95cff', shake: 0 };
  let enemyOffset = { x: 0, y: 0, scale: 1, flash: 0, alpha: 1, tintAlpha: 0, tintColor: '#b95cff', shake: 0 };

  function spawnParticle(p) {
    if (particles.length > 260) particles.shift();
    particles.push(Object.assign({ life: 0.6, age: 0, ax: 0, ay: 0, size: 2, color: '#5ce6ff' }, p));
  }

  function particleSpriteForType(typeId, isCrit, i) {
    if (isCrit && i % 3 === 0) return 0;
    switch (typeId) {
      case 'fire': return i % 4 === 0 ? 0 : 4;
      case 'ice':
      case 'water': return 3;
      case 'fairy':
      case 'psychic': return i % 4 === 0 ? 0 : 2;
      case 'ghost':
      case 'dark':
      case 'poison': return 5;
      case 'electric': return 0;
      case 'steel':
      case 'normal': return 1;
      default: return i % 2 === 0 ? 1 : 0;
    }
  }

  // 5×7 原生高清像素点阵字模（在 1280×720 物理像素坐标系下锐利绘制，杜绝缩放模糊）
  const PIXEL_FONT = {
    '0': ['01110','10001','10011','10101','11001','10001','01110'],
    '1': ['00100','01100','00100','00100','00100','00100','01110'],
    '2': ['01110','10001','00001','00110','01000','10000','11111'],
    '3': ['11110','00001','00001','01110','00001','00001','11110'],
    '4': ['00010','00110','01010','10010','11111','00010','00010'],
    '5': ['11111','10000','11110','00001','00001','10001','01110'],
    '6': ['01110','10000','11110','10001','10001','10001','01110'],
    '7': ['11111','00001','00010','00100','01000','01000','01000'],
    '8': ['01110','10001','10001','01110','10001','10001','01110'],
    '9': ['01110','10001','10001','01111','00001','00010','01100'],
    '-': ['00000','00000','00000','11111','00000','00000','00000'],
    '+': ['00000','00100','00100','11111','00100','00100','00000']
  };

  function drawPixelNumber(ctx, str, cx, cy, px, color) {
    const gap = px;
    const glyphW = 5 * px;
    const totalW = str.length * glyphW + Math.max(0, str.length - 1) * gap;
    let ox = Math.round(cx - totalW / 2);
    const oy = Math.round(cy - (7 * px) / 2);

    // 1px 深海黑蓝描边 + 轻微底部投影
    ctx.fillStyle = '#080d1e';
    for (let i = 0; i < str.length; i++) {
      const g = PIXEL_FONT[str[i]];
      if (!g) continue;
      const gx = ox + i * (glyphW + gap);
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 5; c++) {
          if (g[r][c] === '1') {
            ctx.fillRect(gx + c * px - 1, oy + r * px - 1, px + 2, px + 2);
            ctx.fillRect(gx + c * px, oy + r * px + 2, px, px);
          }
        }
      }
    }

    // 主体锐利色块
    ctx.fillStyle = color;
    for (let i = 0; i < str.length; i++) {
      const g = PIXEL_FONT[str[i]];
      if (!g) continue;
      const gx = ox + i * (glyphW + gap);
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 5; c++) {
          if (g[r][c] === '1') {
            ctx.fillRect(gx + c * px, oy + r * px, px, px);
          }
        }
      }
    }
  }

  function spawnFloatText(x, y, text, color, pxSize, dir) {
    const d = dir || 0;
    const jitterX = (Math.random() - 0.5) * 10;
    const jitterY = (Math.random() - 0.5) * 6;
    floatTexts.push({
      x: x + jitterX,
      y: y + jitterY,
      vx: d !== 0 ? d * (24 + Math.random() * 8) : (Math.random() - 0.5) * 10,
      vy: -(46 + Math.random() * 8),
      ay: 92,
      text: String(text),
      color: color || '#ffffff',
      px: Math.max(2, Math.round(pxSize || 2)),
      age: 0,
      life: 0.48
    });
  }

  // 离屏闪白合成缓冲（避免 source-atop 直接污染主画布背景形成白色矩形块）
  const FLASH_BUF = document.createElement('canvas');
  FLASH_BUF.width = 256;
  FLASH_BUF.height = 256;
  const FLASH_CTX = FLASH_BUF.getContext('2d');

  function drawSpriteSourceTo(ctx, cs, speciesId, isShiny, x, y, drawSz, opts) {
    if (cs) {
      const sheet = loadImg(cs.sheetPath);
      if (sheet && sheet.complete && sheet.naturalWidth > 0) {
        const fs = cs.entry.frameSize || 128;
        let frameIdx = 0;
        if (opts.walk && cs.entry.walkCount) {
          frameIdx = cs.entry.walkStart + (Math.floor(timeSec * (cs.entry.walkFps || 6.5)) % cs.entry.walkCount);
        } else if (opts.dorm && cs.entry.daycareSeq) {
          frameIdx = cs.entry.daycareSeq[Math.floor(timeSec * (cs.entry.daycareFps || 5)) % cs.entry.daycareSeq.length];
        } else if (opts.idleSeq !== false && cs.entry.idleSeq) {
          frameIdx = cs.entry.idleSeq[Math.floor(timeSec * (cs.entry.idleFps || 4.8)) % cs.entry.idleSeq.length];
        } else {
          frameIdx = Math.floor(timeSec * 4.5) % (cs.entry.frameCount || 1);
        }
        ctx.drawImage(sheet, frameIdx * fs, 0, fs, fs, x, y, drawSz, drawSz);
      } else {
        const st = loadImg(cs.staticPath);
        if (st && st.complete && st.naturalWidth > 0) ctx.drawImage(st, x, y, drawSz, drawSz);
      }
    } else {
      const crest = buildCrystalCrestCanvas(speciesId, isShiny);
      const bob = Math.sin(timeSec * 2.8 + speciesId) * 4;
      ctx.drawImage(crest, x, y + bob, drawSz, drawSz);
    }
  }

  function drawMaidenOnStage(ctx, speciesId, isShiny, cx, footY, targetSize, opts) {
    opts = opts || {};
    const cs = getCustomSprite(speciesId, isShiny);
    ctx.save();
    ctx.globalAlpha = opts.alpha !== undefined ? opts.alpha : 1;
    // 地面星环与投影
    ctx.fillStyle = 'rgba(4, 9, 24, 0.5)';
    ctx.beginPath(); ctx.ellipse(cx, footY + 3, targetSize * 0.34, 8, 0, 0, Math.PI * 2); ctx.fill();
    if (opts.showRing) {
      ctx.save();
      ctx.translate(cx, footY + 2);
      ctx.scale(1, 0.3);
      ctx.strokeStyle = isShiny ? 'rgba(255,217,102,0.85)' : 'rgba(92,230,255,0.68)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, targetSize * 0.44, 0, Math.PI * 2); ctx.stroke();
      ctx.rotate(timeSec * (opts.ringDir || 1) * 0.9);
      ctx.setLineDash([12, 10]);
      ctx.strokeStyle = isShiny ? '#fff3bf' : '#f4d078';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, targetSize * 0.56, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    const scale = opts.scale || 1;
    const drawSz = Math.round(targetSize * scale);
    ctx.translate(Math.round(cx), Math.round(footY - drawSz * 0.48));
    if (opts.flipX) ctx.scale(-1, 1);

    if (opts.flash > 0.01 || (opts.tintAlpha && opts.tintAlpha > 0.01)) {
      const bufSz = Math.max(64, drawSz + 16);
      if (FLASH_BUF.width < bufSz || FLASH_BUF.height < bufSz) {
        FLASH_BUF.width = bufSz;
        FLASH_BUF.height = bufSz;
      }
      FLASH_CTX.save();
      FLASH_CTX.setTransform(1, 0, 0, 1, 0, 0);
      FLASH_CTX.globalCompositeOperation = 'source-over';
      FLASH_CTX.clearRect(0, 0, FLASH_BUF.width, FLASH_BUF.height);
      FLASH_CTX.imageSmoothingEnabled = false;
      const ox = Math.floor((FLASH_BUF.width - drawSz) / 2);
      const oy = Math.floor((FLASH_BUF.height - drawSz) / 2);
      drawSpriteSourceTo(FLASH_CTX, cs, speciesId, isShiny, ox, oy, drawSz, opts);
      FLASH_CTX.globalCompositeOperation = 'source-atop';
      if (opts.tintAlpha && opts.tintAlpha > 0.01) {
        FLASH_CTX.fillStyle = opts.tintColor || 'rgba(186,85,255,0.68)';
        FLASH_CTX.globalAlpha = Math.min(0.82, opts.tintAlpha);
        FLASH_CTX.fillRect(ox, oy - 8, drawSz, drawSz + 16);
        FLASH_CTX.globalAlpha = 1;
      }
      if (opts.flash > 0.01) {
        FLASH_CTX.fillStyle = 'rgba(255,255,255,' + Math.min(0.82, opts.flash) + ')';
        FLASH_CTX.fillRect(ox, oy - 8, drawSz, drawSz + 16);
      }
      FLASH_CTX.restore();
      ctx.drawImage(FLASH_BUF, -ox - drawSz / 2, -oy - drawSz / 2);
    } else {
      drawSpriteSourceTo(ctx, cs, speciesId, isShiny, -drawSz / 2, -drawSz / 2, drawSz, opts);
    }
    ctx.restore();
  }

  // 绘制像素「Z」字模（睡眠气泡）
  function drawPixelZ(ctx, x, y, px, color) {
    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 1, y - 1, px * 4 + 2, px + 2);
    ctx.fillRect(x - 1, y + px * 3 - 1, px * 4 + 2, px + 2);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, px * 4, px);
    ctx.fillRect(x + px * 2, y + px, px, px);
    ctx.fillRect(x + px, y + px * 2, px, px);
    ctx.fillRect(x, y + px * 3, px * 4, px);
    ctx.restore();
  }

  // 角色常驻异常状态视觉层（真像素图集驱动：冰晶牢笼、Zzz 气泡、公转金星环）
  function drawStatusOverlay(ctx, mon, cx, footY, targetSize) {
    if (!mon || (mon.hp !== undefined && mon.hp <= 0)) return;
    if (mon.status === 'freeze') {
      const sz = Math.round(targetSize * 1.12);
      ctx.save();
      if (Astral.MoveVfx && Astral.MoveVfx.drawElement) {
        Astral.MoveVfx.drawElement(ctx, 3, cx, footY - targetSize * 0.45, sz, { alpha: 0.72 });
      }
      ctx.restore();
    } else if (mon.status === 'sleep') {
      const baseTop = Math.round(footY - targetSize * 0.90);
      if (Astral.MoveVfx && Astral.MoveVfx.drawElement) {
        const phase = (timeSec * 0.75) % 1;
        const zx = Math.round(cx + targetSize * 0.24 + Math.sin(phase * Math.PI * 2) * 3);
        const zy = Math.round(baseTop - phase * 14);
        const al = Math.max(0.2, 1 - Math.abs(phase - 0.5) * 1.15);
        ctx.save();
        Astral.MoveVfx.drawElement(ctx, 7, zx, zy, Math.round(Math.max(26, targetSize * 0.40)), { alpha: al });
        ctx.restore();
      }
    }
    if (mon.confused > 0) {
      const orbitY = Math.round(footY - targetSize * 0.94);
      const rx = Math.round(targetSize * 0.30);
      const ry = Math.round(targetSize * 0.09);
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 214, 112, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(cx, orbitY, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const a = timeSec * 4.2 + (Math.PI * 2 * i) / 3;
        const sx = cx + Math.cos(a) * rx;
        const sy = orbitY + Math.sin(a) * ry;
        if (Astral.MoveVfx && Astral.MoveVfx.drawElement) {
          Astral.MoveVfx.drawElement(ctx, 0, sx, sy, Math.round(Math.max(14, targetSize * 0.22)), { rot: timeSec * 3 + i });
        } else {
          drawStarBurst(ctx, sx, sy, 5, i % 2 === 0 ? '#ffd670' : '#ff8ec7');
        }
      }
      ctx.restore();
    }
  }

  function drawHexagram(ctx, cx, cy, r, rot, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    for (let k = 0; k < 2; k++) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3 + (k * Math.PI) / 3;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 0, r * 1.12, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawGrimoire(ctx, x, y, rot, glowCol) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    // 柔光星辉光晕
    const rad = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
    rad.addColorStop(0, glowCol === '#f4d078' ? 'rgba(244,208,120,0.58)' : 'rgba(92,230,255,0.55)');
    rad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rad;
    ctx.fillRect(-28, -28, 56, 56);
    // 环绕星粒
    for (let i = 0; i < 4; i++) {
      const a = timeSec * 3.8 + (i * Math.PI) / 2;
      ctx.fillStyle = i % 2 === 0 ? '#fff9db' : (glowCol || '#5ce6ff');
      ctx.fillRect(Math.round(Math.cos(a) * 19) - 1, Math.round(Math.sin(a) * 12) - 1, 2, 2);
    }
    ctx.rotate(rot * 0.25);
    const img = loadImg(GRIMOIRE_ICO_PATH);
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -18, -18, 36, 36);
    } else {
      ctx.fillStyle = '#20326b';
      ctx.fillRect(-10, -7, 20, 14);
      ctx.fillStyle = '#f4d078';
      ctx.fillRect(-11, -8, 22, 2);
      ctx.fillRect(-11, 6, 22, 2);
    }
    ctx.restore();
  }

  // 4 帧真像素向下翻开契约魔导书（全程零旋转，帧 0 合拢 → 帧 1~3 向正下方展开）
  function drawCaptureGrimoire(ctx, cx, cy, openAmt, glowCol, fluttering) {
    const o = Math.max(0, Math.min(1, openAmt || 0));
    const isGold = glowCol === '#f4d078';
    const coreRgb = isGold ? '244,208,120' : '92,230,255';
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));

    // 柔光星辉光晕（向下偏重，衬托书口向下散发魔力）
    const rad = ctx.createRadialGradient(0, Math.round(6 + o * 12), 2, 0, Math.round(6 + o * 12), 28 + o * 20);
    rad.addColorStop(0, 'rgba(' + coreRgb + ',' + (0.44 + o * 0.28).toFixed(2) + ')');
    rad.addColorStop(0.55, 'rgba(' + coreRgb + ',' + (0.16 + o * 0.14).toFixed(2) + ')');
    rad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rad;
    ctx.fillRect(-48, -36, 96, 92);

    const sheet = loadImg(CAPTURE_BOOK_SHEET);
    if (sheet && sheet.complete && sheet.naturalWidth > 0) {
      let frameIdx = 0;
      if (o < 0.16) frameIdx = 0;
      else if (o < 0.48) frameIdx = 1;
      else if (o < 0.82) frameIdx = 2;
      else frameIdx = 3;
      // 粒子吸入共鸣期：在帧 2 与帧 3 之间轻盈翻动，模拟气流吹拂书页
      if (fluttering && frameIdx >= 2) {
        frameIdx = (Math.floor(timeSec * 6.5) % 2 === 0) ? 3 : 2;
      }
      const fs = 96;
      const drawSz = 60;
      ctx.drawImage(sheet, frameIdx * fs, 0, fs, fs, -drawSz / 2, -drawSz / 2, drawSz, drawSz);
    } else {
      // 降级兜底：静态图标无旋转
      const icon = loadImg(GRIMOIRE_ICO_PATH);
      if (icon && icon.complete && icon.naturalWidth > 0) {
        ctx.drawImage(icon, -20, -20, 40, 40);
      } else {
        ctx.fillStyle = '#1b316e';
        ctx.fillRect(-14, -7, 28, 14);
        ctx.fillStyle = '#f4d078';
        ctx.fillRect(-14, -7, 28, 2);
      }
    }

    ctx.restore();
  }

  function drawStarBurst(ctx, cx, cy, r, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r); ctx.lineTo(r * 0.26, -r * 0.26);
    ctx.lineTo(r, 0); ctx.lineTo(r * 0.26, r * 0.26);
    ctx.lineTo(0, r); ctx.lineTo(-r * 0.26, r * 0.26);
    ctx.lineTo(-r, 0); ctx.lineTo(-r * 0.26, -r * 0.26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawEnvironmentGrade(ctx, theme, dt, isCustomZoneBg, scrollVel) {
    const stepDt = dt || 0.016;
    if (scrollVel && scrollVel > 0.5) ambientScrollX += scrollVel * 0.35 * stepDt;
    if (theme === 'azure_sunset') {
      const g = ctx.createLinearGradient(0, 0, 0, LH);
      const topA = isCustomZoneBg ? 0.06 : 0.24;
      const midA = isCustomZoneBg ? 0.03 : 0.12;
      const botA = isCustomZoneBg ? 0.08 : 0.20;
      g.addColorStop(0, 'rgba(255, 138, 92, ' + topA + ')');
      g.addColorStop(0.55, 'rgba(255, 198, 128, ' + midA + ')');
      g.addColorStop(1, 'rgba(32, 18, 52, ' + botA + ')');
      ctx.fillStyle = g; ctx.fillRect(0, 0, LW, LH);
    } else if (theme === 'iron_storm') {
      // 保留清晰战舰堡垒背景，仅叠加轻雾与偶发远海闪电微闪
      ctx.fillStyle = 'rgba(14, 24, 44, 0.10)';
      ctx.fillRect(0, 0, LW, LH);
      lightningTimer -= stepDt;
      if (lightningTimer <= 0) {
        lightningAlpha = 0.22;
        lightningTimer = 4.5 + Math.random() * 6.5;
      }
      if (lightningAlpha > 0.005) {
        ctx.fillStyle = 'rgba(190, 235, 255,' + lightningAlpha.toFixed(3) + ')';
        ctx.fillRect(0, 0, LW, LH * 0.72);
        lightningAlpha = Math.max(0, lightningAlpha - stepDt * 1.1);
      }
    } else if (theme === 'polar_ice') {
      ctx.fillStyle = 'rgba(92, 220, 255, 0.05)';
      ctx.fillRect(0, 0, LW, LH);
    } else if (theme === 'raid_yuanshen') {
      const vg = ctx.createRadialGradient(LW * 0.72, LH * 0.28, 36, LW * 0.5, LH * 0.52, LW * 0.72);
      vg.addColorStop(0, 'rgba(186, 120, 255, 0.12)');
      vg.addColorStop(0.55, 'rgba(18, 16, 48, 0.04)');
      vg.addColorStop(1, 'rgba(5, 8, 22, 0.34)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, LW, LH);
    }
    // 闪烁海浪/星尘微粒子（叠加前进视差漂移）
    for (let i = 0; i < ambientSeeds.length; i++) {
      const s = ambientSeeds[i];
      if (theme === 'raid_yuanshen') {
        const px = (s.x - ambientScrollX * 0.7 + Math.sin(timeSec * 0.9 + s.phase) * 10 + LW * 100) % LW;
        const py = (s.y - timeSec * (s.spd * 0.75) + LH * 4) % LH;
        const al = 0.32 + 0.48 * Math.sin(timeSec * 2.4 + s.phase);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(244,208,120,' + al.toFixed(2) + ')' : 'rgba(205,156,255,' + al.toFixed(2) + ')';
        ctx.fillRect(px, py, s.sz, s.sz);
      } else if (theme === 'sakura_isle') {
        const px = (s.x - ambientScrollX - timeSec * s.spd * 1.15 + LW * 100) % LW;
        const py = (s.y + timeSec * s.spd * 0.65) % LH;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,190,220,0.82)' : 'rgba(255,228,242,0.68)';
        ctx.fillRect(px, py, 3, 2);
      } else if (theme === 'iron_storm') {
        const px = (s.x - ambientScrollX * 1.15 - timeSec * 128 + LW * 100) % LW;
        const py = (s.y + timeSec * 225) % LH;
        ctx.fillStyle = 'rgba(180,224,255,0.42)';
        ctx.fillRect(px, py, 1, 7);
      } else if (theme === 'polar_ice') {
        const px = (s.x - ambientScrollX * 0.85 + Math.sin(timeSec + s.phase) * 14 - timeSec * 10 + LW * 100) % LW;
        const py = (s.y + timeSec * (s.spd * 1.1)) % LH;
        ctx.fillStyle = 'rgba(225,250,255,0.82)';
        ctx.fillRect(px, py, s.sz + 1, s.sz + 1);
      } else {
        const alpha = 0.25 + 0.45 * Math.sin(timeSec * 2.1 + s.phase);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(244,208,120,' + alpha + ')' : 'rgba(145,235,255,' + alpha + ')';
        ctx.fillRect((s.x - ambientScrollX * 0.6 + timeSec * 5 + LW * 100) % LW, (s.y + Math.sin(timeSec + s.phase) * 5 + LH) % LH, s.sz, s.sz);
      }
    }
  }

  Astral.Stage = {
    resetOffsets: function () {
      playerOffset = { x: 0, y: 0, scale: 1, flash: 0, alpha: 1, tintAlpha: 0, tintColor: '#b95cff', shake: 0 };
      enemyOffset = { x: 0, y: 0, scale: 1, flash: 0, alpha: 1, tintAlpha: 0, tintColor: '#b95cff', shake: 0 };
    },
    // 计算适配当前视口（含竖屏 object-fit: cover 裁切）的静态战斗站位锚点
    getBattleAnchors: function () {
      const hero = document.querySelector('.stage-hero');
      const w = hero ? hero.clientWidth : 1280;
      const h = hero ? hero.clientHeight : 600;
      const scale = Math.max(w / LW, h / LH);
      const visW = Math.min(LW, w / scale);
      if (visW >= 460) {
        return { pX: 186, eX: 454, footY: 308, spriteScale: 1 };
      }
      // 竖屏窄视口下将双角色收束到可见画面中央（避开右侧快捷道具栏）
      const centerX = 320 - Math.min(20, (460 - visW) * 0.065);
      const halfGap = Math.max(46, Math.min(134, visW * 0.25));
      return {
        pX: Math.round(centerX - halfGap),
        eX: Math.round(centerX + halfGap),
        footY: 308,
        spriteScale: Math.max(0.74, Math.min(1, visW / 270))
      };
    },
    // 全员 2×3 挑战空间锚点（team[0..2] 前排，team[3..5] 后排，Boss 右侧适度放大）
    // 基于当前视口真实可见逻辑边界计算，防止任意宽屏比例下左侧裁切或与底部栏重叠
    getRaidAnchors: function () {
      const hero = document.querySelector('.stage-hero');
      const w = hero ? hero.clientWidth : 1280;
      const h = hero ? hero.clientHeight : 600;
      const scale = Math.max(w / LW, h / LH);
      const visW = Math.min(LW, w / scale);
      const visH = Math.min(LH, h / scale);
      const visLeft = 320 - visW / 2;
      const visRight = 320 + visW / 2;
      const visBottom = 180 + visH / 2;
      if (visW >= 460) {
        // 留出左边缘边距(>=54)、底部6格速览条(~44逻辑px)及右侧道具栏边距
        const frontFootY = Math.round(Math.min(296, visBottom - 54));
        const backFootY = frontFootY - 72;
        const leftColX = Math.round(Math.max(122, visLeft + 64));
        const colStep = Math.round(Math.min(92, Math.max(72, (visW - 220) * 0.25)));
        const backShift = -Math.round(colStep * 0.14);
        const bossX = Math.round(Math.min(visRight - 82, Math.max(leftColX + colStep * 2 + 128, 486)));
        return {
          isMobile: false,
          allySlots: [
            { x: leftColX + colStep * 2, footY: frontFootY, row: 1, col: 2, scale: 0.64 },
            { x: leftColX + colStep * 1, footY: frontFootY, row: 1, col: 1, scale: 0.64 },
            { x: leftColX,               footY: frontFootY, row: 1, col: 0, scale: 0.64 },
            { x: Math.max(visLeft + 52, leftColX + colStep * 2 + backShift), footY: backFootY, row: 0, col: 2, scale: 0.56 },
            { x: Math.max(visLeft + 52, leftColX + colStep * 1 + backShift), footY: backFootY, row: 0, col: 1, scale: 0.56 },
            { x: Math.max(visLeft + 52, leftColX + backShift),               footY: backFootY, row: 0, col: 0, scale: 0.56 }
          ],
          boss: { x: bossX, footY: frontFootY - 6, scale: 1.28 }
        };
      }
      // 竖屏窄视口下收束两排三列与 Boss 到可见范围，避开右侧道具栏与底部栏
      const leftEdge = 320 - visW * 0.48;
      const rightClear = 320 + visW * 0.48 - 28;
      const span = Math.max(150, rightClear - leftEdge);
      const allyLeft = leftEdge + span * 0.14;
      const allyStep = Math.max(36, span * 0.21);
      const backShift = -Math.min(10, span * 0.03);
      const bossX = Math.min(rightClear - 18, leftEdge + span * 0.84);
      const mobScale = Math.max(0.76, Math.min(0.92, visW / 290));
      return {
        isMobile: true,
        allySlots: [
          { x: Math.round(allyLeft + allyStep * 2), footY: 312, row: 1, col: 2, scale: 0.56 * mobScale },
          { x: Math.round(allyLeft + allyStep * 1), footY: 312, row: 1, col: 1, scale: 0.56 * mobScale },
          { x: Math.round(allyLeft),                footY: 312, row: 1, col: 0, scale: 0.56 * mobScale },
          { x: Math.round(allyLeft + allyStep * 2 + backShift), footY: 238, row: 0, col: 2, scale: 0.50 * mobScale },
          { x: Math.round(allyLeft + allyStep * 1 + backShift), footY: 238, row: 0, col: 1, scale: 0.50 * mobScale },
          { x: Math.round(allyLeft + backShift),                footY: 238, row: 0, col: 0, scale: 0.50 * mobScale }
        ],
        boss: { x: Math.round(bossX), footY: 296, scale: 1.06 * mobScale }
      };
    },
    emitRaidAttackFx: function (sx, sy, tx, ty, typeId, isCrit, isAoe, move, atkMon) {
      const t = Astral.TYPES[typeId] || Astral.TYPES.normal;
      const spec = Astral.MoveVfx ? Astral.MoveVfx.getSpec(move, typeId, isCrit) : null;
      if (spec) {
        effects.push({
          kind: 'move_vfx', spec: spec, seed: Math.floor(Math.random() * 9999),
          sx: sx, sy: sy, tx: tx, ty: ty, color: isCrit ? '#ffd94a' : t.fx,
          atkSpeciesId: atkMon ? atkMon.speciesId : null,
          atkShiny: atkMon ? !!atkMon.isShiny : false,
          atkSize: 48,
          age: 0, life: spec.life || 0.36
        });
      } else {
        effects.push({ kind: 'slash', sx: sx, sy: sy, tx: tx, ty: ty, color: isCrit ? '#ffd94a' : t.fx, age: 0, life: 0.25 });
      }
      if (isCrit) {
        effects.push({ kind: 'starburst', x: tx, y: ty, r: 26, color: '#fff3bf', age: 0, life: 0.28 });
      }
      const pCount = isAoe ? 8 : (isCrit ? 18 : 12);
      for (let i = 0; i < pCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = (isCrit ? 48 : 34) + Math.random() * 60;
        spawnParticle({
          x: tx, y: ty, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 14,
          ay: 56, size: i % 3 === 0 ? 3 : 2,
          spriteIdx: particleSpriteForType(typeId, isCrit, i),
          spriteSize: i % 3 === 0 ? 14 : 10,
          color: (isCrit && i % 2 === 0) ? '#ffd94a' : (spec ? (i % 2 === 0 ? spec.c1 : spec.c2) : t.fx), life: 0.44
        });
      }
      shakeAmp = Math.max(shakeAmp, Math.min(isAoe ? 4.2 : 8.5, spec ? spec.shake : (isCrit ? 5.2 : 3.6)));
    },
    emitRaidHitNumber: function (lx, ly, text, color, pxSize, dir) {
      spawnFloatText(lx * 2, ly * 2, text, color, pxSize || 2, dir || 0);
    },
    emitRaidSendOutBursts: function () {
      const an = this.getRaidAnchors();
      Astral.getRaidTeam().forEach(function (m, idx) {
        const slot = an.allySlots[idx];
        if (!slot) return;
        for (let i = 0; i < 10; i++) {
          const a = (Math.PI * 2 * i) / 10;
          spawnParticle({
            x: slot.x, y: slot.footY - 22, vx: Math.cos(a) * 44, vy: Math.sin(a) * 28 - 14,
            ay: 36, size: 2, color: m.isShiny ? '#ffd966' : '#5ce6ff', life: 0.52
          });
        }
      });
      for (let i = 0; i < 26; i++) {
        const a = (Math.PI * 2 * i) / 26;
        spawnParticle({
          x: an.boss.x, y: an.boss.footY - 56, vx: Math.cos(a) * 84, vy: Math.sin(a) * 56 - 18,
          ay: 24, size: i % 2 === 0 ? 3 : 2, color: i % 2 === 0 ? '#f4d078' : '#c084fc', life: 0.72
        });
      }
    },
    // 将静态逻辑坐标 (640×360) 投影到 .stage-hero 的像素位置（匹配 object-fit: cover; object-position: center）
    // 完全不读取角色冲刺/受击/巡航位移或震屏，确保头顶铭牌纹丝不动
    projectAnchorToStage: function (lx, ly) {
      const hero = document.querySelector('.stage-hero');
      const w = hero ? hero.clientWidth : 1280;
      const h = hero ? hero.clientHeight : 600;
      const scale = Math.max(w / LW, h / LH);
      const dispW = LW * scale;
      const dispH = LH * scale;
      const offsetX = (w - dispW) / 2;
      const offsetY = (h - dispH) / 2;
      return { x: offsetX + lx * scale, y: offsetY + ly * scale, width: w, height: h };
    },
    emitAttackFx: function (isPlayerAttacker, typeId, isCrit, move, atkMon) {
      const an = this.getBattleAnchors();
      const sx = isPlayerAttacker ? (an.pX + 26) : (an.eX - 26);
      const sy = 248;
      const tx = isPlayerAttacker ? an.eX : an.pX;
      const ty = 246;
      const t = Astral.TYPES[typeId] || Astral.TYPES.normal;
      const spec = Astral.MoveVfx ? Astral.MoveVfx.getSpec(move, typeId, isCrit) : null;
      const ps = atkMon && Astral.CUSTOM_SPRITES[atkMon.speciesId];
      const atkSz = Math.round((ps ? (ps.stageSize || 90) : 76) * (an.spriteScale || 1));

      if (spec) {
        effects.push({
          kind: 'move_vfx', spec: spec, seed: Math.floor(Math.random() * 9999),
          sx: sx, sy: sy, tx: tx, ty: ty, color: isCrit ? '#ffd94a' : t.fx,
          atkSpeciesId: atkMon ? atkMon.speciesId : null,
          atkShiny: atkMon ? !!atkMon.isShiny : false,
          atkSize: atkSz,
          age: 0, life: spec.life || 0.36
        });
      } else {
        effects.push({ kind: 'slash', sx: sx, sy: sy, tx: tx, ty: ty, color: isCrit ? '#ffd94a' : t.fx, age: 0, life: 0.26 });
      }
      if (isCrit) {
        effects.push({ kind: 'starburst', x: tx, y: ty, r: 34, color: '#fff3bf', age: 0, life: 0.32 });
      }
      const pCount = isCrit ? 26 : 18;
      for (let i = 0; i < pCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = (isCrit ? 58 : 40) + Math.random() * 72;
        spawnParticle({
          x: tx, y: ty, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 16,
          ay: 62, size: i % 3 === 0 ? 4 : 2,
          spriteIdx: particleSpriteForType(typeId, isCrit, i),
          spriteSize: i % 3 === 0 ? 16 : 11,
          color: (isCrit && i % 2 === 0) ? '#ffd94a' : (spec ? (i % 2 === 0 ? spec.c1 : spec.c2) : t.fx), life: 0.50
        });
      }
      const atkPush = spec && spec.kind === 'afterimage_dash' ? 68 : (spec && spec.style === 'giga_spiral' ? 54 : 34);
      const jumpY = spec && spec.style === 'leap_slam' ? -18 : 0;
      if (isPlayerAttacker) {
        playerOffset.x = atkPush; playerOffset.y = jumpY;
        enemyOffset.flash = 1.0; enemyOffset.x = 12;
      } else {
        enemyOffset.x = -atkPush; enemyOffset.y = jumpY;
        playerOffset.flash = 1.0; playerOffset.x = -12;
      }
      shakeAmp = Math.max(shakeAmp, spec ? spec.shake : (isCrit ? 6.2 : 4.2));
    },
    // 异常状态结算特效（灼伤火焰粒子 / 中毒短暂染紫+毒泡）
    emitStatusTickFx: function (target, statusId) {
      let cx, footY, offObj;
      if (target && target.isRaidBoss) {
        const ran = this.getRaidAnchors();
        cx = ran.boss.x; footY = ran.boss.footY;
        offObj = Astral.runtime.raidState && Astral.runtime.raidState.bossOffset;
      } else if (target && target.raidSlotIdx !== undefined) {
        const ran = this.getRaidAnchors();
        const sl = ran.allySlots[target.raidSlotIdx] || ran.allySlots[0];
        cx = sl.x; footY = sl.footY;
        const m = Astral.getRaidTeam()[target.raidSlotIdx];
        offObj = (m && Astral.runtime.raidState && Astral.runtime.raidState.allyOffsets) ? Astral.runtime.raidState.allyOffsets[m.uid] : null;
      } else {
        const an = this.getBattleAnchors();
        cx = target && target.isEnemy ? an.eX : an.pX;
        footY = an.footY;
        offObj = target && target.isEnemy ? enemyOffset : playerOffset;
      }
      if (statusId === 'burn') {
        effects.push({ kind: 'status_burn', x: cx, y: footY - 36, age: 0, life: 0.44 });
        for (let i = 0; i < 14; i++) {
          spawnParticle({
            x: cx + (Math.random() - 0.5) * 34,
            y: footY - 12 - Math.random() * 26,
            vx: (Math.random() - 0.5) * 24,
            vy: -42 - Math.random() * 34,
            ay: -12, size: i % 3 === 0 ? 4 : 3,
            color: i % 3 === 0 ? '#fff3bf' : (i % 2 === 0 ? '#ff6b4a' : '#ffd43b'),
            life: 0.44
          });
        }
      } else if (statusId === 'poison') {
        if (offObj) { offObj.tintAlpha = 0.72; offObj.tintColor = 'rgba(176, 76, 255, 1)'; }
        effects.push({ kind: 'status_poison_bubbles', x: cx, y: footY - 26, age: 0, life: 0.52 });
        for (let i = 0; i < 10; i++) {
          spawnParticle({
            x: cx + (Math.random() - 0.5) * 32,
            y: footY - 10 - Math.random() * 28,
            vx: (Math.random() - 0.5) * 18,
            vy: -26 - Math.random() * 22,
            ay: -8, size: i % 2 === 0 ? 4 : 3,
            color: i % 2 === 0 ? '#e879f9' : '#9333ea',
            life: 0.46
          });
        }
      }
    },
    // 异常状态行动受控特效（麻痹电弧颤抖 / 冰冻挣扎颤动 / 混乱自伤）
    emitStatusActionFx: function (target, kind) {
      let cx, footY, offObj;
      if (target && target.isRaidBoss) {
        const ran = this.getRaidAnchors();
        cx = ran.boss.x; footY = ran.boss.footY;
        offObj = Astral.runtime.raidState && Astral.runtime.raidState.bossOffset;
      } else if (target && target.raidSlotIdx !== undefined) {
        const ran = this.getRaidAnchors();
        const sl = ran.allySlots[target.raidSlotIdx] || ran.allySlots[0];
        cx = sl.x; footY = sl.footY;
        const m = Astral.getRaidTeam()[target.raidSlotIdx];
        offObj = (m && Astral.runtime.raidState && Astral.runtime.raidState.allyOffsets) ? Astral.runtime.raidState.allyOffsets[m.uid] : null;
      } else {
        const an = this.getBattleAnchors();
        cx = target && target.isEnemy ? an.eX : an.pX;
        footY = an.footY;
        offObj = target && target.isEnemy ? enemyOffset : playerOffset;
      }
      if (kind === 'para_shock') {
        if (offObj) offObj.shake = 0.34;
        effects.push({ kind: 'status_para', x: cx, y: footY - 38, age: 0, life: 0.38 });
        for (let i = 0; i < 12; i++) {
          const a = Math.random() * Math.PI * 2;
          spawnParticle({ x: cx, y: footY - 36, vx: Math.cos(a) * 52, vy: Math.sin(a) * 40, ay: 30, size: 2, color: i % 2 === 0 ? '#fff9db' : '#ffd43b', life: 0.32 });
        }
      } else if (kind === 'freeze_struggle') {
        if (offObj) offObj.shake = 0.36;
        for (let i = 0; i < 10; i++) {
          spawnParticle({ x: cx + (Math.random() - 0.5) * 32, y: footY - 22 - Math.random() * 28, vx: (Math.random() - 0.5) * 46, vy: -22 - Math.random() * 18, ay: 90, size: 3, color: i % 2 === 0 ? '#ffffff' : '#7dd3fc', life: 0.36 });
        }
      } else if (kind === 'confuse_hit') {
        if (offObj) { offObj.flash = 0.85; offObj.shake = 0.28; }
        effects.push({ kind: 'ring', x: cx, y: footY - 40, r0: 6, r1: 36, color: '#ffd670', age: 0, life: 0.30 });
        effects.push({ kind: 'starburst', x: cx, y: footY - 48, r: 18, color: '#ff8ec7', age: 0, life: 0.28 });
      }
    },
    emitHealBurst: function () {
      const an = this.getBattleAnchors();
      for (let i = 0; i < 20; i++) {
        spawnParticle({
          x: an.pX - 34 + Math.random() * 68, y: 288 - Math.random() * 20,
          vx: (Math.random() - 0.5) * 16, vy: -32 - Math.random() * 34,
          ay: -10, size: i % 3 === 0 ? 3 : 2,
          color: i % 2 === 0 ? '#5ce085' : '#b6ffcb', life: 0.85
        });
      }
      effects.push({ kind: 'ring', x: an.pX, y: 298, r0: 14, r1: 54, color: '#5ce085', age: 0, life: 0.55 });
    },
    emitHitNumber: function (isEnemyTarget, text, color, pxSize) {
      const an = this.getBattleAnchors();
      const spScale = an.spriteScale || 1;
      // 计算当前可见视口逻辑左右边界，防止手机竖屏贴边裁切
      const hero = document.querySelector('.stage-hero');
      const w = hero ? hero.clientWidth : 1280;
      const h = hero ? hero.clientHeight : 600;
      const scale = Math.max(w / LW, h / LH);
      const visW = Math.min(LW, w / scale);
      const visLeft = 320 - visW / 2;
      const visRight = 320 + visW / 2;
      // 我方受击：角色左上方出现并向左上跳动；敌方受击：角色右上方出现并向右上跳动（避开正上方血条）
      const ly = an.footY - Math.round(82 * spScale);
      let lx, dir;
      if (isEnemyTarget) {
        lx = Math.min(visRight - 22, an.eX + Math.round(32 * spScale));
        dir = 1;
      } else {
        lx = Math.max(visLeft + 18, an.pX - Math.round(32 * spScale));
        dir = -1;
      }
      // 直接记录原生 1280×720 物理像素坐标
      spawnFloatText(lx * 2, ly * 2, text, color, pxSize || 2, dir);
    },
    emitSendOutBurst: function (isPlayer, isShiny) {
      const an = this.getBattleAnchors();
      const cx = isPlayer ? an.pX : an.eX;
      effects.push({ kind: 'ring', x: cx, y: 266, r0: 6, r1: isShiny ? 58 : 42, color: isShiny ? '#ffd966' : '#5ce6ff', age: 0, life: 0.42 });
      if (isShiny) {
        effects.push({ kind: 'starburst', x: cx, y: 242, r: 30, color: '#fff3bf', age: 0, life: 0.45 });
      }
      for (let i = 0; i < (isShiny ? 32 : 18); i++) {
        const a = (Math.PI * 2 * i) / (isShiny ? 32 : 18);
        spawnParticle({
          x: cx, y: 242, vx: Math.cos(a) * 74, vy: Math.sin(a) * 48 - 22,
          ay: 45, size: isShiny ? 4 : 3,
          spriteIdx: isShiny ? 0 : 1,
          spriteSize: isShiny ? 15 : 12,
          color: isShiny ? '#ffd966' : '#5ce6ff', life: 0.72
        });
      }
    },
    emitRecallBeam: function (isPlayer) {
      const an = this.getBattleAnchors();
      const cx = isPlayer ? an.pX : an.eX;
      const edgeX = isPlayer ? Math.max(8, cx - 96) : Math.min(LW - 8, cx + 96);
      effects.push({ kind: 'slash', sx: cx, sy: 252, tx: edgeX, ty: 204, color: '#8ef6ff', age: 0, life: 0.30 });
      for (let i = 0; i < 16; i++) {
        spawnParticle({
          x: cx + (Math.random() - 0.5) * 26,
          y: 226 + Math.random() * 64,
          vx: (isPlayer ? -110 : 110) - Math.random() * 40 * (isPlayer ? 1 : -1),
          vy: -38 - Math.random() * 32,
          ay: 0, size: i % 2 === 0 ? 3 : 2,
          color: i % 3 === 0 ? '#ffffff' : '#5ce6ff', life: 0.42
        });
      }
    },
    emitDefeatRecallFx: function (isPlayer) {
      const an = this.getBattleAnchors();
      const cx = isPlayer ? an.pX : an.eX;
      const cy = an.footY - Math.round(36 * an.spriteScale);
      const edgeX = isPlayer ? Math.max(8, cx - 102) : Math.min(LW - 8, cx + 102);
      const col = isPlayer ? '#7eeeff' : '#ff8fb8';
      effects.push({ kind: 'recall_beam', sx: cx, sy: cy, tx: edgeX, ty: 204, color: col, age: 0, life: 0.58 });
      effects.push({ kind: 'ring', x: cx, y: an.footY - 6, r0: 8, r1: 44 * an.spriteScale, color: col, age: 0, life: 0.42 });
      for (let i = 0; i < 24; i++) {
        spawnParticle({
          x: cx + (Math.random() - 0.5) * 34 * an.spriteScale,
          y: an.footY - Math.random() * 68 * an.spriteScale,
          vx: (Math.random() - 0.5) * 28,
          vy: -18 - Math.random() * 24,
          ay: 0,
          size: i % 3 === 0 ? 4 : (i % 2 === 0 ? 3 : 2),
          spriteIdx: isPlayer ? (i % 3 === 0 ? 7 : 1) : 2,
          spriteSize: i % 3 === 0 ? 15 : 11,
          color: i % 3 === 0 ? '#ffffff' : col,
          life: 0.56 + Math.random() * 0.16,
          homing: { tx: edgeX, ty: 204, pull: 16, swirl: (Math.random() < 0.5 ? 1 : -1) * 18 }
        });
      }
    },
    emitRaidAllyRecallFx: function (sx, sFootY) {
      const edgeX = Math.max(8, sx - 96);
      const cy = sFootY - 30;
      const col = '#7eeeff';
      effects.push({ kind: 'recall_beam', sx: sx, sy: cy, tx: edgeX, ty: 196, color: col, age: 0, life: 0.54 });
      for (let i = 0; i < 16; i++) {
        spawnParticle({
          x: sx + (Math.random() - 0.5) * 24,
          y: sFootY - Math.random() * 52,
          vx: (Math.random() - 0.5) * 22,
          vy: -16 - Math.random() * 18,
          ay: 0,
          size: i % 2 === 0 ? 3 : 2,
          spriteIdx: i % 3 === 0 ? 7 : 1,
          spriteSize: i % 2 === 0 ? 13 : 10,
          color: i % 3 === 0 ? '#ffffff' : col,
          life: 0.48 + Math.random() * 0.14,
          homing: { tx: edgeX, ty: 196, pull: 17, swirl: (Math.random() < 0.5 ? 1 : -1) * 16 }
        });
      }
    },
    emitWildAppearFx: function (isShiny, typeId) {
      const an = this.getBattleAnchors();
      const t = Astral.TYPES[typeId] || Astral.TYPES.normal;
      const col = isShiny ? '#ffd94a' : (t.fx || '#5ce6ff');
      effects.push({ kind: 'ring', x: an.eX, y: an.footY - 12, r0: 10, r1: isShiny ? 66 : 48, color: col, age: 0, life: 0.52 });
      if (isShiny) {
        effects.push({ kind: 'starburst', x: an.eX, y: an.footY - 46, r: 42, color: '#fff3bf', age: 0, life: 0.58 });
        effects.push({ kind: 'ring', x: an.eX, y: an.footY - 46, r0: 12, r1: 58, color: '#f4d078', age: 0, life: 0.62 });
        shakeAmp = Math.max(shakeAmp, 3.2);
      }
      const cnt = isShiny ? 34 : 16;
      for (let i = 0; i < cnt; i++) {
        const a = (Math.PI * 2 * i) / cnt;
        spawnParticle({
          x: an.eX + Math.cos(a) * 14,
          y: an.footY - (isShiny ? 44 : 18),
          vx: Math.cos(a) * (isShiny ? 76 : 46),
          vy: Math.sin(a) * (isShiny ? 52 : 24) - 24,
          ay: isShiny ? 20 : 48,
          size: (isShiny && i % 2 === 0) ? 4 : 2,
          color: isShiny ? (i % 2 === 0 ? '#ffd94a' : '#fff9db') : (i % 2 === 0 ? t.fx : '#e8fbff'),
          life: isShiny ? 0.85 : 0.55
        });
      }
    },
    emitEscapeBurst: function () {
      const an = this.getBattleAnchors();
      effects.push({ kind: 'ring', x: an.eX, y: an.footY - 38, r0: 8, r1: 52, color: '#8be9fd', age: 0, life: 0.4 });
      for (let i = 0; i < 16; i++) {
        const a = (Math.PI * 2 * i) / 16;
        spawnParticle({
          x: an.eX, y: an.footY - 38,
          vx: Math.cos(a) * 58, vy: Math.sin(a) * 44 - 14,
          ay: 38, size: i % 2 === 0 ? 3 : 2,
          color: i % 2 === 0 ? '#b8f3ff' : '#ffffff', life: 0.48
        });
      }
    },
    emitMysteryImpact: function () {
      effects.push({ kind: 'ring', x: 320, y: 276, r0: 12, r1: 68, color: '#f4d078', age: 0, life: 0.5 });
      effects.push({ kind: 'starburst', x: 320, y: 256, r: 28, color: '#fff3bf', age: 0, life: 0.36 });
      for (let i = 0; i < 26; i++) {
        const a = (Math.PI * 2 * i) / 26;
        spawnParticle({ x: 320, y: 256, vx: Math.cos(a) * 68, vy: -Math.abs(Math.sin(a) * 62), ay: 140, size: 3, color: i % 2 === 0 ? '#f4d078' : '#5ce6ff', life: 0.7 });
      }
      shakeAmp = 3.5;
    },
    emitTreasureBurst: function () {
      effects.push({ kind: 'ring', x: 320, y: 276, r0: 14, r1: 76, color: '#ffd966', age: 0, life: 0.52 });
      effects.push({ kind: 'starburst', x: 320, y: 262, r: 32, color: '#fff3bf', age: 0, life: 0.42 });
      for (let i = 0; i < 32; i++) {
        const a = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
        const spd = 48 + Math.random() * 88;
        spawnParticle({
          x: 320 + (Math.random() - 0.5) * 28,
          y: 268,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 24,
          ay: 145,
          size: i % 3 === 0 ? 3 : 2,
          color: i % 3 === 0 ? '#fff9db' : (i % 2 === 0 ? '#f4d078' : '#5ce6ff'),
          life: 0.78
        });
      }
      shakeAmp = 2.8;
    },
    emitZoneShiftSweep: function () {
      for (let i = 0; i < 28; i++) {
        spawnParticle({
          x: Math.random() * LW,
          y: 40 + Math.random() * 280,
          vx: -180 - Math.random() * 120,
          vy: (Math.random() - 0.5) * 14,
          ay: 0,
          size: i % 3 === 0 ? 3 : 2,
          color: i % 2 === 0 ? '#5ce6ff' : '#f4d078',
          life: 0.65
        });
      }
    },

    renderStage: function (dt) {
      timeSec += dt;
      const cv = document.getElementById('stage-canvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      ctx.save();
      ctx.scale(2, 2); // 物理 1280×720 -> 逻辑 640×360，整数 2× 无锯齿
      ctx.imageSmoothingEnabled = false;

      // 镜头震动衰减
      if (shakeAmp > 0.1) {
        ctx.translate((Math.random() - 0.5) * shakeAmp * 2, (Math.random() - 0.5) * shakeAmp * 2);
        shakeAmp = Math.max(0, shakeAmp - dt * 22);
      }

      // 回弹与状态染色/颤抖衰减
      playerOffset.x *= Math.pow(0.02, dt);
      playerOffset.y *= Math.pow(0.02, dt);
      playerOffset.flash = Math.max(0, playerOffset.flash - dt * 4.5);
      playerOffset.tintAlpha = Math.max(0, (playerOffset.tintAlpha || 0) - dt * 1.9);
      playerOffset.shake = Math.max(0, (playerOffset.shake || 0) - dt);
      enemyOffset.x *= Math.pow(0.02, dt);
      enemyOffset.y *= Math.pow(0.02, dt);
      enemyOffset.flash = Math.max(0, enemyOffset.flash - dt * 4.5);
      enemyOffset.tintAlpha = Math.max(0, (enemyOffset.tintAlpha || 0) - dt * 1.9);
      enemyOffset.shake = Math.max(0, (enemyOffset.shake || 0) - dt);

      const rt = Astral.runtime;
      if (rt.raidMode && rt.raidState) {
        const raidBgKey = (rt.raidState.config && rt.raidState.config.bgKey) || 'raid_yuanshen';
        const bgRaid = loadImg(BG_PATHS[raidBgKey] || BG_PATHS.raid_yuanshen);
        if (bgRaid && bgRaid.complete && bgRaid.naturalWidth > 0) {
          ctx.drawImage(bgRaid, 0, 0, LW, LH);
        } else {
          ctx.fillStyle = '#090d22'; ctx.fillRect(0, 0, LW, LH);
        }
        drawEnvironmentGrade(ctx, raidBgKey, dt);

        const rs = rt.raidState;
        const ran = this.getRaidAnchors();
        // 衰减偏移与受击闪白/染色/颤抖
        const rTeam = Astral.getRaidTeam();
        rTeam.forEach(function (m) {
          const o = rs.allyOffsets && rs.allyOffsets[m.uid];
          if (o) {
            o.x *= Math.pow(0.02, dt);
            o.flash = Math.max(0, o.flash - dt * 4.5);
            o.tintAlpha = Math.max(0, (o.tintAlpha || 0) - dt * 1.9);
            o.shake = Math.max(0, (o.shake || 0) - dt);
          }
        });
        if (rs.bossOffset) {
          rs.bossOffset.x *= Math.pow(0.02, dt);
          rs.bossOffset.flash = Math.max(0, rs.bossOffset.flash - dt * 4.5);
          rs.bossOffset.tintAlpha = Math.max(0, (rs.bossOffset.tintAlpha || 0) - dt * 1.9);
          rs.bossOffset.shake = Math.max(0, (rs.bossOffset.shake || 0) - dt);
        }

        // 画家顺序：先绘制后排 (index 3..5)，再绘制前排 (index 0..2)
        const drawOrder = [3, 4, 5, 0, 1, 2];
        drawOrder.forEach(function (idx) {
          const m = rTeam[idx];
          const slot = ran.allySlots[idx];
          if (!m || !slot) return;
          const alive = m.hp > 0;
          const o = (rs.allyOffsets && rs.allyOffsets[m.uid]) || { x: 0, flash: 0, tintAlpha: 0, tintColor: '#b95cff', shake: 0 };
          const shX = (o.shake || 0) > 0 ? Math.sin(timeSec * 58 + idx) * 3.5 : 0;
          const ps = Astral.CUSTOM_SPRITES[m.speciesId];
          const baseSz = ps ? (ps.stageSize || 90) : 76;
          const sz = Math.round(baseSz * slot.scale);
          if (!alive) {
            const rec = rs.allyRecallAnims && rs.allyRecallAnims[m.uid];
            if (!rec || rec.done) return;
            if (rec.hpWait > 0) {
              drawMaidenOnStage(ctx, m.speciesId, m.isShiny, slot.x + o.x + shX, slot.footY, sz, {
                showRing: true, ringDir: idx % 2 === 0 ? 1 : -1,
                flash: o.flash, tintAlpha: Math.max(o.tintAlpha || 0, 0.16), tintColor: '#b7c9ff'
              });
            } else if (rec.progress < 0.34) {
              const u = rec.progress / 0.34;
              const kShX = rec.progress < 0.16 ? Math.sin(timeSec * 68 + idx) * 3.2 * (1 - rec.progress / 0.16) : 0;
              drawMaidenOnStage(ctx, m.speciesId, m.isShiny, slot.x + kShX, slot.footY + Math.pow(u, 1.5) * 9, sz, {
                showRing: rec.progress < 0.20, ringDir: idx % 2 === 0 ? 1 : -1,
                flash: rec.progress < 0.10 ? 0.55 : 0, tintAlpha: u * 0.36, tintColor: '#b7c9ff'
              });
            } else {
              const u = (rec.progress - 0.34) / 0.66;
              const ease = Math.pow(u, 1.8);
              const edgeX = Math.max(8, slot.x - 96);
              const pullX = slot.x + (edgeX - slot.x) * ease * 0.55;
              const pullY = (slot.footY + 9) + (196 - (slot.footY + 9)) * ease * 0.35;
              drawMaidenOnStage(ctx, m.speciesId, m.isShiny, pullX, pullY, sz, {
                showRing: false, scale: Math.max(0.10, 1 - ease * 0.90),
                alpha: Math.max(0, 1 - Math.pow(u, 1.6) * 1.05), flash: Math.min(1, u * 1.6)
              });
            }
            return;
          }
          const bob = Math.sin(timeSec * 2.4 + idx * 0.9) * -1.2;
          drawMaidenOnStage(ctx, m.speciesId, m.isShiny, slot.x + o.x + shX, slot.footY + bob, sz, {
            showRing: true, ringDir: idx % 2 === 0 ? 1 : -1,
            flash: o.flash, tintAlpha: o.tintAlpha, tintColor: o.tintColor, alpha: 1
          });
          drawStatusOverlay(ctx, m, slot.x + o.x + shX, slot.footY + bob, sz);
        });

        // 绘制右侧 Lv.100 远神（压迫感神域光晕 + 放大尺寸）
        if (rt.enemy) {
          const bx = ran.boss.x;
          const bFootY = ran.boss.footY;
          const bo = rs.bossOffset || { x: 0, flash: 0 };
          const es = Astral.CUSTOM_SPRITES[rt.enemy.speciesId];
          const bSz = Math.round((es ? (es.stageSize || 98) : 92) * ran.boss.scale);

          // Boss 专属背光光晕与双层威压法阵
          const bossSpId = rt.enemy.speciesId;
          const auraPulse = 1 + 0.06 * Math.sin(timeSec * 2.6);
          const auraGrad = ctx.createRadialGradient(bx, bFootY - bSz * 0.48, 12, bx, bFootY - bSz * 0.48, bSz * 0.86 * auraPulse);
          let ringOuter = 'rgba(244,208,120,0.58)';
          let ringInner = 'rgba(206,147,255,0.72)';
          if (bossSpId === 150) {
            auraGrad.addColorStop(0, rt.enemy.isShiny ? 'rgba(255,232,140,0.36)' : 'rgba(255,140,192,0.32)');
            auraGrad.addColorStop(0.55, 'rgba(255,196,112,0.14)');
            ringOuter = 'rgba(255,196,112,0.62)';
            ringInner = 'rgba(255,112,174,0.75)';
          } else if (bossSpId === 149) {
            auraGrad.addColorStop(0, rt.enemy.isShiny ? 'rgba(255,232,140,0.36)' : 'rgba(92,230,255,0.30)');
            auraGrad.addColorStop(0.55, 'rgba(138,108,255,0.14)');
            ringOuter = 'rgba(92,230,255,0.60)';
            ringInner = 'rgba(176,122,255,0.74)';
          } else {
            auraGrad.addColorStop(0, rt.enemy.isShiny ? 'rgba(255,232,140,0.34)' : 'rgba(210,140,255,0.30)');
            auraGrad.addColorStop(0.55, 'rgba(244,208,120,0.12)');
          }
          auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = auraGrad;
          ctx.fillRect(bx - bSz, bFootY - bSz * 1.4, bSz * 2, bSz * 1.6);

          // 脚下双层威压法阵
          ctx.save();
          ctx.translate(bx, bFootY + 2);
          ctx.scale(1, 0.28);
          ctx.strokeStyle = ringOuter;
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, bSz * 0.58, 0, Math.PI * 2); ctx.stroke();
          ctx.rotate(-timeSec * 0.55);
          ctx.setLineDash([10, 8]);
          ctx.strokeStyle = ringInner;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(0, 0, bSz * 0.68, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();

          if (rt.phase === 'raid_capture' && rt.captureState) {
            const cs = rt.captureState;
            const t = cs.progress;
            const isGold = !!cs.success;
            const glowCol = isGold ? '#f4d078' : '#5ce6ff';
            const coreRgb = isGold ? '244,208,120' : '92,230,255';
            const bookY = bFootY - Math.round(bSz * 1.18);
            const hexAlpha = t < 0.22 ? (t / 0.22) : (t > 0.78 ? Math.max(0, 1 - (t - 0.78) / 0.22) : 1);
            ctx.save();
            ctx.globalAlpha = hexAlpha * 0.92;
            drawHexagram(ctx, bx, bFootY - 14, bSz * 0.44 + Math.sin(timeSec * 8) * 3, timeSec * 1.5, glowCol);
            ctx.restore();

            let curBx = bx, curBy = bookY, openAmt = 0, fluttering = false;
            if (t < 0.22) {
              const u = t / 0.22;
              const ease = 1 - Math.pow(1 - u, 2);
              curBx = 210 + (bx - 210) * ease;
              curBy = 250 + (bookY - 250) * ease - Math.sin(u * Math.PI) * 52;
              openAmt = 0;
            } else if (t < 0.78) {
              curBy = bookY + Math.sin(timeSec * 5) * 1.5;
              openAmt = Math.min(1, (t - 0.22) / 0.16);
              fluttering = t >= 0.38;
              const coneAlpha = (0.28 + 0.08 * Math.sin(timeSec * 12)) * openAmt;
              const coneGrad = ctx.createLinearGradient(0, curBy + 16, 0, bFootY);
              coneGrad.addColorStop(0, 'rgba(' + coreRgb + ',' + (coneAlpha * 1.48).toFixed(3) + ')');
              coneGrad.addColorStop(0.55, 'rgba(' + coreRgb + ',' + (coneAlpha * 0.78).toFixed(3) + ')');
              coneGrad.addColorStop(1, 'rgba(' + coreRgb + ',0.02)');
              ctx.save();
              ctx.fillStyle = coneGrad;
              ctx.beginPath();
              ctx.moveTo(bx - 26 * openAmt, curBy + 16);
              ctx.lineTo(bx + 26 * openAmt, curBy + 16);
              ctx.lineTo(bx + bSz * 0.44, bFootY);
              ctx.lineTo(bx - bSz * 0.44, bFootY);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
              if (t >= 0.28 && t <= 0.76) {
                cs.particleAcc = (cs.particleAcc || 0) + dt * 70;
                while (cs.particleAcc >= 1) {
                  cs.particleAcc -= 1;
                  spawnParticle({
                    x: bx + (Math.random() - 0.5) * bSz * 0.55,
                    y: bFootY - Math.random() * bSz * 0.8,
                    vx: (Math.random() - 0.5) * 28,
                    vy: -28 - Math.random() * 28,
                    ay: 0, size: Math.random() < 0.45 ? 3 : 2,
                    color: Math.random() < 0.45 ? '#f5b8ff' : (Math.random() < 0.7 ? '#fff9db' : glowCol),
                    life: 0.52 + Math.random() * 0.2,
                    homing: { tx: bx, ty: curBy + 16, pull: 15, swirl: (Math.random() < 0.5 ? 1 : -1) * 20 }
                  });
                }
              }
            } else {
              curBy = bookY + Math.sin(timeSec * 5) * 1.5;
              openAmt = Math.max(0, 1 - (t - 0.78) / 0.12);
              if (t >= 0.88 && !cs.emittedBurst) {
                cs.emittedBurst = true;
                effects.push({ kind: 'ring', x: bx, y: curBy, r0: 10, r1: 58, color: isGold ? '#f4d078' : '#8be9fd', age: 0, life: 0.42 });
                if (isGold) effects.push({ kind: 'starburst', x: bx, y: curBy, r: 34, color: '#fff3bf', age: 0, life: 0.36 });
              }
            }

            if (t < 0.74) {
              const dissolve = t < 0.28 ? 0 : Math.min(1, (t - 0.28) / 0.46);
              drawMaidenOnStage(ctx, rt.enemy.speciesId, rt.enemy.isShiny, bx, bFootY, bSz, {
                alpha: 1 - dissolve, flash: Math.min(1, dissolve * 0.9), flipX: true
              });
            }
            drawCaptureGrimoire(ctx, curBx, curBy, openAmt, glowCol, fluttering);
          } else {
            const enterX = rt.phase === 'raid_intro' ? Math.max(0, Math.min(1, rt.phaseTimer / 0.5)) * 60 : 0;
            const bShX = (bo.shake || 0) > 0 ? Math.sin(timeSec * 56) * 4.2 : 0;
            const bDrawX = bx + bo.x + enterX + bShX;
            const bDrawY = bFootY + Math.sin(timeSec * 1.9) * -2;
            drawMaidenOnStage(ctx, rt.enemy.speciesId, rt.enemy.isShiny, bDrawX, bDrawY, bSz, {
              showRing: false, flash: bo.flash, tintAlpha: bo.tintAlpha, tintColor: bo.tintColor, flipX: true
            });
            drawStatusOverlay(ctx, rt.enemy, bDrawX, bDrawY, bSz);
          }
        }

        // 复用共享光弧/定制技能VFX/异常状态特效/粒子/高清像素跳字管线
        for (let i = effects.length - 1; i >= 0; i--) {
          const ef = effects[i];
          ef.age += dt;
          if (ef.age >= ef.life) { effects.splice(i, 1); continue; }
          const p = ef.age / ef.life;
          ctx.save();
          if (ef.kind === 'move_vfx' && Astral.MoveVfx) {
            Astral.MoveVfx.drawEffect(ctx, ef, {
              drawStarBurst: function (cx, cy, r, col) { drawStarBurst(ctx, cx, cy, r, col); },
              drawHexagram: function (cx, cy, r, rot, col) { drawHexagram(ctx, cx, cy, r, rot, col); },
              drawGhost: function (gx, gy, spId, shiny, gsz, gopts) {
                drawMaidenOnStage(ctx, spId, shiny, gx, gy, gsz, {
                  showRing: false, alpha: gopts.alpha, tintAlpha: 0.72, tintColor: gopts.tint, flipX: gopts.flipX
                });
              }
            });
          } else if (ef.kind === 'status_burn') {
            ctx.globalAlpha = p < 0.78 ? 1 : (1 - (p - 0.78) / 0.22);
            if (Astral.MoveVfx && Astral.MoveVfx.drawFrame) {
              const fIdx = Math.min(3, Math.floor(p * 4));
              Astral.MoveVfx.drawFrame(ctx, 'fire', fIdx, 0, ef.x, ef.y - 2, 66, {});
            }
          } else if (ef.kind === 'status_poison_bubbles') {
            ctx.globalAlpha = p < 0.72 ? 1 : (1 - (p - 0.72) / 0.28);
            if (Astral.MoveVfx && Astral.MoveVfx.drawElement) {
              Astral.MoveVfx.drawElement(ctx, 4, ef.x, ef.y - p * 18, 52, {});
            }
          } else if (ef.kind === 'status_para') {
            ctx.globalAlpha = p < 0.75 ? 1 : (1 - (p - 0.75) / 0.25);
            if (Astral.MoveVfx && Astral.MoveVfx.drawFrame) {
              const fIdx = Math.min(3, Math.floor(p * 4));
              Astral.MoveVfx.drawFrame(ctx, 'thunder', fIdx, 0, ef.x, ef.y, 72, {});
            }
          } else if (ef.kind === 'recall_beam') {
            const flare = p < 0.24 ? (p / 0.24) : (p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.28) : 1);
            ctx.globalAlpha = Math.max(0, flare * 0.92);
            const dx = ef.sx - ef.tx, dy = ef.sy - ef.ty;
            const len = Math.max(1, Math.hypot(dx, dy));
            const nx = -dy / len, ny = dx / len;
            const wNear = 2.5 * flare, wFar = 22 * flare;
            const bg = ctx.createLinearGradient(ef.tx, ef.ty, ef.sx, ef.sy);
            bg.addColorStop(0, '#ffffff');
            bg.addColorStop(0.32, ef.color);
            bg.addColorStop(1, 'rgba(255,255,255,0.08)');
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.moveTo(ef.tx + nx * wNear, ef.ty + ny * wNear);
            ctx.lineTo(ef.sx + nx * wFar, ef.sy + ny * wFar);
            ctx.lineTo(ef.sx - nx * wFar, ef.sy - ny * wFar);
            ctx.lineTo(ef.tx - nx * wNear, ef.ty - ny * wNear);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = Math.max(1, 3 * flare);
            ctx.beginPath(); ctx.moveTo(ef.tx, ef.ty); ctx.lineTo(ef.sx, ef.sy); ctx.stroke();
          } else if (ef.kind === 'slash') {
            ctx.globalAlpha = 1 - p;
            ctx.strokeStyle = ef.color; ctx.lineWidth = Math.max(1, 5 * (1 - p));
            ctx.beginPath(); ctx.moveTo(ef.sx, ef.sy);
            ctx.quadraticCurveTo((ef.sx + ef.tx) / 2, Math.min(ef.sy, ef.ty) - 28, ef.tx, ef.ty);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, 2 * (1 - p)); ctx.stroke();
          } else if (ef.kind === 'ring') {
            ctx.globalAlpha = 1 - p;
            const r = ef.r0 + (ef.r1 - ef.r0) * (1 - Math.pow(1 - p, 2));
            ctx.strokeStyle = ef.color; ctx.lineWidth = Math.max(1, 3.2 * (1 - p));
            ctx.beginPath(); ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2); ctx.stroke();
          } else if (ef.kind === 'starburst') {
            ctx.globalAlpha = 1 - p;
            drawStarBurst(ctx, ef.x, ef.y, ef.r * (0.65 + p * 0.7), ef.color);
          }
          ctx.restore();
        }
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.age += dt;
          if (p.age >= p.life) { particles.splice(i, 1); continue; }
          if (p.homing) {
            const h = p.homing;
            const dx = h.tx - p.x, dy = h.ty - p.y, dist = Math.hypot(dx, dy);
            if (dist < 8) { particles.splice(i, 1); continue; }
            const nx = dx / dist, ny = dy / dist;
            const speed = 110 + (1 - Math.min(1, dist / 140)) * 185;
            p.vx += (nx * speed + (-ny) * (h.swirl || 0) * Math.min(1, dist / 90) - p.vx) * Math.min(1, dt * (h.pull || 14));
            p.vy += (ny * speed + nx * (h.swirl || 0) * Math.min(1, dist / 90) - p.vy) * Math.min(1, dt * (h.pull || 14));
            p.x += p.vx * dt; p.y += p.vy * dt;
            ctx.globalAlpha = Math.min(1, (1 - p.age / p.life) * 1.4);
          } else {
            p.vx += p.ax * dt; p.vy += p.ay * dt;
            p.x += p.vx * dt; p.y += p.vy * dt;
            ctx.globalAlpha = 1 - p.age / p.life;
          }
          if (p.spriteIdx === undefined || !(Astral.MoveVfx && Astral.MoveVfx.drawParticle && Astral.MoveVfx.drawParticle(ctx, p.spriteIdx, p.x, p.y, p.spriteSize || (p.size * 4), {}))) {
            ctx.fillStyle = p.color;
            ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
          }
        }
        ctx.globalAlpha = 1;
        ctx.restore();
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        for (let i = floatTexts.length - 1; i >= 0; i--) {
          const ft = floatTexts[i];
          ft.age += dt;
          if (ft.age >= ft.life) { floatTexts.splice(i, 1); continue; }
          ft.x += (ft.vx || 0) * dt;
          ft.vx = (ft.vx || 0) * Math.pow(0.28, dt);
          ft.y += ft.vy * dt;
          ft.vy += (ft.ay || 0) * dt;
          const alpha = ft.age > ft.life * 0.65 ? (1 - (ft.age - ft.life * 0.65) / (ft.life * 0.35)) : 1;
          ctx.globalAlpha = Math.max(0, alpha);
          if (/^[0-9+-]+$/.test(ft.text)) drawPixelNumber(ctx, ft.text, ft.x, ft.y, ft.px, ft.color);
        }
        ctx.globalAlpha = 1;
        ctx.restore();
        return;
      }

      const ch = Astral.getChapterById(Astral.state.currentChapterId);
      const curZone = Astral.getCurrentZone ? Astral.getCurrentZone() : null;
      const segTheme = (curZone && curZone.theme) || ch.theme || 'azure_harbor';
      preloadChapterZoneBgs(ch);
      const targetBgPath = resolveStageBgPath(ch, curZone, segTheme, rt);
      const isCustomZoneBg = targetBgPath.indexOf('art/bg/zones/') === 0;
      const bgStepDt = dt || 0.016;
      const targetVel = rt.phase === 'zone_shift' ? 165 : (rt.phase === 'travel' ? 54 : 0);
      bgScrollVel += (targetVel - bgScrollVel) * Math.min(1, bgStepDt * 7.5);
      if (Math.abs(bgScrollVel) < 0.08 && targetVel === 0) bgScrollVel = 0;
      bgScrollX += bgScrollVel * bgStepDt;

      if (targetBgPath !== curBgPath) {
        if (curBgPath) {
          prevBgPath = curBgPath;
          prevBgScrollX = bgScrollX;
          bgFade = 0;
        }
        curBgPath = targetBgPath;
      }
      const bg = loadImg(curBgPath);
      const prevBg = prevBgPath ? loadImg(prevBgPath) : null;
      const curReady = !!(bg && bg.complete && bg.naturalWidth > 0);
      if (curReady && bgFade < 1) {
        bgFade = Math.min(1, bgFade + bgStepDt / 0.55);
      }

      if (curReady) {
        if (prevBg && bgFade < 1 && prevBg.complete && prevBg.naturalWidth > 0) {
          drawStageBgLayer(ctx, prevBg, prevBgScrollX, 1);
          drawStageBgLayer(ctx, bg, bgScrollX, bgFade);
        } else {
          drawStageBgLayer(ctx, bg, bgScrollX, 1);
        }
      } else if (prevBg && prevBg.complete && prevBg.naturalWidth > 0) {
        drawStageBgLayer(ctx, prevBg, bgScrollX, 1);
      } else {
        ctx.fillStyle = '#0b1738'; ctx.fillRect(0, 0, LW, LH);
      }
      drawEnvironmentGrade(ctx, segTheme, bgStepDt, isCustomZoneBg, bgScrollVel);

      // 动态计算适应桌面宽屏/手机竖屏的战斗站位锚点
      const an = this.getBattleAnchors();
      const pX = an.pX;
      const eX = an.eX;
      const footY = an.footY;
      const spScale = an.spriteScale;

      // 巡航行走时主角少女微幅弹跳
      const travelBob = rt.phase === 'travel' ? Math.abs(Math.sin(timeSec * 6.5)) * -4 : Math.sin(timeSec * 2.2) * -1.5;

      // 绘制我方主战少女（支持阵亡下沉收回 → 投射星光球 → 弹性登场）
      const pFighter = Astral.getDisplayFighter ? Astral.getDisplayFighter() : Astral.state.team[0];
      const sw = rt.switchAnim;
      const fr = rt.phase === 'faint_recall' ? rt.faintRecallState : null;
      if (fr && fr.side === 'player') {
        const pr = Math.max(0, Math.min(1, fr.progress));
        const edgeX = Math.max(10, pX - 102);
        const fSp = Astral.CUSTOM_SPRITES[fr.speciesId];
        const fSz = Math.round((fSp ? (fSp.stageSize || 90) : 76) * spScale);
        if (pr < 0.34) {
          const u = pr / 0.34;
          const shX = pr < 0.16 ? Math.sin(timeSec * 68) * 3.5 * (1 - pr / 0.16) : 0;
          const dropY = Math.pow(u, 1.5) * 11;
          drawMaidenOnStage(ctx, fr.speciesId, fr.isShiny, pX + shX, footY + dropY, fSz, {
            showRing: pr < 0.22, ringDir: 1,
            flash: pr < 0.12 ? 0.55 : 0, tintAlpha: u * 0.35, tintColor: '#b7c9ff'
          });
        } else {
          const u = (pr - 0.34) / 0.66;
          const ease = Math.pow(u, 1.8);
          const pullX = pX + (edgeX - pX) * ease * 0.58;
          const pullY = (footY + 11) + (208 - (footY + 11)) * ease * 0.36;
          drawMaidenOnStage(ctx, fr.speciesId, fr.isShiny, pullX, pullY, fSz, {
            showRing: false, scale: Math.max(0.10, 1 - ease * 0.90),
            alpha: Math.max(0, 1 - Math.pow(u, 1.6) * 1.05), flash: Math.min(1, u * 1.6)
          });
        }
      } else if (sw && sw.side === 'player') {
        const pr = Math.max(0, Math.min(1, sw.progress));
        const edgeX = Math.max(10, pX - 102);
        if (sw.hasRecall && pr < 0.44) {
          const u = pr / 0.44;
          const prevSp = Astral.CUSTOM_SPRITES[sw.prevSpeciesId];
          const prevSz = Math.round((prevSp ? (prevSp.stageSize || 90) : 76) * spScale);
          // 柔和收回光束
          const bx = pX + (edgeX - pX) * u;
          const by = footY - 38 + (204 - (footY - 38)) * u;
          ctx.save();
          ctx.strokeStyle = 'rgba(142,246,255,' + (0.78 * (1 - u * 0.4)).toFixed(2) + ')';
          ctx.lineWidth = Math.max(2, 10 * (1 - u * 0.6));
          ctx.beginPath(); ctx.moveTo(pX, footY - 34); ctx.lineTo(bx, by); ctx.stroke();
          ctx.restore();
          drawMaidenOnStage(ctx, sw.prevSpeciesId, sw.prevShiny, pX + (edgeX - pX) * Math.pow(u, 2.2) * 0.25, footY, prevSz, {
            showRing: false, scale: Math.max(0.22, 1 - u * 0.78), alpha: Math.max(0, 1 - u * 1.1), flash: Math.min(1, u * 1.4)
          });
        } else {
          const u = sw.hasRecall ? ((pr - 0.44) / 0.56) : pr;
          const nSp = Astral.CUSTOM_SPRITES[sw.nextSpeciesId];
          const nSz = Math.round((nSp ? (nSp.stageSize || 90) : 76) * spScale);
          if (u < 0.28) {
            const arc = u / 0.28;
            const ox = edgeX + (pX - edgeX) * arc;
            const oy = 216 + (footY - 34 - 216) * arc - Math.sin(arc * Math.PI) * 54;
            const og = ctx.createRadialGradient(ox, oy, 2, ox, oy, 16);
            og.addColorStop(0, '#ffffff');
            og.addColorStop(0.45, sw.nextShiny ? '#ffd94a' : '#5ce6ff');
            og.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = og;
            ctx.fillRect(ox - 16, oy - 16, 32, 32);
          } else {
            const pop = Math.min(1, (u - 0.28) / 0.72);
            const elastic = pop < 0.6 ? (0.35 + (pop / 0.6) * 0.77) : (1.12 - ((pop - 0.6) / 0.4) * 0.12);
            drawMaidenOnStage(ctx, sw.nextSpeciesId, sw.nextShiny, pX, footY, nSz, {
              showRing: true, ringDir: 1, scale: elastic, flash: Math.max(0, (1 - pop) * 0.85)
            });
          }
        }
      } else if (pFighter) {
        const ps = Astral.CUSTOM_SPRITES[pFighter.speciesId];
        const sz = Math.round((ps ? (ps.stageSize || 90) : 76) * spScale);
        const pShX = (playerOffset.shake || 0) > 0 ? Math.sin(timeSec * 58) * 3.8 : 0;
        const pDrawX = pX + playerOffset.x + pShX;
        const pDrawY = footY + travelBob + (playerOffset.y || 0);
        drawMaidenOnStage(ctx, pFighter.speciesId, pFighter.isShiny, pDrawX, pDrawY, sz, {
          showRing: true, ringDir: 1, flash: playerOffset.flash,
          tintAlpha: playerOffset.tintAlpha, tintColor: playerOffset.tintColor,
          walk: rt.phase === 'travel'
        });
        drawStatusOverlay(ctx, pFighter, pDrawX, pDrawY, sz);
      }

      // 绘制对手少女 / 契约书头顶悬停向下展开收服 / 空投补给
      if (rt.phase === 'capture' && rt.captureState && rt.enemy) {
        const cs = rt.captureState;
        const t = cs.progress;
        const isGold = !!cs.success;
        const glowCol = isGold ? '#f4d078' : '#5ce6ff';
        const coreRgb = isGold ? '244,208,120' : '92,230,255';
        const es = Astral.CUSTOM_SPRITES[rt.enemy.speciesId];
        const esz = Math.round((es ? (es.stageSize || 90) : 76) * spScale);
        const esp = Astral.getSpecies(rt.enemy.speciesId);
        const typeFx = (esp && Astral.TYPES[esp.types[0]] && Astral.TYPES[esp.types[0]].fx) || '#5ce6ff';

        // 脚下六芒星光阵
        const hexAlpha = t < 0.24 ? (t / 0.24) : (t > 0.78 ? Math.max(0, 1 - (t - 0.78) / 0.22) : 1);
        ctx.save();
        ctx.globalAlpha = hexAlpha * 0.92;
        drawHexagram(ctx, eX, footY - 14, 42 * spScale + Math.sin(timeSec * 8) * 3, timeSec * 1.6, glowCol);
        ctx.restore();

        // 计算契约书位置与向下展开度（全程零旋转，对齐新 4 帧时间线）
        let bx = eX;
        let by = 158;
        let openAmt = 0;
        let fluttering = false;

        if (t < 0.24) {
          // 阶段 1：帧 0 合拢态水平抛物线飞至精灵正上方悬停
          const u = t / 0.24;
          const ease = 1 - Math.pow(1 - u, 2);
          bx = pX + (eX - pX) * ease;
          by = 238 + (158 - 238) * ease - Math.sin(u * Math.PI) * 58;
          openAmt = 0;
          cs.particleAcc = (cs.particleAcc || 0) + dt * 28;
          while (cs.particleAcc >= 1) {
            cs.particleAcc -= 1;
            spawnParticle({
              x: bx - 4 + (Math.random() - 0.5) * 6,
              y: by + (Math.random() - 0.5) * 6,
              vx: -18 - Math.random() * 14,
              vy: (Math.random() - 0.5) * 14,
              ay: 0, size: Math.random() < 0.4 ? 3 : 2,
              color: Math.random() < 0.5 ? '#fff9db' : glowCol, life: 0.34
            });
          }
        } else if (t < 0.78) {
          // 阶段 2：稳稳悬浮在精灵头顶，逐帧向下打开并保持全开共鸣翻页
          by = 158 + Math.sin(timeSec * 5) * 1.5;
          openAmt = Math.min(1, (t - 0.24) / 0.16);
          fluttering = t >= 0.40;
          // 倒梯形星辉牵引光锥 + 上升微光条纹
          const coneAlpha = (0.28 + 0.08 * Math.sin(timeSec * 12)) * openAmt;
          const coneGrad = ctx.createLinearGradient(0, by + 16, 0, footY);
          coneGrad.addColorStop(0, 'rgba(' + coreRgb + ',' + (coneAlpha * 1.48).toFixed(3) + ')');
          coneGrad.addColorStop(0.55, 'rgba(' + coreRgb + ',' + (coneAlpha * 0.78).toFixed(3) + ')');
          coneGrad.addColorStop(1, 'rgba(' + coreRgb + ',0.02)');
          ctx.save();
          ctx.fillStyle = coneGrad;
          ctx.beginPath();
          ctx.moveTo(eX - 24 * openAmt, by + 16);
          ctx.lineTo(eX + 24 * openAmt, by + 16);
          ctx.lineTo(eX + 44 * spScale, footY);
          ctx.lineTo(eX - 44 * spScale, footY);
          ctx.closePath();
          ctx.fill();
          // 光锥内部上升流光条纹
          for (let b = 0; b < 3; b++) {
            const pRise = (timeSec * 2.4 + b * 0.33) % 1;
            const ry = footY - 4 - pRise * (footY - 4 - (by + 20));
            const halfW = (42 - pRise * 20) * spScale;
            ctx.fillStyle = 'rgba(255,252,228,' + (0.28 * (1 - Math.abs(pRise - 0.5) * 1.6) * openAmt).toFixed(3) + ')';
            ctx.fillRect(Math.round(eX - halfW), Math.round(ry), Math.round(halfW * 2), 2);
          }
          ctx.restore();

          // 持续从精灵身体区域生成螺旋上升并吸入书口 (eX, by+16) 的追踪粒子
          if (t >= 0.30 && t <= 0.76) {
            cs.particleAcc = (cs.particleAcc || 0) + dt * 66;
            while (cs.particleAcc >= 1) {
              cs.particleAcc -= 1;
              const px = eX + (Math.random() - 0.5) * 48 * spScale;
              const py = 240 + Math.random() * 64;
              const pickCol = Math.random();
              const pCol = pickCol < 0.42 ? typeFx : (pickCol < 0.75 ? '#fff9db' : glowCol);
              spawnParticle({
                x: px, y: py,
                vx: (Math.random() - 0.5) * 28,
                vy: -26 - Math.random() * 30,
                ay: 0,
                size: Math.random() < 0.45 ? 3 : 2,
                color: pCol,
                life: 0.52 + Math.random() * 0.22,
                homing: {
                  tx: eX,
                  ty: by + 16,
                  pull: 14 + Math.random() * 8,
                  swirl: (Math.random() < 0.5 ? 1 : -1) * (18 + Math.random() * 14)
                }
              });
            }
          }
        } else {
          // 阶段 3：逐帧平滑合拢（帧 3 → 2 → 1 → 0）+ 0.88 成败星爆特效
          by = 158 + Math.sin(timeSec * 5) * 1.5;
          openAmt = Math.max(0, 1 - (t - 0.78) / 0.12);
          if (t >= 0.88 && !cs.emittedBurst) {
            cs.emittedBurst = true;
            if (cs.success) {
              effects.push({ kind: 'starburst', x: eX, y: by, r: 30, color: '#fff3bf', age: 0, life: 0.36 });
              effects.push({ kind: 'ring', x: eX, y: by, r0: 8, r1: 52, color: '#f4d078', age: 0, life: 0.42 });
              for (let k = 0; k < 22; k++) {
                const a = (Math.PI * 2 * k) / 22;
                spawnParticle({
                  x: eX, y: by,
                  vx: Math.cos(a) * (40 + Math.random() * 38),
                  vy: Math.sin(a) * (36 + Math.random() * 30),
                  ay: 36, size: k % 3 === 0 ? 3 : 2,
                  color: k % 2 === 0 ? '#f4d078' : '#fff9db', life: 0.56
                });
              }
            } else {
              effects.push({ kind: 'ring', x: eX, y: by, r0: 10, r1: 48, color: '#8be9fd', age: 0, life: 0.38 });
              for (let k = 0; k < 14; k++) {
                const a = (Math.PI * 2 * k) / 14;
                spawnParticle({
                  x: eX, y: by + 18,
                  vx: Math.cos(a) * (34 + Math.random() * 28),
                  vy: Math.sin(a) * (28 + Math.random() * 24),
                  ay: 20, size: 2,
                  color: k % 2 === 0 ? '#b8f3ff' : '#e6f9ff', life: 0.44
                });
              }
            }
          }
        }

        // 野生精灵原位泛白消融化入粒子（不生硬缩小）
        if (t < 0.74) {
          const dissolve = t < 0.30 ? 0 : Math.min(1, (t - 0.30) / 0.44);
          const eAlpha = 1 - dissolve;
          const eFlash = t < 0.30 ? (t / 0.30) * 0.35 : Math.min(1, 0.35 + dissolve * 0.9);
          drawMaidenOnStage(ctx, rt.enemy.speciesId, rt.enemy.isShiny, eX, footY, esz, {
            alpha: eAlpha, flash: eFlash, flipX: true
          });
        } else if (!cs.success && t >= 0.88) {
          const outP = (t - 0.88) / 0.12;
          drawMaidenOnStage(ctx, rt.enemy.speciesId, rt.enemy.isShiny, eX, footY, esz, {
            alpha: Math.max(0, 0.65 * (1 - outP)), flash: 0.55, flipX: true
          });
        }

        // 最后绘制 4 帧真像素契约书在光锥之上，清晰锐利
        drawCaptureGrimoire(ctx, bx, by, openAmt, glowCol, fluttering);
      } else if (rt.phase === 'treasure' && rt.treasureState) {
        const ts = rt.treasureState;
        const p = ts.progress;
        const dropY = p < 0.24
          ? (120 + (p / 0.24) * (274 - 120))
          : (274 - (p < 0.34 ? Math.sin(((p - 0.24) / 0.10) * Math.PI) * 12 : 0));
        // 星辉落点光晕与法阵
        const glowA = Math.min(0.45, p < 0.46 ? p * 0.85 : 0.45 * (1 - Math.max(0, p - 0.75) * 3));
        const gGrad = ctx.createRadialGradient(320, 272, 6, 320, 272, 58);
        gGrad.addColorStop(0, 'rgba(244,208,120,' + (glowA * 1.1).toFixed(2) + ')');
        gGrad.addColorStop(0.6, 'rgba(92,230,255,' + (glowA * 0.45).toFixed(2) + ')');
        gGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gGrad;
        ctx.fillRect(256, 208, 128, 128);
        drawHexagram(ctx, 320, 294, 34, timeSec * 1.2, '#f4d078');
        // 3 帧星海宝箱动画（闭合 → 微启 → 绽放溢宝）
        const chestImg = loadImg(TREASURE_CHEST_SHEET);
        const frameIdx = p < 0.30 ? 0 : (p < 0.46 ? 1 : 2);
        if (chestImg && chestImg.complete && chestImg.naturalWidth > 0) {
          ctx.drawImage(chestImg, frameIdx * 96, 0, 96, 96, 320 - 38, Math.round(dropY - 48), 76, 76);
        }
        // 宝箱打开后持续飘出少量金光微粒
        if (p >= 0.46 && p < 0.92 && Math.random() < 0.45) {
          spawnParticle({
            x: 320 + (Math.random() - 0.5) * 26, y: 266,
            vx: (Math.random() - 0.5) * 18, vy: -24 - Math.random() * 24,
            ay: 0, size: 2, color: Math.random() < 0.5 ? '#fff3bf' : '#5ce6ff', life: 0.52
          });
        }
      } else if (rt.phase === 'zone_shift' && rt.zoneShiftState) {
        const zp = rt.zoneShiftState.progress;
        const wipeA = Math.sin(zp * Math.PI) * 0.42;
        const wg = ctx.createLinearGradient(0, 0, LW, 0);
        wg.addColorStop(0, 'rgba(8,18,46,0)');
        wg.addColorStop(0.5, 'rgba(92,230,255,' + wipeA.toFixed(3) + ')');
        wg.addColorStop(1, 'rgba(244,208,120,' + (wipeA * 0.65).toFixed(3) + ')');
        ctx.fillStyle = wg;
        ctx.fillRect(0, 0, LW, LH);
      } else if (rt.phase === 'wild_appear' && rt.wildAppearState && rt.enemy) {
        const wa = rt.wildAppearState;
        const u = Math.max(0, Math.min(1, wa.progress));
        const ease = 1 - Math.pow(1 - u, 2);
        const es = Astral.CUSTOM_SPRITES[rt.enemy.speciesId];
        const esz = Math.round((es ? (es.stageSize || 90) : 76) * spScale);
        const hopY = Math.sin(Math.min(1, u * 1.45) * Math.PI) * -22;
        const ox = (1 - ease) * 52;
        const elScale = u < 0.55 ? (0.68 + (u / 0.55) * 0.40) : (1.08 - ((u - 0.55) / 0.45) * 0.08);
        // 登场星辉/元素光晕
        if (wa.isShiny) {
          const halo = ctx.createRadialGradient(eX + ox, footY - 40, 8, eX + ox, footY - 40, 68);
          halo.addColorStop(0, 'rgba(255,232,120,' + (0.48 * Math.sin(u * Math.PI)).toFixed(2) + ')');
          halo.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = halo;
          ctx.fillRect(eX + ox - 68, footY - 108, 136, 136);
        }
        drawMaidenOnStage(ctx, rt.enemy.speciesId, rt.enemy.isShiny, eX + ox, footY + hopY, esz, {
          showRing: u >= 0.35, ringDir: -1, scale: elScale,
          alpha: Math.min(1, u * 2.2), flash: Math.max(0, (1 - u * 1.4) * 0.8), flipX: true
        });
      } else if (rt.phase === 'capture_escape' && rt.escapeState && rt.enemy) {
        const ep = Math.max(0, Math.min(1, rt.escapeState.progress));
        const es = Astral.CUSTOM_SPRITES[rt.enemy.speciesId];
        const esz = Math.round((es ? (es.stageSize || 90) : 76) * spScale);
        if (ep < 0.30) {
          // 挣脱弹出与落地弹跳
          const u = ep / 0.30;
          const sc = u < 0.6 ? (0.52 + (u / 0.6) * 0.60) : (1.12 - ((u - 0.6) / 0.4) * 0.12);
          drawMaidenOnStage(ctx, rt.enemy.speciesId, rt.enemy.isShiny, eX, footY - Math.sin(u * Math.PI) * 18, esz, {
            showRing: false, scale: sc, alpha: Math.min(1, u * 2.2), flash: Math.max(0, (1 - u) * 0.72), flipX: true
          });
        } else if (ep < 0.50) {
          // 警觉停顿 + 像素感叹号气泡
          const turning = ep >= 0.40;
          drawMaidenOnStage(ctx, rt.enemy.speciesId, rt.enemy.isShiny, eX, footY, esz, {
            showRing: false, flipX: !turning
          });
          // Crisp pixel '!' alert badge
          const ax = Math.round(eX + (turning ? -18 : 18));
          const ay = Math.round(footY - esz - 6 + Math.sin((ep - 0.3) * 30) * 2);
          ctx.save();
          ctx.fillStyle = '#101424';
          ctx.fillRect(ax - 7, ay - 11, 14, 20);
          ctx.fillStyle = '#fff9db';
          ctx.fillRect(ax - 5, ay - 9, 10, 16);
          ctx.fillStyle = '#e03152';
          ctx.fillRect(ax - 1, ay - 7, 3, 7);
          ctx.fillRect(ax - 1, ay + 2, 3, 3);
          ctx.restore();
        } else {
          // 疾奔逃出右边缘 + 像素烟尘拖尾
          const u = (ep - 0.50) / 0.50;
          const dashX = eX + Math.pow(u, 1.8) * 195;
          const hop = Math.abs(Math.sin(u * Math.PI * 3.5)) * -10;
          drawMaidenOnStage(ctx, rt.enemy.speciesId, rt.enemy.isShiny, dashX, footY + hop, esz, {
            showRing: false, alpha: Math.max(0, 1 - Math.max(0, (u - 0.45) / 0.55)), flipX: false
          });
          // 脚下奔跑扬尘
          if (Math.random() < 0.85) {
            spawnParticle({
              x: dashX - 12 + (Math.random() - 0.5) * 10,
              y: footY - 4 - Math.random() * 8,
              vx: -48 - Math.random() * 34,
              vy: -12 - Math.random() * 14,
              ay: 10, size: Math.random() < 0.5 ? 4 : 3,
              color: Math.random() < 0.5 ? '#e6f5ff' : '#cbd9f0', life: 0.38
            });
          }
        }
      } else if (rt.phase === 'contractor_vs') {
        // VS 亮相过场期间暂不显示敌方精灵，退出后由敌方派出动画接管
      } else if (fr && fr.side === 'enemy') {
        const pr = Math.max(0, Math.min(1, fr.progress));
        const edgeX = Math.min(LW - 10, eX + 102);
        const fSp = Astral.CUSTOM_SPRITES[fr.speciesId];
        const fSz = Math.round((fSp ? (fSp.stageSize || 90) : 76) * spScale);
        if (pr < 0.34) {
          const u = pr / 0.34;
          const shX = pr < 0.16 ? Math.sin(timeSec * 68) * 3.5 * (1 - pr / 0.16) : 0;
          const dropY = Math.pow(u, 1.5) * 11;
          drawMaidenOnStage(ctx, fr.speciesId, fr.isShiny, eX + shX, footY + dropY, fSz, {
            showRing: pr < 0.22, ringDir: -1,
            flash: pr < 0.12 ? 0.55 : 0, tintAlpha: u * 0.35, tintColor: '#ff9ec4', flipX: true
          });
        } else {
          const u = (pr - 0.34) / 0.66;
          const ease = Math.pow(u, 1.8);
          const pullX = eX + (edgeX - eX) * ease * 0.58;
          const pullY = (footY + 11) + (208 - (footY + 11)) * ease * 0.36;
          drawMaidenOnStage(ctx, fr.speciesId, fr.isShiny, pullX, pullY, fSz, {
            showRing: false, scale: Math.max(0.10, 1 - ease * 0.90),
            alpha: Math.max(0, 1 - Math.pow(u, 1.6) * 1.05), flash: Math.min(1, u * 1.6), flipX: true
          });
        }
      } else if (sw && sw.side === 'enemy' && rt.enemy) {
        const pr = Math.max(0, Math.min(1, sw.progress));
        const edgeX = Math.min(LW - 10, eX + 102);
        if (sw.hasRecall && pr < 0.44) {
          const u = pr / 0.44;
          const prevSp = Astral.CUSTOM_SPRITES[sw.prevSpeciesId];
          const prevSz = Math.round((prevSp ? (prevSp.stageSize || 90) : 76) * spScale);
          drawMaidenOnStage(ctx, sw.prevSpeciesId, sw.prevShiny, eX + (edgeX - eX) * u * 0.25, footY, prevSz, {
            showRing: false, scale: Math.max(0.22, 1 - u * 0.78), alpha: Math.max(0, 1 - u * 1.1), flash: Math.min(1, u * 1.4), flipX: true
          });
        } else {
          const u = sw.hasRecall ? ((pr - 0.44) / 0.56) : pr;
          const nSp = Astral.CUSTOM_SPRITES[sw.nextSpeciesId];
          const nSz = Math.round((nSp ? (nSp.stageSize || 90) : 76) * spScale);
          if (u < 0.28) {
            const arc = u / 0.28;
            const ox = edgeX + (eX - edgeX) * arc;
            const oy = 216 + (footY - 34 - 216) * arc - Math.sin(arc * Math.PI) * 54;
            const og = ctx.createRadialGradient(ox, oy, 2, ox, oy, 16);
            og.addColorStop(0, '#ffffff');
            og.addColorStop(0.45, sw.nextShiny ? '#ffd94a' : '#ff6b9d');
            og.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = og;
            ctx.fillRect(ox - 16, oy - 16, 32, 32);
          } else {
            const pop = Math.min(1, (u - 0.28) / 0.72);
            const elastic = pop < 0.6 ? (0.35 + (pop / 0.6) * 0.77) : (1.12 - ((pop - 0.6) / 0.4) * 0.12);
            drawMaidenOnStage(ctx, sw.nextSpeciesId, sw.nextShiny, eX, footY, nSz, {
              showRing: true, ringDir: -1, scale: elastic, flash: Math.max(0, (1 - pop) * 0.85), flipX: true
            });
          }
        }
      } else if (rt.enemy && rt.phase !== 'travel' && rt.phase !== 'center' && rt.phase !== 'wipeout') {
        const es = Astral.CUSTOM_SPRITES[rt.enemy.speciesId];
        const esz = Math.round((es ? (es.stageSize || 90) : 76) * spScale);
        const enterX = rt.phase === 'encounter' ? (1 - Math.min(1, rt.phaseTimer / 0.45)) * 120 : 0;
        const eShX = (enemyOffset.shake || 0) > 0 ? Math.sin(timeSec * 58) * 3.8 : 0;
        const eDrawX = eX + enemyOffset.x + enterX + eShX;
        const eDrawY = footY + (enemyOffset.y || 0);
        drawMaidenOnStage(ctx, rt.enemy.speciesId, rt.enemy.isShiny, eDrawX, eDrawY, esz, {
          showRing: true, ringDir: -1, flash: enemyOffset.flash,
          tintAlpha: enemyOffset.tintAlpha, tintColor: enemyOffset.tintColor,
          flipX: true
        });
        drawStatusOverlay(ctx, rt.enemy, eDrawX, eDrawY, esz);
      }

      // 定制技能VFX、异常状态结算特效、冲击环与暴击星爆
      for (let i = effects.length - 1; i >= 0; i--) {
        const ef = effects[i];
        ef.age += dt;
        if (ef.age >= ef.life) { effects.splice(i, 1); continue; }
        const p = ef.age / ef.life;
        ctx.save();
        if (ef.kind === 'move_vfx' && Astral.MoveVfx) {
          Astral.MoveVfx.drawEffect(ctx, ef, {
            drawStarBurst: function (cx, cy, r, col) { drawStarBurst(ctx, cx, cy, r, col); },
            drawHexagram: function (cx, cy, r, rot, col) { drawHexagram(ctx, cx, cy, r, rot, col); },
            drawGhost: function (gx, gy, spId, shiny, gsz, gopts) {
              drawMaidenOnStage(ctx, spId, shiny, gx, gy, gsz, {
                showRing: false, alpha: gopts.alpha, tintAlpha: 0.72, tintColor: gopts.tint, flipX: gopts.flipX
              });
            }
          });
        } else if (ef.kind === 'status_burn') {
          ctx.globalAlpha = p < 0.78 ? 1 : (1 - (p - 0.78) / 0.22);
          if (Astral.MoveVfx && Astral.MoveVfx.drawFrame) {
            const fIdx = Math.min(3, Math.floor(p * 4));
            Astral.MoveVfx.drawFrame(ctx, 'fire', fIdx, 0, ef.x, ef.y - 2, 82, {});
          }
        } else if (ef.kind === 'status_poison_bubbles') {
          ctx.globalAlpha = p < 0.72 ? 1 : (1 - (p - 0.72) / 0.28);
          if (Astral.MoveVfx && Astral.MoveVfx.drawElement) {
            Astral.MoveVfx.drawElement(ctx, 4, ef.x, ef.y - p * 22, 64, {});
          }
        } else if (ef.kind === 'status_para') {
          ctx.globalAlpha = p < 0.75 ? 1 : (1 - (p - 0.75) / 0.25);
          if (Astral.MoveVfx && Astral.MoveVfx.drawFrame) {
            const fIdx = Math.min(3, Math.floor(p * 4));
            Astral.MoveVfx.drawFrame(ctx, 'thunder', fIdx, 0, ef.x, ef.y, 90, {});
          }
        } else if (ef.kind === 'recall_beam') {
          const flare = p < 0.24 ? (p / 0.24) : (p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.28) : 1);
          ctx.globalAlpha = Math.max(0, flare * 0.92);
          const dx = ef.sx - ef.tx, dy = ef.sy - ef.ty;
          const len = Math.max(1, Math.hypot(dx, dy));
          const nx = -dy / len, ny = dx / len;
          const wNear = 2.5 * flare, wFar = 22 * flare;
          const bg = ctx.createLinearGradient(ef.tx, ef.ty, ef.sx, ef.sy);
          bg.addColorStop(0, '#ffffff');
          bg.addColorStop(0.32, ef.color);
          bg.addColorStop(1, 'rgba(255,255,255,0.08)');
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.moveTo(ef.tx + nx * wNear, ef.ty + ny * wNear);
          ctx.lineTo(ef.sx + nx * wFar, ef.sy + ny * wFar);
          ctx.lineTo(ef.sx - nx * wFar, ef.sy - ny * wFar);
          ctx.lineTo(ef.tx - nx * wNear, ef.ty - ny * wNear);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(1, 3 * flare);
          ctx.beginPath(); ctx.moveTo(ef.tx, ef.ty); ctx.lineTo(ef.sx, ef.sy); ctx.stroke();
        } else if (ef.kind === 'slash') {
          ctx.globalAlpha = 1 - p;
          ctx.strokeStyle = ef.color;
          ctx.lineWidth = Math.max(1, 5 * (1 - p));
          ctx.beginPath();
          ctx.moveTo(ef.sx, ef.sy);
          const mx = (ef.sx + ef.tx) / 2;
          const my = Math.min(ef.sy, ef.ty) - 34;
          ctx.quadraticCurveTo(mx, my, ef.tx, ef.ty);
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(1, 2 * (1 - p));
          ctx.stroke();
        } else if (ef.kind === 'ring') {
          ctx.globalAlpha = 1 - p;
          const r = ef.r0 + (ef.r1 - ef.r0) * (1 - Math.pow(1 - p, 2));
          ctx.strokeStyle = ef.color;
          ctx.lineWidth = Math.max(1, 3.5 * (1 - p));
          ctx.beginPath();
          ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2);
          ctx.stroke();
        } else if (ef.kind === 'starburst') {
          ctx.globalAlpha = 1 - p;
          drawStarBurst(ctx, ef.x, ef.y, ef.r * (0.65 + p * 0.7), ef.color);
        }
        ctx.restore();
      }

      // 粒子（含收服时螺旋吸入契约书口的 homing 追踪粒子）
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.age += dt;
        if (p.age >= p.life) { particles.splice(i, 1); continue; }
        if (p.homing) {
          const h = p.homing;
          const dx = h.tx - p.x;
          const dy = h.ty - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 8) {
            particles.splice(i, 1);
            continue;
          }
          const nx = dx / dist;
          const ny = dy / dist;
          const pull = h.pull || 14;
          const swirl = h.swirl || 0;
          // 向心吸引 + 轻微切向螺旋，越接近书口收束越紧
          const speed = 110 + (1 - Math.min(1, dist / 140)) * 185;
          p.vx += (nx * speed + (-ny) * swirl * Math.min(1, dist / 90) - p.vx) * Math.min(1, dt * pull);
          p.vy += (ny * speed + nx * swirl * Math.min(1, dist / 90) - p.vy) * Math.min(1, dt * pull);
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          ctx.globalAlpha = Math.min(1, (1 - p.age / p.life) * 1.4);
        } else {
          p.vx += p.ax * dt; p.vy += p.ay * dt;
          p.x += p.vx * dt; p.y += p.vy * dt;
          ctx.globalAlpha = 1 - p.age / p.life;
        }
        if (p.spriteIdx === undefined || !(Astral.MoveVfx && Astral.MoveVfx.drawParticle && Astral.MoveVfx.drawParticle(ctx, p.spriteIdx, p.x, p.y, p.spriteSize || (p.size * 4), {}))) {
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        }
      }
      ctx.globalAlpha = 1;

      // 逻辑 640×360 图层结束，恢复至原生 1280×720 物理像素绘制锐利伤害数字
      ctx.restore();
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      for (let i = floatTexts.length - 1; i >= 0; i--) {
        const ft = floatTexts[i];
        ft.age += dt;
        if (ft.age >= ft.life) { floatTexts.splice(i, 1); continue; }
        ft.x += (ft.vx || 0) * dt;
        ft.vx = (ft.vx || 0) * Math.pow(0.28, dt);
        ft.y += ft.vy * dt;
        ft.vy += (ft.ay || 0) * dt;
        const alpha = ft.age > ft.life * 0.65 ? (1 - (ft.age - ft.life * 0.65) / (ft.life * 0.35)) : 1;
        ctx.globalAlpha = Math.max(0, alpha);
        if (/^[0-9+-]+$/.test(ft.text)) {
          drawPixelNumber(ctx, ft.text, ft.x, ft.y, ft.px, ft.color);
        }
      }
      ctx.globalAlpha = 1;
      ctx.restore();
      this.renderWipeoutTransition();
    },

    renderWipeoutTransition: function () {
      const cv = document.getElementById('wipeout-transition-canvas');
      if (!cv) return;
      const anim = Astral.runtime && Astral.runtime.wipeoutAnim;
      if (!anim) {
        if (!cv.classList.contains('hidden')) cv.classList.add('hidden');
        return;
      }
      if (cv.classList.contains('hidden')) cv.classList.remove('hidden');
      const w = Math.max(1, Math.round(cv.clientWidth || 640));
      const h = Math.max(1, Math.round(cv.clientHeight || 360));
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      const ctx = cv.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);

      const tile = w <= 500 ? 14 : 18;
      const cols = Math.ceil(w / tile);
      const rows = Math.ceil(h / tile);
      const maxDiag = Math.max(1, (cols - 1) + (rows - 1));
      const closeDur = anim.closeDur || 0.72;
      const holdDur = anim.holdDur || 0.62;
      const openDur = anim.openDur || 0.72;
      const elapsed = anim.elapsed || 0;

      if (elapsed < closeDur) {
        // 阶段一：左上角 → 右下角 像素阶梯变黑蔓延
        const t = Math.max(0, Math.min(1, elapsed / closeDur));
        const waveFront = t * 1.28;
        const inset = Math.max(2, Math.floor(tile * 0.25));
        const small = Math.max(2, tile - inset * 2);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const diag = (c + r) / maxDiag;
            const jit = (((c * 17 + r * 31 + (c ^ r) * 13) & 15) / 15) * 0.10;
            const local = (waveFront - diag - jit) / 0.22;
            if (local <= 0) continue;
            const x = c * tile, y = r * tile;
            if (local < 0.36) {
              ctx.fillStyle = '#15122b';
              ctx.fillRect(x + inset, y + inset, small, small);
            } else if (local < 0.72) {
              ctx.fillStyle = '#0a0818';
              ctx.fillRect(x, y, tile, tile);
              if (local < 0.56) {
                ctx.fillStyle = '#5d4b96';
                ctx.fillRect(x, y, tile, 2);
                ctx.fillRect(x, y, 2, tile);
              }
            } else {
              ctx.fillStyle = '#05040a';
              ctx.fillRect(x, y, tile, tile);
            }
          }
        }
      } else if (elapsed < closeDur + holdDur) {
        // 阶段二：全黑屏定格 + 像素风返回重整提示
        ctx.fillStyle = '#05040a';
        ctx.fillRect(0, 0, w, h);
        const ht = (elapsed - closeDur) / holdDur;
        const alpha = ht < 0.18 ? (ht / 0.18) : (ht > 0.80 ? ((1 - ht) / 0.20) : 1);
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        const cx = Math.round(w / 2);
        const cy = Math.round(h / 2);

        // 顶部小像素四角星徽
        const sy = cy - (w <= 500 ? 34 : 38);
        ctx.fillStyle = '#f4d078';
        ctx.fillRect(cx - 2, sy - 6, 4, 12);
        ctx.fillRect(cx - 6, sy - 2, 12, 4);
        ctx.fillStyle = '#fff9db';
        ctx.fillRect(cx - 1, sy - 1, 2, 2);

        // 主标题与返回区域副标题
        const titleTxt = anim.wasGauntlet ? '冠位连战失利' : '全队失去战斗能力';
        const subTxt = '正在返回「' + (anim.targetName || '初始区域') + '」重整…';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'bold ' + (w <= 500 ? 18 : 22) + 'px "Microsoft YaHei", sans-serif';
        ctx.fillStyle = '#ff99aa';
        ctx.fillText(titleTxt, cx, cy - 8);

        // 像素分隔线
        const lineW = Math.min(w - 64, w <= 500 ? 180 : 240);
        ctx.fillStyle = 'rgba(244, 208, 120, 0.52)';
        ctx.fillRect(cx - Math.round(lineW / 2), cy + 12, lineW, 2);

        ctx.font = 'bold ' + (w <= 500 ? 12 : 14) + 'px "Microsoft YaHei", sans-serif';
        ctx.fillStyle = '#a8c8f8';
        ctx.fillText(subTxt, cx, cy + 32);
        ctx.restore();
      } else {
        // 阶段三：从左上角 → 右下角 像素星光揭示初始区域
        const t = Math.max(0, Math.min(1, (elapsed - closeDur - holdDur) / openDur));
        const waveFront = t * 1.28;
        const inset = Math.max(2, Math.floor(tile * 0.25));
        const small = Math.max(2, tile - inset * 2);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const diag = (c + r) / maxDiag;
            const jit = (((c * 17 + r * 31 + (c ^ r) * 13) & 15) / 15) * 0.10;
            const local = (waveFront - diag - jit) / 0.22;
            if (local >= 1) continue;
            const x = c * tile, y = r * tile;
            if (local > 0.64) {
              ctx.fillStyle = '#0e1736';
              ctx.fillRect(x + inset, y + inset, small, small);
              if (((c + r) % 3) === 0) {
                ctx.fillStyle = '#5ce6ff';
                ctx.fillRect(x + Math.floor(tile / 2) - 1, y + Math.floor(tile / 2) - 1, 2, 2);
              }
            } else if (local > 0.28) {
              ctx.fillStyle = '#090d20';
              ctx.fillRect(x, y, tile, tile);
              ctx.fillStyle = ((c ^ r) & 1) === 0 ? '#5ce6ff' : '#f4d078';
              ctx.fillRect(x, y, tile, 2);
              ctx.fillRect(x, y, 2, tile);
            } else {
              ctx.fillStyle = '#05040a';
              ctx.fillRect(x, y, tile, tile);
            }
          }
        }
      }
    },

    renderAcademy: function (dt) {
      const cv = document.getElementById('academy-canvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      ctx.save();
      ctx.scale(2, 2);
      ctx.imageSmoothingEnabled = false;
      const bg = loadImg(BG_PATHS.academy);
      if (bg && bg.complete && bg.naturalWidth > 0) ctx.drawImage(bg, 0, 0, LW, LH);
      else { ctx.fillStyle = '#0e193d'; ctx.fillRect(0, 0, LW, LH); }
      drawEnvironmentGrade(ctx, 'azure_harbor', dt);
      drawMaidenOnStage(ctx, 1, false, 145, 290, 70, { showRing: true });
      drawMaidenOnStage(ctx, 4, false, 262, 290, 70, { showRing: true });
      drawMaidenOnStage(ctx, 7, false, 378, 290, 70, { showRing: true });
      drawMaidenOnStage(ctx, 10, false, 495, 290, 70, { showRing: true });
      ctx.restore();
    },

    renderDorm: function (dt) {
      const cv = document.getElementById('dorm-canvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      ctx.save();
      ctx.scale(2, 2);
      ctx.imageSmoothingEnabled = false;
      const bg = loadImg(BG_PATHS.dorm);
      if (bg && bg.complete && bg.naturalWidth > 0) ctx.drawImage(bg, 0, 0, DLW, DLH);
      else { ctx.fillStyle = '#13244a'; ctx.fillRect(0, 0, DLW, DLH); }

      // 更新漫步 AI
      const actors = Astral.runtime.dormActors.slice().sort(function (a, b) { return a.y - b.y; });
      actors.forEach(function (a) {
        a.timer -= dt;
        if (a.walking) {
          const dx = a.tx - a.x;
          if (Math.abs(dx) < 3) { a.walking = false; a.timer = 2.2 + Math.random() * 2.8; }
          else { a.x += Math.sign(dx) * 34 * dt; a.facing = dx >= 0 ? 1 : -1; }
        } else if (a.timer <= 0) {
          a.tx = 72 + Math.random() * (DLW - 144);
          a.walking = true;
        }
        const m = Astral.findMaidenForDorm ? Astral.findMaidenForDorm(a.uid) : Astral.findOwnedByUid(a.uid);
        if (!m) return;
        drawMaidenOnStage(ctx, m.speciesId, m.isShiny, a.x, a.y, 72, {
          flipX: a.facing < 0, walk: a.walking, dorm: !a.walking
        });
      });

      // 飘字气泡（圆角香槟金边胶囊）
      for (let i = Astral.runtime.dormEmotes.length - 1; i >= 0; i--) {
        const em = Astral.runtime.dormEmotes[i];
        em.life -= dt;
        if (em.life <= 0) { Astral.runtime.dormEmotes.splice(i, 1); continue; }
        em.y -= 18 * dt;
        ctx.globalAlpha = Math.min(1, em.life / 0.6);
        ctx.font = 'bold 11px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        const w = Math.round(ctx.measureText(em.text).width + 16);
        const bx = Math.round(em.x - w / 2), by = Math.round(em.y - 11), bh = 18;
        ctx.fillStyle = 'rgba(8, 14, 34, 0.90)';
        ctx.strokeStyle = 'rgba(244, 208, 120, 0.65)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bx + 6, by); ctx.lineTo(bx + w - 6, by);
        ctx.quadraticCurveTo(bx + w, by, bx + w, by + 6);
        ctx.lineTo(bx + w, by + bh - 6);
        ctx.quadraticCurveTo(bx + w, by + bh, bx + w - 6, by + bh);
        ctx.lineTo(bx + 6, by + bh);
        ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - 6);
        ctx.lineTo(bx, by + 6);
        ctx.quadraticCurveTo(bx, by, bx + 6, by);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = em.color;
        ctx.fillText(em.text, Math.round(em.x), Math.round(em.y + 2));
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }
  };
})();
