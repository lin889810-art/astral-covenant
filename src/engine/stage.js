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
    academy: 'art/bg/bg_academy.png',
    dorm: 'art/bg/bg_dorm_terrace.png'
  };
  Object.keys(BG_PATHS).forEach(function (k) { loadImg(BG_PATHS[k]); });
  const GRIMOIRE_ICO_PATH = 'art/icons/ico_grimoire.png';
  const CAPTURE_BOOK_SHEET = 'art/icons/grimoire_capture_sheet.png';
  loadImg(GRIMOIRE_ICO_PATH);
  loadImg(CAPTURE_BOOK_SHEET);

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

  let playerOffset = { x: 0, y: 0, scale: 1, flash: 0, alpha: 1 };
  let enemyOffset = { x: 0, y: 0, scale: 1, flash: 0, alpha: 1 };

  function spawnParticle(p) {
    if (particles.length > 260) particles.shift();
    particles.push(Object.assign({ life: 0.6, age: 0, ax: 0, ay: 0, size: 2, color: '#5ce6ff' }, p));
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

  function spawnFloatText(x, y, text, color, pxSize) {
    const jitterX = (Math.random() - 0.5) * 38;
    floatTexts.push({
      x: x + jitterX,
      y: y,
      vy: -58,
      text: String(text),
      color: color || '#ffffff',
      px: Math.max(2, Math.round(pxSize || 2)),
      age: 0,
      life: 0.78
    });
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

    if (cs) {
      const sheet = loadImg(cs.sheetPath);
      if (sheet && sheet.complete && sheet.naturalWidth > 0) {
        const fs = cs.entry.frameSize || 128;
        let frameIdx = 0;
        if (opts.walk && cs.entry.walkCount) {
          frameIdx = cs.entry.walkStart + (Math.floor(timeSec * (cs.entry.walkFps || 6.5)) % cs.entry.walkCount);
        } else if (opts.dorm && cs.entry.daycareSeq) {
          frameIdx = cs.entry.daycareSeq[Math.floor(timeSec * (cs.entry.daycareFps || 5)) % cs.entry.daycareSeq.length];
        } else if (cs.entry.idleSeq) {
          frameIdx = cs.entry.idleSeq[Math.floor(timeSec * (cs.entry.idleFps || 4.8)) % cs.entry.idleSeq.length];
        } else {
          frameIdx = Math.floor(timeSec * 4.5) % (cs.entry.frameCount || 1);
        }
        ctx.drawImage(sheet, frameIdx * fs, 0, fs, fs, -drawSz / 2, -drawSz / 2, drawSz, drawSz);
      } else {
        const st = loadImg(cs.staticPath);
        if (st && st.complete && st.naturalWidth > 0) ctx.drawImage(st, -drawSz / 2, -drawSz / 2, drawSz, drawSz);
      }
    } else {
      const crest = buildCrystalCrestCanvas(speciesId, isShiny);
      const bob = Math.sin(timeSec * 2.8 + speciesId) * 4;
      ctx.drawImage(crest, -drawSz / 2, -drawSz / 2 + bob, drawSz, drawSz);
    }

    if (opts.flash > 0) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.85, opts.flash) + ')';
      ctx.fillRect(-drawSz / 2, -drawSz / 2, drawSz, drawSz);
    }
    ctx.restore();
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

  function drawEnvironmentGrade(ctx, theme, dt) {
    if (theme === 'azure_sunset') {
      const g = ctx.createLinearGradient(0, 0, 0, LH);
      g.addColorStop(0, 'rgba(255, 138, 92, 0.24)');
      g.addColorStop(0.55, 'rgba(255, 198, 128, 0.12)');
      g.addColorStop(1, 'rgba(32, 18, 52, 0.20)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, LW, LH);
    } else if (theme === 'iron_storm') {
      // 保留清晰战舰堡垒背景，仅叠加轻雾与偶发远海闪电微闪
      ctx.fillStyle = 'rgba(14, 24, 44, 0.10)';
      ctx.fillRect(0, 0, LW, LH);
      lightningTimer -= (dt || 0.016);
      if (lightningTimer <= 0) {
        lightningAlpha = 0.22;
        lightningTimer = 4.5 + Math.random() * 6.5;
      }
      if (lightningAlpha > 0.005) {
        ctx.fillStyle = 'rgba(190, 235, 255,' + lightningAlpha.toFixed(3) + ')';
        ctx.fillRect(0, 0, LW, LH * 0.72);
        lightningAlpha = Math.max(0, lightningAlpha - (dt || 0.016) * 1.1);
      }
    } else if (theme === 'polar_ice') {
      ctx.fillStyle = 'rgba(92, 220, 255, 0.05)';
      ctx.fillRect(0, 0, LW, LH);
    }
    // 闪烁海浪/星尘微粒子
    for (let i = 0; i < ambientSeeds.length; i++) {
      const s = ambientSeeds[i];
      if (theme === 'sakura_isle') {
        const px = (s.x - timeSec * s.spd * 1.15) % LW;
        const py = (s.y + timeSec * s.spd * 0.65) % LH;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,190,220,0.82)' : 'rgba(255,228,242,0.68)';
        ctx.fillRect((px + LW) % LW, py, 3, 2);
      } else if (theme === 'iron_storm') {
        const px = (s.x - timeSec * 128) % LW;
        const py = (s.y + timeSec * 225) % LH;
        ctx.fillStyle = 'rgba(180,224,255,0.42)';
        ctx.fillRect((px + LW) % LW, py, 1, 7);
      } else if (theme === 'polar_ice') {
        const px = (s.x + Math.sin(timeSec + s.phase) * 14 - timeSec * 10) % LW;
        const py = (s.y + timeSec * (s.spd * 1.1)) % LH;
        ctx.fillStyle = 'rgba(225,250,255,0.82)';
        ctx.fillRect((px + LW) % LW, py, s.sz + 1, s.sz + 1);
      } else {
        const alpha = 0.25 + 0.45 * Math.sin(timeSec * 2.1 + s.phase);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(244,208,120,' + alpha + ')' : 'rgba(145,235,255,' + alpha + ')';
        ctx.fillRect((s.x + timeSec * 5) % LW, (s.y + Math.sin(timeSec + s.phase) * 5 + LH) % LH, s.sz, s.sz);
      }
    }
  }

  Astral.Stage = {
    resetOffsets: function () {
      playerOffset = { x: 0, y: 0, scale: 1, flash: 0, alpha: 1 };
      enemyOffset = { x: 0, y: 0, scale: 1, flash: 0, alpha: 1 };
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
    emitAttackFx: function (isPlayerAttacker, typeId, isCrit) {
      const an = this.getBattleAnchors();
      const sx = isPlayerAttacker ? (an.pX + 26) : (an.eX - 26);
      const sy = 234;
      const tx = isPlayerAttacker ? an.eX : an.pX;
      const ty = 228;
      const t = Astral.TYPES[typeId] || Astral.TYPES.normal;
      // 技能斩击光弧与命中冲击环
      effects.push({ kind: 'slash', sx: sx, sy: sy, tx: tx, ty: ty, color: isCrit ? '#ffd94a' : t.fx, age: 0, life: 0.26 });
      effects.push({ kind: 'ring', x: tx, y: ty + 6, r0: 8, r1: isCrit ? 62 : 44, color: isCrit ? '#ffd94a' : t.fx, age: 0, life: 0.34 });
      if (isCrit) {
        effects.push({ kind: 'starburst', x: tx, y: ty, r: 34, color: '#fff3bf', age: 0, life: 0.32 });
      }
      for (let i = 0; i < (isCrit ? 30 : 22); i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = (isCrit ? 58 : 42) + Math.random() * 78;
        spawnParticle({
          x: tx, y: ty, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 18,
          ay: 65, size: i % 3 === 0 ? 4 : 2,
          color: (isCrit && i % 2 === 0) ? '#ffd94a' : (i % 3 === 0 ? '#fff9db' : t.fx), life: 0.56
        });
      }
      if (isPlayerAttacker) {
        playerOffset.x = 34; enemyOffset.flash = 1.0; enemyOffset.x = 12;
      } else {
        enemyOffset.x = -34; playerOffset.flash = 1.0; playerOffset.x = -12;
      }
      shakeAmp = isCrit ? 6.2 : 4.2;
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
      // 直接记录原生 1280×720 物理像素坐标
      spawnFloatText((isEnemyTarget ? an.eX : an.pX) * 2, 410, text, color, pxSize || 2);
    },
    emitSendOutBurst: function (isPlayer, isShiny) {
      const an = this.getBattleAnchors();
      const cx = isPlayer ? an.pX : an.eX;
      for (let i = 0; i < (isShiny ? 32 : 18); i++) {
        const a = (Math.PI * 2 * i) / (isShiny ? 32 : 18);
        spawnParticle({
          x: cx, y: 242, vx: Math.cos(a) * 74, vy: Math.sin(a) * 48 - 22,
          ay: 45, size: isShiny ? 4 : 3, color: isShiny ? '#ffd966' : '#5ce6ff', life: 0.72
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

      // 回弹衰减
      playerOffset.x *= Math.pow(0.02, dt);
      playerOffset.flash = Math.max(0, playerOffset.flash - dt * 4.5);
      enemyOffset.x *= Math.pow(0.02, dt);
      enemyOffset.flash = Math.max(0, enemyOffset.flash - dt * 4.5);

      const rt = Astral.runtime;
      const ch = Astral.getChapterById(Astral.state.currentChapterId);
      const segTheme = (rt.currentNode && rt.currentNode.seg && rt.currentNode.seg.theme) || ch.theme || 'azure_harbor';
      const bg = loadImg(BG_PATHS[segTheme] || BG_PATHS.azure_harbor);

      if (bg && bg.complete && bg.naturalWidth > 0) {
        ctx.drawImage(bg, 0, 0, LW, LH);
      } else {
        ctx.fillStyle = '#0b1738'; ctx.fillRect(0, 0, LW, LH);
      }
      drawEnvironmentGrade(ctx, segTheme, dt);

      // 动态计算适应桌面宽屏/手机竖屏的战斗站位锚点
      const an = this.getBattleAnchors();
      const pX = an.pX;
      const eX = an.eX;
      const footY = an.footY;
      const spScale = an.spriteScale;

      // 巡航行走时主角少女微幅弹跳
      const travelBob = rt.phase === 'travel' ? Math.abs(Math.sin(timeSec * 6.5)) * -4 : Math.sin(timeSec * 2.2) * -1.5;

      // 绘制我方主战少女
      const pFighter = Astral.getDisplayFighter ? Astral.getDisplayFighter() : Astral.state.team[0];
      if (pFighter) {
        const ps = Astral.CUSTOM_SPRITES[pFighter.speciesId];
        const sz = Math.round((ps ? (ps.stageSize || 90) : 76) * spScale);
        drawMaidenOnStage(ctx, pFighter.speciesId, pFighter.isShiny, pX + playerOffset.x, footY + travelBob, sz, {
          showRing: true, ringDir: 1, flash: playerOffset.flash, walk: rt.phase === 'travel'
        });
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
      } else if (rt.phase === 'mystery' && rt.mysteryState) {
        const ms = rt.mysteryState;
        const dropY = ms.progress < 0.45 ? (40 + (ms.progress / 0.45) * (264 - 40)) : (264 - Math.abs(Math.sin((ms.progress - 0.45) * 14)) * 18 * (1 - ms.progress));
        // 天穹降落光柱
        const beamAlpha = Math.max(0, 0.36 * (1 - ms.progress * 0.75));
        const bgBeam = ctx.createLinearGradient(0, 0, 0, 290);
        bgBeam.addColorStop(0, 'rgba(244,208,120,0)');
        bgBeam.addColorStop(0.5, 'rgba(244,208,120,' + beamAlpha.toFixed(3) + ')');
        bgBeam.addColorStop(1, 'rgba(92,230,255,' + (beamAlpha * 0.85).toFixed(3) + ')');
        ctx.fillStyle = bgBeam;
        ctx.fillRect(298, 0, 44, 286);
        drawHexagram(ctx, 320, 278, 36, timeSec * 1.4, '#f4d078');
        drawGrimoire(ctx, 320, dropY, 0, '#f4d078');
      } else if (rt.enemy && rt.phase !== 'travel' && rt.phase !== 'center' && rt.phase !== 'wipeout') {
        const es = Astral.CUSTOM_SPRITES[rt.enemy.speciesId];
        const esz = Math.round((es ? (es.stageSize || 90) : 76) * spScale);
        const enterX = rt.phase === 'encounter' ? (1 - Math.min(1, rt.phaseTimer / 0.45)) * 120 : 0;
        drawMaidenOnStage(ctx, rt.enemy.speciesId, rt.enemy.isShiny, eX + enemyOffset.x + enterX, footY, esz, {
          showRing: true, ringDir: -1, flash: enemyOffset.flash, flipX: true
        });
      }

      // 技能光弧、扩散冲击环与暴击星爆
      for (let i = effects.length - 1; i >= 0; i--) {
        const ef = effects[i];
        ef.age += dt;
        if (ef.age >= ef.life) { effects.splice(i, 1); continue; }
        const p = ef.age / ef.life;
        ctx.save();
        ctx.globalAlpha = 1 - p;
        if (ef.kind === 'slash') {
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
          const r = ef.r0 + (ef.r1 - ef.r0) * (1 - Math.pow(1 - p, 2));
          ctx.strokeStyle = ef.color;
          ctx.lineWidth = Math.max(1, 3.5 * (1 - p));
          ctx.beginPath();
          ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2);
          ctx.stroke();
        } else if (ef.kind === 'starburst') {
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
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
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
        ft.y += ft.vy * dt;
        ft.vy *= Math.pow(0.08, dt);
        const alpha = ft.age > ft.life * 0.62 ? (1 - (ft.age - ft.life * 0.62) / (ft.life * 0.38)) : 1;
        ctx.globalAlpha = Math.max(0, alpha);
        if (/^[0-9+-]+$/.test(ft.text)) {
          drawPixelNumber(ctx, ft.text, ft.x, ft.y, ft.px, ft.color);
        }
      }
      ctx.globalAlpha = 1;
      ctx.restore();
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
      drawMaidenOnStage(ctx, 1, false, 185, 290, 74, { showRing: true });
      drawMaidenOnStage(ctx, 4, false, 320, 290, 74, { showRing: true });
      drawMaidenOnStage(ctx, 7, false, 455, 290, 74, { showRing: true });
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
        const m = Astral.findOwnedByUid(a.uid);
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
