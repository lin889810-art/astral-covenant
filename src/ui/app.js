// ============================================================================
// 《星海契约 · ASTRAL COVENANT》主界面交互控制器
// 严格遵循：信息纯净（不显示称号、阵营与「初醒」）、图鉴无数字角标、
// 详情含家族进化链、编队支持 HTML5 拖拽上下阵与调序
// ============================================================================
(function () {
  const Astral = (window.Astral = window.Astral || {});

  function typePillsHtml(types) {
    return (types || []).map(function (tid) {
      const t = Astral.TYPES[tid] || Astral.TYPES.normal;
      return '<span class="type-pill" style="background:' + t.bg + ';border:1px solid ' + t.color + ';">' + t.name + '</span>';
    }).join('');
  }

  // 精雕星辉多面体结晶 SVG（点亮=可战，金色脉动=当前出战，熄灭=失能）
  function buildContractorGemSvg(state, idx) {
    const isFainted = state === 'fainted';
    const isActive = state === 'active';
    const gid = 'cg_' + (isFainted ? 'off' : (isActive ? 'act' : 'on')) + '_' + idx;
    const stopA = isFainted ? '#46526d' : (isActive ? '#fff7d1' : '#b8f7ff');
    const stopB = isFainted ? '#283147' : (isActive ? '#f4d078' : '#35b9ff');
    const stopC = isFainted ? '#161d2e' : (isActive ? '#c98628' : '#1b50a8');
    const bezel = isFainted ? '#5a6680' : '#f4d078';
    const inner = isFainted ? '#343e54' : (isActive ? '#fffce8' : '#e6fdff');
    return '<span class="ec-gem gem-' + state + '">' +
      '<svg viewBox="0 0 24 28" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="' + gid + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="' + stopA + '"/>' +
          '<stop offset="52%" stop-color="' + stopB + '"/>' +
          '<stop offset="100%" stop-color="' + stopC + '"/>' +
        '</linearGradient></defs>' +
        '<polygon points="12,1 21,9 18,21 12,27 6,21 3,9" fill="url(#' + gid + ')" stroke="' + bezel + '" stroke-width="1.4"/>' +
        '<polygon points="12,4 17.5,10 12,15 6.5,10" fill="' + inner + '" opacity="' + (isFainted ? '0.2' : '0.68') + '"/>' +
        '<line x1="12" y1="15" x2="12" y2="25" stroke="' + (isFainted ? '#1b2234' : 'rgba(255,255,255,0.45)') + '" stroke-width="1"/>' +
        '<polyline points="4,19 7,22 12,27 17,22 20,19" fill="none" stroke="' + bezel + '" stroke-width="1.2"/>' +
        (isFainted ? '' : '<circle cx="12" cy="10" r="1.4" fill="#ffffff"/>') +
      '</svg>' +
    '</span>';
  }

  // ---------------- 全局浮光 Toast 与统一确认弹窗 ----------------
  Astral.toast = function (msg, tone) {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'astral-toast tone-' + (tone || 'info');
    const icon = tone === 'ok' ? '✦' : (tone === 'warn' ? '!' : (tone === 'err' ? '×' : '◈'));
    el.innerHTML = '<span class="toast-sigil">' + icon + '</span><span></span>';
    el.lastChild.textContent = String(msg || '');
    stack.appendChild(el);
    while (stack.children.length > 4) stack.removeChild(stack.firstChild);
    setTimeout(function () {
      el.classList.add('toast-out');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    }, 2400);
  };

  Astral.confirmDialog = function (title, msg, onOk) {
    const modal = document.getElementById('modal-confirm');
    if (!modal) { if (onOk) onOk(); return; }
    document.getElementById('confirm-title').textContent = title || '确认操作';
    document.getElementById('confirm-msg').textContent = msg || '';
    modal.classList.remove('hidden');
    const close = function () { modal.classList.add('hidden'); };
    document.getElementById('btn-close-confirm').onclick = close;
    document.getElementById('btn-confirm-cancel').onclick = close;
    document.getElementById('btn-confirm-ok').onclick = function () { close(); if (onOk) onOk(); };
  };

  const LOG_TAG_META = {
    voyage:   { label: '航行', cls: 'tag-voyage' },
    battle:   { label: '交战', cls: 'tag-battle' },
    boss:     { label: '试炼', cls: 'tag-boss' },
    contract: { label: '契约', cls: 'tag-contract' },
    loot:     { label: '收获', cls: 'tag-loot' },
    heal:     { label: '休整', cls: 'tag-heal' },
    warn:     { label: '警示', cls: 'tag-warn' },
    info:     { label: '星讯', cls: 'tag-info' }
  };

  // ---------------- 顶部 HUD / 航行带 / 舞台铭牌 / 速览换人条 ----------------
  Astral.refreshTicker = function () {
    for (let i = 0; i < 4; i++) {
      const el = document.getElementById('ticker-line-' + (i + 1));
      if (!el) continue;
      const text = Astral.runtime.tickerLines[i] || '';
      el.textContent = text;
      el.classList.toggle('hidden', i > 0 && !text);
    }
    const list = document.getElementById('log-history-list');
    if (list && !document.getElementById('log-drawer').classList.contains('hidden')) {
      list.innerHTML = Astral.runtime.logHistory.slice(0, 40).map(function (it) {
        const meta = LOG_TAG_META[it.tag] || LOG_TAG_META.info;
        return '<div class="log-entry"><span class="log-tag ' + meta.cls + '">' + meta.label + '</span><span class="small-muted">[' + it.time + ']</span> ' + it.text + '</div>';
      }).join('');
    }
  };

  Astral.refreshHud = function () {
    const ch = Astral.getChapterById(Astral.state.currentChapterId);
    const ico = document.getElementById('hud-crystal-ico');
    if (ico) ico.src = ch.crystalIcon;
    document.getElementById('hud-world-label').textContent = 'W-01 苍蓝星海';
    document.getElementById('hud-zone-label').textContent = ch.badgeName + ' · ' + ch.subTitle;
    document.getElementById('hud-crystals').textContent = Astral.getCrystalCount();
    document.getElementById('hud-lvcap').textContent = Astral.getLevelCap();
    document.getElementById('hud-coins').textContent = Astral.state.coins.toLocaleString();

    // 速度与自动按钮
    const spdBtn = document.getElementById('btn-speed-cycle');
    if (spdBtn) spdBtn.textContent = '×' + Astral.runtime.speedMult;
    const autoBtn = document.getElementById('btn-auto-toggle');
    if (autoBtn) {
      autoBtn.textContent = Astral.state.settings.autoVoyage ? '自动' : '暂停';
      autoBtn.classList.toggle('chip-on', !!Astral.state.settings.autoVoyage);
    }

    // 航行节点点位
    const rNodes = document.getElementById('ribbon-nodes');
    if (rNodes) {
      const total = Math.max(1, ch.totalSteps);
      let dots = '';
      ch.segments.forEach(function (s) {
        if (s.isCenter) {
          dots += '<span class="ribbon-dot dot-center" style="left:' + ((s.steps[0] / total) * 100) + '%"></span>';
        } else if (s.isBoss) {
          dots += '<span class="ribbon-dot dot-boss" style="left:' + ((s.steps[0] / total) * 100) + '%"></span>';
        }
      });
      rNodes.innerHTML = dots;
    }

    // 底部 6 格速览换人条
    const strip = document.getElementById('quick-squad-strip');
    if (strip) {
      let html = '';
      for (let i = 0; i < 6; i++) {
        const m = Astral.state.team[i];
        if (!m) {
          html += '<div class="quick-slot empty"></div>';
          continue;
        }
        const st = Astral.getMaidenStats(m);
        const pct = Math.max(0, Math.min(100, Math.round((m.hp / st.maxHp) * 100)));
        const cls = 'quick-slot' + (i === Astral.runtime.activeIndex ? ' active-fighter' : '') + (m.hp <= 0 ? ' fainted' : '') + (m.isShiny ? ' shiny-ring' : '');
        html += '<div class="' + cls + '" data-quick-idx="' + i + '" title="' + Astral.getSpecies(m.speciesId).name + '">' +
          '<span class="q-lv">' + m.level + '</span>' +
          '<img src="' + Astral.getSpriteUrl(m.speciesId, m.isShiny) + '" alt="" />' +
          '<div class="q-hp"><i style="width:' + pct + '%;background:' + (pct > 50 ? '#5ce085' : (pct > 25 ? '#ffd966' : '#ff6b7a')) + '"></i></div>' +
        '</div>';
      }
      strip.innerHTML = html;
      strip.querySelectorAll('[data-quick-idx]').forEach(function (el) {
        el.addEventListener('click', function () {
          Astral.switchActiveMaiden(parseInt(el.getAttribute('data-quick-idx'), 10));
        });
      });
    }

    // 右下活跃增益徽章
    const bBox = document.getElementById('active-buff-pills');
    if (bBox) {
      const now = Date.now();
      bBox.innerHTML = Object.keys(Astral.BUFF_SWEETS).filter(function (k) {
        return (Astral.state.activeBuffs[k] || 0) > now;
      }).map(function (k) {
        const sw = Astral.BUFF_SWEETS[k];
        const rem = Math.ceil((Astral.state.activeBuffs[k] - now) / 60000);
        return '<div class="buff-mini-pill"><img src="' + sw.icon + '" alt="" /><span>' + sw.name + ' ' + rem + 'm</span></div>';
      }).join('');
    }

    // 右侧主界面快捷道具栏
    if (Astral.renderQuickItems) Astral.renderQuickItems();
  };

  // ---------------- 主界面快捷道具栏（悬停 / 手机长按显示效果，点击使用） ----------------
  let tooltipAutoHideTimer = null;

  function hideItemTooltip() {
    if (tooltipAutoHideTimer) { clearTimeout(tooltipAutoHideTimer); tooltipAutoHideTimer = null; }
    const tip = document.getElementById('item-tooltip');
    if (tip) tip.classList.add('hidden');
  }

  function showItemTooltip(item, anchorEl, isTouch) {
    const tip = document.getElementById('item-tooltip');
    if (!tip || !anchorEl) return;
    if (tooltipAutoHideTimer) { clearTimeout(tooltipAutoHideTimer); tooltipAutoHideTimer = null; }
    tip.innerHTML =
      '<div class="item-tooltip-head">' +
        '<img src="' + item.icon + '" alt="" />' +
        '<div><strong>' + item.name + '</strong><small>持有 ×' + item.qty + (item.active ? ' · 生效中' : '') + '</small></div>' +
      '</div>' +
      '<div class="item-tooltip-desc">' + item.desc + '</div>' +
      '<div class="item-tooltip-hint">' + (item.kind === 'sweet' ? '轻点直接享用' : '轻点选择使用对象') + '</div>';
    tip.classList.remove('hidden');

    const rect = anchorEl.getBoundingClientRect();
    const tw = tip.offsetWidth || 220;
    const th = tip.offsetHeight || 96;
    let left = rect.left - tw - 10;
    if (left < 8) left = Math.max(8, Math.min(window.innerWidth - tw - 8, rect.right - tw));
    let top = rect.top + rect.height / 2 - th / 2;
    top = Math.max(8, Math.min(window.innerHeight - th - 8, top));
    tip.style.left = Math.round(left) + 'px';
    tip.style.top = Math.round(top) + 'px';

    if (isTouch) {
      tooltipAutoHideTimer = setTimeout(hideItemTooltip, 2400);
    }
  }

  function openItemTargetModal(kind, id) {
    if (kind !== 'elixir') return;
    const def = Astral.ELIXIR_ITEMS[id];
    if (!def) return;
    const bag = Astral.state.elixirs;
    const qty = bag[id] || 0;
    const cap = Astral.getLevelCap();
    const list = Astral.state.team.concat(Astral.state.archive);

    const body = document.getElementById('item-target-body');
    body.innerHTML =
      '<div class="modal-head">' +
        '<div style="display:flex;align-items:center;gap:8px;"><img class="px" src="' + def.icon + '" style="width:26px;height:26px;" /><h3>' + def.name + ' · 持有 ×' + qty + '</h3></div>' +
        '<button class="icon-close" id="btn-close-item-target">✕</button>' +
      '</div>' +
      '<div class="small-muted" style="margin-bottom:4px;">' + def.desc + '</div>' +
      '<div class="target-maiden-list">' +
        list.map(function (m) {
          const sp = Astral.getSpecies(m.speciesId);
          const inTeam = Astral.state.team.some(function (t) { return t.uid === m.uid; });
          let disabled = qty <= 0;
          let sub = '';
          if (m.level >= cap) { disabled = true; sub = '已达等级上限 Lv.' + cap; }
          else {
            const need = Astral.getExpToNextLevel(m.level, m.speciesId);
            sub = 'EXP ' + (m.exp || 0) + ' / ' + need;
          }
          return '<button class="target-maiden-btn" data-use-target-uid="' + m.uid + '" ' + (disabled ? 'disabled' : '') + '>' +
            '<img src="' + Astral.getSpriteUrl(m.speciesId, m.isShiny) + '" alt="" />' +
            '<div class="target-maiden-meta">' +
              '<strong>' + (m.isShiny ? '✦ ' : '') + sp.name + ' <span class="plate-lv">Lv.' + m.level + '</span>' + (inTeam ? ' <span class="kind-chip">编队</span>' : '') + '</strong>' +
              '<small>' + sub + '</small>' +
            '</div>' +
          '</button>';
        }).join('') +
      '</div>';

    document.getElementById('modal-item-target').classList.remove('hidden');
    document.getElementById('btn-close-item-target').addEventListener('click', function () {
      document.getElementById('modal-item-target').classList.add('hidden');
    });
    body.querySelectorAll('[data-use-target-uid]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const uid = parseInt(btn.getAttribute('data-use-target-uid'), 10);
        const r = Astral.useElixir(uid, id);
        if (!r.ok) { Astral.toast(r.msg, 'warn'); return; }
        Astral.pushLog('对 ' + Astral.getSpecies(Astral.findOwnedByUid(uid).speciesId).name + ' 使用了 ' + def.name, 'loot');
        Astral.toast('已使用 ' + def.name, 'ok');
        Astral.refreshHud();
        if (Astral.runtime.activeTab === 'squad') Astral.renderSquadView();
        if ((bag[id] || 0) <= 0) document.getElementById('modal-item-target').classList.add('hidden');
        else openItemTargetModal(kind, id);
      });
    });
  }

  Astral.renderQuickItems = function () {
    const tray = document.getElementById('quick-items-tray');
    const listEl = document.getElementById('quick-items-list');
    const countEl = document.getElementById('quick-items-count');
    if (!tray || !listEl || !countEl) return;

    tray.classList.toggle('collapsed', !!Astral.runtime.itemsCollapsed);

    const owned = [];
    Object.keys(Astral.BUFF_SWEETS).forEach(function (k) {
      const qty = Astral.state.sweets[k] || 0;
      if (qty > 0) {
        const it = Astral.BUFF_SWEETS[k];
        owned.push({ kind: 'sweet', id: k, name: it.name, icon: it.icon, desc: it.desc, qty: qty, active: Astral.isBuffActive(k) });
      }
    });

    countEl.textContent = String(owned.length);
    if (owned.length === 0) {
      listEl.innerHTML = '<button class="quick-item-empty" id="btn-empty-goto-shop">暂无<br/>去工坊</button>';
      const goBtn = document.getElementById('btn-empty-goto-shop');
      if (goBtn) goBtn.addEventListener('click', function () { Astral.switchTab('shop'); });
      return;
    }

    listEl.innerHTML = owned.map(function (it, idx) {
      return '<button class="quick-item-slot' + (it.active ? ' buff-active' : '') + '" data-qitem-idx="' + idx + '">' +
        '<img src="' + it.icon + '" alt="" />' +
        '<span class="quick-item-qty">×' + it.qty + '</span>' +
      '</button>';
    }).join('');

    listEl.querySelectorAll('[data-qitem-idx]').forEach(function (btn) {
      const item = owned[parseInt(btn.getAttribute('data-qitem-idx'), 10)];
      let pressTimer = null;
      let longPressed = false;
      let startX = 0, startY = 0;

      // 桌面端鼠标悬停显示效果
      btn.addEventListener('mouseenter', function () { showItemTooltip(item, btn, false); });
      btn.addEventListener('mouseleave', hideItemTooltip);

      // 手机端长按 380ms 显示效果，并阻止误触使用与系统菜单
      btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      btn.addEventListener('touchstart', function (e) {
        longPressed = false;
        const t = e.touches && e.touches[0];
        if (t) { startX = t.clientX; startY = t.clientY; }
        pressTimer = setTimeout(function () {
          longPressed = true;
          showItemTooltip(item, btn, true);
        }, 380);
      }, { passive: true });
      btn.addEventListener('touchmove', function (e) {
        if (!pressTimer || !e.touches || !e.touches[0]) return;
        const dx = Math.abs(e.touches[0].clientX - startX);
        const dy = Math.abs(e.touches[0].clientY - startY);
        if (dx > 10 || dy > 10) { clearTimeout(pressTimer); pressTimer = null; }
      }, { passive: true });
      const cancelTouch = function () {
        if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; }
      };
      btn.addEventListener('touchend', cancelTouch);
      btn.addEventListener('touchcancel', cancelTouch);

      // 轻点使用道具
      btn.addEventListener('click', function (e) {
        if (longPressed) { e.preventDefault(); longPressed = false; return; }
        hideItemTooltip();
        if (item.kind === 'sweet') {
          const r = Astral.useSweet(item.id);
          if (!r.ok) Astral.toast(r.msg, 'warn');
          else Astral.toast('已享用 ' + item.name, 'ok');
          Astral.refreshHud();
          if (Astral.runtime.activeTab === 'shop') Astral.renderShopView();
        } else {
          openItemTargetModal(item.kind, item.id);
        }
      });
    });
  };

  // 仅在窗口尺寸变更或首次显示时计算静态头顶与脚下锚点，保证角色出招/受击/弹跳时铭牌纹丝不动
  let lastStageSizeKey = '';
  function positionOverheadPlates(force) {
    if (!Astral.Stage || !Astral.Stage.projectAnchorToStage) return;
    const pEl = document.getElementById('plate-player');
    const eEl = document.getElementById('plate-enemy');
    const fpEl = document.getElementById('foot-player');
    const feEl = document.getElementById('foot-enemy');
    if (!pEl || !eEl || !fpEl || !feEl) return;
    const an = Astral.Stage.getBattleAnchors ? Astral.Stage.getBattleAnchors() : { pX: 186, eX: 454, footY: 308, spriteScale: 1 };
    const headY = Math.round(an.footY - 96 * an.spriteScale);
    const footTagY = Math.round(an.footY + 6);
    const pPt = Astral.Stage.projectAnchorToStage(an.pX, headY);
    const key = Math.round(pPt.width) + 'x' + Math.round(pPt.height);
    if (!force && key === lastStageSizeKey) return;
    lastStageSizeKey = key;
    const ePt = Astral.Stage.projectAnchorToStage(an.eX, headY);
    const pfPt = Astral.Stage.projectAnchorToStage(an.pX, footTagY);
    const efPt = Astral.Stage.projectAnchorToStage(an.eX, footTagY);
    const isMobile = pPt.width <= 860;
    const plateW = isMobile ? 84 : 100;
    const halfW = plateW / 2;
    const minY = isMobile ? 96 : 122;
    const maxY = Math.max(minY, pPt.height - 108);

    let px = Math.max(halfW + 8, Math.min(pPt.width - halfW - 8, pPt.x));
    let ex = Math.max(halfW + 8, Math.min(ePt.width - halfW - (isMobile ? 72 : 80), ePt.x));
    const minGap = plateW + 8;
    if (ex - px < minGap) {
      ex = Math.min(ePt.width - halfW - (isMobile ? 72 : 80), Math.max(px + minGap, ex));
      px = Math.max(halfW + 6, ex - minGap);
    }
    const py = Math.max(minY, Math.min(maxY, pPt.y));
    const ey = Math.max(minY, Math.min(maxY, ePt.y));

    pEl.style.left = Math.round(px) + 'px';
    pEl.style.top = Math.round(py) + 'px';
    eEl.style.left = Math.round(ex) + 'px';
    eEl.style.top = Math.round(ey) + 'px';

    // 脚下静态等级与名称铭牌
    const footMaxY = isMobile ? Math.max(180, pPt.height - 142) : Math.max(200, pPt.height - 104);
    const fpy = Math.min(footMaxY, pfPt.y);
    const fey = Math.min(footMaxY, efPt.y);
    fpEl.style.left = Math.round(px) + 'px';
    fpEl.style.top = Math.round(fpy) + 'px';
    feEl.style.left = Math.round(ex) + 'px';
    feEl.style.top = Math.round(fey) + 'px';
  }

  Astral.refreshStageHudFast = function () {
    if (!Astral.state.started) return;
    positionOverheadPlates(false);
    const rt = Astral.runtime;
    const ch = Astral.getChapterById(Astral.state.currentChapterId);
    const total = Math.max(1, ch.totalSteps);
    const curStep = Math.min(total, rt.routeIndex + 1);
    const pct = Math.min(100, ((rt.routeIndex + (rt.phase === 'travel' ? rt.travelProgress : 0.85)) / total) * 100);
    document.getElementById('ribbon-fill').style.width = pct.toFixed(1) + '%';
    document.getElementById('ribbon-step').textContent = curStep + ' / ' + total;
    document.getElementById('ribbon-segment').textContent = (rt.currentNode && rt.currentNode.seg) ? rt.currentNode.seg.name : ch.subTitle;

    // 行动微横幅
    const banner = document.getElementById('stage-banner');
    const bTxt = document.getElementById('stage-banner-text');
    const phaseMap = {
      travel: '星海巡航中…', encounter: '遭遇对手！', capture: '六芒星契约阵展开…',
      center: '补给港休整恢复', mystery: '星海空投降落', boss_intro: '强敌登场！'
    };
      if (rt.phase === 'windup' || rt.phase === 'strike' || rt.phase === 'recover') {
      const mv = rt.pendingMove;
      bTxt.textContent = mv ? mv.name : '交战中';
      const mvType = mv && Astral.TYPES[mv.type];
      banner.style.borderColor = mvType ? mvType.color : '';
      banner.classList.remove('hidden');
    } else if (rt.phase === 'encounter' && rt.currentTrainer) {
      bTxt.textContent = (rt.currentTrainer.isContractor ? '遭遇契约师 · ' : '挑战 · ') + rt.currentTrainer.name;
      banner.style.borderColor = 'rgba(244, 208, 120, 0.72)';
      banner.classList.remove('hidden');
    } else if (phaseMap[rt.phase]) {
      bTxt.textContent = phaseMap[rt.phase];
      banner.style.borderColor = '';
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }

    // 右上角对方契约师 / 镇灵者铭牌与精雕剩余可战结晶
    const ecHud = document.getElementById('enemy-contractor-hud');
    if (ecHud) {
      const showTrainerHud = rt.currentTrainer && Array.isArray(rt.trainerSlots) && rt.trainerSlots.length > 0 &&
        rt.phase !== 'travel' && rt.phase !== 'center' && rt.phase !== 'mystery';
      if (showTrainerHud) {
        ecHud.classList.remove('hidden');
        const roleEl = document.getElementById('ec-role');
        if (roleEl) {
          roleEl.textContent = rt.currentTrainer.isContractor ? '对方契约师' : '镇灵者';
          roleEl.classList.toggle('role-boss', !rt.currentTrainer.isContractor);
        }
        const nameEl = document.getElementById('ec-name');
        if (nameEl) nameEl.textContent = rt.currentTrainer.name;
        const cEl = document.getElementById('ec-crystals');
        if (cEl) {
          const stateSig = rt.trainerSlots.join('|');
          if (cEl.getAttribute('data-sig') !== stateSig) {
            cEl.setAttribute('data-sig', stateSig);
            cEl.innerHTML = rt.trainerSlots.map(function (st, idx) {
              return buildContractorGemSvg(st, idx);
            }).join('');
          }
        }
      } else {
        ecHud.classList.add('hidden');
      }
    }

    // 我方头顶无数值极简状态栏（属性 / 血量条 / 行动条）+ 脚下静态等级名称
    const pPlate = document.getElementById('plate-player');
    const pFoot = document.getElementById('foot-player');
    const pf = Astral.getDisplayFighter();
    if (pf) {
      pPlate.classList.remove('hidden');
      if (pFoot) pFoot.classList.remove('hidden');
      const sp = Astral.getSpecies(pf.speciesId);
      const st = Astral.getMaidenStats(pf);
      const hpPct = Math.max(0, Math.min(100, (pf.hp / st.maxHp) * 100));
      document.getElementById('pp-types').innerHTML = typePillsHtml(sp.types);
      const fill = document.getElementById('pp-hp-fill');
      fill.style.width = hpPct.toFixed(1) + '%';
      fill.className = 'hp-fill' + (hpPct < 25 ? ' hp-low' : (hpPct < 55 ? ' hp-mid' : ''));
      document.getElementById('pp-hp-lag').style.width = hpPct.toFixed(1) + '%';

      const pAtbEl = document.getElementById('pp-atb-fill');
      if (pAtbEl) {
        const showAtb = rt.enemy && rt.phase !== 'travel' && rt.phase !== 'center' && rt.phase !== 'mystery' && rt.phase !== 'capture';
        const pAtb = showAtb ? Math.max(0, Math.min(100, rt.playerAtb || 0)) : 0;
        pAtbEl.style.width = pAtb.toFixed(1) + '%';
        pAtbEl.classList.toggle('atb-ready', pAtb >= 99);
      }

      const fpLv = document.getElementById('fp-lv');
      const fpName = document.getElementById('fp-name');
      if (fpLv) fpLv.textContent = 'Lv.' + pf.level;
      if (fpName) fpName.textContent = (pf.isShiny ? '✦ ' : '') + sp.name;

      const sEl = document.getElementById('pp-status');
      if (pf.status && Astral.STATUS_META[pf.status]) {
        const sm = Astral.STATUS_META[pf.status];
        sEl.textContent = sm.short; sEl.style.background = sm.bg; sEl.style.color = sm.color;
        sEl.classList.remove('hidden');
      } else sEl.classList.add('hidden');
    } else {
      pPlate.classList.add('hidden');
      if (pFoot) pFoot.classList.add('hidden');
    }

    // 敌方头顶无数值极简状态栏 + 脚下静态等级名称（收服阶段自动隐藏）
    const ePlate = document.getElementById('plate-enemy');
    const eFoot = document.getElementById('foot-enemy');
    if (rt.enemy && rt.phase !== 'travel' && rt.phase !== 'center' && rt.phase !== 'mystery' && rt.phase !== 'capture') {
      ePlate.classList.remove('hidden');
      if (eFoot) eFoot.classList.remove('hidden');
      const esp = Astral.getSpecies(rt.enemy.speciesId);
      const ePct = Math.max(0, Math.min(100, (rt.enemy.hp / rt.enemy.maxHp) * 100));
      document.getElementById('pe-types').innerHTML = typePillsHtml(esp.types);
      document.getElementById('pe-hp-fill').style.width = ePct.toFixed(1) + '%';
      document.getElementById('pe-hp-lag').style.width = ePct.toFixed(1) + '%';
      document.getElementById('pe-caught').classList.toggle('hidden', !Astral.state.pokedex[esp.id]);

      const eAtbEl = document.getElementById('pe-atb-fill');
      if (eAtbEl) {
        const eAtb = Math.max(0, Math.min(100, rt.enemyAtb || 0));
        eAtbEl.style.width = eAtb.toFixed(1) + '%';
        eAtbEl.classList.toggle('atb-ready', eAtb >= 99);
      }

      const feLv = document.getElementById('fe-lv');
      const feName = document.getElementById('fe-name');
      if (feLv) feLv.textContent = 'Lv.' + rt.enemy.level;
      if (feName) feName.textContent = (rt.enemy.isShiny ? '✦ ' : '') + esp.name;

      const esEl = document.getElementById('pe-status');
      if (rt.enemy.status && Astral.STATUS_META[rt.enemy.status]) {
        const sm = Astral.STATUS_META[rt.enemy.status];
        esEl.textContent = sm.short; esEl.style.background = sm.bg; esEl.style.color = sm.color;
        esEl.classList.remove('hidden');
      } else esEl.classList.add('hidden');
    } else {
      ePlate.classList.add('hidden');
      if (eFoot) eFoot.classList.add('hidden');
    }
  };

  // ---------------- 抽屉视图切换 ----------------
  const TAB_META = {
    map:    { title: '万界星图', icon: 'art/icons/ico_nav_map.png' },
    squad:  { title: '契约编队', icon: 'art/icons/ico_nav_squad.png' },
    codex:  { title: '图鉴',     icon: 'art/icons/ico_nav_codex.png' },
    dorm:   { title: '星海后宅', icon: 'art/icons/ico_nav_dorm.png' },
    shop:   { title: '星海工坊', icon: 'art/icons/ico_nav_shop.png' },
    events: { title: '星海活动', icon: 'art/icons/ico_nav_events.png' }
  };

  Astral.switchTab = function (tab) {
    Astral.runtime.activeTab = tab;
    document.querySelectorAll('.dock-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-tab') === tab);
    });
    const overlay = document.getElementById('panel-overlay');
    if (tab === 'voyage') { overlay.classList.add('hidden'); return; }
    overlay.classList.remove('hidden');
    const meta = TAB_META[tab] || TAB_META.map;
    document.getElementById('panel-title').textContent = meta.title;
    document.getElementById('panel-title-ico').src = meta.icon;
    document.querySelectorAll('.tab-pane').forEach(function (p) { p.classList.add('hidden'); });
    const pane = document.getElementById('tab-' + tab);
    if (pane) pane.classList.remove('hidden');

    if (tab === 'map') Astral.renderStarChart();
    else if (tab === 'squad') Astral.renderSquadView();
    else if (tab === 'codex') Astral.renderCodexView();
    else if (tab === 'dorm') Astral.renderDormView();
    else if (tab === 'shop') Astral.renderShopView();
    else if (tab === 'events') Astral.renderEventsView();
  };

  // ---------------- 星海活动中心（可扩展框架） ----------------
  Astral.renderEventsView = function () {
    const filter = Astral.runtime.eventFilter || 'all';
    const filterRow = document.getElementById('events-filter-row');
    if (filterRow) {
      filterRow.querySelectorAll('[data-evt-filter]').forEach(function (btn) {
        const active = btn.getAttribute('data-evt-filter') === filter;
        btn.classList.toggle('chip-on', active);
        btn.onclick = function () {
          Astral.runtime.eventFilter = btn.getAttribute('data-evt-filter');
          Astral.renderEventsView();
        };
      });
    }
    const grid = document.getElementById('events-grid');
    if (!grid) return;
    const list = (Astral.EVENTS_REGISTRY || []).filter(function (ev) {
      return filter === 'all' || ev.category === filter;
    });
    grid.innerHTML = list.length ? list.map(function (ev) {
      const rewardImgs = (ev.rewards || []).map(function (ico) {
        return '<img src="' + ico + '" alt="" />';
      }).join('');
      return '<article class="event-card" style="--evt-accent:' + (ev.accent || '#f4d078') + '" data-evt-id="' + ev.id + '">' +
        '<div class="event-card-top">' +
          '<img class="event-card-ico" src="' + ev.icon + '" alt="" />' +
          '<div class="event-card-meta"><strong>' + ev.title + '</strong><small>' + ev.categoryLabel + ' · ' + ev.subtitle + '</small></div>' +
          '<span class="event-status-pill">' + ev.status + '</span>' +
        '</div>' +
        '<p class="event-card-desc">' + ev.desc + '</p>' +
        '<div class="event-card-foot">' +
          '<div class="event-rewards-row">' + rewardImgs + '</div>' +
          '<span class="event-period">' + ev.period + '</span>' +
        '</div>' +
      '</article>';
    }).join('') : '<div class="small-muted" style="grid-column:1/-1;text-align:center;padding:24px;">该分类暂无活动</div>';

    grid.querySelectorAll('[data-evt-id]').forEach(function (card) {
      card.addEventListener('click', function () {
        const id = card.getAttribute('data-evt-id');
        const ev = (Astral.EVENTS_REGISTRY || []).find(function (x) { return x.id === id; });
        if (!ev) return;
        if (typeof ev.onAction === 'function') ev.onAction();
        else Astral.toast('【' + ev.title + '】活动即将开启，敬请期待', 'info');
      });
    });
  };

  // ---------------- 契约编队与档案库（支持拖拽上下阵 / 调序 / 折叠栏） ----------------
  function renderMaidenCardHtml(m, from, teamIdx) {
    const sp = Astral.getSpecies(m.speciesId);
    const st = Astral.getMaidenStats(m);
    const hpPct = Math.max(0, Math.min(100, Math.round((m.hp / st.maxHp) * 100)));
    const inDorm = Astral.isInDorm(m.uid);
    const rar = sp.rarity || 1;
    return '<div class="maiden-card rarity-' + rar + (m.isShiny ? ' shiny-card' : '') + '" draggable="true" ' +
      'data-drag-uid="' + m.uid + '" data-drag-from="' + from + '" ' +
      (teamIdx !== undefined ? ('data-team-idx="' + teamIdx + '" ') : '') +
      'data-open-uid="' + m.uid + '">' +
      '<span class="card-lv">Lv.' + m.level + '</span>' +
      (m.isShiny ? '<span class="card-star">✦</span>' : '') +
      '<div class="mon-thumb"><img src="' + Astral.getSpriteUrl(m.speciesId, m.isShiny) + '" alt="" /></div>' +
      '<strong>' + sp.name + '</strong>' +
      '<div class="card-types">' + typePillsHtml(sp.types) + '</div>' +
      (from === 'team' ? '<div class="card-hp"><i style="width:' + hpPct + '%"></i></div>' : '') +
      (inDorm ? '<span class="card-dorm-tag">后宅中</span>' : '') +
    '</div>';
  }

  Astral.renderSquadView = function () {
    const sq = document.getElementById('squad-grid');
    let tHtml = '';
    for (let i = 0; i < 6; i++) {
      const m = Astral.state.team[i];
      if (!m) tHtml += '<div class="maiden-card empty-slot" data-drop-slot="' + i + '">+ 空位</div>';
      else tHtml += renderMaidenCardHtml(m, 'team', i);
    }
    sq.innerHTML = tHtml;

    const archGrid = document.getElementById('archive-grid');
    const toggleBtn = document.getElementById('btn-toggle-archive');
    toggleBtn.textContent = (Astral.runtime.archiveCollapsed ? '▸' : '▾') + ' 少女档案库';
    archGrid.classList.toggle('hidden', !!Astral.runtime.archiveCollapsed);

    const sortBy = document.getElementById('sel-archive-sort').value || 'lv';
    const sorted = Astral.state.archive.slice().sort(function (a, b) {
      if (sortBy === 'id') return a.speciesId - b.speciesId;
      if (sortBy === 'rarity') return Astral.getSpecies(b.speciesId).rarity - Astral.getSpecies(a.speciesId).rarity;
      return b.level - a.level;
    });
    archGrid.innerHTML = sorted.length
      ? sorted.map(function (m) { return renderMaidenCardHtml(m, 'archive'); }).join('')
      : '<div class="small-muted" style="grid-column:1/-1;text-align:center;padding:18px;">档案库空空如也，继续航行缔结新契约吧</div>';

    document.getElementById('chk-keep-dup').checked = !!Astral.state.settings.keepDup;

    // 点击打开少女详情页
    document.querySelectorAll('#tab-squad [data-open-uid]').forEach(function (el) {
      el.addEventListener('click', function () {
        Astral.openProfile(parseInt(el.getAttribute('data-open-uid'), 10));
      });
    });

    // HTML5 拖拽：编队互换 / 档案库拖入上阵 / 编队拖回档案库下阵
    let dragInfo = null;
    document.querySelectorAll('#tab-squad [draggable="true"]').forEach(function (card) {
      card.addEventListener('dragstart', function (e) {
        dragInfo = { uid: parseInt(card.getAttribute('data-drag-uid'), 10), from: card.getAttribute('data-drag-from'), idx: card.getAttribute('data-team-idx') };
        card.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        try { e.dataTransfer.setData('text/plain', String(dragInfo.uid)); } catch (err) {}
      });
      card.addEventListener('dragend', function () {
        card.classList.remove('dragging');
        document.querySelectorAll('.drag-over').forEach(function (x) { x.classList.remove('drag-over'); });
      });
    });

    document.querySelectorAll('#squad-grid [data-team-idx], #squad-grid [data-drop-slot]').forEach(function (slotEl) {
      slotEl.addEventListener('dragover', function (e) { e.preventDefault(); slotEl.classList.add('drag-over'); });
      slotEl.addEventListener('dragleave', function () { slotEl.classList.remove('drag-over'); });
      slotEl.addEventListener('drop', function (e) {
        e.preventDefault();
        slotEl.classList.remove('drag-over');
        if (!dragInfo) return;
        const rawIdx = slotEl.getAttribute('data-team-idx') !== null ? slotEl.getAttribute('data-team-idx') : slotEl.getAttribute('data-drop-slot');
        const targetIdx = parseInt(rawIdx, 10);
        if (dragInfo.from === 'team') {
          Astral.swapTeamSlots(parseInt(dragInfo.idx, 10), targetIdx);
        } else {
          const r = Astral.deployFromArchive(dragInfo.uid, targetIdx);
          if (!r.ok) Astral.toast(r.msg, 'warn');
        }
        Astral.renderSquadView();
        Astral.refreshHud();
      });
    });

    const archZone = document.getElementById('archive-drop-zone');
    archZone.ondragover = function (e) { if (dragInfo && dragInfo.from === 'team') { e.preventDefault(); archZone.classList.add('drag-over'); } };
    archZone.ondragleave = function () { archZone.classList.remove('drag-over'); };
    archZone.ondrop = function (e) {
      e.preventDefault();
      archZone.classList.remove('drag-over');
      if (dragInfo && dragInfo.from === 'team') {
        const r = Astral.removeFromTeamToArchive(dragInfo.uid);
        if (!r.ok) Astral.toast(r.msg, 'warn');
        Astral.renderSquadView();
        Astral.refreshHud();
      }
    };
  };

  // ---------------- 少女圣殿详情弹窗（含可视化家族进化链，无称号/阵营/初醒） ----------------
  Astral.openProfile = function (uid) {
    const m = Astral.findOwnedByUid(uid);
    if (!m) return;
    const sp = Astral.getSpecies(m.speciesId);
    const st = Astral.getMaidenStats(m);
    const inTeamIdx = Astral.state.team.findIndex(function (x) { return x.uid === m.uid; });
    const family = Astral.getFamilyChain(sp.familyId);
    const learnable = Astral.getAllLearnableMoves(sp);

    const effBase = Astral.getEffectiveBaseStats(sp, !!m.isShiny);
    const effBst = effBase.baseHp + effBase.baseAtk + effBase.baseDef + effBase.baseSpA + effBase.baseSpD + effBase.baseSpd;

    const statRows = [
      ['HP', st.maxHp, 360], ['物攻', st.atk, 260], ['物防', st.def, 260],
      ['特攻', st.spa, 260], ['特防', st.spd, 260], ['速度', st.spe, 260]
    ].map(function (r) {
      return '<div class="stat-row"><label>' + r[0] + '</label><div class="sbar"><i style="width:' + Math.min(100, Math.round((r[1] / r[2]) * 100)) + '%"></i></div><strong>' + r[1] + '</strong></div>';
    }).join('');

    const baseStatRows = [
      ['HP', effBase.baseHp], ['物攻', effBase.baseAtk], ['物防', effBase.baseDef],
      ['特攻', effBase.baseSpA], ['特防', effBase.baseSpD], ['速度', effBase.baseSpd]
    ].map(function (r) {
      return '<div class="stat-row"><label>' + r[0] + '</label><div class="sbar sbar-base"><i style="width:' + Math.min(100, Math.round((r[1] / 160) * 100)) + '%"></i></div><strong>' + r[1] + '</strong></div>';
    }).join('');

    const familyHtml = '<div class="sanctuary-family-chain"><h4>家族进化链</h4><div class="family-flow">' +
      family.map(function (fm, idx) {
        const caught = !!Astral.state.pokedex[fm.id];
        const cls = 'family-node' + (fm.id === sp.id ? ' current' : '') + (!caught ? ' uncaught' : '');
        const arrow = idx < family.length - 1 ? '<span class="family-arrow">→ Lv.' + (fm.evolveReq || '?') + ' →</span>' : '';
        return '<div class="' + cls + '"><img src="' + Astral.getSpriteUrl(fm.id, m.isShiny) + '" alt="" /><div>' + fm.name + '</div></div>' + arrow;
      }).join('') +
    '</div></div>';

    const movesHtml = learnable.map(function (mv) {
      const learned = m.level >= mv.learnLv;
      const locked = m.lockedMoveId === mv.id;
      const t = Astral.TYPES[mv.type] || Astral.TYPES.normal;
      return '<button class="move-card' + (locked ? ' locked-move' : '') + (!learned ? ' unlearned' : '') + '" data-lock-move="' + mv.id + '" ' + (!learned ? 'disabled' : '') + '>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;"><strong>' + mv.name + '</strong><span class="type-pill" style="background:' + t.bg + ';">' + t.name + '</span></div>' +
        '<div class="small-muted">Lv.' + mv.learnLv + ' · ' + (mv.cat === 'physical' ? '物理' : '特殊') + ' · 威力 ' + mv.power + (locked ? ' · 已锁定' : '') + '</div>' +
      '</button>';
    }).join('');

    const elixirBtns = Object.keys(Astral.ELIXIR_ITEMS).map(function (k) {
      const it = Astral.ELIXIR_ITEMS[k];
      const cnt = Astral.state.elixirs[k] || 0;
      return '<button class="elixir-use-btn" data-use-elixir="' + k + '" ' + (cnt <= 0 ? 'disabled' : '') + '>' +
        '<img src="' + it.icon + '" alt="" />' +
        '<span><strong>' + it.name + ' ×' + cnt + '</strong><small>+' + it.exp.toLocaleString() + ' EXP</small></span>' +
      '</button>';
    }).join('');

    const body = document.getElementById('profile-body');
    body.innerHTML =
      '<div class="modal-head"><h3>' + sp.name + '</h3><button class="icon-close" id="btn-close-prof">✕</button></div>' +
      '<div class="profile-top">' +
        '<div class="profile-portrait-box"><img src="' + Astral.getSpriteUrl(m.speciesId, m.isShiny) + '" alt="" /></div>' +
        '<div class="profile-info">' +
          '<h3>' + (m.isShiny ? '<span class="gold-text">✦</span>' : '') + sp.name + ' <span class="plate-lv">Lv.' + m.level + '</span></h3>' +
          '<div class="card-types" style="justify-content:flex-start;margin-bottom:6px;">' + typePillsHtml(sp.types) + '</div>' +
          '<div class="small-muted">定位：' + sp.roleLabel + ' · 种族总和：' + effBst + (effBst !== sp.bst ? '（基础 ' + sp.bst + '）' : '') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="profile-stats-dual">' +
        '<div class="stat-panel-box"><div class="stat-panel-title"><span>当前能力值</span><small>Lv.' + m.level + '</small></div><div class="stat-bars">' + statRows + '</div></div>' +
        '<div class="stat-panel-box"><div class="stat-panel-title"><span>种族值</span><small>总和 ' + effBst + '</small></div><div class="stat-bars">' + baseStatRows + '</div></div>' +
      '</div>' +
      familyHtml +
      '<div class="profile-elixir-bar"><div class="section-label" style="margin-bottom:0;">经验补给</div><div class="profile-elixir-grid">' + elixirBtns + '</div></div>' +
      '<div class="section-label">可习得招式（点击已学会招式锁定优先施放）</div>' +
      '<div class="moves-grid">' + movesHtml + '</div>' +
      '<div class="profile-actions">' +
        (inTeamIdx >= 0 ? '<button class="btn-astral btn-glass" id="btn-prof-bench">下阵归档</button>' : '<button class="btn-astral btn-cyan" id="btn-prof-deploy">上阵出战</button>') +
      '</div>';

    document.getElementById('modal-profile').classList.remove('hidden');
    document.getElementById('btn-close-prof').addEventListener('click', function () {
      document.getElementById('modal-profile').classList.add('hidden');
    });
    body.querySelectorAll('[data-lock-move]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const mvId = btn.getAttribute('data-lock-move');
        m.lockedMoveId = (m.lockedMoveId === mvId) ? null : mvId;
        Astral.saveGame();
        Astral.openProfile(uid);
      });
    });
    body.querySelectorAll('[data-use-elixir]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const r = Astral.useElixir(uid, btn.getAttribute('data-use-elixir'));
        if (!r.ok) Astral.toast(r.msg, 'warn');
        else Astral.toast(r.msg, 'ok');
        Astral.openProfile(uid);
        Astral.refreshHud();
        if (Astral.runtime.activeTab === 'squad') Astral.renderSquadView();
      });
    });
    const depBtn = document.getElementById('btn-prof-deploy');
    if (depBtn) {
      depBtn.addEventListener('click', function () {
        const r = Astral.deployFromArchive(uid);
        if (!r.ok) Astral.toast(r.msg, 'warn');
        else Astral.toast('已上阵出战', 'ok');
        Astral.openProfile(uid);
        if (Astral.runtime.activeTab === 'squad') Astral.renderSquadView();
        Astral.refreshHud();
      });
    }
    const benBtn = document.getElementById('btn-prof-bench');
    if (benBtn) {
      benBtn.addEventListener('click', function () {
        const r = Astral.removeFromTeamToArchive(uid);
        if (!r.ok) Astral.toast(r.msg, 'warn');
        else Astral.toast('已下阵归档', 'info');
        Astral.openProfile(uid);
        if (Astral.runtime.activeTab === 'squad') Astral.renderSquadView();
        Astral.refreshHud();
      });
    }
  };

  // ---------------- 万界图鉴（无数字角标，按世界折叠） ----------------
  Astral.renderCodexView = function () {
    const selType = document.getElementById('sel-codex-type');
    if (selType.options.length <= 1) {
      Astral.TYPE_ORDER.forEach(function (tid) {
        const opt = document.createElement('option');
        opt.value = tid; opt.textContent = Astral.TYPES[tid].name;
        selType.appendChild(opt);
      });
    }
    const q = (document.getElementById('inp-codex-search').value || '').trim().toLowerCase();
    const tf = selType.value || 'all';
    const onlyOwned = !!document.getElementById('chk-codex-owned').checked;

    const container = document.getElementById('codex-regions');
    container.innerHTML = Astral.MULTIVERSE_WORLDS.map(function (w) {
      const collapsed = !!Astral.runtime.codexCollapsed[w.id];
      const list = Astral.MONSTER_DB.filter(function (sp) {
        if (sp.world !== w.id) return false;
        if (onlyOwned && !Astral.state.pokedex[sp.id]) return false;
        if (tf !== 'all' && sp.types.indexOf(tf) < 0) return false;
        if (q && sp.name.toLowerCase().indexOf(q) < 0 && String(sp.id).indexOf(q) < 0) return false;
        return true;
      });
      const gridHtml = collapsed ? '' : (!w.unlocked
        ? '<div class="small-muted" style="padding:16px;text-align:center;">' + w.desc + '</div>'
        : '<div class="codex-grid">' + list.map(function (sp) {
            const caught = !!Astral.state.pokedex[sp.id];
            return '<div class="codex-card rarity-' + (sp.rarity || 1) + (caught ? '' : ' uncaught') + '" data-codex-id="' + sp.id + '">' +
              '<span class="cid">No.' + String(sp.id).padStart(3, '0') + '</span>' +
              '<img src="' + Astral.getSpriteUrl(sp.id, false) + '" alt="" />' +
              '<strong>' + (caught ? sp.name : '???') + '</strong>' +
            '</div>';
          }).join('') + '</div>');

      return '<div class="codex-region-box">' +
        '<button class="codex-region-head" data-fold-world="' + w.id + '">' +
          '<span>' + (collapsed ? '▸ ' : '▾ ') + w.code + ' ' + w.name + '</span>' +
          '<small>' + w.enName + '</small>' +
        '</button>' +
        gridHtml +
      '</div>';
    }).join('');

    container.querySelectorAll('[data-fold-world]').forEach(function (b) {
      b.addEventListener('click', function () {
        const wid = b.getAttribute('data-fold-world');
        Astral.runtime.codexCollapsed[wid] = !Astral.runtime.codexCollapsed[wid];
        Astral.renderCodexView();
      });
    });
    container.querySelectorAll('[data-codex-id]').forEach(function (c) {
      c.addEventListener('click', function () {
        Astral.openCodexDetail(parseInt(c.getAttribute('data-codex-id'), 10), false);
      });
    });
  };

  Astral.openCodexDetail = function (speciesId, previewShiny) {
    const sp = Astral.getSpecies(speciesId);
    const caught = !!Astral.state.pokedex[speciesId];
    const eff = Astral.getEffectiveBaseStats(sp, previewShiny, 0);
    const family = Astral.getFamilyChain(sp.familyId);
    const moves = Astral.getAllLearnableMoves(sp);
    const body = document.getElementById('codex-detail-body');
    body.innerHTML =
      '<div class="modal-head"><h3>No.' + String(sp.id).padStart(3, '0') + ' ' + (caught ? sp.name : '未收录') + '</h3><button class="icon-close" id="btn-close-cdex">✕</button></div>' +
      '<div class="profile-top">' +
        '<div class="profile-portrait-box"><img src="' + Astral.getSpriteUrl(sp.id, previewShiny) + '" alt="" style="' + (caught ? '' : 'filter:brightness(0.18);') + '" /></div>' +
        '<div class="profile-info">' +
          '<h3>' + (caught ? sp.name : '???') + ' <button class="btn-astral btn-glass" id="btn-toggle-dex-shiny" style="padding:3px 9px;font-size:11px;">' + (previewShiny ? '✦ 星辉态' : '常规态') + '</button></h3>' +
          '<div class="card-types" style="justify-content:flex-start;margin-bottom:6px;">' + typePillsHtml(sp.types) + '</div>' +
          '<div class="stat-bars">' +
            [['HP', eff.baseHp], ['物攻', eff.baseAtk], ['物防', eff.baseDef], ['特攻', eff.baseSpA], ['特防', eff.baseSpD], ['速度', eff.baseSpd]].map(function (r) {
              return '<div class="stat-row"><label>' + r[0] + '</label><div class="sbar"><i style="width:' + Math.min(100, Math.round((r[1] / 160) * 100)) + '%"></i></div><strong>' + r[1] + '</strong></div>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="sanctuary-family-chain"><h4>家族进化链</h4><div class="family-flow">' +
        family.map(function (fm, idx) {
          const arrow = idx < family.length - 1 ? '<span class="family-arrow">→ Lv.' + (fm.evolveReq || '?') + ' →</span>' : '';
          return '<div class="family-node' + (fm.id === sp.id ? ' current' : '') + '"><img src="' + Astral.getSpriteUrl(fm.id, previewShiny) + '" alt="" /><div>' + fm.name + '</div></div>' + arrow;
        }).join('') +
      '</div></div>' +
      '<div class="section-label">可习得招式</div>' +
      '<div class="moves-grid">' + moves.map(function (mv) {
        const t = Astral.TYPES[mv.type] || Astral.TYPES.normal;
        return '<div class="move-card"><strong>' + mv.name + '</strong> <span class="type-pill" style="background:' + t.bg + ';">' + t.name + '</span><div class="small-muted">Lv.' + mv.learnLv + ' · 威力 ' + mv.power + '</div></div>';
      }).join('') + '</div>';

    document.getElementById('modal-codex-detail').classList.remove('hidden');
    document.getElementById('btn-close-cdex').addEventListener('click', function () {
      document.getElementById('modal-codex-detail').classList.add('hidden');
    });
    document.getElementById('btn-toggle-dex-shiny').addEventListener('click', function () {
      Astral.openCodexDetail(speciesId, !previewShiny);
    });
  };

  Astral.showNewCodexPopup = function (speciesId, isShiny) {
    const sp = Astral.getSpecies(speciesId);
    const body = document.getElementById('new-codex-body');
    body.innerHTML =
      '<div style="text-align:center;padding:8px 4px;">' +
        '<div class="prologue-eyebrow" style="margin-bottom:6px;">NEW ENTRY</div>' +
        '<img class="px" src="' + Astral.getSpriteUrl(speciesId, isShiny) + '" style="width:104px;height:104px;object-fit:contain;" />' +
        '<h3 style="margin:6px 0;color:#f4d078;">' + (isShiny ? '✦ ' : '') + sp.name + '</h3>' +
        '<div class="card-types" style="margin-bottom:12px;">' + typePillsHtml(sp.types) + '</div>' +
        '<button class="btn-astral btn-gold" id="btn-ok-new-codex">收下收录</button>' +
      '</div>';
    document.getElementById('modal-new-codex').classList.remove('hidden');
    document.getElementById('btn-ok-new-codex').addEventListener('click', function () {
      document.getElementById('modal-new-codex').classList.add('hidden');
    });
  };

  // ---------------- 星海后宅（支持 HTML5 拖拽上下摆放、露台直放与槽位互换） ----------------
  Astral.renderDormView = function () {
    Astral.reconcileDormActors();
    const grid = document.getElementById('dorm-slots-grid');
    const rosterGrid = document.getElementById('dorm-roster-grid');
    const canvasDrop = document.getElementById('dorm-canvas-drop');
    const rosterZone = document.getElementById('dorm-roster-zone');
    const need = Astral.CONFIG.DORM_CRYSTAL_STEPS || 25;

    let html = '';
    for (let i = 0; i < 4; i++) {
      const unlocked = i < Astral.state.dorm.unlocked;
      const slot = Astral.state.dorm.slots[i];
      if (!unlocked) {
        const cost = Astral.DORM_SLOT_COSTS[i] || 0;
        const canBuy = i === Astral.state.dorm.unlocked;
        html += '<div class="dorm-slot-card locked">' +
          '<strong>空位 #' + (i + 1) + '</strong>' +
          '<div class="small-muted">未解锁</div>' +
          '<button class="btn-astral ' + (canBuy ? 'btn-gold' : 'btn-glass') + '" data-unlock-dorm="' + i + '" ' + (canBuy ? '' : 'disabled') + '>' + cost.toLocaleString() + ' 星币解锁</button>' +
        '</div>';
        continue;
      }
      const m = slot && slot.uid ? Astral.findOwnedByUid(slot.uid) : null;
      if (!m) {
        html += '<div class="dorm-slot-card empty-dorm-slot" data-dorm-drop-slot="' + i + '">' +
          '<strong>+ 空位 #' + (i + 1) + '</strong>' +
          '<div class="small-muted">拖入少女入住</div>' +
        '</div>';
      } else {
        const sp = Astral.getSpecies(m.speciesId);
        const pct = Math.min(100, Math.round(((slot.steps || 0) / need) * 100));
        html += '<div class="dorm-slot-card' + (m.isShiny ? ' shiny-card' : '') + '" draggable="true" ' +
          'data-dorm-drag-slot="' + i + '" data-dorm-drag-uid="' + m.uid + '" data-dorm-drop-slot="' + i + '">' +
          '<img src="' + Astral.getSpriteUrl(m.speciesId, m.isShiny) + '" alt="" />' +
          '<strong>' + (m.isShiny ? '✦ ' : '') + sp.name + '</strong>' +
          '<div class="small-muted">结晶进度 ' + (slot.steps || 0) + ' / ' + need + '</div>' +
          '<div class="dorm-progress"><i style="width:' + pct + '%"></i></div>' +
          '<button class="btn-astral btn-glass" data-dorm-remove="' + i + '">请离露台</button>' +
        '</div>';
      }
    }
    grid.innerHTML = html;

    // 渲染下方可入住候选池（纯洁卡片样式，无称号/阵营）
    const avail = Astral.getAllOwned().filter(function (x) { return !Astral.isInDorm(x.uid); }).sort(function (a, b) {
      return b.level - a.level;
    });
    rosterGrid.innerHTML = avail.length
      ? avail.map(function (m) {
          const sp = Astral.getSpecies(m.speciesId);
          return '<div class="maiden-card rarity-' + (sp.rarity || 1) + (m.isShiny ? ' shiny-card' : '') + '" draggable="true" data-dorm-roster-uid="' + m.uid + '" title="拖入上方露台或点击快速入住">' +
            '<span class="card-lv">Lv.' + m.level + '</span>' +
            (m.isShiny ? '<span class="card-star">✦</span>' : '') +
            '<div class="mon-thumb"><img src="' + Astral.getSpriteUrl(m.speciesId, m.isShiny) + '" alt="" /></div>' +
            '<strong>' + sp.name + '</strong>' +
            '<div class="card-types">' + typePillsHtml(sp.types) + '</div>' +
          '</div>';
        }).join('')
      : '<div class="small-muted" style="grid-column:1/-1;text-align:center;padding:14px;">所有契约少女均已在露台休养中</div>';

    // 按钮事件（解锁 / 请离 / 候选池点击快速入住空位）
    grid.querySelectorAll('[data-unlock-dorm]').forEach(function (b) {
      b.addEventListener('click', function () {
        const r = Astral.unlockDormSlot(parseInt(b.getAttribute('data-unlock-dorm'), 10));
        if (!r.ok) Astral.toast(r.msg, 'warn');
        else Astral.toast('已解锁新的露台空位', 'ok');
        Astral.renderDormView();
        Astral.refreshHud();
      });
    });
    grid.querySelectorAll('[data-dorm-remove]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        Astral.assignDormSlot(parseInt(b.getAttribute('data-dorm-remove'), 10), null);
        Astral.renderDormView();
        Astral.refreshHud();
      });
    });
    rosterGrid.querySelectorAll('[data-dorm-roster-uid]').forEach(function (card) {
      card.addEventListener('click', function () {
        const r = Astral.assignFirstFreeDormSlot(parseInt(card.getAttribute('data-dorm-roster-uid'), 10));
        if (!r.ok) return;
        Astral.renderDormView();
        Astral.refreshHud();
      });
    });

    // HTML5 拖拽：候选池 ↔ 露台槽位 / 露台画布 / 槽位互换
    let dormDrag = null;
    const clearDragCls = function () {
      document.querySelectorAll('#tab-dorm .drag-over').forEach(function (x) { x.classList.remove('drag-over'); });
    };

    rosterGrid.querySelectorAll('[data-dorm-roster-uid]').forEach(function (card) {
      card.addEventListener('dragstart', function (e) {
        dormDrag = { from: 'roster', uid: parseInt(card.getAttribute('data-dorm-roster-uid'), 10) };
        card.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        try { e.dataTransfer.setData('text/plain', String(dormDrag.uid)); } catch (err) {}
      });
      card.addEventListener('dragend', function () {
        card.classList.remove('dragging');
        clearDragCls();
        dormDrag = null;
      });
    });

    grid.querySelectorAll('[data-dorm-drag-slot]').forEach(function (card) {
      card.addEventListener('dragstart', function (e) {
        dormDrag = {
          from: 'slot',
          slotIdx: parseInt(card.getAttribute('data-dorm-drag-slot'), 10),
          uid: parseInt(card.getAttribute('data-dorm-drag-uid'), 10)
        };
        card.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        try { e.dataTransfer.setData('text/plain', String(dormDrag.uid)); } catch (err) {}
      });
      card.addEventListener('dragend', function () {
        card.classList.remove('dragging');
        clearDragCls();
        dormDrag = null;
      });
    });

    grid.querySelectorAll('[data-dorm-drop-slot]').forEach(function (slotEl) {
      slotEl.addEventListener('dragover', function (e) {
        if (!dormDrag) return;
        e.preventDefault();
        slotEl.classList.add('drag-over');
      });
      slotEl.addEventListener('dragleave', function () { slotEl.classList.remove('drag-over'); });
      slotEl.addEventListener('drop', function (e) {
        e.preventDefault();
        slotEl.classList.remove('drag-over');
        if (!dormDrag) return;
        const targetIdx = parseInt(slotEl.getAttribute('data-dorm-drop-slot'), 10);
        if (dormDrag.from === 'slot') {
          Astral.swapDormSlots(dormDrag.slotIdx, targetIdx);
        } else {
          const r = Astral.assignDormSlot(targetIdx, dormDrag.uid);
          if (!r.ok) Astral.toast(r.msg, 'warn');
        }
        dormDrag = null;
        Astral.renderDormView();
        Astral.refreshHud();
      });
    });

    if (canvasDrop) {
      canvasDrop.ondragover = function (e) {
        if (dormDrag && dormDrag.from === 'roster') { e.preventDefault(); canvasDrop.classList.add('drag-over'); }
      };
      canvasDrop.ondragleave = function () { canvasDrop.classList.remove('drag-over'); };
      canvasDrop.ondrop = function (e) {
        e.preventDefault();
        canvasDrop.classList.remove('drag-over');
        if (dormDrag && dormDrag.from === 'roster') {
          const r = Astral.assignFirstFreeDormSlot(dormDrag.uid);
          if (!r.ok) Astral.toast(r.msg, 'warn');
          dormDrag = null;
          Astral.renderDormView();
          Astral.refreshHud();
        }
      };
    }

    if (rosterZone) {
      rosterZone.ondragover = function (e) {
        if (dormDrag && dormDrag.from === 'slot') { e.preventDefault(); rosterZone.classList.add('drag-over'); }
      };
      rosterZone.ondragleave = function () { rosterZone.classList.remove('drag-over'); };
      rosterZone.ondrop = function (e) {
        e.preventDefault();
        rosterZone.classList.remove('drag-over');
        if (dormDrag && dormDrag.from === 'slot') {
          Astral.assignDormSlot(dormDrag.slotIdx, null);
          dormDrag = null;
          Astral.renderDormView();
          Astral.refreshHud();
        }
      };
    }
  };

  // ---------------- 星海工坊 ----------------
  Astral.renderShopView = function () {
    const cryCnt = Astral.getCrystalCount();
    document.getElementById('shop-elixirs').innerHTML = Object.keys(Astral.ELIXIR_ITEMS).map(function (k) {
      const it = Astral.ELIXIR_ITEMS[k];
      const locked = cryCnt < it.crystalReq;
      return '<div class="shop-card"><div class="shop-top"><img class="shop-ico" src="' + it.icon + '" alt="" /><div><strong>' + it.name + '</strong><small>' + it.desc + '</small></div></div>' +
        '<div class="shop-foot"><span class="owned-tag">持有 ' + (Astral.state.elixirs[k] || 0) + '</span>' +
        '<button class="btn-astral btn-gold" data-buy="elixir:' + k + '" ' + (locked ? 'disabled' : '') + '>' + (locked ? ('需' + it.crystalReq + '结晶') : (it.price.toLocaleString() + ' 星币')) + '</button></div></div>';
    }).join('');

    document.getElementById('shop-sweets').innerHTML = Object.keys(Astral.BUFF_SWEETS).map(function (k) {
      const it = Astral.BUFF_SWEETS[k];
      const cnt = Astral.state.sweets[k] || 0;
      return '<div class="shop-card"><div class="shop-top"><img class="shop-ico" src="' + it.icon + '" alt="" /><div><strong>' + it.name + '</strong><small>' + it.desc + '</small></div></div>' +
        '<div class="shop-foot"><span class="owned-tag">持有 ' + cnt + '</span><div style="display:flex;gap:5px;">' +
        (cnt > 0 ? '<button class="btn-astral btn-cyan" data-drink="' + k + '">享用</button>' : '') +
        '<button class="btn-astral btn-gold" data-buy="sweet:' + k + '">2,800</button></div></div></div>';
    }).join('');

    document.querySelectorAll('#tab-shop [data-buy]').forEach(function (b) {
      b.addEventListener('click', function () {
        const parts = b.getAttribute('data-buy').split(':');
        const r = Astral.buyShopItem(parts[0], parts[1]);
        if (!r.ok) Astral.toast(r.msg, 'warn');
        else Astral.toast('购入成功', 'ok');
        Astral.renderShopView(); Astral.refreshHud();
      });
    });
    document.querySelectorAll('#tab-shop [data-drink]').forEach(function (b) {
      b.addEventListener('click', function () {
        const r = Astral.useSweet(b.getAttribute('data-drink'));
        if (!r.ok) Astral.toast(r.msg, 'warn');
        else Astral.toast('已享用茶点，增益生效', 'ok');
        Astral.renderShopView(); Astral.refreshHud();
      });
    });
  };

  // ---------------- 18 属性克制表 ----------------
  function renderTypeMatrix() {
    const tList = Astral.TYPE_ORDER;
    let html = '<table class="types-table"><thead><tr><th>攻 \\ 防</th>';
    tList.forEach(function (d) { html += '<th>' + Astral.TYPES[d].name + '</th>'; });
    html += '</tr></thead><tbody>';
    tList.forEach(function (a) {
      html += '<tr><th>' + Astral.TYPES[a].name + '</th>';
      tList.forEach(function (d) {
        const m = Astral.getTypeEffectiveness(a, [d]);
        const cls = m === 2 ? 'm-2' : (m === 0.5 ? 'm-05' : (m === 0 ? 'm-0' : ''));
        html += '<td class="' + cls + '">' + (m === 1 ? '' : m) + '</td>';
      });
      html += '</tr>';
    });
    html += '</tbody></table>';
    document.getElementById('types-matrix-body').innerHTML = html;
  }

  // ---------------- 开场学院序幕 ----------------
  const ACADEMY_LINES = [
    '欢迎来到源初星海的起点，年轻的契约师。',
    '在【W-01 苍蓝星海】，收集八大海域结晶并挑战星穹竞技场，即可叩响法则圣域之门。',
    '在正式启程前，请登记你的契约师档案吧。'
  ];
  let academyIdx = 0, selectedStarter = 1;

  function renderStarterSelection() {
    const shiny = !!document.getElementById('chk-starter-shiny').checked;
    const grid = document.getElementById('starter-grid');
    grid.innerHTML = [1, 4, 7].map(function (id) {
      const sp = Astral.getSpecies(id);
      return '<button class="starter-card' + (selectedStarter === id ? ' selected' : '') + '" data-starter="' + id + '">' +
        '<img src="' + Astral.getSpriteUrl(id, shiny) + '" alt="" />' +
        '<strong>' + (shiny ? '✦ ' : '') + sp.name + '</strong>' +
        '<div class="card-types" style="margin-top:4px;">' + typePillsHtml(sp.types) + '</div>' +
      '</button>';
    }).join('');
    const ssp = Astral.getSpecies(selectedStarter);
    document.getElementById('starter-detail').textContent = '流派定位：' + ssp.roleLabel + ' · 种族总和：' + ssp.bst;
    document.getElementById('btn-confirm-starter').textContent = '缔结契约：' + (shiny ? '✦ ' : '') + ssp.name;
    grid.querySelectorAll('[data-starter]').forEach(function (b) {
      b.addEventListener('click', function () {
        selectedStarter = parseInt(b.getAttribute('data-starter'), 10);
        renderStarterSelection();
      });
    });
  }

  function showPrologue() {
    const ov = document.getElementById('prologue-overlay');
    ov.classList.remove('hidden');
    document.getElementById('prologue-title').classList.remove('hidden');
    document.getElementById('prologue-academy').classList.add('hidden');
    document.getElementById('prologue-starter').classList.add('hidden');

    document.getElementById('btn-prologue-start').onclick = function () {
      document.getElementById('prologue-title').classList.add('hidden');
      document.getElementById('prologue-academy').classList.remove('hidden');
      academyIdx = 0;
      document.getElementById('academy-dialogue-text').textContent = ACADEMY_LINES[0];
    };
    document.getElementById('btn-prologue-guide').onclick = function () {
      document.getElementById('modal-guide').classList.remove('hidden');
    };
    document.getElementById('btn-skip-prologue').onclick = function () {
      document.getElementById('prologue-academy').classList.add('hidden');
      document.getElementById('prologue-starter').classList.remove('hidden');
      renderStarterSelection();
    };
    document.getElementById('academy-dialogue').onclick = function () {
      academyIdx += 1;
      if (academyIdx < ACADEMY_LINES.length) {
        document.getElementById('academy-dialogue-text').textContent = ACADEMY_LINES[academyIdx];
        if (academyIdx === ACADEMY_LINES.length - 1) document.getElementById('academy-identity-panel').classList.remove('hidden');
      }
    };
    document.querySelectorAll('.gender-btn').forEach(function (b) {
      b.onclick = function () {
        document.querySelectorAll('.gender-btn').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        Astral.state.contractor.gender = b.getAttribute('data-gender');
      };
    });
    document.getElementById('btn-confirm-identity').onclick = function () {
      const val = (document.getElementById('inp-contractor-name').value || '').trim();
      Astral.state.contractor.name = val || '星海旅人';
      document.getElementById('prologue-academy').classList.add('hidden');
      document.getElementById('prologue-starter').classList.remove('hidden');
      renderStarterSelection();
    };
    document.getElementById('chk-starter-shiny').onchange = renderStarterSelection;
    document.getElementById('btn-confirm-starter').onclick = function () {
      const shiny = !!document.getElementById('chk-starter-shiny').checked;
      Astral.state.started = true;
      Astral.state.team = [Astral.createMaiden(selectedStarter, 5, shiny, true)];
      Astral.markCodexCaught(selectedStarter, shiny, true);
      ov.classList.add('hidden');
      Astral.startChapter('ch1', true);
      Astral.pushLog('与 ' + (shiny ? '星辉 · ' : '') + Astral.getSpecies(selectedStarter).name + ' 缔结最初契约，启航苍蓝星海', 'contract');
      Astral.refreshHud();
      Astral.saveGame();
    };
  }

  // ---------------- 全局事件绑定与启动 ----------------
  function bindGlobalEvents() {
    document.querySelectorAll('.dock-btn').forEach(function (b) {
      b.addEventListener('click', function () { Astral.switchTab(b.getAttribute('data-tab')); });
    });
    document.getElementById('hud-chapter-pill').addEventListener('click', function () { Astral.switchTab('map'); });
    document.getElementById('btn-close-panel').addEventListener('click', function () { Astral.switchTab('voyage'); });
    document.getElementById('btn-speed-cycle').addEventListener('click', function () {
      Astral.runtime.speedMult = Astral.runtime.speedMult === 1 ? 2 : (Astral.runtime.speedMult === 2 ? 3 : 1);
      Astral.refreshHud();
    });
    document.getElementById('btn-auto-toggle').addEventListener('click', function () {
      Astral.state.settings.autoVoyage = !Astral.state.settings.autoVoyage;
      Astral.saveGame(); Astral.refreshHud();
    });
    document.getElementById('btn-toggle-items').addEventListener('click', function () {
      hideItemTooltip();
      Astral.runtime.itemsCollapsed = !Astral.runtime.itemsCollapsed;
      Astral.renderQuickItems();
    });
    document.addEventListener('touchstart', function (e) {
      if (!e.target.closest || !e.target.closest('.quick-item-slot')) hideItemTooltip();
    }, { passive: true });
    document.getElementById('event-ticker').addEventListener('click', function () {
      document.getElementById('log-drawer').classList.toggle('hidden');
      Astral.refreshTicker();
    });
    document.getElementById('btn-close-log').addEventListener('click', function () {
      document.getElementById('log-drawer').classList.add('hidden');
    });

    // 档案库与图鉴筛选
    document.getElementById('btn-toggle-archive').addEventListener('click', function () {
      Astral.runtime.archiveCollapsed = !Astral.runtime.archiveCollapsed;
      Astral.renderSquadView();
    });
    document.getElementById('chk-keep-dup').addEventListener('change', function (e) {
      Astral.state.settings.keepDup = e.target.checked; Astral.saveGame();
    });
    document.getElementById('sel-archive-sort').addEventListener('change', Astral.renderSquadView);
    document.getElementById('inp-codex-search').addEventListener('input', Astral.renderCodexView);
    document.getElementById('sel-codex-type').addEventListener('change', Astral.renderCodexView);
    document.getElementById('chk-codex-owned').addEventListener('change', Astral.renderCodexView);
    document.getElementById('chk-auto-advance').addEventListener('change', function (e) { Astral.state.settings.autoAdvance = e.target.checked; Astral.saveGame(); });
    document.getElementById('chk-auto-loop').addEventListener('change', function (e) { Astral.state.settings.autoLoop = e.target.checked; Astral.saveGame(); });

    // 弹窗开关
    document.getElementById('btn-open-types').addEventListener('click', function () { renderTypeMatrix(); document.getElementById('modal-types').classList.remove('hidden'); });
    document.getElementById('btn-close-types').addEventListener('click', function () { document.getElementById('modal-types').classList.add('hidden'); });
    document.getElementById('btn-open-guide').addEventListener('click', function () { document.getElementById('modal-guide').classList.remove('hidden'); });
    document.getElementById('btn-close-guide').addEventListener('click', function () { document.getElementById('modal-guide').classList.add('hidden'); });
    document.getElementById('btn-open-settings').addEventListener('click', function () {
      document.getElementById('chk-new-codex').checked = !!Astral.state.settings.newCodexPopup;
      document.getElementById('chk-auto-switch').checked = !!Astral.state.settings.autoSwitch;
      document.getElementById('modal-settings').classList.remove('hidden');
    });
    document.getElementById('btn-close-settings').addEventListener('click', function () { document.getElementById('modal-settings').classList.add('hidden'); });
    document.getElementById('chk-new-codex').addEventListener('change', function (e) { Astral.state.settings.newCodexPopup = e.target.checked; Astral.saveGame(); });
    document.getElementById('chk-auto-switch').addEventListener('change', function (e) { Astral.state.settings.autoSwitch = e.target.checked; Astral.saveGame(); });

    document.getElementById('btn-export-save').addEventListener('click', function () {
      const blob = new Blob([Astral.exportSaveJson()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'astral_covenant_save.json'; a.click();
    });
    document.getElementById('btn-import-save').addEventListener('click', function () {
      document.getElementById('file-import-save').click();
    });
    document.getElementById('file-import-save').addEventListener('change', function (e) {
      const f = e.target.files[0]; if (!f) return;
      const fr = new FileReader();
      fr.onload = function () { const r = Astral.importSaveJson(String(fr.result || '')); if (!r.ok) Astral.toast(r.msg, 'err'); };
      fr.readAsText(f);
    });
    document.getElementById('btn-wipe-save').addEventListener('click', function () {
      Astral.confirmDialog('清空存档', '确定要清空全部星海契约存档并重新启航吗？此操作无法撤销。', function () {
        Astral.wipeSave();
      });
    });

    document.getElementById('btn-close-offline').addEventListener('click', function () { document.getElementById('modal-offline').classList.add('hidden'); });
    document.getElementById('btn-confirm-offline').addEventListener('click', function () { document.getElementById('modal-offline').classList.add('hidden'); });

    // 调试工具
    document.getElementById('btn-open-debug').addEventListener('click', function () { document.getElementById('modal-debug').classList.remove('hidden'); });
    document.getElementById('btn-close-debug').addEventListener('click', function () { document.getElementById('modal-debug').classList.add('hidden'); });
    document.getElementById('dbg-shiny').addEventListener('click', function () { Astral.runtime.forceNextShiny = true; Astral.pushLog('调试：下一次野生遭遇必为星辉异化', 'loot'); Astral.toast('下一次野生遭遇必为星辉', 'info'); });
    document.getElementById('dbg-coins').addEventListener('click', function () { Astral.state.coins += 50000; Astral.saveGame(); Astral.refreshHud(); Astral.toast('星币 +50,000', 'ok'); });
    document.getElementById('dbg-items').addEventListener('click', function () {
      Astral.state.elixirs.elixir_s += 5; Astral.state.elixirs.elixir_m += 5; Astral.state.elixirs.elixir_l += 5;
      Object.keys(Astral.BUFF_SWEETS).forEach(function (k) { Astral.state.sweets[k] = (Astral.state.sweets[k] || 0) + 2; });
      Astral.saveGame(); Astral.refreshHud(); Astral.pushLog('调试：已补充全套道具', 'loot'); Astral.toast('已补充全套道具', 'ok');
    });
    document.getElementById('dbg-crystals').addEventListener('click', function () {
      Astral.MAIN_CRYSTAL_IDS.forEach(function (id) { Astral.state.crystals[id] = true; Astral.state.clearedChapters[id] = true; });
      Astral.saveGame(); Astral.refreshHud(); if (Astral.runtime.activeTab === 'map') Astral.renderStarChart();
    });
    document.getElementById('dbg-dex').addEventListener('click', function () {
      Astral.MONSTER_DB.forEach(function (sp) { Astral.markCodexCaught(sp.id, false, true); });
      Astral.saveGame(); if (Astral.runtime.activeTab === 'codex') Astral.renderCodexView();
    });
    document.getElementById('dbg-offline').addEventListener('click', function () {
      document.getElementById('modal-debug').classList.add('hidden');
      Astral.runOfflineSimulation(3600);
    });
    document.getElementById('dbg-boss').addEventListener('click', function () {
      const ch = Astral.getChapterById(Astral.state.currentChapterId);
      const bi = Astral.runtime.routeNodes.findIndex(function (n) { return n.type === 'boss'; });
      if (bi >= 0) { Astral.runtime.routeIndex = bi; Astral.runtime.currentNode = Astral.runtime.routeNodes[bi]; Astral.runtime.travelProgress = 0.96; Astral.runtime.phase = 'travel'; }
      document.getElementById('modal-debug').classList.add('hidden');
      Astral.pushLog('调试：已直达 ' + ch.badgeName + ' 镇灵者', 'boss');
      Astral.toast('已跳转至 ' + ch.badgeName + ' 强敌', 'info');
    });
    document.getElementById('dbg-contractor').addEventListener('click', function () {
      const ch = Astral.getChapterById(Astral.state.currentChapterId);
      const seg = ch.segments.find(function (s) { return !s.isCenter && !s.isBoss && s.spawns && s.spawns.length; }) || ch.segments[0];
      const idx = Math.max(0, Math.min(Astral.runtime.routeNodes.length - 1, Astral.runtime.routeIndex));
      Astral.runtime.routeNodes[idx] = { step: idx + 1, type: 'contractor', seg: seg };
      Astral.runtime.currentNode = Astral.runtime.routeNodes[idx];
      Astral.runtime.travelProgress = 0.98;
      Astral.runtime.phase = 'travel';
      document.getElementById('modal-debug').classList.add('hidden');
      Astral.pushLog('调试：即将遭遇对方契约师', 'boss');
      Astral.toast('即将遭遇对方契约师', 'info');
    });

    window.addEventListener('resize', function () { positionOverheadPlates(true); });
    window.addEventListener('beforeunload', Astral.saveGame);
    setInterval(Astral.saveGame, 15000);
  }

  function boot() {
    bindGlobalEvents();
    const hadSave = Astral.loadGame();
    if (!hadSave || !Astral.state.started || !Astral.state.team.length) {
      showPrologue();
    } else {
      const elapsed = Math.floor((Date.now() - (Astral.state.lastSaveAt || Date.now())) / 1000);
      Astral.startChapter(Astral.state.currentChapterId || 'ch1', false);
      Astral.refreshHud();
      if (elapsed >= 60) Astral.runOfflineSimulation(elapsed);
    }
    Astral.startLoop();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
