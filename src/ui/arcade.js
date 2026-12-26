// ============================================================================
// 《星海契约 · ASTRAL COVENANT》常驻活动：星海游戏厅
// 玩法闭环：花费星币玩老虎机赢取游戏币 -> 用游戏币玩物理弹珠台或直接兑换景品
// ============================================================================
(function () {
  const Astral = (window.Astral = window.Astral || {});

  const BASE_SPIN_COST = 800;
  const SLOT_MULTS = [1, 5, 10];
  const PACHINKO_STAKES = [10, 25, 50, 100];

  // 校准后的弹珠台彩池倍率（中心发射区实测期望回报 ≈ 94.9%，刺激且不崩坏经济）
  const PACHINKO_POCKETS = [
    { mult: 2.0, label: '2×',   color: '#ffd966', bg: 'rgba(128, 86, 16, 0.78)' },
    { mult: 1.2, label: '1.2×', color: '#ff85b3', bg: 'rgba(108, 30, 68, 0.72)' },
    { mult: 0.5, label: '0.5×', color: '#7eeeff', bg: 'rgba(20, 74, 108, 0.72)' },
    { mult: 0.2, label: '0.2×', color: '#8f9cc2', bg: 'rgba(26, 34, 58, 0.78)' },
    { mult: 0.5, label: '0.5×', color: '#7eeeff', bg: 'rgba(20, 74, 108, 0.72)' },
    { mult: 1.2, label: '1.2×', color: '#ff85b3', bg: 'rgba(108, 30, 68, 0.72)' },
    { mult: 2.0, label: '2×',   color: '#ffd966', bg: 'rgba(128, 86, 16, 0.78)' }
  ];

  // 老虎机 7 种符号
  const SLOT_SYMBOLS = [
    { id: 'seven',      name: '星辉 7',    kind: 'img',    weight: 5,  payout3: 220, isChar: false, isHigh: true,  src: 'art/icons/ico_slot_7.png' },
    { id: 'bar',        name: 'STAR BAR',  kind: 'img',    weight: 7,  payout3: 80,  isChar: false, isHigh: true,  src: 'art/icons/ico_slot_bar.png' },
    { id: 'laffey',     name: '拉菲',      kind: 'img',    weight: 10, payout3: 36,  isChar: true,  isHigh: true, src: 'art/sprites/laffey_d.png' },
    { id: 'javelin',    name: '标枪',      kind: 'img',    weight: 12, payout3: 26,  isChar: true,  isHigh: true, src: 'art/sprites/javelin.png' },
    { id: 'ayanami',    name: '绫波',      kind: 'img',    weight: 13, payout3: 20,  isChar: true,  isHigh: false, src: 'art/sprites/ayanami.png' },
    { id: 'enterprise', name: '企业',      kind: 'img',    weight: 14, payout3: 16,  isChar: true,  isHigh: false, src: 'art/sprites/enterprise.png' },
    { id: 'elixir',     name: '星辉露珠',  kind: 'img',    weight: 18, payout3: 12,  isChar: false, isHigh: false, src: 'art/icons/ico_elixir_s.png' }
  ];
  const SYMBOL_MAP = {};
  let TOTAL_SYM_WEIGHT = 0;
  SLOT_SYMBOLS.forEach(function (s) {
    SYMBOL_MAP[s.id] = s;
    TOTAL_SYM_WEIGHT += s.weight;
  });

  // 5 条中奖线（[row, col] 坐标，0=上 1=中 2=下）
  const PAYLINES = [
    { num: 1, color: '#f4d078', cells: [[1, 0], [1, 1], [1, 2]] },
    { num: 2, color: '#5ce6ff', cells: [[0, 0], [0, 1], [0, 2]] },
    { num: 3, color: '#ff85b3', cells: [[2, 0], [2, 1], [2, 2]] },
    { num: 4, color: '#5ce085', cells: [[0, 0], [1, 1], [2, 2]] },
    { num: 5, color: '#c48aff', cells: [[2, 0], [1, 1], [0, 2]] }
  ];

  // 景品兑换目录
  const PRIZE_SHOP = [
    {
      id: 'pz_elixir_s5', name: '星辉露珠 S ×5', tag: '补给', cost: 30,
      icon: 'art/icons/ico_elixir_s.png', desc: '立即获得 5 瓶星辉露珠 S',
      grant: function () { Astral.state.elixirs.elixir_s = (Astral.state.elixirs.elixir_s || 0) + 5; return '获得 星辉露珠 S ×5'; }
    },
    {
      id: 'pz_elixir_m3', name: '星辉结晶 L ×3', tag: '补给', cost: 120,
      icon: 'art/icons/ico_elixir_m.png', desc: '立即获得 3 颗星辉结晶 L',
      grant: function () { Astral.state.elixirs.elixir_m = (Astral.state.elixirs.elixir_m || 0) + 3; return '获得 星辉结晶 L ×3'; }
    },
    {
      id: 'pz_elixir_l2', name: '星穹圣露 XL ×2', tag: '稀有', cost: 220,
      icon: 'art/icons/ico_elixir_l.png', desc: '立即获得 2 瓶星穹圣露 XL',
      grant: function () { Astral.state.elixirs.elixir_l = (Astral.state.elixirs.elixir_l || 0) + 2; return '获得 星穹圣露 XL ×2'; }
    },
    {
      id: 'pz_sweet_box', name: '星海茶点礼盒', tag: '礼盒', cost: 90,
      icon: 'art/icons/ico_sweet_2.png', desc: '全部 5 种增益茶点各 ×1',
      grant: function () {
        Object.keys(Astral.BUFF_SWEETS || {}).forEach(function (k) {
          Astral.state.sweets[k] = (Astral.state.sweets[k] || 0) + 1;
        });
        return '获得 全套星海茶点 ×1';
      }
    },
    {
      id: 'pz_nectar_3', name: '绯红蜜露 ×3', tag: '契约', cost: 95,
      icon: 'art/icons/ico_sweet_1.png', desc: '30分钟 · 契约收服率 ×1.3',
      grant: function () { Astral.state.sweets.nectar = (Astral.state.sweets.nectar || 0) + 3; return '获得 绯红蜜露 ×3'; }
    },
    {
      id: 'pz_macaron_3', name: '星辉气泡饮 ×3', tag: '闪光', cost: 110,
      icon: 'art/icons/ico_sweet_5.png', desc: '30分钟 · 星辉闪光遭遇率 ×2.5',
      grant: function () { Astral.state.sweets.macaron = (Astral.state.sweets.macaron || 0) + 3; return '获得 星辉气泡饮 ×3'; }
    },
    {
      id: 'pz_coins_30k', name: '星币礼袋 +30,000', tag: '财富', cost: 180,
      icon: 'art/icons/ico_starcoin.png', desc: '直接兑回 30,000 星币',
      grant: function () { Astral.state.coins = (Astral.state.coins || 0) + 30000; return '获得 +30,000 星币'; }
    },
    {
      id: 'pz_z23', name: '史诗契约 · Z23', tag: '契约', cost: 320, isRare: true,
      icon: 'art/sprites/z23.png', desc: 'Lv.15 史诗少女 Z23 契约',
      grant: function () {
        const r = Astral.tryCaptureAndAdd(10, 15, false, false);
        return r.added ? '已缔结 Z23 契约！' : ('Z23 已转化为同家族 +' + r.convertedExp + ' 经验');
      }
    },
    {
      id: 'pz_enterprise', name: '传奇契约 · 企业', tag: '传奇', cost: 680, isRare: true,
      icon: 'art/sprites/enterprise.png', desc: 'Lv.25 传奇少女 企业 契约',
      grant: function () {
        const r = Astral.tryCaptureAndAdd(146, 25, false, false);
        return r.added ? '已缔结 企业 契约！' : ('企业 已转化为同家族 +' + r.convertedExp + ' 经验');
      }
    },
    {
      id: 'pz_laffey_shiny', name: '★星辉闪光 · 拉菲', tag: '限定', cost: 1500, isShiny: true,
      icon: 'art/sprites/laffey_d_shiny.png', desc: 'Lv.20 ★星辉闪光 拉菲',
      grant: function () {
        const r = Astral.tryCaptureAndAdd(1, 20, true, false);
        return r.added ? '★ 已缔结 星辉闪光·拉菲 契约！' : ('★拉菲 已转化为同家族 +' + r.convertedExp + ' 经验');
      }
    }
  ];

  // 运行态
  const st = {
    tab: 'slot',         // slot | pachinko | shop
    sideTab: 'rewards',  // rewards | stats
    multIdx: 0,
    stakeIdx: 1,

    // 老虎机流畅滚轴状态
    spinning: false,
    autoSpin: false,
    autoSpinTimer: null,
    slotRaf: null,
    slotStartMs: 0,
    slotLastMs: 0,
    slotStopTimes: [560, 960, 1380],
    slotFinalReels: null,
    slotReachCol2: false,
    reelState: [
      { mode: 'idle', y: 0, bounceAt: 0 },
      { mode: 'idle', y: 0, bounceAt: 0 },
      { mode: 'idle', y: 0, bounceAt: 0 }
    ],
    reelStrips: [[], [], []],
    reels: [
      ['laffey', 'bar', 'enterprise'],
      ['javelin', 'seven', 'laffey'],
      ['ayanami', 'elixir', 'javelin']
    ],
    winningCells: {},
    winningLines: [],
    lastSlotWinText: '',
    lastSlotWinTone: '',
    celebrate: false,
    celebrateTimer: null,
    leverPulled: false,

    // 弹珠台 Hi-DPI 物理状态
    autoDrop: false,
    autoDropTimer: null,
    pkRaf: null,
    pkLastMs: 0,
    pkTime: 0,
    pkAimX: 210,
    pkAimDir: 1,
    pkReleaseFlash: 0,
    pkShake: 0,
    pkBalls: [],
    pkParticles: [],
    pkRings: [],
    pkPillars: [],
    pkFloats: [],
    pkStars: [],
    pkPocketFlash: [0, 0, 0, 0, 0, 0, 0],
    pkPegs: [],
    pkBumpers: []
  };

  function ensureArcadeState() {
    if (typeof Astral.state.arcadeTokens !== 'number' || isNaN(Astral.state.arcadeTokens)) {
      Astral.state.arcadeTokens = 0;
    }
    if (!Astral.state.arcadeStats || typeof Astral.state.arcadeStats !== 'object') {
      Astral.state.arcadeStats = {
        slotSpins: 0, slotSpentCoins: 0, slotWonTokens: 0, slotJackpots: 0,
        pachinkoDrops: 0, pachinkoSpentTokens: 0, pachinkoWonTokens: 0, pachinkoBestHit: 0
      };
    }
    return Astral.state.arcadeStats;
  }

  function pickWeightedSymbol() {
    let r = Math.random() * TOTAL_SYM_WEIGHT;
    for (let i = 0; i < SLOT_SYMBOLS.length; i++) {
      r -= SLOT_SYMBOLS[i].weight;
      if (r <= 0) return SLOT_SYMBOLS[i].id;
    }
    return 'elixir';
  }

  function renderSymbolHtml(symId, extraCls) {
    const s = SYMBOL_MAP[symId] || SLOT_SYMBOLS[SLOT_SYMBOLS.length - 1];
    if (s.kind === 'seven') {
      return '<div class="arc-sym arc-sym-seven ' + (extraCls || '') + '"><span>7</span></div>';
    }
    if (s.kind === 'bar') {
      return '<div class="arc-sym arc-sym-bar ' + (extraCls || '') + '"><span>STAR</span></div>';
    }
    return '<div class="arc-sym arc-sym-img ' + (extraCls || '') + '"><img src="' + s.src + '" alt="' + s.name + '" /></div>';
  }

  function buildPaylineSvg(lines) {
    if (!lines || !lines.length) return '';
    const pos = function (rc) { return [rc[1] * 100 + 50, rc[0] * 100 + 50]; };
    return '<svg class="arc-payline-svg" viewBox="0 0 300 300" preserveAspectRatio="none">' +
      lines.map(function (ln, idx) {
        const pts = ln.cells.map(function (rc) {
          const p = pos(rc);
          return p[0] + ',' + p[1];
        }).join(' ');
        return '<polyline class="arc-payline-stroke" pathLength="1" style="--ln-delay:' + (idx * 0.08) + 's;stroke:' + ln.color + ';" points="' + pts + '" fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />';
      }).join('') +
    '</svg>';
  }

  function buildBulbRowHtml(count, cls) {
    let out = '<div class="arc-bulb-row ' + (cls || '') + '">';
    for (let i = 0; i < count; i++) {
      out += '<i class="arc-bulb" style="--bi:' + i + ';"></i>';
    }
    return out + '</div>';
  }

  function stopAutoSpin() {
    st.autoSpin = false;
    if (st.autoSpinTimer) { clearTimeout(st.autoSpinTimer); st.autoSpinTimer = null; }
  }

  function stopSlotAnim() {
    if (st.slotRaf) { cancelAnimationFrame(st.slotRaf); st.slotRaf = null; }
    if (st.celebrateTimer) { clearTimeout(st.celebrateTimer); st.celebrateTimer = null; }
    st.celebrate = false;
    st.spinning = false;
    st.slotReachCol2 = false;
    for (let c = 0; c < 3; c++) st.reelState[c] = { mode: 'idle', y: 0, bounceAt: 0 };
  }

  function stopAutoDrop() {
    st.autoDrop = false;
    if (st.autoDropTimer) { clearInterval(st.autoDropTimer); st.autoDropTimer = null; }
  }

  function stopPachinkoLoop(refundInFlight) {
    stopAutoDrop();
    if (st.pkRaf) { cancelAnimationFrame(st.pkRaf); st.pkRaf = null; }
    if (refundInFlight && st.pkBalls.length > 0) {
      let refund = 0;
      st.pkBalls.forEach(function (b) { refund += (b.stake || 0); });
      if (refund > 0) {
        Astral.state.arcadeTokens = (Astral.state.arcadeTokens || 0) + refund;
        const as = ensureArcadeState();
        as.pachinkoSpentTokens = Math.max(0, (as.pachinkoSpentTokens || 0) - refund);
        as.pachinkoDrops = Math.max(0, (as.pachinkoDrops || 0) - st.pkBalls.length);
        Astral.saveGame();
        if (Astral.toast) Astral.toast('已退回在途弹珠 ' + refund + ' 游戏币', 'info');
      }
      st.pkBalls = [];
    }
    st.pkParticles = [];
    st.pkRings = [];
    st.pkPillars = [];
    st.pkFloats = [];
    st.pkShake = 0;
  }

  function pulseBalancePill(elId) {
    const el = document.getElementById(elId);
    if (!el || !el.parentElement) return;
    el.parentElement.classList.remove('is-bump');
    void el.parentElement.offsetWidth;
    el.parentElement.classList.add('is-bump');
  }

  function updateBalancesInDom(bumpedTokens) {
    const coins = (Astral.state.coins || 0).toLocaleString();
    const tokens = (Astral.state.arcadeTokens || 0).toLocaleString();
    const elTopTok = document.getElementById('arc-top-tokens');
    const elTopCoin = document.getElementById('arc-top-coins');
    const elCabCoin = document.getElementById('arc-cab-coins');
    const elCabTok = document.getElementById('arc-cab-tokens');
    if (elTopTok) elTopTok.textContent = tokens;
    if (elTopCoin) elTopCoin.textContent = coins;
    if (elCabCoin) elCabCoin.textContent = coins;
    if (elCabTok) elCabTok.textContent = tokens;
    if (bumpedTokens) {
      pulseBalancePill('arc-top-tokens');
      pulseBalancePill('arc-cab-tokens');
    }
  }

  // ---------------- 老虎机计算与丝滑滚轴动画 ----------------
  function evaluateSlotResult(reels, mult) {
    let totalWin = 0;
    const winCells = {};
    const winLines = [];
    let hasJackpot = false;

    PAYLINES.forEach(function (ln) {
      const a = reels[ln.cells[0][1]][ln.cells[0][0]];
      const b = reels[ln.cells[1][1]][ln.cells[1][0]];
      const c = reels[ln.cells[2][1]][ln.cells[2][0]];
      let lineBase = 0;
      let hitCells = [];

      if (a === b && b === c) {
        lineBase = (SYMBOL_MAP[a] && SYMBOL_MAP[a].payout3) || 8;
        hitCells = ln.cells;
        if (a === 'seven' || a === 'bar') hasJackpot = true;
      } else if (a === 'elixir' && b === 'elixir') {
        lineBase = 4;
        hitCells = [ln.cells[0], ln.cells[1]];
      } else if (a === b && SYMBOL_MAP[a] && SYMBOL_MAP[a].isChar) {
        lineBase = 2;
        hitCells = [ln.cells[0], ln.cells[1]];
      }

      if (lineBase > 0) {
        totalWin += lineBase * mult;
        winLines.push(ln);
        hitCells.forEach(function (rc) { winCells[rc[0] + '_' + rc[1]] = true; });
      }
    });

    return { totalWin: totalWin, winCells: winCells, winLines: winLines, hasJackpot: hasJackpot };
  }

  function hasReachAnticipation(reels) {
    for (let i = 0; i < PAYLINES.length; i++) {
      const ln = PAYLINES[i];
      const a = reels[ln.cells[0][1]][ln.cells[0][0]];
      const b = reels[ln.cells[1][1]][ln.cells[1][0]];
      if (a === b && SYMBOL_MAP[a] && SYMBOL_MAP[a].isHigh) return true;
    }
    return false;
  }

  function spawnSlotConfetti(count, isJackpot) {
    const layer = document.getElementById('arc-confetti-layer');
    if (!layer) return;
    layer.innerHTML = '';
    const palette = isJackpot
      ? ['#ffd966', '#fff2b2', '#ff85b3', '#7eeeff', '#5ce085']
      : ['#ffd966', '#7eeeff', '#ff85b3'];
    for (let i = 0; i < count; i++) {
      const p = document.createElement('i');
      p.className = 'arc-confetti-bit';
      const left = 10 + Math.random() * 80;
      const drift = (Math.random() - 0.5) * 140;
      const dur = 0.85 + Math.random() * 0.55;
      const delay = Math.random() * 0.16;
      p.style.left = left.toFixed(1) + '%';
      p.style.background = palette[i % palette.length];
      p.style.setProperty('--cx', drift.toFixed(0) + 'px');
      p.style.animationDuration = dur.toFixed(2) + 's';
      p.style.animationDelay = delay.toFixed(2) + 's';
      layer.appendChild(p);
    }
  }

  function spawnSlotFloatWin(text, isJackpot) {
    const wrap = document.getElementById('arc-float-wrap');
    if (!wrap) return;
    wrap.innerHTML = '<div class="arc-slot-float-win' + (isJackpot ? ' is-jackpot' : '') + '">' + text + '</div>';
  }

  function buildReelTrackHtml(symList, col, markWins) {
    return symList.map(function (symId, rIdx) {
      const isWin = markWins && rIdx < 3 && !!st.winningCells[rIdx + '_' + col];
      return '<div class="arc-reel-slot' + (isWin ? ' is-win' : '') + '">' + renderSymbolHtml(symId) + '</div>';
    }).join('');
  }

  function renderStaticReels() {
    for (let col = 0; col < 3; col++) {
      const colEl = document.getElementById('arc-reel-col-' + col);
      const trackEl = document.getElementById('arc-reel-track-' + col);
      if (!colEl || !trackEl) continue;
      colEl.classList.remove('is-spinning', 'is-reach');
      trackEl.style.transform = 'translate3d(0,0,0)';
      trackEl.innerHTML = buildReelTrackHtml(st.reels[col], col, !st.spinning);
    }
    const svgWrap = document.getElementById('arc-payline-wrap');
    if (svgWrap) svgWrap.innerHTML = st.spinning ? '' : buildPaylineSvg(st.winningLines);
  }

  function finishSlotSpin(mult) {
    st.slotRaf = null;
    st.spinning = false;
    st.slotReachCol2 = false;
    const as = ensureArcadeState();
    const res = evaluateSlotResult(st.reels, mult);
    st.winningCells = res.winCells;
    st.winningLines = res.winLines;

    const cab = document.getElementById('arc-cabinet');
    if (cab) cab.classList.remove('is-reach');

    let milestoneBonus = 0;
    if (as.slotSpins > 0 && as.slotSpins % 10 === 0) {
      milestoneBonus = 20;
      Astral.state.arcadeTokens = (Astral.state.arcadeTokens || 0) + milestoneBonus;
      as.slotWonTokens += milestoneBonus;
    }

    if (res.totalWin > 0 || milestoneBonus > 0) {
      Astral.state.arcadeTokens = (Astral.state.arcadeTokens || 0) + res.totalWin;
      as.slotWonTokens += res.totalWin;
      if (res.hasJackpot) as.slotJackpots += 1;
      const bonusNote = milestoneBonus > 0 ? ('（10抽里程碑 +' + milestoneBonus + '币）') : '';
      st.lastSlotWinText = (res.totalWin > 0
        ? ((res.hasJackpot ? 'JACKPOT! +' : '中奖! +') + res.totalWin.toLocaleString() + ' 游戏币')
        : '里程碑达成！') + bonusNote;
      st.lastSlotWinTone = res.hasJackpot ? 'is-jackpot' : 'is-win';
      st.celebrate = res.totalWin > 0;
      if (cab && res.totalWin > 0) cab.classList.add('is-celebrate');
      if (res.totalWin > 0) spawnSlotFloatWin('+' + res.totalWin.toLocaleString() + ' 游戏币', res.hasJackpot);
      if (res.hasJackpot || res.totalWin >= 30 * mult) {
        spawnSlotConfetti(res.hasJackpot ? 38 : 20, res.hasJackpot);
      }
      if (milestoneBonus > 0 && Astral.toast) Astral.toast('✦ 10抽里程碑奖励：额外获赠 +' + milestoneBonus + ' 游戏币！', 'ok');
      else if (res.hasJackpot && Astral.toast) Astral.toast('✦ 大奖降临！赢得 ' + res.totalWin + ' 游戏币', 'ok');
      if (st.celebrateTimer) clearTimeout(st.celebrateTimer);
      st.celebrateTimer = setTimeout(function () {
        st.celebrate = false;
        const cEl = document.getElementById('arc-cabinet');
        if (cEl) cEl.classList.remove('is-celebrate');
      }, res.hasJackpot ? 2200 : 1200);
    } else {
      st.lastSlotWinText = '差一点，再试一次';
      st.lastSlotWinTone = 'is-miss';
    }

    Astral.saveGame();
    renderStaticReels();
    updateBalancesInDom(res.totalWin > 0);

    // 同步高亮命中的连线编号
    const hitNums = {};
    st.winningLines.forEach(function (l) { hitNums[l.num] = true; });
    document.querySelectorAll('.arc-line-num').forEach(function (el) {
      const num = parseInt(el.textContent, 10);
      el.classList.toggle('is-hit', !!hitNums[num]);
    });

    const wb = document.getElementById('arc-slot-winbar');
    if (wb) {
      wb.className = 'arc-winbar ' + st.lastSlotWinTone;
      wb.textContent = st.lastSlotWinText;
    }
    const spinBtn = document.getElementById('arc-btn-spin');
    if (spinBtn) spinBtn.disabled = false;
    renderSidebar();

    if (st.autoSpin && st.tab === 'slot') {
      st.autoSpinTimer = setTimeout(function () {
        if (st.autoSpin && st.tab === 'slot') spinSlot();
      }, res.hasJackpot ? 1350 : (res.totalWin > 0 ? 860 : 420));
    }
  }

  function tickSlotReels(ts) {
    if (!st.spinning || st.tab !== 'slot') { st.slotRaf = null; return; }
    if (!st.slotStartMs) { st.slotStartMs = ts; st.slotLastMs = ts; }
    const elapsed = ts - st.slotStartMs;
    const dt = Math.min(0.05, (ts - st.slotLastMs) / 1000);
    st.slotLastMs = ts;

    // 预计算每个转轮窗口中单格精确像素高度（适配任意桌面/移动端尺寸）
    let allStopped = true;
    for (let col = 0; col < 3; col++) {
      const colEl = document.getElementById('arc-reel-col-' + col);
      const trackEl = document.getElementById('arc-reel-track-' + col);
      if (!colEl || !trackEl) continue;

      const cellH = Math.max(40, colEl.clientHeight / 3);
      const rs = st.reelState[col];

      if (rs.mode === 'spin') {
        allStopped = false;
        const speedMult = (col === 2 && st.slotReachCol2) ? 1.25 : 1.0;
        const speedPx = cellH * 14 * speedMult;
        rs.y -= speedPx * dt;
        const loopH = cellH * 3;
        if (rs.y <= -loopH) rs.y += loopH;
        trackEl.style.transform = 'translate3d(0,' + rs.y.toFixed(1) + 'px,0)';

        if (elapsed >= st.slotStopTimes[col]) {
          // 停轮切换为最终 3 格，并做一次短促弹簧回弹（先下沉 12% 再弹回 0）
          st.reels[col] = st.slotFinalReels[col];
          rs.mode = 'bounce';
          rs.bounceAt = ts;
          colEl.classList.remove('is-spinning', 'is-reach');
          trackEl.innerHTML = buildReelTrackHtml(st.reels[col], col, false);
          if (col === 0) {
            st.leverPulled = false;
            const lv = document.getElementById('arc-lever');
            if (lv) lv.classList.remove('is-pulled');
          }
          if (col === 1 && hasReachAnticipation(st.slotFinalReels)) {
            st.slotReachCol2 = true;
            st.slotStopTimes[2] = Math.max(st.slotStopTimes[2], elapsed + 620);
            const col2 = document.getElementById('arc-reel-col-2');
            if (col2) col2.classList.add('is-reach');
            const cab = document.getElementById('arc-cabinet');
            if (cab) cab.classList.add('is-reach');
            const wb = document.getElementById('arc-slot-winbar');
            if (wb) { wb.className = 'arc-winbar is-reach'; wb.textContent = '✦ 高能听牌！等待第三列停轮…'; }
          }
        }
      } else if (rs.mode === 'bounce') {
        const bp = Math.min(1, (ts - rs.bounceAt) / 210);
        // 阻尼过冲回弹曲线
        const offset = Math.sin(bp * Math.PI) * cellH * 0.16 * (1 - bp * 0.35);
        trackEl.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
        if (bp >= 1) {
          rs.mode = 'done';
          trackEl.style.transform = 'translate3d(0,0,0)';
        } else {
          allStopped = false;
        }
      }
    }

    if (allStopped) {
      finishSlotSpin(SLOT_MULTS[st.multIdx] || 1);
      return;
    }
    st.slotRaf = requestAnimationFrame(tickSlotReels);
  }

  function spinSlot() {
    if (st.spinning || st.tab !== 'slot') return;
    const mult = SLOT_MULTS[st.multIdx] || 1;
    const cost = BASE_SPIN_COST * mult;
    if ((Astral.state.coins || 0) < cost) {
      stopAutoSpin();
      renderArcade();
      if (Astral.toast) Astral.toast('星币不足，需要 ' + cost.toLocaleString() + ' 星币', 'warn');
      return;
    }

    const as = ensureArcadeState();
    Astral.state.coins -= cost;
    as.slotSpins += 1;
    as.slotSpentCoins += cost;
    Astral.saveGame();
    if (Astral.refreshHud) Astral.refreshHud();

    st.spinning = true;
    st.celebrate = false;
    st.slotReachCol2 = false;
    st.winningCells = {};
    st.winningLines = [];
    st.lastSlotWinText = '';
    st.lastSlotWinTone = '';
    st.leverPulled = true;
    st.slotStartMs = 0;
    st.slotLastMs = 0;
    st.slotStopTimes = [540, 960, 1380];
    st.slotFinalReels = [0, 1, 2].map(function () {
      return [pickWeightedSymbol(), pickWeightedSymbol(), pickWeightedSymbol()];
    });

    const cab = document.getElementById('arc-cabinet');
    if (cab) cab.classList.remove('is-celebrate', 'is-reach');
    const floatWrap = document.getElementById('arc-float-wrap');
    if (floatWrap) floatWrap.innerHTML = '';
    const confLayer = document.getElementById('arc-confetti-layer');
    if (confLayer) confLayer.innerHTML = '';
    const svgWrap = document.getElementById('arc-payline-wrap');
    if (svgWrap) svgWrap.innerHTML = '';
    document.querySelectorAll('.arc-line-num').forEach(function (el) { el.classList.remove('is-hit'); });

    const lever = document.getElementById('arc-lever');
    if (lever) lever.classList.add('is-pulled');
    const wb = document.getElementById('arc-slot-winbar');
    if (wb) { wb.className = 'arc-winbar'; wb.textContent = '星轮高速转动中…'; }
    const btn = document.getElementById('arc-btn-spin');
    if (btn) btn.disabled = true;
    updateBalancesInDom(false);

    // 为每列构建 6 格无缝循环滚动条带（前3与后3首尾一致，无缝高速滚动）
    for (let col = 0; col < 3; col++) {
      const base3 = [pickWeightedSymbol(), pickWeightedSymbol(), pickWeightedSymbol()];
      st.reelStrips[col] = base3.concat(base3);
      st.reelState[col] = { mode: 'spin', y: 0, bounceAt: 0 };
      const colEl = document.getElementById('arc-reel-col-' + col);
      const trackEl = document.getElementById('arc-reel-track-' + col);
      if (colEl && trackEl) {
        colEl.classList.add('is-spinning');
        colEl.classList.remove('is-reach');
        trackEl.innerHTML = buildReelTrackHtml(st.reelStrips[col], col, false);
        trackEl.style.transform = 'translate3d(0,0,0)';
      }
    }

    if (st.slotRaf) cancelAnimationFrame(st.slotRaf);
    st.slotRaf = requestAnimationFrame(tickSlotReels);
  }

  // ---------------- 弹珠台 Hi-DPI 物理引擎与特效 ----------------
  const PK_W = 420;
  const PK_H = 440;
  const PK_DPR = 2; // 内部 840×880 物理画布，确保高分屏锐利发光
  const PK_WALL_L = 18;
  const PK_WALL_R = PK_W - 18;
  const PK_POCKET_Y = PK_H - 46;
  const pkBgImg = new Image();
  pkBgImg.src = 'art/bg/bg_arcade_pachinko.png';

  function buildPachinkoBoard() {
    st.pkPegs = [];
    const rows = 9;
    const startY = 82;
    const stepY = 31;
    const stepX = 46;
    for (let r = 0; r < rows; r++) {
      const odd = r % 2 === 1;
      const cols = odd ? 8 : 7;
      const totalW = (cols - 1) * stepX;
      const startX = (PK_W - totalW) / 2;
      for (let c = 0; c < cols; c++) {
        const px = startX + c * stepX;
        const py = startY + r * stepY;
        if ((r === 3 && (c === 1 || c === 6)) || (r === 5 && c === 3)) continue;
        st.pkPegs.push({ x: px, y: py, r: 4.5, flash: 0 });
      }
    }
    st.pkBumpers = [
      { id: 0, x: 112, y: 175, r: 14, flash: 0 },
      { id: 1, x: PK_W - 112, y: 175, r: 14, flash: 0 },
      { id: 2, x: PK_W / 2, y: 237, r: 15, flash: 0 }
    ];
    st.pkStars = [];
    for (let i = 0; i < 36; i++) {
      st.pkStars.push({
        x: PK_WALL_L + 10 + Math.random() * (PK_WALL_R - PK_WALL_L - 20),
        y: 12 + Math.random() * (PK_POCKET_Y - 24),
        s: Math.random() < 0.3 ? 2 : 1,
        ph: Math.random() * Math.PI * 2,
        spd: 1.5 + Math.random() * 2.5
      });
    }
  }

  function dropPachinkoBall(customX) {
    if (st.tab !== 'pachinko') return;
    if (st.pkBalls.length >= 8) return;
    const stake = PACHINKO_STAKES[st.stakeIdx] || 25;
    if ((Astral.state.arcadeTokens || 0) < stake) {
      stopAutoDrop();
      const autoBtn = document.getElementById('arc-btn-autodrop');
      if (autoBtn) autoBtn.classList.remove('is-on');
      if (Astral.toast) Astral.toast('游戏币不足，可先前往老虎机赢取游戏币', 'warn');
      return;
    }
    const as = ensureArcadeState();
    Astral.state.arcadeTokens -= stake;
    as.pachinkoDrops += 1;
    as.pachinkoSpentTokens += stake;
    Astral.saveGame();
    updateBalancesInDom(false);

    const rawX = typeof customX === 'number' ? customX : st.pkAimX;
    const x = Math.max(135, Math.min(285, rawX));
    st.pkReleaseFlash = 1;
    st.pkBalls.push({
      x: x,
      y: 34,
      vx: (Math.random() - 0.5) * 32,
      vy: 20,
      r: 7.5,
      stake: stake,
      stall: 0,
      hitBumpers: {},
      trail: [{ x: x, y: 34 }],
      color: stake >= 100 ? '#ffd966' : (stake >= 50 ? '#ff85b3' : '#7eeeff')
    });
    spawnPkParticles(x, 38, '#fff2b2', 6);
    renderSidebar();
  }

  function spawnPkParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 42 + Math.random() * 76;
      st.pkParticles.push({
        x: x, y: y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        life: 0.36 + Math.random() * 0.18, age: 0, color: color, size: i % 2 === 0 ? 3 : 2
      });
    }
  }

  function spawnPkRing(x, y, r0, r1, color, life) {
    st.pkRings.push({ x: x, y: y, r0: r0, r1: r1, color: color, age: 0, life: life || 0.34 });
  }

  function tickPachinko(ts) {
    if (st.tab !== 'pachinko') { st.pkRaf = null; return; }
    const canvas = document.getElementById('arc-pachinko-canvas');
    if (!canvas) { st.pkRaf = null; return; }
    const ctx = canvas.getContext('2d');
    if (!st.pkLastMs) st.pkLastMs = ts;
    const dt = Math.min(0.032, (ts - st.pkLastMs) / 1000);
    st.pkLastMs = ts;
    st.pkTime += dt;

    // 顶部发射器在中心发射区 [135..285] 摆动
    st.pkAimX += st.pkAimDir * 96 * dt;
    if (st.pkAimX > 285) { st.pkAimX = 285; st.pkAimDir = -1; }
    if (st.pkAimX < 135) { st.pkAimX = 135; st.pkAimDir = 1; }
    st.pkReleaseFlash = Math.max(0, st.pkReleaseFlash - dt * 5);
    st.pkShake = Math.max(0, st.pkShake - dt * 16);

    st.pkPegs.forEach(function (p) { p.flash = Math.max(0, p.flash - dt * 4); });
    st.pkBumpers.forEach(function (b) { b.flash = Math.max(0, b.flash - dt * 3.0); });
    for (let i = 0; i < st.pkPocketFlash.length; i++) {
      st.pkPocketFlash[i] = Math.max(0, st.pkPocketFlash[i] - dt * 2.0);
    }

    // 物理步进
    const gravity = 520;
    const pocketW = (PK_WALL_R - PK_WALL_L) / PACHINKO_POCKETS.length;
    for (let i = st.pkBalls.length - 1; i >= 0; i--) {
      const b = st.pkBalls[i];
      b.vy += gravity * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (b.x - b.r < PK_WALL_L) { b.x = PK_WALL_L + b.r; b.vx = Math.abs(b.vx) * 0.78; spawnPkRing(PK_WALL_L, b.y, 2, 12, '#7eeeff', 0.22); }
      if (b.x + b.r > PK_WALL_R) { b.x = PK_WALL_R - b.r; b.vx = -Math.abs(b.vx) * 0.78; spawnPkRing(PK_WALL_R, b.y, 2, 12, '#7eeeff', 0.22); }

      for (let j = 0; j < st.pkPegs.length; j++) {
        const peg = st.pkPegs[j];
        const dx = b.x - peg.x;
        const dy = b.y - peg.y;
        const dist = Math.hypot(dx, dy);
        const minD = b.r + peg.r;
        if (dist > 0 && dist < minD) {
          const nx = dx / dist, ny = dy / dist;
          b.x = peg.x + nx * minD;
          b.y = peg.y + ny * minD;
          const dot = b.vx * nx + b.vy * ny;
          if (dot < 0) {
            b.vx = (b.vx - 2 * dot * nx) * 0.62 + (Math.random() - 0.5) * 18;
            b.vy = (b.vy - 2 * dot * ny) * 0.62;
          }
          if (peg.flash < 0.4) {
            spawnPkRing(peg.x, peg.y, 4, 16, '#7eeeff', 0.26);
          }
          peg.flash = 1;
        }
      }

      // 黄金星芒弹性柱（每颗弹珠对同一星柱最多领取 1 次低额奖金）
      for (let j = 0; j < st.pkBumpers.length; j++) {
        const bmp = st.pkBumpers[j];
        const dx = b.x - bmp.x;
        const dy = b.y - bmp.y;
        const dist = Math.hypot(dx, dy);
        const minD = b.r + bmp.r;
        if (dist > 0 && dist < minD) {
          const nx = dx / dist, ny = dy / dist;
          b.x = bmp.x + nx * (minD + 1);
          b.y = bmp.y + ny * (minD + 1);
          const kick = 195;
          b.vx = nx * kick + (Math.random() - 0.5) * 28;
          b.vy = Math.min(-70, ny * kick);
          spawnPkRing(bmp.x, bmp.y, bmp.r, bmp.r + 22, '#ffd966', 0.36);
          st.pkShake = Math.max(st.pkShake, 2.2);
          if (!b.hitBumpers[bmp.id]) {
            b.hitBumpers[bmp.id] = true;
            const bonus = Math.max(1, Math.floor(b.stake * 0.04));
            Astral.state.arcadeTokens = (Astral.state.arcadeTokens || 0) + bonus;
            const as = ensureArcadeState();
            as.pachinkoWonTokens += bonus;
            updateBalancesInDom(true);
            spawnPkParticles(bmp.x, bmp.y, '#ffd966', 12);
            st.pkFloats.push({ x: bmp.x, y: bmp.y - 18, text: '+' + bonus, color: '#ffd966', age: 0, life: 0.78 });
          } else {
            spawnPkParticles(bmp.x, bmp.y, '#fff2b2', 5);
          }
          bmp.flash = 1;
        }
      }

      if (b.y > PK_POCKET_Y - 12 && b.y < PK_POCKET_Y + 6) {
        for (let k = 1; k < PACHINKO_POCKETS.length; k++) {
          const wx = PK_WALL_L + k * pocketW;
          if (Math.abs(b.x - wx) < b.r + 2) {
            b.x = b.x < wx ? (wx - b.r - 2) : (wx + b.r + 2);
            b.vx = -b.vx * 0.5;
          }
        }
      }

      if (Math.abs(b.vx) < 12 && Math.abs(b.vy) < 18) {
        b.stall += dt;
        if (b.stall > 0.25) {
          b.vx += (Math.random() < 0.5 ? -1 : 1) * 58;
          b.vy += 40;
          b.stall = 0;
        }
      } else {
        b.stall = 0;
      }

      // 更新彗星拖尾
      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > 10) b.trail.shift();

      // 落入底部彩池槽
      if (b.y >= PK_POCKET_Y + 14) {
        const idx = Math.max(0, Math.min(PACHINKO_POCKETS.length - 1, Math.floor((b.x - PK_WALL_L) / pocketW)));
        const pk = PACHINKO_POCKETS[idx];
        const cx = PK_WALL_L + (idx + 0.5) * pocketW;
        const win = Math.max(1, Math.floor(b.stake * pk.mult));
        Astral.state.arcadeTokens = (Astral.state.arcadeTokens || 0) + win;
        const as = ensureArcadeState();
        as.pachinkoWonTokens += win;
        if (win > (as.pachinkoBestHit || 0)) as.pachinkoBestHit = win;
        Astral.saveGame();
        updateBalancesInDom(win >= b.stake);
        renderSidebar();
        st.pkPocketFlash[idx] = 1;
        spawnPkRing(cx, PK_POCKET_Y + 4, 8, pk.mult >= 2 ? 46 : 28, pk.color, 0.44);
        spawnPkParticles(cx, PK_POCKET_Y + 4, pk.color, pk.mult >= 2 ? 24 : (pk.mult >= 1.2 ? 14 : 7));
        if (pk.mult >= 1.2) {
          st.pkPillars.push({ x: cx, w: pocketW * 0.9, color: pk.color, age: 0, life: pk.mult >= 2 ? 0.65 : 0.42 });
          st.pkShake = Math.max(st.pkShake, pk.mult >= 2 ? 4.2 : 1.8);
        }
        st.pkFloats.push({
          x: cx,
          y: PK_POCKET_Y - 12,
          text: '+' + win,
          color: pk.color,
          big: pk.mult >= 2,
          age: 0,
          life: pk.mult >= 2 ? 1.25 : 0.95
        });
        st.pkBalls.splice(i, 1);
      }
    }

    // Hi-DPI 2× 渲染
    ctx.save();
    ctx.scale(PK_DPR, PK_DPR);
    if (st.pkShake > 0.1) {
      ctx.translate((Math.random() - 0.5) * st.pkShake * 2, (Math.random() - 0.5) * st.pkShake * 1.4);
    }

    // 深邃星海背板底图（未加载完时回退至渐变背景）
    if (pkBgImg && pkBgImg.complete && pkBgImg.naturalWidth > 0) {
      ctx.drawImage(pkBgImg, 0, 0, PK_W, PK_H);
      ctx.fillStyle = 'rgba(10, 16, 36, 0.24)';
      ctx.fillRect(0, 0, PK_W, PK_H);
    } else {
      const bg = ctx.createLinearGradient(0, 0, 0, PK_H);
      bg.addColorStop(0, '#0c1228');
      bg.addColorStop(0.5, '#192248');
      bg.addColorStop(1, '#11162c');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, PK_W, PK_H);
    }

    // 星座微网格与闪烁星点
    ctx.strokeStyle = 'rgba(92, 230, 255, 0.055)';
    ctx.lineWidth = 1;
    for (let gx = 42; gx < PK_W; gx += 42) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, PK_H); ctx.stroke(); }
    for (let gy = 44; gy < PK_H; gy += 44) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(PK_W, gy); ctx.stroke(); }
    st.pkStars.forEach(function (sr) {
      const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(st.pkTime * sr.spd + sr.ph));
      ctx.fillStyle = 'rgba(214, 232, 255, ' + tw.toFixed(2) + ')';
      ctx.fillRect(sr.x, sr.y, sr.s, sr.s);
    });

    // 侧框发光能量槽
    ctx.fillStyle = '#202b50';
    ctx.fillRect(0, 0, PK_WALL_L, PK_H);
    ctx.fillRect(PK_WALL_R, 0, PK_W - PK_WALL_R, PK_H);
    ctx.strokeStyle = 'rgba(244, 208, 120, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(PK_WALL_L, 0); ctx.lineTo(PK_WALL_L, PK_H); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(PK_WALL_R, 0); ctx.lineTo(PK_WALL_R, PK_H); ctx.stroke();

    // 边缘 2× 大奖引导箭头（脉动提示）
    const chevAlpha = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(st.pkTime * 5));
    ctx.fillStyle = 'rgba(255, 217, 102, ' + chevAlpha.toFixed(2) + ')';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('▼', PK_WALL_L + pocketW * 0.5, PK_POCKET_Y - 10);
    ctx.fillText('▼', PK_WALL_R - pocketW * 0.5, PK_POCKET_Y - 10);

    // 大奖槽垂直光柱
    for (let i = st.pkPillars.length - 1; i >= 0; i--) {
      const pl = st.pkPillars[i];
      pl.age += dt;
      if (pl.age >= pl.life) { st.pkPillars.splice(i, 1); continue; }
      const pp = pl.age / pl.life;
      const pg = ctx.createLinearGradient(0, PK_POCKET_Y, 0, PK_POCKET_Y - 220);
      pg.addColorStop(0, pl.color);
      pg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = Math.max(0, (1 - pp) * 0.46);
      ctx.fillStyle = pg;
      ctx.fillRect(pl.x - pl.w * 0.5, PK_POCKET_Y - 220, pl.w, 220);
    }
    ctx.globalAlpha = 1;

    // 顶部星轨滑车发射器（明确标出中心发射区 [135..285]）
    ctx.strokeStyle = 'rgba(244, 208, 120, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(PK_WALL_L + 8, 22); ctx.lineTo(PK_WALL_R - 8, 22); ctx.stroke();
    ctx.strokeStyle = 'rgba(244, 208, 120, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(135, 22); ctx.lineTo(285, 22); ctx.stroke();
    ctx.fillStyle = '#f4d078';
    ctx.fillRect(133, 17, 3, 10);
    ctx.fillRect(284, 17, 3, 10);
    ctx.fillStyle = '#2b365e';
    ctx.strokeStyle = '#f4d078';
    ctx.lineWidth = 1.5;
    ctx.fillRect(st.pkAimX - 14, 15, 28, 14);
    ctx.strokeRect(st.pkAimX - 14, 15, 28, 14);
    ctx.fillStyle = st.pkReleaseFlash > 0.2 ? '#ffffff' : '#ffd966';
    ctx.beginPath();
    ctx.moveTo(st.pkAimX, 42);
    ctx.lineTo(st.pkAimX - 8, 28);
    ctx.lineTo(st.pkAimX + 8, 28);
    ctx.closePath();
    ctx.fill();
    ctx.setLineDash([4, 6]);
    ctx.strokeStyle = 'rgba(255, 217, 102, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(st.pkAimX, 44); ctx.lineTo(st.pkAimX, 74); ctx.stroke();
    ctx.setLineDash([]);

    // 星钉
    st.pkPegs.forEach(function (peg) {
      if (peg.flash > 0) {
        ctx.fillStyle = 'rgba(126, 238, 255, ' + (peg.flash * 0.45).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(peg.x, peg.y, peg.r + 5 * peg.flash, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = peg.flash > 0.2 ? '#ffffff' : '#9ab0e6';
      ctx.beginPath(); ctx.arc(peg.x, peg.y, peg.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.fillRect(peg.x - 1.5, peg.y - 2, 2, 2);
    });

    // 黄金星芒弹性柱（旋转星辉光环）
    st.pkBumpers.forEach(function (bmp) {
      const r = bmp.r + bmp.flash * 4;
      const gr = ctx.createRadialGradient(bmp.x, bmp.y, 2, bmp.x, bmp.y, r + 9);
      gr.addColorStop(0, '#fff7cc');
      gr.addColorStop(0.55, bmp.flash > 0.2 ? '#ffe066' : '#c98628');
      gr.addColorStop(1, 'rgba(244, 208, 120, 0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(bmp.x, bmp.y, r + 9, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.translate(bmp.x, bmp.y);
      ctx.rotate(st.pkTime * 1.1 + bmp.id * 1.2);
      ctx.strokeStyle = 'rgba(255, 230, 140, 0.55)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, r + 4, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      ctx.fillStyle = bmp.flash > 0.2 ? '#ffffff' : '#f4d078';
      ctx.strokeStyle = '#6e4910';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(bmp.x, bmp.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5c3408';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★', bmp.x, bmp.y + 0.5);
    });

    // 底部彩池槽
    PACHINKO_POCKETS.forEach(function (pk, idx) {
      const x = PK_WALL_L + idx * pocketW;
      const fl = st.pkPocketFlash[idx] || 0;
      ctx.fillStyle = pk.bg;
      ctx.fillRect(x + 1, PK_POCKET_Y, pocketW - 2, PK_H - PK_POCKET_Y);
      if (fl > 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, ' + (fl * 0.5).toFixed(2) + ')';
        ctx.fillRect(x + 1, PK_POCKET_Y, pocketW - 2, PK_H - PK_POCKET_Y);
      }
      ctx.fillStyle = pk.color;
      ctx.fillRect(x + 1, PK_POCKET_Y, pocketW - 2, 4);
      ctx.font = 'bold 12.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pk.label, x + pocketW / 2, PK_POCKET_Y + 25);
      if (idx > 0) {
        ctx.fillStyle = '#f4d078';
        ctx.fillRect(x - 1.5, PK_POCKET_Y - 12, 3, PK_H - PK_POCKET_Y + 12);
      }
    });

    // 扩散涟漪环
    for (let i = st.pkRings.length - 1; i >= 0; i--) {
      const rg = st.pkRings[i];
      rg.age += dt;
      if (rg.age >= rg.life) { st.pkRings.splice(i, 1); continue; }
      const rp = rg.age / rg.life;
      const rr = rg.r0 + (rg.r1 - rg.r0) * (1 - Math.pow(1 - rp, 2));
      ctx.globalAlpha = Math.max(0, (1 - rp) * 0.78);
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = Math.max(1, 2.5 * (1 - rp));
      ctx.beginPath(); ctx.arc(rg.x, rg.y, rr, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 弹珠与彗星拖尾
    st.pkBalls.forEach(function (b) {
      if (b.trail && b.trail.length > 1) {
        for (let t = 0; t < b.trail.length - 1; t++) {
          const tp = b.trail[t];
          const frac = (t + 1) / b.trail.length;
          ctx.globalAlpha = frac * 0.34;
          ctx.fillStyle = b.color;
          ctx.beginPath(); ctx.arc(tp.x, tp.y, b.r * frac * 0.85, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      const bg2 = ctx.createRadialGradient(b.x - 2, b.y - 2, 1, b.x, b.y, b.r);
      bg2.addColorStop(0, '#ffffff');
      bg2.addColorStop(0.55, b.color);
      bg2.addColorStop(1, '#1a274a');
      ctx.fillStyle = bg2;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // 火花粒子
    for (let i = st.pkParticles.length - 1; i >= 0; i--) {
      const pt = st.pkParticles[i];
      pt.age += dt;
      if (pt.age >= pt.life) { st.pkParticles.splice(i, 1); continue; }
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 120 * dt;
      ctx.globalAlpha = Math.max(0, 1 - pt.age / pt.life);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    // 浮动得分
    for (let i = st.pkFloats.length - 1; i >= 0; i--) {
      const ft = st.pkFloats[i];
      ft.age += dt;
      if (ft.age >= ft.life) { st.pkFloats.splice(i, 1); continue; }
      ft.y -= (ft.big ? 44 : 34) * dt;
      ctx.globalAlpha = Math.max(0, 1 - Math.pow(ft.age / ft.life, 1.5));
      ctx.font = ft.big ? 'bold 17px sans-serif' : 'bold 13.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(0,0,0,0.9)';
      ctx.lineWidth = 3.5;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    st.pkRaf = requestAnimationFrame(tickPachinko);
  }

  function startPachinkoLoop() {
    if (!st.pkPegs.length) buildPachinkoBoard();
    if (st.pkRaf) cancelAnimationFrame(st.pkRaf);
    st.pkLastMs = 0;
    st.pkRaf = requestAnimationFrame(tickPachinko);
  }

  // ---------------- 右侧栏（奖励 / 统计） ----------------
  function renderSidebar() {
    const sideBody = document.getElementById('arc-sidebar-content');
    if (!sideBody) return;
    const as = ensureArcadeState();

    if (st.sideTab === 'stats') {
      if (st.tab === 'pachinko') {
        sideBody.innerHTML =
          '<div class="arc-stat-list">' +
            '<div class="arc-stat-item"><span>投珠次数</span><strong>' + (as.pachinkoDrops || 0).toLocaleString() + '</strong></div>' +
            '<div class="arc-stat-item"><span>消耗游戏币</span><strong>' + (as.pachinkoSpentTokens || 0).toLocaleString() + '</strong></div>' +
            '<div class="arc-stat-item"><span>累计赢得</span><strong class="is-gold">' + (as.pachinkoWonTokens || 0).toLocaleString() + '</strong></div>' +
            '<div class="arc-stat-item"><span>单珠最高</span><strong class="is-cyan">' + (as.pachinkoBestHit || 0).toLocaleString() + '</strong></div>' +
          '</div>';
      } else {
        sideBody.innerHTML =
          '<div class="arc-stat-list">' +
            '<div class="arc-stat-item"><span>转动次数</span><strong>' + (as.slotSpins || 0).toLocaleString() + '</strong></div>' +
            '<div class="arc-stat-item"><span>消耗星币</span><strong>' + (as.slotSpentCoins || 0).toLocaleString() + '</strong></div>' +
            '<div class="arc-stat-item"><span>累计赢得</span><strong class="is-gold">' + (as.slotWonTokens || 0).toLocaleString() + '</strong></div>' +
            '<div class="arc-stat-item"><span>大奖次数</span><strong class="is-pink">' + (as.slotJackpots || 0).toLocaleString() + '</strong></div>' +
          '</div>';
      }
      return;
    }

    if (st.tab === 'pachinko') {
      const stake = PACHINKO_STAKES[st.stakeIdx] || 25;
      const bumperBonus = Math.max(1, Math.floor(stake * 0.04));
      sideBody.innerHTML =
        '<div class="arc-payout-list">' +
          '<div class="arc-payout-row"><span class="arc-pk-chip" style="color:#ffd966;border-color:#ffd966;">2×</span><strong>' + Math.floor(stake * 2).toLocaleString() + ' <small>币</small></strong></div>' +
          '<div class="arc-payout-row"><span class="arc-pk-chip" style="color:#ff85b3;border-color:#ff85b3;">1.2×</span><strong>' + Math.floor(stake * 1.2).toLocaleString() + ' <small>币</small></strong></div>' +
          '<div class="arc-payout-row"><span class="arc-pk-chip" style="color:#7eeeff;border-color:#7eeeff;">0.5×</span><strong>' + Math.max(1, Math.floor(stake * 0.5)).toLocaleString() + ' <small>币</small></strong></div>' +
          '<div class="arc-payout-row"><span class="arc-pk-chip" style="color:#8f9cc2;border-color:#5a688c;">0.2×</span><strong>' + Math.max(1, Math.floor(stake * 0.2)).toLocaleString() + ' <small>币</small></strong></div>' +
          '<div class="arc-payout-row is-bumper"><span class="arc-pk-bumper-dot">★ 星柱</span><strong>+' + bumperBonus + ' <small>币</small></strong></div>' +
        '</div>' +
        '<div class="arc-side-note">点击上方中心轨道指定落点；每颗弹珠撞击同一黄金星柱最多领取一次奖励。</div>';
      return;
    }

    const mult = SLOT_MULTS[st.multIdx] || 1;
    const milestoneStep = (as.slotSpins || 0) % 10;
    const rowsHtml = SLOT_SYMBOLS.map(function (s) {
      return '<div class="arc-payout-row">' +
        '<div class="arc-payout-syms">' + renderSymbolHtml(s.id, 'is-mini') + renderSymbolHtml(s.id, 'is-mini') + renderSymbolHtml(s.id, 'is-mini') + '</div>' +
        '<strong>' + (s.payout3 * mult).toLocaleString() + ' <small>币</small></strong>' +
      '</div>';
    }).join('') +
      '<div class="arc-payout-row">' +
        '<div class="arc-payout-syms">' + renderSymbolHtml('elixir', 'is-mini') + renderSymbolHtml('elixir', 'is-mini') + '<span class="arc-sym-empty"></span></div>' +
        '<strong>' + (4 * mult) + ' <small>币</small></strong>' +
      '</div>' +
      '<div class="arc-payout-row">' +
        '<div class="arc-payout-syms">' + renderSymbolHtml('laffey', 'is-mini') + renderSymbolHtml('laffey', 'is-mini') + '<span class="arc-sym-empty"></span></div>' +
        '<strong>' + (2 * mult) + ' <small>币</small></strong>' +
      '</div>';
    sideBody.innerHTML =
      '<div class="arc-payout-list">' + rowsHtml + '</div>' +
      '<div class="arc-side-note">里程碑进度：<strong>' + milestoneStep + ' / 10</strong> 抽（每满 10 抽额外赠 +20 游戏币）</div>';
  }

  // ---------------- 主渲染 ----------------
  function renderArcade() {
    ensureArcadeState();
    const coins = Astral.state.coins || 0;
    const tokens = Astral.state.arcadeTokens || 0;
    const mult = SLOT_MULTS[st.multIdx] || 1;
    const spinCost = BASE_SPIN_COST * mult;
    const stake = PACHINKO_STAKES[st.stakeIdx] || 25;

    let stageHtml = '';
    if (st.tab === 'slot') {
      const numsHtml = [2, 4, 1, 5, 3].map(function (n) {
        const hit = st.winningLines.some(function (l) { return l.num === n; });
        return '<span class="arc-line-num' + (hit ? ' is-hit' : '') + '">' + n + '</span>';
      }).join('');
      const colsHtml = [0, 1, 2].map(function (col) {
        return '<div class="arc-reel-col" id="arc-reel-col-' + col + '">' +
          '<div class="arc-reel-track" id="arc-reel-track-' + col + '">' +
            buildReelTrackHtml(st.reels[col], col, !st.spinning) +
          '</div>' +
        '</div>';
      }).join('');

      stageHtml =
        '<div class="arc-hall-bg">' +
          '<div class="arc-cabinet-wrap">' +
            '<div class="arc-cabinet' + (st.celebrate ? ' is-celebrate' : '') + '" id="arc-cabinet">' +
              buildBulbRowHtml(11, 'is-top') +
              '<div class="arc-cab-top">' +
                '<div class="arc-led-box"><span>星币</span><strong id="arc-cab-coins">' + coins.toLocaleString() + '</strong></div>' +
                '<div class="arc-cab-title"><strong>星海游戏厅</strong></div>' +
                '<div class="arc-led-box is-gold"><span>游戏币</span><strong id="arc-cab-tokens">' + tokens.toLocaleString() + '</strong></div>' +
              '</div>' +
              '<div class="arc-reel-stage">' +
                '<div class="arc-line-col">' + numsHtml + '</div>' +
                '<div class="arc-reel-window">' +
                  '<div class="arc-reels-3col">' + colsHtml + '</div>' +
                  '<div id="arc-payline-wrap">' + (st.spinning ? '' : buildPaylineSvg(st.winningLines)) + '</div>' +
                  '<div id="arc-float-wrap" class="arc-float-wrap"></div>' +
                  '<div id="arc-confetti-layer" class="arc-confetti-layer"></div>' +
                '</div>' +
                '<div class="arc-line-col">' + numsHtml + '</div>' +
              '</div>' +
              '<div class="arc-winbar ' + st.lastSlotWinTone + '" id="arc-slot-winbar">' + (st.lastSlotWinText || '投入星币赢取游戏币，5 条连线均有效') + '</div>' +
              '<div class="arc-ctrl-row">' +
                '<button type="button" class="arc-ctrl-sq' + (st.autoSpin ? ' is-on' : '') + '" id="arc-btn-autospin" title="自动连续旋转">↻</button>' +
                '<button type="button" class="arc-btn-launch" id="arc-btn-spin" ' + (st.spinning ? 'disabled' : '') + '>' +
                  '<small>' + spinCost.toLocaleString() + ' 星币</small>' +
                  '<span>发射</span>' +
                '</button>' +
                '<button type="button" class="arc-ctrl-sq is-mult" id="arc-btn-mult" title="切换倍率">×' + mult + '</button>' +
              '</div>' +
              buildBulbRowHtml(11, 'is-bot') +
            '</div>' +
            '<button type="button" class="arc-lever' + (st.leverPulled ? ' is-pulled' : '') + '" id="arc-lever" title="拉杆开始">' +
              '<span class="arc-lever-knob"></span>' +
              '<span class="arc-lever-rod"></span>' +
              '<span class="arc-lever-base"></span>' +
            '</button>' +
          '</div>' +
        '</div>';
    } else if (st.tab === 'pachinko') {
      stageHtml =
        '<div class="arc-hall-bg is-pachinko">' +
          '<div class="arc-pk-cabinet">' +
            '<canvas id="arc-pachinko-canvas" width="' + (PK_W * PK_DPR) + '" height="' + (PK_H * PK_DPR) + '" title="点击上方轨道投放弹珠"></canvas>' +
            '<div class="arc-ctrl-row arc-pk-ctrls">' +
              '<button type="button" class="arc-ctrl-sq' + (st.autoDrop ? ' is-on' : '') + '" id="arc-btn-autodrop" title="自动连续投珠">↻</button>' +
              '<button type="button" class="arc-btn-launch is-cyan" id="arc-btn-drop">' +
                '<small>' + stake + ' 游戏币</small>' +
                '<span>投入弹珠</span>' +
              '</button>' +
              '<button type="button" class="arc-ctrl-sq is-mult" id="arc-btn-stake" title="切换单珠下注">' + stake + '</button>' +
            '</div>' +
          '</div>' +
        '</div>';
    } else {
      stageHtml =
        '<div class="arc-shop-wrap">' +
          '<div class="arc-shop-head"><span>景品兑换柜台</span><small>当前拥有 <strong class="is-gold">' + tokens.toLocaleString() + '</strong> 游戏币</small></div>' +
          '<div class="arc-shop-grid">' + PRIZE_SHOP.map(function (p) {
            const canBuy = tokens >= p.cost;
            return '<article class="arc-prize-card' + (p.isShiny ? ' is-shiny' : (p.isRare ? ' is-rare' : '')) + '">' +
              '<span class="arc-prize-tag">' + p.tag + '</span>' +
              '<div class="arc-prize-ico"><img src="' + p.icon + '" alt="" /></div>' +
              '<strong>' + p.name + '</strong>' +
              '<small>' + p.desc + '</small>' +
              '<button type="button" class="arc-prize-buy" data-prize-id="' + p.id + '" ' + (canBuy ? '' : 'disabled') + '>' + p.cost.toLocaleString() + ' 游戏币</button>' +
            '</article>';
          }).join('') + '</div>' +
        '</div>';
    }

    const layoutCls = st.tab === 'shop' ? 'arc-main is-full' : 'arc-main';
    const sidebarHtml = st.tab === 'shop' ? '' : (
      '<aside class="arc-sidebar">' +
        '<div class="arc-side-tabs">' +
          '<button type="button" class="arc-side-tab' + (st.sideTab === 'rewards' ? ' is-active' : '') + '" data-arc-side="rewards">奖励</button>' +
          '<button type="button" class="arc-side-tab' + (st.sideTab === 'stats' ? ' is-active' : '') + '" data-arc-side="stats">统计</button>' +
          '<button type="button" class="arc-help-dot" id="arc-btn-side-help" title="查看说明">?</button>' +
        '</div>' +
        '<div id="arc-sidebar-content" class="arc-sidebar-body"></div>' +
      '</aside>'
    );

    const body = document.getElementById('arcade-body');
    if (!body) return;
    body.innerHTML =
      '<div class="arc-header">' +
        '<div class="arc-header-left">' +
          '<img class="arc-header-ico" src="art/icons/ico_evt_arcade.png" alt="" />' +
          '<h3>星海游戏厅</h3>' +
          '<button type="button" class="arc-help-dot" id="arc-btn-help" title="玩法说明">?</button>' +
        '</div>' +
        '<div class="arc-header-right">' +
          '<span class="arc-bal-pill"><img src="art/icons/ico_starcoin.png" alt="" /><strong id="arc-top-coins">' + coins.toLocaleString() + '</strong></span>' +
          '<span class="arc-bal-pill is-token"><img class="arc-tok-ico" src="art/icons/ico_arcade_token.png" alt="" /><strong id="arc-top-tokens">' + tokens.toLocaleString() + '</strong><small>游戏币</small></span>' +
          '<button type="button" class="prof-close-btn" id="btn-close-arcade" aria-label="关闭">✕</button>' +
        '</div>' +
      '</div>' +
      '<div class="arc-nav-bar">' +
        '<button type="button" class="arc-nav-btn' + (st.tab === 'slot' ? ' is-active' : '') + '" data-arc-tab="slot">老虎机</button>' +
        '<button type="button" class="arc-nav-btn' + (st.tab === 'pachinko' ? ' is-active' : '') + '" data-arc-tab="pachinko">弹珠台</button>' +
        '<button type="button" class="arc-nav-btn' + (st.tab === 'shop' ? ' is-active' : '') + '" data-arc-tab="shop">景品兑换</button>' +
      '</div>' +
      '<div class="' + layoutCls + '">' +
        stageHtml +
        sidebarHtml +
      '</div>';

    bindArcadeEvents(body);
    renderSidebar();
    if (st.tab === 'pachinko') startPachinkoLoop();
  }

  function bindArcadeEvents(body) {
    document.getElementById('btn-close-arcade').addEventListener('click', function () {
      Astral.Arcade.close();
    });
    document.getElementById('arc-btn-help').addEventListener('click', function () {
      Astral.toast('星币玩老虎机赢取游戏币，再用游戏币玩弹珠台或直接兑换景品', 'info');
    });
    const sideHelp = document.getElementById('arc-btn-side-help');
    if (sideHelp) {
      sideHelp.addEventListener('click', function () {
        Astral.toast(st.tab === 'pachinko' ? '弹珠落入底部槽位按倍率发放游戏币，撞击星柱额外送币' : '3×3 共 5 条中奖线，前两列出现高价值听牌将触发第三列高能慢停', 'info');
      });
    }

    body.querySelectorAll('[data-arc-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const next = btn.getAttribute('data-arc-tab');
        if (next === st.tab) return;
        if (st.tab === 'slot') { stopAutoSpin(); stopSlotAnim(); }
        if (st.tab === 'pachinko') stopPachinkoLoop(true);
        st.tab = next;
        renderArcade();
      });
    });

    body.querySelectorAll('[data-arc-side]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        st.sideTab = btn.getAttribute('data-arc-side');
        body.querySelectorAll('[data-arc-side]').forEach(function (b) {
          b.classList.toggle('is-active', b.getAttribute('data-arc-side') === st.sideTab);
        });
        renderSidebar();
      });
    });

    const spinBtn = document.getElementById('arc-btn-spin');
    if (spinBtn) spinBtn.addEventListener('click', spinSlot);
    const lever = document.getElementById('arc-lever');
    if (lever) lever.addEventListener('click', spinSlot);
    const multBtn = document.getElementById('arc-btn-mult');
    if (multBtn) {
      multBtn.addEventListener('click', function () {
        if (st.spinning) return;
        st.multIdx = (st.multIdx + 1) % SLOT_MULTS.length;
        renderArcade();
      });
    }
    const autoSpinBtn = document.getElementById('arc-btn-autospin');
    if (autoSpinBtn) {
      autoSpinBtn.addEventListener('click', function () {
        st.autoSpin = !st.autoSpin;
        autoSpinBtn.classList.toggle('is-on', st.autoSpin);
        if (st.autoSpin && !st.spinning) spinSlot();
        else if (!st.autoSpin) stopAutoSpin();
      });
    }

    const dropBtn = document.getElementById('arc-btn-drop');
    if (dropBtn) dropBtn.addEventListener('click', function () { dropPachinkoBall(); });
    const stakeBtn = document.getElementById('arc-btn-stake');
    if (stakeBtn) {
      stakeBtn.addEventListener('click', function () {
        st.stakeIdx = (st.stakeIdx + 1) % PACHINKO_STAKES.length;
        renderArcade();
      });
    }
    const autoDropBtn = document.getElementById('arc-btn-autodrop');
    if (autoDropBtn) {
      autoDropBtn.addEventListener('click', function () {
        st.autoDrop = !st.autoDrop;
        autoDropBtn.classList.toggle('is-on', st.autoDrop);
        if (st.autoDrop) {
          dropPachinkoBall();
          st.autoDropTimer = setInterval(function () {
            if (st.autoDrop && st.tab === 'pachinko') dropPachinkoBall();
          }, 560);
        } else {
          stopAutoDrop();
        }
      });
    }
    const canvas = document.getElementById('arc-pachinko-canvas');
    if (canvas) {
      canvas.addEventListener('click', function (e) {
        const rect = canvas.getBoundingClientRect();
        const lx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * PK_W;
        dropPachinkoBall(lx);
      });
    }

    body.querySelectorAll('[data-prize-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-prize-id');
        const prize = PRIZE_SHOP.find(function (p) { return p.id === id; });
        if (!prize) return;
        if ((Astral.state.arcadeTokens || 0) < prize.cost) {
          if (Astral.toast) Astral.toast('游戏币不足', 'warn');
          return;
        }
        Astral.state.arcadeTokens -= prize.cost;
        const msg = prize.grant();
        Astral.saveGame();
        if (Astral.refreshHud) Astral.refreshHud();
        if (Astral.toast) Astral.toast('✦ ' + msg, 'ok');
        renderArcade();
      });
    });
  }

  Astral.Arcade = {
    open: function (defaultTab) {
      if (defaultTab === 'slot' || defaultTab === 'pachinko' || defaultTab === 'shop') {
        st.tab = defaultTab;
      }
      const modal = document.getElementById('modal-arcade');
      if (!modal) return;
      modal.classList.remove('hidden');
      renderArcade();
    },
    close: function () {
      stopAutoSpin();
      stopSlotAnim();
      stopPachinkoLoop(true);
      const modal = document.getElementById('modal-arcade');
      if (modal) modal.classList.add('hidden');
      if (Astral.refreshHud) Astral.refreshHud();
    }
  };
})();
