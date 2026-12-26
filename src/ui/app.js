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
    const rt = Astral.runtime;
    const isRaid = !!(rt.raidMode && rt.raidState);
    const ch = Astral.getChapterById(Astral.state.currentChapterId);
    const curZone = Astral.getCurrentZone ? Astral.getCurrentZone() : null;

    // 左上角玩家头像与精雕头像框实时同步
    const avatarBtn = document.getElementById('hud-player-avatar-btn');
    const avatarImg = document.getElementById('hud-player-avatar-img');
    if (avatarBtn && avatarImg && Astral.getPlayerAvatar && Astral.getPlayerFrame) {
      const av = Astral.getPlayerAvatar();
      const fr = Astral.getPlayerFrame();
      avatarBtn.className = 'hud-avatar-btn avatar-frame-box ' + fr.cls;
      if (avatarImg.getAttribute('src') !== av.img) avatarImg.src = av.img;
      avatarImg.classList.toggle('is-sprite', !!av.isSprite);
      avatarBtn.title = ((Astral.state.contractor && Astral.state.contractor.name) || '星海旅人') + ' · 点击查看信息卡与装扮';
    }

    const raidCfg = isRaid ? (rt.raidState.config || null) : null;
    const raidBossSp = (isRaid && rt.enemy) ? Astral.getSpecies(rt.enemy.speciesId) : null;
    const raidBossName = raidBossSp ? raidBossSp.name : ((raidCfg && raidCfg.name) || '远神');
    const raidSpaceName = (raidCfg && raidCfg.spaceName) || '星穹神域';
    const ico = document.getElementById('hud-crystal-ico');
    if (ico) ico.src = isRaid ? ((raidCfg && raidCfg.icon) || 'art/icons/ico_evt_yuanshen_raid.png') : ch.crystalIcon;
    const curWDef = Astral.getWorldDef ? Astral.getWorldDef(ch.worldId || 'w01_azure') : { code: 'W-01', name: '苍蓝星海', id: 'w01_azure' };
    const isIsolatedWorld = !isRaid && Astral.isWorldLinked && !Astral.isWorldLinked(curWDef.id);
    document.getElementById('hud-world-label').textContent = isRaid
      ? ((raidCfg && raidCfg.worldLabel) || 'EX 异界神域')
      : (curWDef.code + ' ' + curWDef.name + (isIsolatedWorld ? ' · 独立' : ''));
    document.getElementById('hud-zone-label').textContent = isRaid
      ? (raidSpaceName + ' · Lv.' + ((raidCfg && raidCfg.bossLv) || 100) + ' ' + raidBossName)
      : (ch.isGauntlet
          ? (ch.badgeName + ' · ' + ((rt.currentTrainer && rt.currentTrainer.stageName) || '冠位殿堂'))
          : (ch.badgeName + ' · ' + (curZone ? curZone.name : ch.subTitle)));
    document.getElementById('hud-crystals').textContent = Astral.getCrystalCount();
    document.getElementById('hud-lvcap').textContent = Astral.getLevelCap();
    document.getElementById('hud-coins').textContent = Astral.state.coins.toLocaleString();

    const zPill = document.getElementById('zone-location-pill');
    const rTop = document.getElementById('raid-top-bar');
    const ticker = document.getElementById('event-ticker');
    if (zPill) zPill.classList.toggle('hidden', isRaid);
    if (rTop) rTop.classList.toggle('hidden', !isRaid);
    if (ticker) ticker.classList.toggle('raid-ticker-compact', isRaid);
    if (isRaid) {
      const rIco = document.getElementById('raid-top-ico');
      const rTitle = document.getElementById('raid-top-title');
      if (rIco) rIco.src = (raidCfg && raidCfg.icon) || 'art/icons/ico_evt_yuanshen_raid.png';
      if (rTitle) rTitle.textContent = raidSpaceName + ' · Lv.' + ((raidCfg && raidCfg.bossLv) || 100) + ' ' + raidBossName;
    }
    if (!isRaid && zPill && ch.isGauntlet) {
      const zIco = document.getElementById('zlp-ico');
      if (zIco) zIco.src = ch.crystalIcon;
      const zName = document.getElementById('zlp-zone');
      if (zName) zName.textContent = (rt.currentTrainer && rt.currentTrainer.stageName) || '冠位殿堂';
      const zTier = document.getElementById('zlp-tier');
      if (zTier) {
        const totalW = (rt.trialWaves && rt.trialWaves.length) || 15;
        zTier.textContent = '连战 ' + Math.min(totalW, (rt.trialWaveIndex || 0) + 1) + '/' + totalW;
        zTier.className = 'zlp-tier tier-2';
      }
      const zReg = document.getElementById('zlp-region');
      if (zReg) zReg.textContent = ch.badgeName;
      const zSteps = document.getElementById('zlp-steps');
      if (zSteps) {
        const tr = rt.currentTrainer;
        zSteps.textContent = (tr && tr.isMaster)
          ? (tr.isChampion ? '终极冠军战' : '四天王决战')
          : ('侍从 ' + (((tr && tr.subIdx) || 0) + 1) + '/' + ((tr && tr.retainerCount) || 2));
      }
      const zReady = document.getElementById('zlp-trial-ready');
      if (zReady) zReady.classList.add('hidden');
      zPill.classList.remove('trial-ready');
    } else if (!isRaid && zPill && curZone) {
      const prog = Astral.getRegionProgress(ch.id);
      const ready = !prog.bossDefeated && Astral.isRegionTrialReady(ch.id);
      const zIco = document.getElementById('zlp-ico');
      if (zIco) zIco.src = ch.crystalIcon;
      const zName = document.getElementById('zlp-zone');
      if (zName) zName.textContent = curZone.name;
      const zTier = document.getElementById('zlp-tier');
      if (zTier) {
        zTier.textContent = curZone.tierLabel || '区域';
        zTier.className = 'zlp-tier tier-' + (curZone.tier || 0);
      }
      const zReg = document.getElementById('zlp-region');
      if (zReg) zReg.textContent = ch.badgeName;
      const zSteps = document.getElementById('zlp-steps');
      if (zSteps) {
        zSteps.textContent = ch.isHorizon
          ? ('已探索 ' + (prog.steps || 0) + ' / ' + ((ch.trialPrereq && ch.trialPrereq.minSteps) || 50) + ' 步')
          : ('已探索 ' + (prog.steps || 0) + ' 步');
      }
      const zReady = document.getElementById('zlp-trial-ready');
      if (zReady) {
        zReady.textContent = ch.isHorizon ? '可挑战劲敌' : (ch.isEndgame ? '可挑战守望者' : '可挑战镇灵使');
        zReady.classList.toggle('hidden', !ready);
      }
      zPill.classList.toggle('trial-ready', ready);
    }
    if (isRaid) {
      const att = document.getElementById('raid-attempt-text');
      if (att) att.textContent = '第 ' + (rt.raidState.attempts || 1) + ' 次讨伐';
    }

    // 速度与自动按钮
    const spdBtn = document.getElementById('btn-speed-cycle');
    if (spdBtn) spdBtn.textContent = '×' + Astral.runtime.speedMult;
    const autoBtn = document.getElementById('btn-auto-toggle');
    if (autoBtn) {
      autoBtn.textContent = Astral.state.settings.autoVoyage ? '自动' : '暂停';
      autoBtn.classList.toggle('chip-on', !!Astral.state.settings.autoVoyage);
    }

    // 底部 6 格速览换人条
    const strip = document.getElementById('quick-squad-strip');
    if (strip) {
      const stripTeam = isRaid ? Astral.getRaidTeam() : Astral.state.team;
      let html = '';
      for (let i = 0; i < 6; i++) {
        const m = stripTeam[i];
        if (!m) {
          html += '<div class="quick-slot empty"></div>';
          continue;
        }
        const st = Astral.getMaidenStats(m);
        const pct = Math.max(0, Math.min(100, Math.round((m.hp / st.maxHp) * 100)));
        const cls = 'quick-slot' + ((isRaid ? m.hp > 0 : i === Astral.runtime.activeIndex) ? ' active-fighter' : '') + (m.hp <= 0 ? ' fainted' : '') + (m.isShiny ? ' shiny-ring' : '');
        html += '<div class="' + cls + '" data-quick-idx="' + i + '" title="' + Astral.formatMaidenName(m.speciesId, m.isShiny) + '">' +
          (m.isShiny ? '<span class="q-shiny">★</span>' : '') +
          '<span class="q-lv">' + m.level + '</span>' +
          '<img src="' + Astral.getSpriteUrl(m.speciesId, m.isShiny) + '" alt="" />' +
          '<div class="q-hp"><i style="width:' + pct + '%;background:' + (pct > 50 ? '#5ce085' : (pct > 25 ? '#ffd966' : '#ff6b7a')) + '"></i></div>' +
        '</div>';
      }
      strip.innerHTML = html;
      strip.querySelectorAll('[data-quick-idx]').forEach(function (el) {
        el.addEventListener('click', function () {
          const idx = parseInt(el.getAttribute('data-quick-idx'), 10);
          if (Astral.runtime.raidMode && stripTeam[idx]) {
            Astral.openProfile(stripTeam[idx].uid);
          } else {
            Astral.switchActiveMaiden(idx);
          }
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
              '<strong>' + Astral.formatMaidenName(sp, m.isShiny) + ' <span class="plate-lv">Lv.' + m.level + '</span>' + (inTeam ? ' <span class="kind-chip">编队</span>' : '') + '</strong>' +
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
  let lastRaidSig = '';
  function ensureRaidAllyHudNodes() {
    const hud = document.getElementById('raid-ally-hud');
    if (!hud) return;
    const rTeam = Astral.getRaidTeam();
    const sig = rTeam.map(function (m) { return m.uid + ':' + m.speciesId + ':' + m.level + ':' + (m.isShiny ? 1 : 0); }).join('|');
    if (sig === lastRaidSig && hud.children.length > 0) return;
    lastRaidSig = sig;
    hud.innerHTML = rTeam.map(function (m, idx) {
      const sp = Astral.getSpecies(m.speciesId);
      return '<div class="raid-ally-plate" id="rap-' + idx + '">' +
        '<div class="raid-ally-hp-wrap"><div class="raid-ally-hp-fill" id="rah-' + idx + '" style="width:100%"></div></div>' +
        '<div class="raid-ally-atb-wrap"><div class="raid-ally-atb-fill" id="raa-' + idx + '" style="width:0%"></div></div>' +
      '</div>' +
      '<div class="raid-ally-foot" id="raf-' + idx + '"><span class="raf-lv">Lv.' + m.level + '</span><span class="raf-name">' + Astral.formatMaidenName(sp, m.isShiny) + '</span></div>';
    }).join('');
  }

  function positionRaidOverheadPlates(force) {
    if (!Astral.Stage || !Astral.Stage.projectAnchorToStage || !Astral.Stage.getRaidAnchors) return;
    const rTeam = Astral.getRaidTeam();
    const ran = Astral.Stage.getRaidAnchors();
    const probe = Astral.Stage.projectAnchorToStage(ran.boss.x, ran.boss.footY);
    const key = 'raid:' + Math.round(probe.width) + 'x' + Math.round(probe.height) + ':' + rTeam.length;
    if (!force && key === lastStageSizeKey) return;
    lastStageSizeKey = key;

    const isMobile = probe.width <= 860;
    rTeam.forEach(function (m, idx) {
      const slot = ran.allySlots[idx];
      if (!slot) return;
      const ps = Astral.CUSTOM_SPRITES[m.speciesId];
      const baseSz = ps ? (ps.stageSize || 90) : 76;
      const headOffset = Math.round(baseSz * slot.scale * 0.94) + (isMobile ? 2 : 4);
      const hpPt = Astral.Stage.projectAnchorToStage(slot.x, slot.footY - headOffset);
      const ftPt = Astral.Stage.projectAnchorToStage(slot.x, slot.footY + 3);
      const pNode = document.getElementById('rap-' + idx);
      const fNode = document.getElementById('raf-' + idx);
      if (pNode) {
        pNode.style.left = Math.round(Math.max(24, Math.min(probe.width - 24, hpPt.x))) + 'px';
        pNode.style.top = Math.round(Math.max(isMobile ? 64 : 66, hpPt.y)) + 'px';
      }
      if (fNode) {
        fNode.style.left = Math.round(Math.max(26, Math.min(probe.width - 26, ftPt.x))) + 'px';
        fNode.style.top = Math.round(Math.min(probe.height - (isMobile ? 124 : 84), ftPt.y)) + 'px';
      }
    });

    const eEl = document.getElementById('plate-enemy');
    const feEl = document.getElementById('foot-enemy');
    const curBossId = (Astral.runtime.enemy && Astral.runtime.enemy.speciesId) ||
      (Astral.runtime.raidState && Astral.runtime.raidState.config && Astral.runtime.raidState.config.bossSpeciesId) || 9001;
    const bossSp = Astral.CUSTOM_SPRITES[curBossId];
    const bSz = Math.round((bossSp ? (bossSp.stageSize || 98) : 92) * ran.boss.scale);
    const bHeadPt = Astral.Stage.projectAnchorToStage(ran.boss.x, ran.boss.footY - bSz - 2);
    const bFootPt = Astral.Stage.projectAnchorToStage(ran.boss.x, ran.boss.footY + 6);
    const rightMargin = isMobile ? 62 : 76;
    const bx = Math.round(Math.max(60, Math.min(probe.width - rightMargin - (isMobile ? 36 : 52), bHeadPt.x)));
    if (eEl) {
      eEl.style.left = bx + 'px';
      eEl.style.top = Math.round(Math.max(isMobile ? 96 : 112, bHeadPt.y)) + 'px';
    }
    if (feEl) {
      feEl.style.left = bx + 'px';
      feEl.style.top = Math.round(Math.min(probe.height - (isMobile ? 124 : 86), bFootPt.y)) + 'px';
    }
  }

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
    const rt = Astral.runtime;
    if (rt.raidMode && rt.raidState) {
      const rs = rt.raidState;
      const pPlate = document.getElementById('plate-player');
      const pFoot = document.getElementById('foot-player');
      const ecHud = document.getElementById('enemy-contractor-hud');
      const allyHud = document.getElementById('raid-ally-hud');
      if (pPlate) pPlate.classList.add('hidden');
      if (pFoot) pFoot.classList.add('hidden');
      if (ecHud) ecHud.classList.add('hidden');
      if (allyHud) allyHud.classList.remove('hidden');

      ensureRaidAllyHudNodes();
      positionRaidOverheadPlates(false);

      const attEl = document.getElementById('raid-attempt-text');
      if (attEl) attEl.textContent = '第 ' + (rs.attempts || 1) + ' 次讨伐';

      Astral.getRaidTeam().forEach(function (m, idx) {
        const st = Astral.getMaidenStats(m);
        const pct = Math.max(0, Math.min(100, (m.hp / Math.max(1, st.maxHp)) * 100));
        const pNode = document.getElementById('rap-' + idx);
        const hNode = document.getElementById('rah-' + idx);
        const aNode = document.getElementById('raa-' + idx);
        const fNode = document.getElementById('raf-' + idx);
        if (pNode) pNode.classList.toggle('fainted', m.hp <= 0);
        if (fNode) fNode.classList.toggle('fainted', m.hp <= 0);
        if (hNode) {
          hNode.style.width = pct.toFixed(1) + '%';
          hNode.className = 'raid-ally-hp-fill' + (pct < 25 ? ' hp-low' : (pct < 55 ? ' hp-mid' : ''));
        }
        if (aNode) {
          const atb = m.hp > 0 ? Math.max(0, Math.min(100, (rs.allyAtb && rs.allyAtb[m.uid]) || 0)) : 0;
          aNode.style.width = atb.toFixed(1) + '%';
          aNode.classList.toggle('atb-ready', atb >= 99);
        }
      });

      const ePlate = document.getElementById('plate-enemy');
      const eFoot = document.getElementById('foot-enemy');
      if (rt.enemy && rt.phase !== 'raid_capture') {
        ePlate.classList.remove('hidden');
        ePlate.classList.add('plate-raid-boss');
        if (eFoot) eFoot.classList.remove('hidden');
        const esp = Astral.getSpecies(rt.enemy.speciesId);
        const ePct = Math.max(0, Math.min(100, (rt.enemy.hp / Math.max(1, rt.enemy.maxHp)) * 100));
        document.getElementById('pe-types').innerHTML = typePillsHtml(esp.types);
        document.getElementById('pe-hp-fill').style.width = ePct.toFixed(1) + '%';
        document.getElementById('pe-hp-lag').style.width = ePct.toFixed(1) + '%';
        const eAtbEl = document.getElementById('pe-atb-fill');
        if (eAtbEl) {
          const bAtb = Math.max(0, Math.min(100, rs.bossAtb || 0));
          eAtbEl.style.width = bAtb.toFixed(1) + '%';
          eAtbEl.classList.toggle('atb-ready', bAtb >= 99);
        }
        const feLv = document.getElementById('fe-lv');
        const feName = document.getElementById('fe-name');
        if (feLv) feLv.textContent = 'Lv.' + rt.enemy.level;
        if (feName) feName.textContent = Astral.formatMaidenName(esp, rt.enemy.isShiny);
        const esEl = document.getElementById('pe-status');
        if (rt.enemy.status && Astral.STATUS_META[rt.enemy.status]) {
          const sm = Astral.STATUS_META[rt.enemy.status];
          esEl.textContent = sm.short; esEl.style.background = sm.bg; esEl.style.color = sm.color;
          esEl.classList.remove('hidden');
        } else esEl.classList.add('hidden');
        const ecEl = document.getElementById('pe-confuse');
        if (ecEl) {
          if (rt.enemy.confused > 0 && Astral.STATUS_META.confuse) {
            const cm = Astral.STATUS_META.confuse;
            ecEl.textContent = cm.short; ecEl.style.background = cm.bg; ecEl.style.color = cm.color;
            ecEl.classList.remove('hidden');
          } else ecEl.classList.add('hidden');
        }
      } else {
        ePlate.classList.add('hidden');
        if (eFoot) eFoot.classList.add('hidden');
      }

      const banner = document.getElementById('stage-banner');
      const bTxt = document.getElementById('stage-banner-text');
      if (rt.phase === 'raid_intro') {
        const introSpace = (rs.config && rs.config.spaceName) || '星穹神域';
        bTxt.textContent = introSpace + ' · 第 ' + rs.attempts + ' 次讨伐';
        banner.style.borderColor = 'rgba(244, 208, 120, 0.72)';
        banner.classList.remove('hidden');
      } else if (rt.phase === 'raid_windup' || rt.phase === 'raid_recover') {
        const mv = rs.pendingMove;
        bTxt.textContent = mv ? mv.name : '全员共斗中';
        const mvType = mv && Astral.TYPES[mv.type];
        banner.style.borderColor = mvType ? mvType.color : '';
        banner.classList.remove('hidden');
      } else if (rt.phase === 'raid_capture') {
        bTxt.textContent = '星穹契约展开…';
        banner.style.borderColor = 'rgba(244, 208, 120, 0.85)';
        banner.classList.remove('hidden');
      } else {
        banner.classList.add('hidden');
      }
      return;
    }

    const allyHudHide = document.getElementById('raid-ally-hud');
    if (allyHudHide) allyHudHide.classList.add('hidden');
    const ePlateNorm = document.getElementById('plate-enemy');
    if (ePlateNorm) ePlateNorm.classList.remove('plate-raid-boss');
    if (lastStageSizeKey.indexOf('raid:') === 0) lastStageSizeKey = '';
    positionOverheadPlates(false);
    // 行动微横幅
    const banner = document.getElementById('stage-banner');
    const bTxt = document.getElementById('stage-banner-text');
    const phaseMap = {
      travel: '区域自由探索中…', encounter: '遭遇对手！', capture: '六芒星契约阵展开…',
      center: '星光补给泉休整恢复', boss_intro: '镇灵使试炼开始！',
      gauntlet_restart: '冠位连战重整 · 返回第一殿起点'
    };
    if (rt.phase === 'contractor_vs' || rt.phase === 'wipeout_transition') {
      banner.classList.add('hidden');
    } else if (rt.phase === 'wild_appear' && rt.enemy) {
      bTxt.textContent = rt.enemy.isShiny
        ? ('★ 星辉闪光 · ' + Astral.formatMaidenName(rt.enemy.speciesId, true) + ' 现身！')
        : ('野生 ' + Astral.getSpecies(rt.enemy.speciesId).name + ' 出现了！');
      banner.style.borderColor = rt.enemy.isShiny ? 'rgba(255, 217, 74, 0.92)' : '';
      banner.classList.remove('hidden');
    } else if (rt.phase === 'capture_escape' && rt.enemy) {
      bTxt.textContent = Astral.formatMaidenName(rt.enemy.speciesId, rt.enemy.isShiny) + ' 挣脱契约逃走了！';
      banner.style.borderColor = 'rgba(255, 130, 148, 0.78)';
      banner.classList.remove('hidden');
    } else if (rt.phase === 'treasure' && rt.treasureState) {
      bTxt.textContent = rt.treasureState.opened ? ('星海宝箱：' + rt.treasureState.lootText) : '发现星海宝箱！';
      banner.style.borderColor = 'rgba(244, 208, 120, 0.85)';
      banner.classList.remove('hidden');
    } else if (rt.phase === 'zone_shift' && rt.zoneShiftState) {
      bTxt.textContent = (rt.zoneShiftState.isNew ? '发现新区域 · ' : '进入区域 · ') + rt.zoneShiftState.toName;
      banner.style.borderColor = 'rgba(92, 230, 255, 0.85)';
      banner.classList.remove('hidden');
    } else if (rt.phase === 'faint_recall' && rt.faintRecallState) {
      bTxt.textContent = Astral.formatMaidenName(rt.faintRecallState.speciesId, rt.faintRecallState.isShiny) + ' 失去战斗能力，收回休整';
      banner.style.borderColor = rt.faintRecallState.side === 'player' ? 'rgba(126, 238, 255, 0.72)' : 'rgba(255, 143, 184, 0.78)';
      banner.classList.remove('hidden');
    } else if (rt.phase === 'windup' || rt.phase === 'strike' || rt.phase === 'recover') {
      const mv = rt.pendingMove;
      bTxt.textContent = mv ? mv.name : '交战中';
      const mvType = mv && Astral.TYPES[mv.type];
      banner.style.borderColor = mvType ? mvType.color : '';
      banner.classList.remove('hidden');
    } else if (rt.phase === 'encounter' && rt.currentTrainer) {
      const trTag = rt.currentTrainer.roleTag || (rt.currentTrainer.isContractor ? '对方契约师' : '镇灵使试炼');
      bTxt.textContent = trTag + ' · ' + rt.currentTrainer.name;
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
        rt.phase !== 'travel' && rt.phase !== 'center' && rt.phase !== 'treasure' && rt.phase !== 'zone_shift' && rt.phase !== 'contractor_vs' && rt.phase !== 'gauntlet_restart';
      if (showTrainerHud) {
        ecHud.classList.remove('hidden');
        const roleEl = document.getElementById('ec-role');
        if (roleEl) {
          roleEl.textContent = rt.currentTrainer.roleTag || (rt.currentTrainer.isContractor ? '对方契约师' : '镇灵者');
          roleEl.classList.toggle('role-boss', !rt.currentTrainer.isContractor || !!rt.currentTrainer.isMaster || !!rt.currentTrainer.isRegionTrial);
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
    const hidePForRecall = !!(rt.phase === 'faint_recall' && rt.faintRecallState && rt.faintRecallState.side === 'player' && rt.faintRecallState.beamEmitted);
    if (pf && !hidePForRecall) {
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
        const showAtb = rt.enemy && rt.phase !== 'travel' && rt.phase !== 'center' && rt.phase !== 'treasure' && rt.phase !== 'zone_shift' && rt.phase !== 'capture' && rt.phase !== 'capture_escape' && rt.phase !== 'contractor_vs' && rt.phase !== 'wild_appear' && rt.phase !== 'faint_recall';
        const pAtb = showAtb ? Math.max(0, Math.min(100, rt.playerAtb || 0)) : 0;
        pAtbEl.style.width = pAtb.toFixed(1) + '%';
        pAtbEl.classList.toggle('atb-ready', pAtb >= 99);
      }

      const fpLv = document.getElementById('fp-lv');
      const fpName = document.getElementById('fp-name');
      if (fpLv) fpLv.textContent = 'Lv.' + pf.level;
      if (fpName) fpName.textContent = Astral.formatMaidenName(sp, pf.isShiny);

      const sEl = document.getElementById('pp-status');
      if (pf.status && Astral.STATUS_META[pf.status]) {
        const sm = Astral.STATUS_META[pf.status];
        sEl.textContent = sm.short; sEl.style.background = sm.bg; sEl.style.color = sm.color;
        sEl.classList.remove('hidden');
      } else sEl.classList.add('hidden');
      const pcEl = document.getElementById('pp-confuse');
      if (pcEl) {
        if (pf.confused > 0 && Astral.STATUS_META.confuse) {
          const cm = Astral.STATUS_META.confuse;
          pcEl.textContent = cm.short; pcEl.style.background = cm.bg; pcEl.style.color = cm.color;
          pcEl.classList.remove('hidden');
        } else pcEl.classList.add('hidden');
      }
    } else {
      pPlate.classList.add('hidden');
      if (pFoot) pFoot.classList.add('hidden');
    }

    // 敌方头顶无数值极简状态栏 + 脚下静态等级名称（收服/收回光束后自动隐藏）
    const ePlate = document.getElementById('plate-enemy');
    const eFoot = document.getElementById('foot-enemy');
    const hideEForRecall = !!(rt.phase === 'faint_recall' && rt.faintRecallState && rt.faintRecallState.side === 'enemy' && rt.faintRecallState.beamEmitted);
    if (rt.enemy && !hideEForRecall && rt.phase !== 'travel' && rt.phase !== 'center' && rt.phase !== 'treasure' && rt.phase !== 'zone_shift' && rt.phase !== 'capture' && rt.phase !== 'capture_escape' && rt.phase !== 'contractor_vs') {
      ePlate.classList.remove('hidden');
      if (eFoot) eFoot.classList.remove('hidden');
      const esp = Astral.getSpecies(rt.enemy.speciesId);
      const ePct = Math.max(0, Math.min(100, (rt.enemy.hp / rt.enemy.maxHp) * 100));
      document.getElementById('pe-types').innerHTML = typePillsHtml(esp.types);
      document.getElementById('pe-hp-fill').style.width = ePct.toFixed(1) + '%';
      document.getElementById('pe-hp-lag').style.width = ePct.toFixed(1) + '%';

      const eAtbEl = document.getElementById('pe-atb-fill');
      if (eAtbEl) {
        const eAtb = rt.phase === 'faint_recall' ? 0 : Math.max(0, Math.min(100, rt.enemyAtb || 0));
        eAtbEl.style.width = eAtb.toFixed(1) + '%';
        eAtbEl.classList.toggle('atb-ready', eAtb >= 99);
      }

      const feLv = document.getElementById('fe-lv');
      const feName = document.getElementById('fe-name');
      if (feLv) feLv.textContent = 'Lv.' + rt.enemy.level;
      if (feName) feName.textContent = Astral.formatMaidenName(esp, rt.enemy.isShiny);

      const esEl = document.getElementById('pe-status');
      if (rt.enemy.status && Astral.STATUS_META[rt.enemy.status]) {
        const sm = Astral.STATUS_META[rt.enemy.status];
        esEl.textContent = sm.short; esEl.style.background = sm.bg; esEl.style.color = sm.color;
        esEl.classList.remove('hidden');
      } else esEl.classList.add('hidden');
      const ecEl = document.getElementById('pe-confuse');
      if (ecEl) {
        if (rt.enemy.confused > 0 && Astral.STATUS_META.confuse) {
          const cm = Astral.STATUS_META.confuse;
          ecEl.textContent = cm.short; ecEl.style.background = cm.bg; ecEl.style.color = cm.color;
          ecEl.classList.remove('hidden');
        } else ecEl.classList.add('hidden');
      }
    } else {
      ePlate.classList.add('hidden');
      if (eFoot) eFoot.classList.add('hidden');
    }
  };

  // ---------------- 抽屉视图切换 ----------------
  const TAB_META = {
    map:    { title: '万界星图', icon: 'art/icons/ico_nav_map.png' },
    squad:  { title: '契约编队', icon: 'art/icons/ico_nav_squad.png' },
    codex:  { title: '拾星珍藏', icon: 'art/icons/ico_nav_codex.png' },
    dorm:   { title: '星海后宅', icon: 'art/icons/ico_nav_dorm.png' },
    shop:   { title: '星海市集', icon: 'art/icons/ico_nav_shop.png' },
    events: { title: '星海活动', icon: 'art/icons/ico_nav_events.png' }
  };

  Astral.isUiBlockingStage = function () {
    const ov = document.getElementById('panel-overlay');
    if (ov && !ov.classList.contains('hidden')) return true;
    const modals = document.querySelectorAll('.modal-backdrop');
    for (let i = 0; i < modals.length; i++) {
      if (modals[i].id === 'modal-new-codex') continue;
      if (!modals[i].classList.contains('hidden')) return true;
    }
    return false;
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

    if (tab === 'map') {
      if (Astral.getCurrentWorldId) Astral.runtime.selectedWorldId = Astral.getCurrentWorldId();
      Astral.renderStarChart();
    }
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
    const allFiltered = (Astral.EVENTS_REGISTRY || []).filter(function (ev) {
      if (typeof ev.isVisible === 'function' && !ev.isVisible()) return false;
      return filter === 'all' || ev.category === filter;
    });
    const foldUpcoming = (filter === 'all');
    const liveList = foldUpcoming ? allFiltered.filter(function (ev) { return ev.featured || typeof ev.onAction === 'function'; }) : allFiltered;
    const soonList = foldUpcoming ? allFiltered.filter(function (ev) { return !ev.featured && typeof ev.onAction !== 'function'; }) : [];

    function buildEventCardHtml(ev) {
      const rewardImgs = (ev.rewards || []).map(function (ico) {
        return '<img src="' + ico + '" alt="" />';
      }).join('');
      if (ev.featured) {
        const tagsHtml = (ev.tags || []).map(function (t) {
          return '<span class="event-rule-pill">' + t + '</span>';
        }).join('');
        return '<article class="event-card event-featured-raid' + (ev.featuredTheme ? (' event-theme-' + ev.featuredTheme) : '') + '" style="--evt-accent:' + (ev.accent || '#f4d078') + (ev.bgPreview ? (';background-image:url(' + ev.bgPreview + ')') : '') + '" data-evt-id="' + ev.id + '">' +
          '<div class="event-featured-main">' +
            '<div class="event-card-top">' +
              '<img class="event-card-ico" src="' + ev.icon + '" alt="" />' +
              '<div class="event-card-meta"><strong>' + ev.title + '</strong><small>' + ev.categoryLabel + ' · ' + ev.subtitle + '</small></div>' +
              '<span class="event-status-pill">' + ev.status + '</span>' +
            '</div>' +
            '<p class="event-card-desc">' + ev.desc + '</p>' +
            '<div class="event-featured-tags">' + tagsHtml + '</div>' +
            '<div class="event-featured-actions">' +
              '<button type="button" class="btn-astral btn-gold event-enter-btn" data-evt-action="' + ev.id + '">' + (ev.actionLabel || '前往挑战') + '</button>' +
              '<div class="event-rewards-row">' + rewardImgs + '</div>' +
              '<span class="event-period">' + ev.period + '</span>' +
            '</div>' +
          '</div>' +
          (ev.bossPortrait ? ('<div class="event-featured-boss-wrap"><div class="event-boss-halo"></div><img class="event-featured-boss-img" src="' + ev.bossPortrait + '" alt="" /></div>') : '') +
        '</article>';
      }
      const isLive = typeof ev.onAction === 'function';
      return '<article class="event-card" style="--evt-accent:' + (ev.accent || '#f4d078') + '" data-evt-id="' + ev.id + '">' +
        '<div class="event-card-top">' +
          '<img class="event-card-ico" src="' + ev.icon + '" alt="" />' +
          '<div class="event-card-meta"><strong>' + ev.title + '</strong><small>' + ev.categoryLabel + ' · ' + ev.subtitle + '</small></div>' +
          '<span class="event-status-pill' + (isLive ? ' is-live' : '') + '">' + ev.status + '</span>' +
        '</div>' +
        '<p class="event-card-desc">' + ev.desc + '</p>' +
        '<div class="event-card-foot">' +
          '<div class="event-rewards-row">' + rewardImgs + '</div>' +
          '<span class="event-period">' + ev.period + '</span>' +
        '</div>' +
      '</article>';
    }

    let html = liveList.length ? liveList.map(buildEventCardHtml).join('') : '<div class="small-muted" style="grid-column:1/-1;text-align:center;padding:24px;">该分类暂无活动</div>';
    if (soonList.length > 0) {
      html += '<details class="events-upcoming-fold"><summary>后续活动预告（' + soonList.length + ' 项筹备中）</summary><div class="events-upcoming-grid">' +
        soonList.map(buildEventCardHtml).join('') +
      '</div></details>';
    }
    grid.innerHTML = html;

    grid.querySelectorAll('[data-evt-action]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        const id = btn.getAttribute('data-evt-action');
        const ev = (Astral.EVENTS_REGISTRY || []).find(function (x) { return x.id === id; });
        if (ev && typeof ev.onAction === 'function') ev.onAction();
      });
    });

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
      (m.isShiny ? '<span class="card-star">★</span>' : '') +
      (m.isFavorite ? '<span class="card-fav" title="已收藏">✦</span>' : '') +
      '<div class="mon-thumb"><img src="' + Astral.getSpriteUrl(m.speciesId, m.isShiny) + '" alt="" /></div>' +
      '<strong>' + Astral.formatMaidenName(sp, m.isShiny) + '</strong>' +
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
    const getEffectiveBst = function (m) {
      const sp = Astral.getSpecies(m.speciesId);
      const eff = Astral.getEffectiveBaseStats(sp, !!m.isShiny);
      return eff.baseHp + eff.baseAtk + eff.baseDef + eff.baseSpA + eff.baseSpD + eff.baseSpd;
    };
    const sorted = Astral.state.archive.slice().sort(function (a, b) {
      if (sortBy === 'id') return a.speciesId - b.speciesId;
      if (sortBy === 'rarity') return Astral.getSpecies(b.speciesId).rarity - Astral.getSpecies(a.speciesId).rarity;
      if (sortBy === 'bst') {
        const diff = getEffectiveBst(b) - getEffectiveBst(a);
        if (diff !== 0) return diff;
        if (b.level !== a.level) return b.level - a.level;
        return a.speciesId - b.speciesId;
      }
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

  // ---------------- 少女资料详情卡（参考现代暗蓝像素RPG单栏卡片） ----------------
  const GROWTH_LABELS = {
    fast: '快',
    medium_fast: '中快',
    medium_slow: '中慢',
    slow: '慢',
    erratic: '波动',
    fluctuating: '起伏'
  };

  function formatCompactExp(n) {
    if (n >= 1000) {
      const k = n / 1000;
      return '+' + (n % 1000 === 0 ? k.toFixed(0) : k.toFixed(1)) + 'k';
    }
    return '+' + n;
  }

  function findBestOwnedSibling(speciesId, preferShiny, excludeUid) {
    const matches = Astral.getAllOwned().filter(function (x) {
      return x.speciesId === speciesId && x.uid !== excludeUid;
    });
    if (!matches.length) return null;
    matches.sort(function (a, b) {
      const as = (!!a.isShiny === !!preferShiny) ? 1 : 0;
      const bs = (!!b.isShiny === !!preferShiny) ? 1 : 0;
      if (as !== bs) return bs - as;
      return b.level - a.level;
    });
    return matches[0];
  }

  Astral.openProfile = function (uid) {
    const foundAnywhere = Astral.findOwnedAnywhereByUid ? Astral.findOwnedAnywhereByUid(uid) : null;
    const m = foundAnywhere ? foundAnywhere.maiden : Astral.findOwnedByUid(uid);
    if (!m) return;
    const isLiveOwned = foundAnywhere ? foundAnywhere.isLive : true;
    Astral.runtime.profileStatMode = Astral.runtime.profileStatMode || 'stats';
    if (Astral.runtime.profileLastUid !== uid) {
      Astral.runtime.profileMovesOpen = false;
      Astral.runtime.profileLastUid = uid;
    }

    const sp = Astral.getSpecies(m.speciesId);
    const st = Astral.getMaidenStats(m);
    const effBase = Astral.getEffectiveBaseStats(sp, !!m.isShiny);
    const inTeam = Astral.state.team.some(function (x) { return x.uid === m.uid; });
    const inDorm = Astral.isInDorm(m.uid);
    const rarMeta = Astral.RARITY_META[sp.rarity || 1] || Astral.RARITY_META[1];
    const growthText = GROWTH_LABELS[sp.growthRate] || '中快';
    const noText = 'No.' + (sp.id >= 1000 ? String(sp.id) : String(sp.id).padStart(3, '0'));
    const cap = Math.min(100, Astral.getLevelCap());

    // 招式摘要与下一进阶招式
    const learnable = Astral.getAllLearnableMoves(sp);
    const unlockedMoves = Astral.getMonsterMoves(sp, m.level);
    const activeMove = (m.lockedMoveId && unlockedMoves.find(function (mv) { return mv.id === m.lockedMoveId; })) ||
      unlockedMoves[unlockedMoves.length - 1] ||
      learnable[0] ||
      Object.assign({ id: 'tackle', learnLv: 1 }, Astral.MOVE_POOL.tackle);
    const activeType = Astral.TYPES[activeMove.type] || Astral.TYPES.normal;
    const nextMove = learnable.find(function (mv) { return mv.learnLv > m.level; }) || null;
    const nextMoveHtml = nextMove
      ? ('Lv.' + nextMove.learnLv + ' → ' + nextMove.name + ' (' + nextMove.power + ')')
      : '已掌握全部招式 · 点击查看';

    // 经验进度条
    const needExp = Astral.getExpToNextLevel(m.level, m.speciesId);
    const curExp = m.exp || 0;
    let expPct = 0;
    let expLabel = '';
    let expCls = '';
    if (m.level >= 100) {
      expPct = 100;
      expLabel = '已满级 Lv.100';
      expCls = 'is-max';
    } else if (m.level >= cap) {
      expPct = 100;
      expLabel = '已达上限 Lv.' + cap;
      expCls = 'is-capped';
    } else {
      expPct = Math.max(0, Math.min(100, Math.round((curExp / Math.max(1, needExp)) * 100)));
      expLabel = '经验值 ' + curExp.toLocaleString() + ' / ' + needExp.toLocaleString();
    }

    // 经验补给方块按钮
    let totalElixirCount = 0;
    const elixirCardsHtml = Object.keys(Astral.ELIXIR_ITEMS).map(function (k) {
      const it = Astral.ELIXIR_ITEMS[k];
      const cnt = Astral.state.elixirs[k] || 0;
      totalElixirCount += cnt;
      const disabled = cnt <= 0 || m.level >= cap;
      return '<button type="button" class="prof-elixir-card" data-use-elixir="' + k + '" title="' + it.name + '" ' + (disabled ? 'disabled' : '') + '>' +
        '<span class="prof-elixir-cnt">' + cnt + '</span>' +
        '<img src="' + it.icon + '" alt="" />' +
        '<span class="prof-elixir-val">' + formatCompactExp(it.exp) + '</span>' +
      '</button>';
    }).join('');
    const maxDisabled = totalElixirCount <= 0 || m.level >= cap;
    const elixirMaxHtml = '<button type="button" class="prof-elixir-card is-max" id="btn-prof-elixir-max" title="智能补满至当前等级上限" ' + (maxDisabled ? 'disabled' : '') + '>' +
      '<span class="prof-elixir-cluster">' +
        '<img class="ec-1" src="art/icons/ico_elixir_s.png" alt="" />' +
        '<img class="ec-2" src="art/icons/ico_elixir_m.png" alt="" />' +
        '<img class="ec-3" src="art/icons/ico_elixir_l.png" alt="" />' +
      '</span>' +
      '<span class="prof-elixir-val">最大</span>' +
    '</button>';

    // 能力 / 种族值切换区
    const statMode = Astral.runtime.profileStatMode;
    let statTitle = '能力';
    let statTotal = 0;
    let statRowsHtml = '';
    if (statMode === 'base') {
      statTitle = '种族值';
      statTotal = effBase.baseHp + effBase.baseAtk + effBase.baseDef + effBase.baseSpA + effBase.baseSpD + effBase.baseSpd;
      const basePairs = [
        ['HP', sp.baseHp, effBase.baseHp],
        ['攻击', sp.baseAtk, effBase.baseAtk],
        ['防御', sp.baseDef, effBase.baseDef],
        ['特攻', sp.baseSpA, effBase.baseSpA],
        ['特防', sp.baseSpD, effBase.baseSpD],
        ['速度', sp.baseSpd, effBase.baseSpd]
      ];
      statRowsHtml = basePairs.map(function (p) {
        const basePct = Math.min(100, Math.round((p[1] / 180) * 100));
        const effPct = Math.min(100, Math.round((p[2] / 180) * 100));
        const bonusWidth = m.isShiny ? Math.max(0, effPct - basePct) : 0;
        const valText = m.isShiny && p[2] !== p[1]
          ? (p[2] + '<span class="prof-stat-shiny">★</span>')
          : String(p[2]);
        return '<div class="prof-stat-row">' +
          '<span class="prof-stat-label">' + p[0] + '</span>' +
          '<span class="prof-stat-val">' + valText + '</span>' +
          '<div class="prof-stat-track">' +
            '<div class="prof-stat-fill" style="--pct:' + basePct + '%;"></div>' +
            (bonusWidth > 0 ? ('<div class="prof-bar-shiny-bonus" style="left:' + basePct + '%;width:' + bonusWidth + '%;"></div>') : '') +
          '</div>' +
        '</div>';
      }).join('');
    } else {
      statTitle = '能力';
      statTotal = st.maxHp + st.atk + st.def + st.spa + st.spd + st.spe;
      const curPairs = [
        ['HP', m.hp + '/' + st.maxHp, st.maxHp, 360],
        ['攻击', String(st.atk), st.atk, 240],
        ['防御', String(st.def), st.def, 240],
        ['特攻', String(st.spa), st.spa, 240],
        ['特防', String(st.spd), st.spd, 240],
        ['速度', String(st.spe), st.spe, 240]
      ];
      statRowsHtml = curPairs.map(function (p) {
        const pct = Math.min(100, Math.round((p[2] / p[3]) * 100));
        return '<div class="prof-stat-row">' +
          '<span class="prof-stat-label">' + p[0] + '</span>' +
          '<span class="prof-stat-val">' + p[1] + '</span>' +
          '<div class="prof-stat-track"><div class="prof-stat-fill" style="--pct:' + pct + '%;"></div></div>' +
        '</div>';
      }).join('');
    }

    // 折叠招式抽屉
    const movesOpen = !!Astral.runtime.profileMovesOpen;
    const movesDrawerHtml = movesOpen
      ? ('<div class="prof-moves-drawer" id="prof-moves-drawer">' +
          '<div class="prof-moves-drawer-head"><span>可习得招式</span><span class="small-muted">点击锁定招式</span></div>' +
          '<div class="prof-moves-grid">' + learnable.map(function (mv) {
            const learned = m.level >= mv.learnLv;
            const locked = m.lockedMoveId === mv.id;
            const t = Astral.TYPES[mv.type] || Astral.TYPES.normal;
            return '<button type="button" class="prof-move-item' + (locked ? ' is-locked' : '') + (!learned ? ' is-unlearned' : '') + '" data-lock-move="' + mv.id + '" ' + (!learned ? 'disabled' : '') + '>' +
              '<div class="pmi-top"><strong>' + mv.name + '</strong><span class="type-pill" style="background:' + t.bg + ';border:1px solid ' + t.color + ';">' + t.name + '</span></div>' +
              '<div class="pmi-sub">Lv.' + mv.learnLv + ' · ' + (mv.cat === 'physical' ? '物理' : '特殊') + ' · 威力 ' + mv.power + (locked ? ' · 已锁定' : '') + '</div>' +
            '</button>';
          }).join('') + '</div>' +
        '</div>')
      : '';

    // 家族进化链
    const family = Astral.getFamilyChain(sp.familyId);
    const caughtCount = family.filter(function (fm) { return !!Astral.state.pokedex[fm.id]; }).length;
    const famOwned = Astral.getFamilyOwnedCount(sp.familyId);
    const famCap = Astral.getFamilyCap(sp.familyId);
    const familyFlowHtml = family.map(function (fm, idx) {
      const caught = !!Astral.state.pokedex[fm.id];
      const isCur = fm.id === sp.id;
      const sibling = isCur ? null : findBestOwnedSibling(fm.id, m.isShiny, m.uid);
      let subText = '';
      if (isCur) subText = 'Lv.' + m.level;
      else if (sibling) subText = 'Lv.' + sibling.level;
      else if (idx > 0 && family[idx - 1].evolveReq) subText = 'Lv.' + family[idx - 1].evolveReq + ' 蜕变';
      else subText = '未持有';
      const cardCls = 'prof-fam-card' + (isCur ? ' is-current' : '') + (!caught ? ' is-uncaught' : '') + (sibling ? ' is-clickable' : '');
      const cardTag = sibling ? 'button' : 'div';
      const jumpAttr = sibling ? (' type="button" data-jump-uid="' + sibling.uid + '"') : '';
      const conn = idx < family.length - 1
        ? ('<div class="prof-fam-conn"><span class="prof-fam-req">Lv.' + (fm.evolveReq || '?') + '</span><span class="prof-fam-arrow">→</span></div>')
        : '';
      return '<' + cardTag + ' class="' + cardCls + '"' + jumpAttr + '>' +
        (caught ? '<img class="prof-fam-caught" src="art/icons/ico_grimoire.png" alt="" />' : '') +
        '<img class="prof-fam-sprite" src="' + Astral.getSpriteUrl(fm.id, isCur ? m.isShiny : (sibling ? sibling.isShiny : m.isShiny)) + '" alt="" />' +
        '<span class="prof-fam-name">' + fm.name + '</span>' +
        '<span class="prof-fam-lv">' + subText + '</span>' +
      '</' + cardTag + '>' + conn;
    }).join('');

    // 精简内联 SVG 图标
    const teamSvg = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="9" y2="12"/><line x1="15" y1="12" x2="21" y2="12"/><circle cx="12" cy="12" r="3"/></svg>';
    const favSvg = m.isFavorite
      ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><polygon points="12 2.5 14.9 8.7 21.7 9.6 16.7 14.3 18 21 12 17.7 6 21 7.3 14.3 2.3 9.6 9.1 8.7 12 2.5"/></svg>'
      : '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="12 2.5 14.9 8.7 21.7 9.6 16.7 14.3 18 21 12 17.7 6 21 7.3 14.3 2.3 9.6 9.1 8.7 12 2.5"/></svg>';
    const trashSvg = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>';

    const zoomIconSvg = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>';
    const body = document.getElementById('profile-body');
    body.innerHTML =
      '<div class="prof-header">' +
        '<div class="prof-header-left">' +
          '<button type="button" class="prof-ico-btn' + (inTeam ? ' is-active' : '') + '" id="btn-prof-toggle-team" title="' + (inTeam ? '点击下阵归档' : '点击上阵出战') + '">' + teamSvg + '</button>' +
          '<button type="button" class="prof-ico-btn' + (m.isFavorite ? ' is-fav' : '') + '" id="btn-prof-toggle-fav" title="' + (m.isFavorite ? '取消收藏' : '加入收藏') + '">' + favSvg + '</button>' +
          '<h3 class="prof-name' + (m.isShiny ? ' is-shiny' : '') + '">' + Astral.formatMaidenName(sp, m.isShiny) + '</h3>' +
        '</div>' +
        '<div class="prof-header-right">' +
          '<span class="prof-no">' + noText + '</span>' +
          '<button type="button" class="prof-close-btn" id="btn-close-prof" aria-label="关闭">✕</button>' +
        '</div>' +
      '</div>' +
      '<div class="prof-scroll-body">' +
        '<div class="prof-hero">' +
          '<div class="prof-portrait is-zoomable' + (m.isShiny ? ' is-shiny' : '') + '" id="btn-prof-portrait-zoom" title="点击查看角色整体高清大图">' +
            (inDorm ? '<span class="prof-dorm-pill">后宅中</span>' : '') +
            '<span class="portrait-zoom-hint" aria-hidden="true">' + zoomIconSvg + '</span>' +
            '<img class="prof-portrait-img" src="' + Astral.getSpriteUrl(m.speciesId, m.isShiny) + '" alt="" />' +
            '<button type="button" class="prof-loc-pill' + (inTeam ? ' is-team' : '') + '" id="btn-prof-loc-toggle" title="' + (inTeam ? '点击下阵归档' : '点击上阵出战') + '">' + (inTeam ? '出战中' : '档案库') + '</button>' +
            '<button type="button" class="prof-trash-btn" id="btn-prof-release" title="解除契约">' + trashSvg + '</button>' +
          '</div>' +
          '<div class="prof-meta">' +
            '<div class="prof-subtitle">' + (sp.roleLabel || '星海契约少女') + '</div>' +
            '<div class="prof-badges-row">' +
              typePillsHtml(sp.types) +
              '<span class="prof-rarity-pill" style="color:' + rarMeta.color + ';border-color:' + rarMeta.color + ';">' + (rarMeta.symbol || '◆') + ' ' + rarMeta.name + '</span>' +
            '</div>' +
            '<div class="prof-mini-grid">' +
              '<div class="prof-mini-cell"><span class="pmc-lbl">等级</span><strong class="pmc-val">Lv.' + m.level + '</strong></div>' +
              '<div class="prof-mini-cell"><span class="pmc-lbl">HP</span><strong class="pmc-val">' + m.hp + '/' + st.maxHp + '</strong></div>' +
              '<div class="prof-mini-cell"><span class="pmc-lbl">成长</span><strong class="pmc-val">' + growthText + '</strong></div>' +
            '</div>' +
            '<button type="button" class="prof-move-card' + (movesOpen ? ' is-open' : '') + '" id="btn-prof-move-toggle">' +
              '<div class="pmc-top">' +
                '<span class="pmc-move-left">' +
                  '<strong class="pmc-move-name">' + activeMove.name + '</strong>' +
                  '<span class="type-pill" style="background:' + activeType.bg + ';border:1px solid ' + activeType.color + ';">' + activeType.name + '</span>' +
                  '<span class="pmc-chev">▸</span>' +
                '</span>' +
                '<span class="pmc-power">威力<small>' + activeMove.power + '</small></span>' +
              '</div>' +
              '<div class="pmc-next">' + nextMoveHtml + '</div>' +
            '</button>' +
          '</div>' +
        '</div>' +
        movesDrawerHtml +
        '<div class="prof-exp-bar ' + expCls + '">' +
          '<div class="prof-exp-fill" style="width:' + expPct + '%;"></div>' +
          '<span class="prof-exp-text">' + expLabel + '</span>' +
        '</div>' +
        '<div class="prof-elixir-row">' + elixirCardsHtml + elixirMaxHtml + '</div>' +
        '<div class="prof-stats-section">' +
          '<div class="prof-section-head">' +
            '<span class="prof-section-title">' + statTitle + '</span>' +
            '<button type="button" class="prof-stat-total-btn" id="btn-prof-stat-mode" title="切换能力值与种族值">总计 <strong>' + statTotal + '</strong> <span class="pst-caret">▾</span></button>' +
          '</div>' +
          '<div class="prof-stat-list">' + statRowsHtml + '</div>' +
        '</div>' +
        '<div class="prof-family-section">' +
          '<div class="prof-section-head">' +
            '<span class="prof-section-title-row"><span class="prof-section-title">家族</span><button type="button" class="prof-help-dot" id="btn-prof-family-help" title="家族持有上限说明">?</button></span>' +
            '<span class="prof-family-prog">✓ ' + caughtCount + ' / ' + family.length + '</span>' +
          '</div>' +
          '<div class="prof-family-flow">' + familyFlowHtml + '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('modal-profile').classList.remove('hidden');

    document.getElementById('btn-close-prof').addEventListener('click', function () {
      document.getElementById('modal-profile').classList.add('hidden');
    });

    const handleToggleTeam = function () {
      if (!isLiveOwned) { Astral.toast('该角色属于其他世界，请切换至对应世界后调整编队', 'warn'); return; }
      const r = inTeam ? Astral.removeFromTeamToArchive(uid) : Astral.deployFromArchive(uid);
      if (!r.ok) Astral.toast(r.msg, 'warn');
      else Astral.toast(inTeam ? '已下阵归档' : '已上阵出战', inTeam ? 'info' : 'ok');
      Astral.openProfile(uid);
      if (Astral.runtime.activeTab === 'squad') Astral.renderSquadView();
      Astral.refreshHud();
    };
    document.getElementById('btn-prof-toggle-team').addEventListener('click', handleToggleTeam);
    document.getElementById('btn-prof-loc-toggle').addEventListener('click', function (e) {
      e.stopPropagation();
      handleToggleTeam();
    });
    const profZoomEl = document.getElementById('btn-prof-portrait-zoom');
    if (profZoomEl) {
      profZoomEl.addEventListener('click', function () {
        if (Astral.openHdPortraitModal) Astral.openHdPortraitModal(m.speciesId, !!m.isShiny, { canToggleShiny: false, level: m.level });
      });
    }

    document.getElementById('btn-prof-toggle-fav').addEventListener('click', function () {
      if (!isLiveOwned) { Astral.toast('跨世界查看中，暂不可变更收藏状态', 'warn'); return; }
      const r = Astral.toggleFavoriteMaiden(uid);
      if (r.ok) Astral.toast(r.isFavorite ? '已加入收藏' : '已取消收藏', 'info');
      Astral.openProfile(uid);
      if (Astral.runtime.activeTab === 'squad') Astral.renderSquadView();
    });

    document.getElementById('btn-prof-release').addEventListener('click', function (e) {
      e.stopPropagation();
      if (!isLiveOwned) { Astral.toast('跨世界查看中，无法在此解除契约', 'warn'); return; }
      if (m.isFavorite) {
        Astral.toast('已收藏的少女无法解除契约，请先取消星标', 'warn');
        return;
      }
      if (inDorm) {
        Astral.toast('正在星海后宅休整中，请先移出后宅', 'warn');
        return;
      }
      if (inTeam && Astral.state.team.length <= 1) {
        Astral.toast('出战编队至少保留 1 位少女', 'warn');
        return;
      }
      Astral.confirmDialog(
        '解除契约',
        '确定与 ' + Astral.formatMaidenName(sp, m.isShiny) + ' Lv.' + m.level + ' 解除契约吗？将返还星币并转化为同家族经验。',
        function () {
          const r = Astral.releaseMaiden(uid);
          if (!r.ok) {
            Astral.toast(r.msg, 'warn');
            return;
          }
          document.getElementById('modal-profile').classList.add('hidden');
          Astral.toast(r.msg, 'ok');
          if (Astral.runtime.activeTab === 'squad') Astral.renderSquadView();
          Astral.refreshHud();
        }
      );
    });

    document.getElementById('btn-prof-move-toggle').addEventListener('click', function () {
      Astral.runtime.profileMovesOpen = !Astral.runtime.profileMovesOpen;
      Astral.openProfile(uid);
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
        if (!isLiveOwned) { Astral.toast('跨世界查看中，暂不可使用当前世界道具', 'warn'); return; }
        const r = Astral.useElixir(uid, btn.getAttribute('data-use-elixir'));
        Astral.toast(r.msg, r.ok ? 'ok' : 'warn');
        Astral.openProfile(uid);
        Astral.refreshHud();
        if (Astral.runtime.activeTab === 'squad') Astral.renderSquadView();
      });
    });

    document.getElementById('btn-prof-elixir-max').addEventListener('click', function () {
      if (!isLiveOwned) { Astral.toast('跨世界查看中，暂不可使用当前世界道具', 'warn'); return; }
      const r = Astral.useElixirMax(uid);
      Astral.toast(r.msg, r.ok ? 'ok' : 'warn');
      Astral.openProfile(uid);
      Astral.refreshHud();
      if (Astral.runtime.activeTab === 'squad') Astral.renderSquadView();
    });

    document.getElementById('btn-prof-stat-mode').addEventListener('click', function () {
      Astral.runtime.profileStatMode = (Astral.runtime.profileStatMode === 'base') ? 'stats' : 'base';
      Astral.openProfile(uid);
    });

    document.getElementById('btn-prof-family-help').addEventListener('click', function () {
      Astral.toast('当前家族持有 ' + famOwned + ' / ' + famCap + '，超出上限将自动转为同家族经验', 'info');
    });

    body.querySelectorAll('[data-jump-uid]').forEach(function (el) {
      el.addEventListener('click', function () {
        const targetUid = parseInt(el.getAttribute('data-jump-uid'), 10);
        if (targetUid) Astral.openProfile(targetUid);
      });
    });
  };

  // ---------------- 拾星珍藏（子菜单：图鉴 / 称号 / 珍藏） ----------------
  Astral.runtime.collectionSubTab = Astral.runtime.collectionSubTab || 'codex';

  Astral.renderTitlesPane = function () {
    const pane = document.getElementById('col-pane-titles');
    if (!pane) return;
    const curTitle = Astral.getPlayerTitle ? Astral.getPlayerTitle() : { id: 'title_contractor', name: '星海契约师' };
    const list = Astral.TITLE_REGISTRY || [];
    const unlockedCount = list.filter(function (t) { return Astral.isTitleUnlocked(t); }).length;
    pane.innerHTML =
      '<div class="col-section-intro">' +
        '<span>当前佩戴称号：<strong>' + curTitle.name + '</strong>（同步展示于信息卡与对决亮相）</span>' +
        '<span>已解锁 ' + unlockedCount + ' / ' + list.length + '</span>' +
      '</div>' +
      '<div class="titles-grid">' + list.map(function (t) {
        const unlocked = Astral.isTitleUnlocked(t);
        const equipped = curTitle.id === t.id;
        const rewardClaimed = Astral.isTitleRewardClaimed && Astral.isTitleRewardClaimed(t.id);
        const rewardText = (t.reward && t.reward.text) || '';
        const stateBadge = equipped
          ? '<span class="title-state-pill">已佩戴</span>'
          : (unlocked ? '<span class="title-state-pill avail">可佩戴</span>' : '<span class="title-state-pill lock">未解锁</span>');
        const rewardRow = rewardText
          ? ('<div class="title-reward-row">' +
              '<span class="title-reward-chip">' + rewardText + '</span>' +
              (unlocked
                ? (rewardClaimed
                    ? '<span class="title-claimed-tag">✓ 已领奖</span>'
                    : '<button type="button" class="btn-title-claim" data-claim-title="' + t.id + '">领取</button>')
                : '') +
            '</div>')
          : '';
        return '<div class="title-card ' + (equipped ? 'equipped' : (unlocked ? '' : 'locked')) + '" data-equip-title="' + t.id + '" role="button" tabindex="' + (unlocked ? '0' : '-1') + '">' +
          '<div class="title-card-top"><span class="title-rarity-pill">' + t.rarity + '</span>' + stateBadge + '</div>' +
          '<strong>' + t.name + '</strong>' +
          '<small>' + (unlocked ? '点击卡片佩戴此称号' : ('解锁条件：' + t.condText)) + '</small>' +
          rewardRow +
        '</div>';
      }).join('') + '</div>';

    pane.querySelectorAll('[data-claim-title]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        const id = btn.getAttribute('data-claim-title');
        const r = Astral.claimTitleReward ? Astral.claimTitleReward(id) : { ok: false, msg: '暂不可领' };
        if (r.ok) {
          Astral.toast('✦ 领取成功：' + r.text, 'ok');
          Astral.refreshHud();
          Astral.renderTitlesPane();
        } else {
          Astral.toast(r.msg || '领取失败', 'warn');
        }
      });
    });

    pane.querySelectorAll('[data-equip-title]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-equip-title');
        const t = list.find(function (x) { return x.id === id; });
        if (!t || !Astral.isTitleUnlocked(t)) return;
        if (Astral.setContractorCosmetic('title', id)) {
          const nt = Astral.getPlayerTitle();
          Astral.toast('已佩戴称号「' + nt.name + '」', 'ok');
          Astral.renderTitlesPane();
        }
      });
    });
  };

  Astral.renderKeepsakesPane = function () {
    const pane = document.getElementById('col-pane-keepsakes');
    if (!pane) return;
    const charms = Astral.STARLIGHT_CHARMS || [];
    let charmOwned = 0;
    let charmOpen = 0;
    const charmCards = charms.map(function (c) {
      if (!c.unlocked) {
        return '<div class="charm-keepsake-card is-upcoming">' +
          '<div class="ckc-ico-wrap"><img src="' + c.icon + '" alt="" /></div>' +
          '<div class="ckc-body">' +
            '<div class="ckc-top"><strong>' + c.name + '</strong><span class="ckc-badge">待开放</span></div>' +
            '<small>' + c.worldLabel + '</small>' +
          '</div>' +
        '</div>';
      }
      charmOpen += 1;
      const owned = Astral.hasStarlightCharm ? Astral.hasStarlightCharm(c.worldId) : false;
      if (owned) charmOwned += 1;
      const prog = Astral.getWorldCodexProgress ? Astral.getWorldCodexProgress(c.worldId) : { caught: 0, total: 0 };
      const pct = prog.total > 0 ? Math.min(100, Math.round((prog.caught / prog.total) * 100)) : 0;
      return '<div class="charm-keepsake-card ' + (owned ? 'is-obtained' : 'is-locked') + '" style="--charm-accent:' + (c.accent || '#5ce6ff') + '">' +
        '<div class="ckc-ico-wrap"><img src="' + c.icon + '" alt="' + c.name + '" /></div>' +
        '<div class="ckc-body">' +
          '<div class="ckc-top">' +
            '<strong>' + c.name + '</strong>' +
            '<span class="ckc-badge' + (owned ? ' is-live' : '') + '">' + (owned ? '生效中' : (prog.caught + '/' + prog.total)) + '</span>' +
          '</div>' +
          '<small>' + (owned ? c.effectText : ('集齐 ' + c.worldLabel + ' 图鉴解锁')) + '</small>' +
          (owned ? '' : ('<div class="ckc-progress"><i style="width:' + pct + '%"></i></div>')) +
        '</div>' +
      '</div>';
    }).join('');

    const ids = Astral.MAIN_CRYSTAL_IDS || [];
    const w2Ids = (Astral.WORLD_CRYSTAL_IDS && Astral.WORLD_CRYSTAL_IDS.w02_shinobi) || [];
    const crystalItems = ids.map(function (cid) {
      const ch = Astral.getChapterById(cid);
      const owned = !!Astral.state.crystals[cid];
      return '<div class="keepsake-card ' + (owned ? 'obtained' : 'locked') + '">' +
        '<img src="' + ch.crystalIcon + '" alt="" />' +
        '<strong>' + ch.badgeName + '</strong>' +
        '<small>' + (owned ? '✦ W-01 苍蓝星海 · 已收藏' : 'W-01 征服对应地域后收录') + '</small>' +
      '</div>';
    }).join('') + w2Ids.map(function (cid) {
      const ch = Astral.getChapterById(cid);
      if (!ch) return '';
      const owned = !!Astral.state.crystals[cid];
      return '<div class="keepsake-card ' + (owned ? 'obtained' : 'locked') + '">' +
        '<img src="' + ch.crystalIcon + '" alt="" />' +
        '<strong>' + ch.badgeName + '</strong>' +
        '<small>' + (owned ? '✦ W-02 绯月忍都 · 已收藏' : 'W-02 征服对应地域后收录') + '</small>' +
      '</div>';
    }).join('');

    pane.innerHTML =
      '<div class="keepsake-section-head">' +
        '<strong>✦ 星辉御守</strong>' +
        '<span>已获 ' + charmOwned + ' / ' + charmOpen + '</span>' +
      '</div>' +
      '<div class="charms-grid">' + charmCards + '</div>' +
      '<div class="keepsake-section-head" style="margin-top:14px;">' +
        '<strong>◈ 世界结晶</strong>' +
        '<span>已获 ' + (Astral.getTotalCrystalCount ? Astral.getTotalCrystalCount() : Astral.getCrystalCount()) + ' / ' + (ids.length + w2Ids.length) + '</span>' +
      '</div>' +
      '<div class="keepsakes-grid">' + crystalItems + '</div>';
  };

  Astral.renderCodexView = function () {
    const subTab = Astral.runtime.collectionSubTab || 'codex';
    const subBar = document.getElementById('collection-subtabs');
    if (subBar) {
      subBar.querySelectorAll('[data-col-tab]').forEach(function (btn) {
        const key = btn.getAttribute('data-col-tab');
        btn.classList.toggle('active', key === subTab);
        btn.onclick = function () {
          Astral.runtime.collectionSubTab = key;
          Astral.renderCodexView();
        };
      });
    }
    const pCodex = document.getElementById('col-pane-codex');
    const pTitles = document.getElementById('col-pane-titles');
    const pKeep = document.getElementById('col-pane-keepsakes');
    if (pCodex) pCodex.classList.toggle('hidden', subTab !== 'codex');
    if (pTitles) pTitles.classList.toggle('hidden', subTab !== 'titles');
    if (pKeep) pKeep.classList.toggle('hidden', subTab !== 'keepsakes');

    if (subTab === 'titles') { Astral.renderTitlesPane(); return; }
    if (subTab === 'keepsakes') { Astral.renderKeepsakesPane(); return; }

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
      const worldTotalAll = Astral.MONSTER_DB.filter(function (sp) { return sp.world === w.id; });
      const worldLitAll = worldTotalAll.filter(function (sp) { return !!Astral.state.pokedex[sp.id]; }).length;
      const list = worldTotalAll.filter(function (sp) {
        if (onlyOwned && !Astral.state.pokedex[sp.id]) return false;
        if (tf !== 'all' && sp.types.indexOf(tf) < 0) return false;
        if (q && sp.name.toLowerCase().indexOf(q) < 0 && String(sp.id).indexOf(q) < 0) return false;
        return true;
      });
      const gridHtml = collapsed ? '' : (!w.unlocked
        ? '<div class="small-muted" style="padding:16px;text-align:center;">' + w.desc + '</div>'
        : '<div class="codex-grid">' + list.map(function (sp) {
            const caught = !!Astral.state.pokedex[sp.id];
            const seen = !!(Astral.state.pokedexSeen && Astral.state.pokedexSeen[sp.id]);
            const cardCls = caught
              ? ('codex-card rarity-' + (sp.rarity || 1) + ' is-caught')
              : (seen ? 'codex-card is-seen' : 'codex-card uncaught');
            const label = (caught || seen) ? sp.name : '???';
            const badge = caught
              ? '<img class="codex-lit-mark" src="art/icons/ico_grimoire.png" alt="已点亮" />'
              : (seen ? '<span class="codex-seen-tag">已遇见</span>' : '');
            return '<div class="' + cardCls + '" data-codex-id="' + sp.id + '" data-codex-viewable="' + ((caught || seen) ? '1' : '0') + '">' +
              '<span class="cid">No.' + String(sp.id).padStart(3, '0') + '</span>' +
              badge +
              '<img class="codex-sprite" src="' + Astral.getSpriteUrl(sp.id, false) + '" alt="" />' +
              '<strong>' + label + '</strong>' +
            '</div>';
          }).join('') + '</div>');

      return '<div class="codex-region-box">' +
        '<button class="codex-region-head" data-fold-world="' + w.id + '">' +
          '<span>' + (collapsed ? '▸ ' : '▾ ') + w.code + ' ' + w.name + '</span>' +
          '<small>' + (w.unlocked ? ('已点亮 ' + worldLitAll + ' / ' + worldTotalAll.length) : w.enName) + '</small>' +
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
        const sid = parseInt(c.getAttribute('data-codex-id'), 10);
        if (c.getAttribute('data-codex-viewable') !== '1') {
          if (Astral.toast) Astral.toast('尚未遇见该少女，遇见后可查看图鉴信息', 'info');
          return;
        }
        Astral.openCodexDetail(sid, false);
      });
    });
  };

  // ---------------- 图鉴详情资料卡（参考暗蓝像素RPG图鉴卡片） ----------------
  const CODEX_LORE = {
    1: '常在港区边缘打盹的兔耳少女，看似慵懒，关键时刻却能爆发惊人的近战火力。',
    2: '完成近代化换装后的拉菲，武装更加精炼，护卫同伴时会悄然挡在最前方。',
    3: '身着纯白花嫁礼装缔结星海誓约的拉菲，眼底映着比星海更温柔的微光。',
    4: '元气满满的疾风少女，总是带着明亮笑容挥舞光枪率先冲锋。',
    5: '换装强化光枪后的标枪，突击速度与爆发力显著提升，步伐依然轻快灵动。',
    6: '披上洁白纱裙与指挥官立下誓约的标枪，笑容如同晴朗海面上的初日。',
    7: '沉静寡言的重樱鬼神少女，拔刀出击时利落凌厉，内心却十分珍视伙伴。',
    8: '解放鬼神巨刃之力的绫波，剑光如疾电掠过海面，擅长撕裂坚固防线。',
    9: '换上红里白无垢的绫波，在静谧落樱中许下了长久守候的星海誓约。',
    10: '沉稳认真的铁血驱逐少女，擅长用周密战术与精准炮击主导战局。',
    11: '完成近代化武装强化的 Z23，重装巨炮与披风气势十足，火力与韧性全面跃升。',
    12: '身着绯黑蕾丝花嫁礼装缔结星海誓约的 Z23，在温柔微笑中许下永恒守护的诺言。',
    114: '银白短发与绯红双眸的皇家战斗女仆，肩扛赤金大剑，誓死护卫着她骄傲的主人。',
    115: '换上藏青金龙高开叉旗袍与轻纱披帛的天狼星，轻执折扇，尽展东煌华裳的温婉风姿。',
    116: '佩戴萌趣徽章白兔耳与胡萝卜发饰、足踏晶莹水晶高跟鞋的天狼星，在星夜乐园中绽放迷人魅力。',
    140: '端起微醺酒杯的赤红恶魔兔女郎，谈笑间以炙热暗焰主导整场胜负。',
    141: '盘踞于深海龙纹之上的铁血超巡，傲然举止间尽显金龙腾跃的威严。',
    142: '如梦似幻的九尾银狐，于疾驰银轮与星辉交织间守护重樱秘境。',
    143: '手持球杆的堇色狐耳王者，以沉稳雷霆与优雅微笑精准锁定胜局。',
    144: '沐浴白昼海光的珍珠人鱼，温柔歌咏化作破晓之翼照亮苍穹星海。',
    145: '慵懒倚立于阳光海岸的皇家狮王，墨镜后的赤瞳随时燃起炽烈雄心。',
    146: '驰骋苍穹的传奇航母少女，以沉稳意志守护每一片她所经过的蔚蓝海域。',
    147: '身披黑红革带疾驰于赛道的铁血战列，冷峻微笑中藏着无可撼动的铁穹意志。',
    148: '统率北境极霜的星穹冠位王者，于危机天幕下以绝对冷静执掌终极胜局。',
    149: '端坐于深海机械王座与发光水母穹顶之下的神话法则少女，怀抱水母玩偶、淡漠俯瞰星海轮回。',
    150: '高傲俏皮的粉发猫耳女仆神话少女，踏着异色过膝袜与肉球高跟鞋，携粉晶光翼与双联舰炮傲翔星海。',
    9001: '跨越源初星海洋流降临于此世的异界古神，周身萦绕着超越常理的星穹灵光。',
    9002: '戴着三角魔女帽、胸佩星芒胸针的灰发旅人魔女，跨越异界星穹而来，以优雅从容的恶与超能魔法游历万界。'
  };

  function getSpeciesObtainLocations(speciesId) {
    const zones = [];
    let maxPct = 0;
    (Astral.CHAPTERS || []).forEach(function (ch) {
      (ch.zones || []).forEach(function (z) {
        const spawns = z.spawns || [];
        const totalW = spawns.reduce(function (sum, e) { return sum + (e.weight || 0); }, 0);
        if (totalW <= 0) return;
        const hit = spawns.find(function (e) { return e.id === speciesId; });
        if (!hit) return;
        const pct = Math.max(1, Math.round(((hit.weight || 0) / totalW) * 100));
        if (pct > maxPct) maxPct = pct;
        zones.push({
          worldId: ch.worldId || 'w01_azure',
          regionName: ch.badgeName || ch.regionName,
          zoneName: z.name,
          minLv: z.minLv,
          maxLv: z.maxLv,
          pct: pct,
          ecologyDesc: z.ecologyDesc || ''
        });
      });
    });
    zones.sort(function (a, b) { return b.pct - a.pct; });

    const sp = Astral.getSpecies(speciesId);
    const family = Astral.getFamilyChain(sp.familyId);
    const prev = family.find(function (f) { return f.evolveTo === speciesId; });
    const evoFrom = prev ? { id: prev.id, name: prev.name, lv: prev.evolveReq || 1 } : null;

    const specials = [];
    if (speciesId === 1 || speciesId === 4 || speciesId === 7 || speciesId === 10) specials.push('W-01 苍蓝星海 · 初始契约选择');
    if (speciesId === 201 || speciesId === 204 || speciesId === 207) specials.push('W-02 绯月忍都 · 初始契约选择');
    if (speciesId === 149) specials.push('奇点 · 镜面圣域（20:00–08:00）');
    if (speciesId === 150) specials.push('奇点 · 镜面圣域（08:00–20:00）');
    if (speciesId === 9001) specials.push('活动 · 远神降临');
    if (speciesId === 9002) specials.push('活动 · 魔女旅伴');

    return { zones: zones, maxPct: maxPct, evoFrom: evoFrom, specials: specials };
  }

  function getCodexDescription(sp, caught, seen, locInfo) {
    if (!caught) {
      return seen
        ? '已记录目击档案，缔结契约后点亮图鉴。'
        : '尚未缔结过契约，持有后点亮图鉴。';
    }
    if (CODEX_LORE[sp.id]) return CODEX_LORE[sp.id];
    const pType = Astral.TYPES[(sp.types && sp.types[0]) || 'normal'] || Astral.TYPES.normal;
    const rarMeta = Astral.RARITY_META[sp.rarity || 1] || Astral.RARITY_META[1];
    const role = sp.roleLabel || '均衡型';
    if (locInfo.evoFrom) {
      return '由 ' + locInfo.evoFrom.name + ' 达成 Lv.' + locInfo.evoFrom.lv + ' 蜕变而成的' + rarMeta.name + pType.name + '系少女，擅长' + role + '。';
    }
    if (locInfo.zones.length > 0) {
      const z0 = locInfo.zones[0];
      return '活跃于' + z0.regionName + '·' + z0.zoneName + '一带的' + rarMeta.name + pType.name + '系少女，战斗定位为' + role + '。';
    }
    const worldDef = (Astral.MULTIVERSE_WORLDS || []).find(function (w) { return w.id === sp.world; });
    const wName = worldDef ? worldDef.name : '苍蓝星海';
    return '源自' + wName + '的' + rarMeta.name + pType.name + '系少女，战斗定位为' + role + '。';
  }

  function findBestOwnedOfSpecies(speciesId, preferShiny) {
    const matches = Astral.getAllOwned().filter(function (x) { return x.speciesId === speciesId; });
    if (!matches.length) return null;
    matches.sort(function (a, b) {
      const as = (!!a.isShiny === !!preferShiny) ? 1 : 0;
      const bs = (!!b.isShiny === !!preferShiny) ? 1 : 0;
      if (as !== bs) return bs - as;
      return b.level - a.level;
    });
    return matches[0];
  }

  Astral.openCodexDetail = function (speciesId, previewShiny, opts) {
    opts = opts || {};
    const sp = Astral.getSpecies(speciesId);
    const caught = !!Astral.state.pokedex[speciesId];
    const seen = !!(Astral.state.pokedexSeen && Astral.state.pokedexSeen[speciesId]);
    const canViewInfo = caught || seen || !!opts.fromRegion;
    const isShiny = !!previewShiny;

    Astral.runtime.codexStatMode = Astral.runtime.codexStatMode || 'base';
    if (Astral.runtime.codexLastSpeciesId !== speciesId) {
      Astral.runtime.codexMovesOpen = false;
      Astral.runtime.codexLocOpen = false;
      Astral.runtime.codexLastSpeciesId = speciesId;
    }

    const eff = Astral.getEffectiveBaseStats(sp, isShiny);
    const primaryType = Astral.TYPES[(sp.types && sp.types[0]) || 'normal'] || Astral.TYPES.normal;
    const rarMeta = Astral.RARITY_META[sp.rarity || 1] || Astral.RARITY_META[1];
    const rarSymbol = rarMeta.symbol || '◆';
    const growthText = GROWTH_LABELS[sp.growthRate] || '中快';
    const catchPct = Math.round((rarMeta.catchBase || 0.4) * 100);
    const caughtCount = Astral.getSpeciesCaughtCount ? Astral.getSpeciesCaughtCount(speciesId) : (caught ? 1 : 0);
    const noText = 'No.' + (sp.id >= 1000 ? String(sp.id) : String(sp.id).padStart(3, '0'));

    // 世界图鉴收集进度
    const worldDef = (Astral.MULTIVERSE_WORLDS || []).find(function (w) { return w.id === sp.world; });
    const worldName = worldDef ? worldDef.name : '苍蓝星海';
    const worldList = Astral.MONSTER_DB.filter(function (x) { return x.world === sp.world; });
    const worldCaught = worldList.filter(function (x) { return !!Astral.state.pokedex[x.id]; }).length;

    const locInfo = getSpeciesObtainLocations(speciesId);
    const loreText = getCodexDescription(sp, caught, seen, locInfo);
    const moves = Astral.getAllLearnableMoves(sp);
    const family = Astral.getFamilyChain(sp.familyId);

    // 能力 / 种族值切换
    const statMode = Astral.runtime.codexStatMode;
    let statTitle = '种族值';
    let statTotal = 0;
    let statRowsHtml = '';
    if (statMode === 'lv50') {
      statTitle = 'Lv.50 能力';
      const st50 = Astral.computeOfficialStats(eff, 50, 1.0);
      statTotal = st50.maxHp + st50.atk + st50.def + st50.spa + st50.spd + st50.spe;
      const rows50 = [
        ['HP', st50.maxHp, 240],
        ['攻击', st50.atk, 160],
        ['防御', st50.def, 160],
        ['特攻', st50.spa, 160],
        ['特防', st50.spd, 160],
        ['速度', st50.spe, 160]
      ];
      statRowsHtml = rows50.map(function (r) {
        const pct = Math.min(100, Math.round((r[1] / r[2]) * 100));
        return '<div class="prof-stat-row">' +
          '<span class="prof-stat-label">' + r[0] + '</span>' +
          '<span class="prof-stat-val">' + r[1] + '</span>' +
          '<div class="prof-stat-track"><div class="prof-stat-fill" style="--pct:' + pct + '%;"></div></div>' +
        '</div>';
      }).join('');
    } else {
      statTitle = '种族值';
      statTotal = eff.baseHp + eff.baseAtk + eff.baseDef + eff.baseSpA + eff.baseSpD + eff.baseSpd;
      const pairs = [
        ['HP', sp.baseHp, eff.baseHp],
        ['攻击', sp.baseAtk, eff.baseAtk],
        ['防御', sp.baseDef, eff.baseDef],
        ['特攻', sp.baseSpA, eff.baseSpA],
        ['特防', sp.baseSpD, eff.baseSpD],
        ['速度', sp.baseSpd, eff.baseSpd]
      ];
      statRowsHtml = pairs.map(function (p) {
        const basePct = Math.min(100, Math.round((p[1] / 180) * 100));
        const effPct = Math.min(100, Math.round((p[2] / 180) * 100));
        const bonusWidth = isShiny ? Math.max(0, effPct - basePct) : 0;
        const valText = isShiny && p[2] !== p[1]
          ? (p[2] + '<span class="prof-stat-shiny">★</span>')
          : String(p[2]);
        return '<div class="prof-stat-row">' +
          '<span class="prof-stat-label">' + p[0] + '</span>' +
          '<span class="prof-stat-val">' + valText + '</span>' +
          '<div class="prof-stat-track">' +
            '<div class="prof-stat-fill" style="--pct:' + basePct + '%;"></div>' +
            (bonusWidth > 0 ? ('<div class="prof-bar-shiny-bonus" style="left:' + basePct + '%;width:' + bonusWidth + '%;"></div>') : '') +
          '</div>' +
        '</div>';
      }).join('');
    }

    // 折叠招式抽屉
    const movesOpen = !!Astral.runtime.codexMovesOpen;
    const movesDrawerHtml = movesOpen
      ? ('<div class="prof-moves-drawer" id="cdex-moves-drawer">' +
          '<div class="prof-moves-drawer-head"><span>可习得招式</span><span class="small-muted">共 ' + moves.length + ' 招</span></div>' +
          '<div class="prof-moves-grid">' + moves.map(function (mv) {
            const t = Astral.TYPES[mv.type] || Astral.TYPES.normal;
            return '<div class="prof-move-item cdex-move-readonly">' +
              '<div class="pmi-top"><strong>' + mv.name + '</strong><span class="type-pill" style="background:' + t.bg + ';border:1px solid ' + t.color + ';">' + t.name + '</span></div>' +
              '<div class="pmi-sub">Lv.' + mv.learnLv + ' · ' + (mv.cat === 'physical' ? '物理' : '特殊') + ' · 威力 ' + mv.power + '</div>' +
            '</div>';
          }).join('') + '</div>' +
        '</div>')
      : '';

    // 进化链
    const evoFlowHtml = family.map(function (fm, idx) {
      const fmCaught = !!Astral.state.pokedex[fm.id];
      const fmSeen = !!(Astral.state.pokedexSeen && Astral.state.pokedexSeen[fm.id]);
      const fmViewable = fmCaught || fmSeen || !!opts.fromRegion;
      const isCur = fm.id === sp.id;
      const cls = 'cdex-evo-card' + (isCur ? ' is-current' : ' is-clickable') + (fmCaught ? '' : (fmSeen ? ' is-seen' : ' is-uncaught'));
      const tag = isCur ? 'div' : 'button';
      const jumpAttr = isCur ? '' : (' type="button" data-cdex-jump="' + fm.id + '" data-cdex-jump-ok="' + (fmViewable ? '1' : '0') + '"');
      const conn = idx < family.length - 1
        ? ('<div class="prof-fam-conn"><span class="prof-fam-req">Lv.' + (fm.evolveReq || '?') + '</span><span class="prof-fam-arrow">→</span></div>')
        : '';
      return '<' + tag + ' class="' + cls + '"' + jumpAttr + '>' +
        '<img class="cdex-evo-sprite" src="' + Astral.getSpriteUrl(fm.id, isShiny) + '" alt="" />' +
        '<span class="cdex-evo-name">' + (fmViewable ? fm.name : '???') + '</span>' +
      '</' + tag + '>' + conn;
    }).join('');

    // 获取地点摘要与折叠列表
    const locOpen = !!Astral.runtime.codexLocOpen;
    let locSummary = '暂未开放';
    if (locInfo.zones.length > 0) locSummary = worldName + ' · ' + locInfo.maxPct + '% max';
    else if (locInfo.evoFrom) locSummary = '由 ' + locInfo.evoFrom.name + ' 蜕变';
    else if (locInfo.specials.length > 0) locSummary = '特殊活动获取';

    let locItemsHtml = '';
    locInfo.zones.forEach(function (z) {
      locItemsHtml += '<div class="cdex-loc-row">' +
        '<div class="cdex-loc-main"><strong>' + z.regionName + ' · ' + z.zoneName + '</strong><span>Lv.' + z.minLv + '-' + z.maxLv + '</span></div>' +
        '<span class="cdex-loc-pct">' + z.pct + '%</span>' +
      '</div>';
    });
    if (locInfo.evoFrom) {
      locItemsHtml += '<div class="cdex-loc-row is-special">' +
        '<div class="cdex-loc-main"><strong>形态蜕变 · ' + locInfo.evoFrom.name + '</strong><span>达成 Lv.' + locInfo.evoFrom.lv + '</span></div>' +
        '<span class="cdex-loc-pct">蜕变</span>' +
      '</div>';
    }
    locInfo.specials.forEach(function (txt) {
      locItemsHtml += '<div class="cdex-loc-row is-special">' +
        '<div class="cdex-loc-main"><strong>' + txt + '</strong><span>特殊契约来源</span></div>' +
        '<span class="cdex-loc-pct">限定</span>' +
      '</div>';
    });
    if (!locItemsHtml) {
      locItemsHtml = '<div class="cdex-loc-empty">当前星海航路暂未记录遭遇地点</div>';
    }

    const locDrawerHtml = locOpen
      ? ('<div class="cdex-loc-list" id="cdex-loc-drawer">' + locItemsHtml + '</div>')
      : '';

    // 底部跳转按钮
    const bestOwned = findBestOwnedOfSpecies(speciesId, isShiny);
    const ownBtnHtml = bestOwned
      ? ('<button type="button" class="cdex-own-btn" id="btn-cdex-open-owned">查看我的' + sp.name + ' · <small>LV.' + bestOwned.level + '</small></button>')
      : ('<button type="button" class="cdex-own-btn" disabled>暂未持有此形态</button>');

    // 闪光星芒 SVG
    const sparkleSvg = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 2l2.1 6.9L21 11l-6.9 2.1L12 20l-2.1-6.9L3 11l6.9-2.1L12 2z"/></svg>';

    const modal = document.getElementById('modal-codex-detail');
    const card = modal ? modal.querySelector('.modal-codex-card') : null;
    if (card) {
      card.style.setProperty('--cdex-accent', primaryType.color);
      card.style.setProperty('--cdex-accent-bg', primaryType.bg);
    }

    const portraitFilter = caught ? '' : (seen || opts.fromRegion ? 'filter:grayscale(0.55) brightness(0.88);' : 'filter:brightness(0.18);');
    const stateBadgeHtml = caught
      ? ''
      : ('<span class="cdex-state-pill' + (seen ? ' is-seen' : '') + '">' + (seen ? '已遇见 · 未点亮' : '未点亮') + '</span>');
    const body = document.getElementById('codex-detail-body');
    body.innerHTML =
      '<div class="cdex-header">' +
        '<div class="cdex-name-group">' +
          '<h3 class="cdex-name' + (isShiny ? ' is-shiny' : '') + '">' + (canViewInfo ? sp.name : '???') + '</h3>' +
          stateBadgeHtml +
        '</div>' +
        '<div class="cdex-header-right">' +
          '<span class="cdex-no">' + noText + '</span>' +
          '<span class="cdex-region-prog">' + worldName + ' <strong>' + worldCaught + '/' + worldList.length + '</strong></span>' +
          '<button type="button" class="prof-close-btn" id="btn-close-cdex" aria-label="关闭">✕</button>' +
        '</div>' +
      '</div>' +
      '<div class="cdex-scroll-body">' +
        '<div class="cdex-hero">' +
          '<div class="cdex-portrait' + (caught ? ' is-zoomable' : '') + (isShiny ? ' is-shiny' : '') + '" id="btn-cdex-portrait-zoom" title="' + (caught ? '点击查看角色整体高清大图' : '未点亮图鉴，持有后可查看高清大图') + '">' +
            (caught ? '<img class="cdex-caught-mark" src="art/icons/ico_grimoire.png" alt="" />' : '') +
            (caught ? '<span class="portrait-zoom-hint" aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg></span>' : '') +
            '<img class="cdex-portrait-img" src="' + Astral.getSpriteUrl(sp.id, isShiny) + '" alt="" style="' + portraitFilter + '" />' +
            '<button type="button" class="cdex-shiny-btn' + (isShiny ? ' is-shiny' : '') + '" id="btn-toggle-dex-shiny" title="切换常规 / ★星辉闪光预览">' + sparkleSvg + '</button>' +
          '</div>' +
          '<div class="cdex-meta">' +
            '<div class="prof-subtitle">' + (sp.roleLabel || '星海契约少女') + '</div>' +
            '<div class="prof-badges-row">' +
              typePillsHtml(sp.types) +
              '<span class="prof-rarity-pill" style="color:' + rarMeta.color + ';border-color:' + rarMeta.color + ';">' + rarSymbol + ' ' + rarMeta.name + '</span>' +
            '</div>' +
            '<div class="cdex-mini-grid">' +
              '<div class="prof-mini-cell"><span class="pmc-lbl">成长</span><strong class="pmc-val">' + growthText + '</strong></div>' +
              '<div class="prof-mini-cell"><span class="pmc-lbl">基础契约</span><strong class="pmc-val">' + catchPct + '%</strong></div>' +
              '<div class="prof-mini-cell"><span class="pmc-lbl">已契约</span><strong class="pmc-val cdex-caught-val"><img class="cdex-mini-ico" src="art/icons/ico_grimoire.png" alt="" />' + caughtCount + '</strong></div>' +
            '</div>' +
            '<button type="button" class="cdex-moves-btn' + (movesOpen ? ' is-open' : '') + '" id="btn-cdex-moves-toggle">' +
              '<span>查看招式</span><span class="cdex-btn-chev">▸</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
        movesDrawerHtml +
        '<div class="cdex-desc-box">' + loreText + '</div>' +
        '<div class="cdex-stats-section">' +
          '<div class="prof-section-head">' +
            '<span class="prof-section-title">' + statTitle + '</span>' +
            '<button type="button" class="prof-stat-total-btn" id="btn-cdex-stat-mode" title="切换种族值与 Lv.50 能力">总计 <strong>' + statTotal + '</strong> <span class="pst-caret">▾</span></button>' +
          '</div>' +
          '<div class="prof-stat-list">' + statRowsHtml + '</div>' +
        '</div>' +
        '<div class="cdex-evo-section">' +
          '<div class="prof-section-head"><span class="prof-section-title">进化</span></div>' +
          '<div class="cdex-evo-flow">' + evoFlowHtml + '</div>' +
        '</div>' +
        '<div class="cdex-loc-section">' +
          '<button type="button" class="cdex-loc-head' + (locOpen ? ' is-open' : '') + '" id="btn-cdex-loc-toggle">' +
            '<span class="prof-section-title">获取地点</span>' +
            '<span class="cdex-loc-summary">' + locSummary + ' <span class="cdex-loc-chev">▸</span></span>' +
          '</button>' +
          locDrawerHtml +
        '</div>' +
        ownBtnHtml +
      '</div>';

    modal.classList.remove('hidden');

    document.getElementById('btn-close-cdex').addEventListener('click', function () {
      modal.classList.add('hidden');
    });
    document.getElementById('btn-toggle-dex-shiny').addEventListener('click', function (e) {
      e.stopPropagation();
      Astral.openCodexDetail(speciesId, !isShiny, opts);
    });
    const cdexZoomEl = document.getElementById('btn-cdex-portrait-zoom');
    if (cdexZoomEl) {
      cdexZoomEl.addEventListener('click', function () {
        if (!caught) {
          Astral.toast('未点亮图鉴，持有后即可查看高清大图', 'info');
          return;
        }
        if (Astral.openHdPortraitModal) Astral.openHdPortraitModal(sp.id, !!isShiny, { canToggleShiny: true });
      });
    }
    document.getElementById('btn-cdex-moves-toggle').addEventListener('click', function () {
      Astral.runtime.codexMovesOpen = !Astral.runtime.codexMovesOpen;
      Astral.openCodexDetail(speciesId, isShiny, opts);
    });
    document.getElementById('btn-cdex-stat-mode').addEventListener('click', function () {
      Astral.runtime.codexStatMode = (Astral.runtime.codexStatMode === 'lv50') ? 'base' : 'lv50';
      Astral.openCodexDetail(speciesId, isShiny, opts);
    });
    document.getElementById('btn-cdex-loc-toggle').addEventListener('click', function () {
      Astral.runtime.codexLocOpen = !Astral.runtime.codexLocOpen;
      Astral.openCodexDetail(speciesId, isShiny, opts);
    });
    body.querySelectorAll('[data-cdex-jump]').forEach(function (el) {
      el.addEventListener('click', function () {
        if (el.getAttribute('data-cdex-jump-ok') !== '1') {
          if (Astral.toast) Astral.toast('尚未遇见该形态，遇见后可查看图鉴信息', 'info');
          return;
        }
        const nextId = parseInt(el.getAttribute('data-cdex-jump'), 10);
        if (nextId) Astral.openCodexDetail(nextId, isShiny, opts);
      });
    });
    const ownBtn = document.getElementById('btn-cdex-open-owned');
    if (ownBtn && bestOwned) {
      ownBtn.addEventListener('click', function () {
        modal.classList.add('hidden');
        Astral.openProfile(bestOwned.uid);
      });
    }
  };

  let newCodexAutoCloseTimer = null;

  Astral.showNewCodexPopup = function (speciesId, isShiny) {
    if (newCodexAutoCloseTimer) { clearTimeout(newCodexAutoCloseTimer); newCodexAutoCloseTimer = null; }
    const sp = Astral.getSpecies(speciesId);
    if (Astral.isUiBlockingStage && Astral.isUiBlockingStage()) {
      if (Astral.toast) Astral.toast('✦ 新收录：' + Astral.formatMaidenName(sp, isShiny), 'ok');
      return;
    }
    const body = document.getElementById('new-codex-body');
    const modal = document.getElementById('modal-new-codex');
    const closePopup = function () {
      if (newCodexAutoCloseTimer) { clearTimeout(newCodexAutoCloseTimer); newCodexAutoCloseTimer = null; }
      modal.classList.add('hidden');
    };
    body.innerHTML =
      '<div style="text-align:center;padding:8px 4px;">' +
        '<div class="prologue-eyebrow" style="margin-bottom:6px;">NEW ENTRY</div>' +
        '<img class="px" src="' + Astral.getSpriteUrl(speciesId, isShiny) + '" style="width:104px;height:104px;object-fit:contain;" />' +
        '<h3 style="margin:6px 0;color:#f4d078;">' + Astral.formatMaidenName(sp, isShiny) + '</h3>' +
        '<div class="card-types" style="margin-bottom:12px;">' + typePillsHtml(sp.types) + '</div>' +
        '<button class="btn-astral btn-gold" id="btn-ok-new-codex">确认</button>' +
      '</div>';
    modal.classList.remove('hidden');
    document.getElementById('btn-ok-new-codex').addEventListener('click', closePopup);
    newCodexAutoCloseTimer = setTimeout(closePopup, 2000);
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
      const foundDorm = slot && slot.uid ? (Astral.findOwnedAnywhereByUid ? Astral.findOwnedAnywhereByUid(slot.uid) : { maiden: Astral.findOwnedByUid(slot.uid), isLive: true }) : null;
      const m = foundDorm ? foundDorm.maiden : null;
      if (!m) {
        html += '<div class="dorm-slot-card empty-dorm-slot" data-dorm-drop-slot="' + i + '">' +
          '<strong>+ 空位 #' + (i + 1) + '</strong>' +
          '<div class="small-muted">拖入少女入住</div>' +
        '</div>';
      } else {
        const sp = Astral.getSpecies(m.speciesId);
        const pct = Math.min(100, Math.round(((slot.steps || 0) / need) * 100));
        const crossTag = foundDorm && !foundDorm.isLive
          ? '<span class="dorm-crossworld-tag">跨界休养中 · 可请离腾位</span>'
          : ('<div class="small-muted">结晶进度 ' + (slot.steps || 0) + ' / ' + need + '</div>');
        html += '<div class="dorm-slot-card' + (m.isShiny ? ' shiny-card' : '') + (foundDorm && !foundDorm.isLive ? ' is-crossworld' : '') + '" draggable="true" ' +
          'data-dorm-drag-slot="' + i + '" data-dorm-drag-uid="' + m.uid + '" data-dorm-drop-slot="' + i + '">' +
          '<img src="' + Astral.getSpriteUrl(m.speciesId, m.isShiny) + '" alt="" />' +
          '<strong>' + Astral.formatMaidenName(sp, m.isShiny) + '</strong>' +
          crossTag +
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
            (m.isShiny ? '<span class="card-star">★</span>' : '') +
            '<div class="mon-thumb"><img src="' + Astral.getSpriteUrl(m.speciesId, m.isShiny) + '" alt="" /></div>' +
            '<strong>' + Astral.formatMaidenName(sp, m.isShiny) + '</strong>' +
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

  // ---------------- 星海市集（星海商城 / 星海工坊） ----------------
  Astral.runtime.bazaarSubTab = Astral.runtime.bazaarSubTab || 'market';

  function closeBazaarMenu() {
    const m = document.getElementById('bazaar-submenu');
    if (m) m.classList.add('hidden');
  }

  function renderWorkshopPane() {
    const pane = document.getElementById('bazaar-pane-workshop');
    if (!pane) return;
    pane.innerHTML =
      '<div class="workshop-hero">' +
        '<div class="workshop-hero-copy">' +
          '<div class="workshop-eyebrow">ASTRAL WORKSHOP · 研造工坊</div>' +
          '<h3>星海工坊</h3>' +
          '<p>汇集星海旅人收集的灵液、茶点与奇珍素材，后续版本将在此开放道具合成、浓缩精炼与专属饰品锻造。</p>' +
        '</div>' +
        '<span class="workshop-status-pill">建设中 · 敬请期待</span>' +
      '</div>' +
      '<div class="workshop-grid">' +
        '<div class="workshop-card">' +
          '<div class="wc-ico-wrap is-cyan"><img src="art/icons/ico_elixir_l.png" alt="" /></div>' +
          '<strong>灵液浓缩炉</strong>' +
          '<small>可将多瓶低阶星辉露珠合成高阶星穹圣露 XL</small>' +
          '<span class="wc-badge">配方筹备中</span>' +
        '</div>' +
        '<div class="workshop-card">' +
          '<div class="wc-ico-wrap is-pink"><img src="art/icons/ico_sweet_5.png" alt="" /></div>' +
          '<strong>茶点调配台</strong>' +
          '<small>调制双效增益茶点，自由搭配航行收益与收服加成</small>' +
          '<span class="wc-badge">配方筹备中</span>' +
        '</div>' +
        '<div class="workshop-card">' +
          '<div class="wc-ico-wrap is-gold"><img src="art/icons/ico_crystal_crown.png" alt="" /></div>' +
          '<strong>结晶精炼阵</strong>' +
          '<small>提炼多余探索材料，锻造限定头像框与契约纪念物</small>' +
          '<span class="wc-badge">配方筹备中</span>' +
        '</div>' +
      '</div>';
  }

  Astral.renderShopView = function () {
    const sub = Astral.runtime.bazaarSubTab || 'market';
    const tabsWrap = document.getElementById('bazaar-subtabs');
    if (tabsWrap) {
      tabsWrap.querySelectorAll('[data-bazaar-tab]').forEach(function (btn) {
        const key = btn.getAttribute('data-bazaar-tab');
        btn.classList.toggle('active', key === sub);
        btn.onclick = function () {
          Astral.runtime.bazaarSubTab = key;
          Astral.renderShopView();
        };
      });
    }
    const pMarket = document.getElementById('bazaar-pane-market');
    const pWork = document.getElementById('bazaar-pane-workshop');
    if (pMarket) pMarket.classList.toggle('hidden', sub !== 'market');
    if (pWork) pWork.classList.toggle('hidden', sub !== 'workshop');

    if (sub === 'workshop') {
      renderWorkshopPane();
      return;
    }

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

  const STARTER_BLURBS = {
    1:  '稳健火系先锋 · 进化解锁钢系武装，双攻均衡泛用性强',
    4:  '高速水系突袭 · 进化解锁飞行机动，压制火/岩/地面系',
    7:  '极速电系爆发 · 进化解锁恶系突刺，先手收割节奏凌厉',
    10: '重装钢系先锋 · 进化解锁火系炮击，防线扎实容错极高'
  };

  function renderStarterSelection() {
    const shiny = !!document.getElementById('chk-starter-shiny').checked;
    const grid = document.getElementById('starter-grid');
    grid.innerHTML = [1, 4, 7, 10].map(function (id) {
      const sp = Astral.getSpecies(id);
      return '<button class="starter-card' + (selectedStarter === id ? ' selected' : '') + (shiny ? ' is-shiny' : '') + '" data-starter="' + id + '">' +
        (shiny ? '<span class="starter-shiny-tag">★ 闪光 +10%</span>' : '') +
        '<img src="' + Astral.getSpriteUrl(id, shiny) + '" alt="" />' +
        '<strong>' + Astral.formatMaidenName(sp, shiny) + '</strong>' +
        '<div class="card-types" style="margin-top:4px;">' + typePillsHtml(sp.types) + '</div>' +
      '</button>';
    }).join('');
    const ssp = Astral.getSpecies(selectedStarter);
    const eff = Astral.getEffectiveBaseStats(ssp, shiny, 0);
    const statLabels = [['HP', eff.baseHp], ['攻', eff.baseAtk], ['防', eff.baseDef], ['特攻', eff.baseSpA], ['特防', eff.baseSpD], ['速', eff.baseSpd]];
    const bstShown = eff.baseHp + eff.baseAtk + eff.baseDef + eff.baseSpA + eff.baseSpD + eff.baseSpd;
    const startMoves = Astral.getMonsterMoves(ssp, 5).map(function (mv) {
      const t = Astral.TYPES[mv.type] || Astral.TYPES.normal;
      return '<span class="st-mv-chip" style="border-color:' + t.color + ';">' + mv.name + '</span>';
    }).join('');
    const barsHtml = statLabels.map(function (pair) {
      const pct = Math.min(100, Math.round((pair[1] / 115) * 100));
      return '<div class="st-bar-item"><span>' + pair[0] + '</span><i class="st-bar-track"><em style="width:' + pct + '%"></em></i><b>' + pair[1] + '</b></div>';
    }).join('');
    document.getElementById('starter-detail').innerHTML =
      '<div class="st-detail-head">' +
        '<strong>' + (STARTER_BLURBS[selectedStarter] || ssp.roleLabel) + '</strong>' +
        '<span class="st-bst-pill">' + (shiny ? '★ 闪光种族总和 ' : '种族总和 ') + bstShown + '</span>' +
      '</div>' +
      '<div class="st-bars-grid">' + barsHtml + '</div>' +
      '<div class="st-moves-row"><small>Lv.5 初始招式：</small>' + startMoves + '</div>';
    document.getElementById('btn-confirm-starter').textContent = '缔结契约：' + Astral.formatMaidenName(ssp, shiny);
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
        const g = b.getAttribute('data-gender');
        if (Astral.syncContractorDefaultByGender) Astral.syncContractorDefaultByGender(g);
        else Astral.state.contractor.gender = g;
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
      Astral.pushLog('与 ' + Astral.formatMaidenName(selectedStarter, shiny) + ' 缔结最初契约，启航苍蓝星海', 'contract');
      Astral.refreshHud();
      Astral.saveGame();
    };
  }

  // ---------------- 全局事件绑定与启动 ----------------
  function bindGlobalEvents() {
    const bazaarMenu = document.getElementById('bazaar-submenu');
    document.querySelectorAll('.dock-btn').forEach(function (b) {
      b.addEventListener('click', function (e) {
        const tab = b.getAttribute('data-tab');
        if (tab === 'shop' && bazaarMenu) {
          e.stopPropagation();
          const willOpen = bazaarMenu.classList.contains('hidden');
          bazaarMenu.classList.toggle('hidden', !willOpen);
          return;
        }
        closeBazaarMenu();
        Astral.switchTab(tab);
      });
    });
    if (bazaarMenu) {
      bazaarMenu.querySelectorAll('[data-bazaar-pick]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          Astral.runtime.bazaarSubTab = btn.getAttribute('data-bazaar-pick') || 'market';
          closeBazaarMenu();
          Astral.switchTab('shop');
        });
      });
    }
    document.addEventListener('click', function (e) {
      if (bazaarMenu && !bazaarMenu.classList.contains('hidden')) {
        if (!e.target.closest || (!e.target.closest('#bazaar-submenu') && !e.target.closest('#btn-dock-bazaar'))) {
          closeBazaarMenu();
        }
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (bazaarMenu && !bazaarMenu.classList.contains('hidden')) {
        closeBazaarMenu();
        return;
      }
      const openModals = Array.prototype.slice.call(document.querySelectorAll('.modal-backdrop:not(.hidden)'));
      if (openModals.length) {
        const top = openModals.sort(function (a, b) {
          return (parseInt(window.getComputedStyle(b).zIndex, 10) || 0) - (parseInt(window.getComputedStyle(a).zIndex, 10) || 0);
        })[0];
        top.classList.add('hidden');
      }
    });
    const hudAvBtn = document.getElementById('hud-player-avatar-btn');
    if (hudAvBtn) {
      hudAvBtn.addEventListener('click', function () {
        Astral.openContractorModal('profile');
      });
    }
    const modalContractor = document.getElementById('modal-contractor');
    if (modalContractor) {
      modalContractor.addEventListener('click', function (e) {
        if (e.target === modalContractor) modalContractor.classList.add('hidden');
      });
    }
    document.getElementById('hud-chapter-pill').addEventListener('click', function () { Astral.switchTab('map'); });
    const zPillBtn = document.getElementById('zone-location-pill');
    if (zPillBtn) {
      zPillBtn.addEventListener('click', function () {
        if (Astral.openRegionDetail) Astral.openRegionDetail(Astral.state.currentChapterId);
      });
    }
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
    const mobLogBtn = document.getElementById('btn-mobile-log');
    if (mobLogBtn) {
      mobLogBtn.addEventListener('click', function () {
        document.getElementById('log-drawer').classList.toggle('hidden');
        Astral.refreshTicker();
      });
    }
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
    const chkAdv = document.getElementById('chk-auto-advance');
    if (chkAdv) chkAdv.addEventListener('change', function (e) { Astral.state.settings.autoAdvance = e.target.checked; Astral.saveGame(); });
    const chkLoop = document.getElementById('chk-auto-loop');
    if (chkLoop) chkLoop.addEventListener('change', function (e) { Astral.state.settings.autoLoop = e.target.checked; Astral.saveGame(); });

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

    // 调试工具（发布版移除调试界面后自动空安全跳过）
    const onDbg = function (id, fn) {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    };
    onDbg('btn-open-debug', function () { const md = document.getElementById('modal-debug'); if (md) md.classList.remove('hidden'); });
    onDbg('btn-close-debug', function () { const md = document.getElementById('modal-debug'); if (md) md.classList.add('hidden'); });
    onDbg('dbg-shiny', function () { Astral.runtime.forceNextShiny = true; Astral.pushLog('调试：下一次野生遭遇必为星辉闪光', 'loot'); Astral.toast('下一次野生遭遇必为星辉闪光', 'info'); });
    onDbg('dbg-coins', function () { Astral.state.coins += 50000; Astral.saveGame(); Astral.refreshHud(); Astral.toast('星币 +50,000', 'ok'); });
    onDbg('dbg-items', function () {
      Astral.state.elixirs.elixir_s += 5; Astral.state.elixirs.elixir_m += 5; Astral.state.elixirs.elixir_l += 5;
      Object.keys(Astral.BUFF_SWEETS).forEach(function (k) { Astral.state.sweets[k] = (Astral.state.sweets[k] || 0) + 2; });
      Astral.saveGame(); Astral.refreshHud(); Astral.pushLog('调试：已补充全套道具', 'loot'); Astral.toast('已补充全套道具', 'ok');
    });
    onDbg('dbg-crystals', function () {
      const curWid = Astral.getCurrentWorldId ? Astral.getCurrentWorldId() : 'w01_azure';
      if (curWid === 'w02_shinobi') {
        ['w2_ch1','w2_ch2','w2_ch3','w2_ch4','w2_ch5','w2_ch6','w2_ch7','w2_ch8'].forEach(function (id) {
          Astral.state.crystals[id] = true; Astral.state.clearedChapters[id] = true;
        });
        Astral.state.clearedChapters['w2_horizon'] = true;
        Astral.toast('已解锁 W-02 前八结晶与断界长廊（绯月冠位通行证待挑战）', 'ok');
      } else {
        Astral.MAIN_CRYSTAL_IDS.forEach(function (id) { Astral.state.crystals[id] = true; Astral.state.clearedChapters[id] = true; });
        Astral.state.clearedChapters['ch_horizon'] = true;
        Astral.state.clearedChapters['ch_end_sea'] = true;
        Astral.toast('已解锁 W-01 全结晶、遥远地平线与终焉之海，并开启 W-02 界门', 'ok');
      }
      Astral.saveGame(); Astral.refreshHud(); if (Astral.runtime.activeTab === 'map') Astral.renderStarChart();
      const mc = document.getElementById('modal-contractor');
      if (mc && !mc.classList.contains('hidden')) Astral.renderContractorModal();
    });
    onDbg('dbg-dex', function () {
      Astral.MONSTER_DB.forEach(function (sp) { Astral.markCodexCaught(sp.id, false, true); });
      if (Astral.syncStarlightCharms) Astral.syncStarlightCharms(false);
      Astral.saveGame();
      if (Astral.runtime.activeTab === 'codex') Astral.renderCodexView();
    });
    onDbg('dbg-offline', function () {
      const md = document.getElementById('modal-debug'); if (md) md.classList.add('hidden');
      Astral.runOfflineSimulation(3600);
    });
    onDbg('dbg-boss', function () {
      const md = document.getElementById('modal-debug'); if (md) md.classList.add('hidden');
      Astral.challengeRegionBoss(Astral.state.currentChapterId, true);
    });
    onDbg('dbg-contractor', function () {
      Astral.runtime.forceNextEvent = 'contractor';
      Astral.runtime.travelProgress = 0.96;
      Astral.runtime.phase = 'travel';
      const md = document.getElementById('modal-debug'); if (md) md.classList.add('hidden');
      Astral.pushLog('调试：下一步将遭遇对方契约师', 'boss');
      Astral.toast('下一步遭遇对方契约师', 'info');
    });
    onDbg('dbg-chest', function () {
      Astral.runtime.forceNextEvent = 'treasure';
      Astral.runtime.travelProgress = 0.96;
      Astral.runtime.phase = 'travel';
      const md = document.getElementById('modal-debug'); if (md) md.classList.add('hidden');
      Astral.pushLog('调试：下一步将发现星海宝箱', 'loot');
      Astral.toast('下一步发现星海宝箱', 'ok');
    });
    onDbg('dbg-zone-shift', function () {
      Astral.runtime.forceNextEvent = 'zone_shift';
      Astral.runtime.travelProgress = 0.96;
      Astral.runtime.phase = 'travel';
      const md = document.getElementById('modal-debug'); if (md) md.classList.add('hidden');
      Astral.pushLog('调试：下一步将跃迁探索新区域', 'voyage');
      Astral.toast('下一步跃迁探索区域', 'info');
    });
    document.getElementById('btn-exit-raid').addEventListener('click', function () {
      Astral.exitYuanshenRaid(false);
    });
    onDbg('dbg-raid-catch', function () {
      Astral.runtime.forceRaidCatch = true;
      const md = document.getElementById('modal-debug'); if (md) md.classList.add('hidden');
      Astral.pushLog('调试：下一次远神挑战击败后必捕捉成功', 'loot');
      Astral.toast('下次击败远神必捕捉成功', 'ok');
    });
    onDbg('dbg-status-demo', function () {
      const rt = Astral.runtime;
      const pf = Astral.getDisplayFighter();
      const cycle = ['burn', 'poison', 'para', 'freeze', 'sleep'];
      rt._dbgStatusIdx = ((rt._dbgStatusIdx || 0) + 1) % cycle.length;
      const st = cycle[rt._dbgStatusIdx];
      if (pf) { pf.status = st; pf.sleepTurns = 3; pf.confused = 4; }
      if (rt.enemy) { rt.enemy.status = cycle[(rt._dbgStatusIdx + 1) % cycle.length]; rt.enemy.sleepTurns = 3; rt.enemy.confused = 4; }
      if (Astral.Stage) {
        if (st === 'burn' || st === 'poison') Astral.Stage.emitStatusTickFx({ isEnemy: false }, st);
        else if (st === 'para') Astral.Stage.emitStatusActionFx({ isEnemy: false }, 'para_shock');
        else if (st === 'freeze') Astral.Stage.emitStatusActionFx({ isEnemy: false }, 'freeze_struggle');
      }
      const md = document.getElementById('modal-debug'); if (md) md.classList.add('hidden');
      Astral.toast('已切换异常测试：' + Astral.STATUS_META[st].name + ' + 混乱', 'info');
    });
    onDbg('dbg-wipeout', function () {
      const md = document.getElementById('modal-debug'); if (md) md.classList.add('hidden');
      if (Astral.switchTab) Astral.switchTab('voyage');
      if (Astral.triggerWipeoutTransition) Astral.triggerWipeoutTransition();
    });

    window.addEventListener('resize', function () {
      lastStageSizeKey = '';
      positionOverheadPlates(true);
      if (Astral.runtime.raidMode) positionRaidOverheadPlates(true);
    });
    window.addEventListener('beforeunload', Astral.saveGame);
    setInterval(Astral.saveGame, 15000);
  }

  // ---------------- 新世界首次进入：独立开荒初始契约选择 ----------------
  Astral.openWorldStarterModal = function (worldId, targetRegionId, prevChapterId) {
    const modal = document.getElementById('modal-world-starter');
    const body = document.getElementById('world-starter-body');
    if (!modal || !body) return;
    const wDef = Astral.getWorldDef(worldId || 'w02_shinobi');
    const starters = wDef.starters || [201, 204, 207];
    const prevCh = Astral.getChapterById(prevChapterId || 'ch1');
    const prevWid = (prevCh && prevCh.worldId) || 'w01_azure';

    const cardsHtml = starters.map(function (sid) {
      const sp = Astral.getSpecies(sid);
      const typesHtml = (sp.types || []).map(function (tid) {
        const t = Astral.TYPES[tid] || Astral.TYPES.normal;
        return '<span class="type-badge" style="background:' + t.bg + ';color:' + t.color + ';">' + t.name + '</span>';
      }).join('');
      return '<button type="button" class="world-starter-card" data-pick-wstarter="' + sid + '">' +
        '<div class="wsc-img-wrap"><img src="' + Astral.getSpriteUrl(sid, false) + '" alt="" /></div>' +
        '<strong>' + sp.name + '</strong>' +
        '<div class="wsc-types">' + typesHtml + '</div>' +
        '<div class="wsc-meta">Lv.5 起航 · 种族值 ' + sp.bst + ' · ' + (sp.roleLabel || '均衡型') + '</div>' +
        '<span class="btn-astral btn-gold wsc-cta">缔结初始契约</span>' +
      '</button>';
    }).join('');

    body.innerHTML =
      '<div class="modal-head">' +
        '<div>' +
          '<h3 style="margin:0;color:#ff8db8;">踏入新世界 · ' + wDef.code + ' ' + wDef.name + '</h3>' +
          '<small class="small-muted">选择一名初始破魔少女开启独立开荒之旅</small>' +
        '</div>' +
      '</div>' +
      '<div class="world-isolation-banner is-isolated" style="margin-bottom:14px;">' +
        '<span class="wib-badge">⚠ 资产暂时隔离</span>' +
        '<p>原世界资产已安全封存；通关 <strong>「绯月冠位通行证」</strong> 后双界将永久互通。</p>' +
      '</div>' +
      '<div class="world-starter-grid">' + cardsHtml + '</div>' +
      '<div class="modal-foot" style="justify-content:flex-start;margin-top:14px;">' +
        '<button type="button" class="btn-astral btn-glass" id="btn-cancel-world-starter">暂不进入，返回原世界</button>' +
      '</div>';

    modal.classList.remove('hidden');

    body.querySelectorAll('[data-pick-wstarter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const sid = parseInt(btn.getAttribute('data-pick-wstarter'), 10);
        Astral.initIsolatedWorldStarter(wDef.id, sid);
        modal.classList.add('hidden');
        Astral.switchTab('voyage');
        Astral.startChapter(targetRegionId || Astral.getLatestCruiseChapterId(wDef.id), true, { skipPoolSwap: true });
        const sp = Astral.getSpecies(sid);
        Astral.pushLog('已与 ' + sp.name + ' 缔结契约，开启 ' + wDef.code + ' ' + wDef.name + ' 独立开荒！', 'contract');
        Astral.toast('✦ 已与 ' + sp.name + ' 启航 ' + wDef.name, 'ok');
      });
    });

    const cancelBtn = document.getElementById('btn-cancel-world-starter');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', function () {
        modal.classList.add('hidden');
        Astral.activateWorldPool(prevWid);
        Astral.refreshHud();
        if (Astral.runtime.activeTab === 'map') Astral.renderStarChart();
      });
    }
  };

  // ---------------- 角色整体高清大图展示灯箱 ----------------
  let hdEscBound = false;
  Astral.openHdPortraitModal = function (speciesId, isShiny, opts) {
    opts = opts || {};
    const modal = document.getElementById('modal-hd-portrait');
    const body = document.getElementById('hd-portrait-body');
    const dialog = document.getElementById('hd-portrait-dialog');
    if (!modal || !body || !dialog) return;

    const sp = Astral.getSpecies(speciesId);
    const pType = Astral.TYPES[(sp.types && sp.types[0]) || 'normal'] || Astral.TYPES.normal;
    const rarMeta = Astral.RARITY_META[sp.rarity || 1] || Astral.RARITY_META[1];
    const noText = 'No.' + (sp.id >= 1000 ? String(sp.id) : String(sp.id).padStart(3, '0'));
    const hasHd = !!(Astral.HD_PORTRAITS && Astral.HD_PORTRAITS[speciesId]);
    const canToggleShiny = !!opts.canToggleShiny;

    let curShiny = !!isShiny;
    let viewMode = (opts.preferredMode === 'pixel' || !hasHd || curShiny) ? 'pixel' : 'hd';
    const zoomSteps = [1, 1.4, 1.8];
    let zoomIdx = 0;

    dialog.style.setProperty('--hd-accent', pType.color || '#5ce6ff');

    function closeHd() {
      modal.classList.add('hidden');
    }

    function renderHd() {
      const useHd = hasHd && viewMode === 'hd' && !curShiny;
      const imgUrl = useHd ? Astral.HD_PORTRAITS[speciesId] : Astral.getSpriteUrl(speciesId, curShiny);
      const zoom = zoomSteps[zoomIdx];
      const modeBadge = useHd
        ? '高清立绘大图 · 512px'
        : (curShiny ? '★ 星辉闪光 · 动态像素' : '动态像素立绘');

      body.innerHTML =
        '<div class="hd-portrait-head">' +
          '<div class="hd-portrait-title-group">' +
            '<span class="hd-portrait-no">' + noText + '</span>' +
            '<h3 class="hd-portrait-name' + (curShiny ? ' is-shiny' : '') + '">' + Astral.formatMaidenName(sp, curShiny) + '</h3>' +
            (opts.level ? ('<span class="hd-portrait-lv">Lv.' + opts.level + '</span>') : '') +
            typePillsHtml(sp.types) +
            '<span class="prof-rarity-pill" style="color:' + rarMeta.color + ';border-color:' + rarMeta.color + ';">' + (rarMeta.symbol || '◆') + ' ' + rarMeta.name + '</span>' +
          '</div>' +
          '<button type="button" class="prof-close-btn" id="btn-close-hd-portrait" aria-label="关闭">✕</button>' +
        '</div>' +
        '<div class="hd-portrait-stage">' +
          '<img class="hd-portrait-img' + (useHd ? '' : ' is-pixel') + (zoom > 1 ? ' is-zoomed' : '') + '" id="hd-portrait-img" src="' + imgUrl + '" alt="' + sp.name + '" style="transform:scale(' + zoom + ');" />' +
          '<span class="hd-portrait-mode-pill">' + modeBadge + '</span>' +
        '</div>' +
        '<div class="hd-portrait-controls">' +
          '<div class="hd-ctrl-group">' +
            (hasHd
              ? ('<button type="button" class="hd-ctrl-btn' + (useHd ? ' active' : '') + '" id="btn-hd-mode-hd">高清大图</button>' +
                 '<button type="button" class="hd-ctrl-btn' + (!useHd ? ' active' : '') + '" id="btn-hd-mode-px">像素动态</button>')
              : '<span class="small-muted">动态像素立绘</span>') +
            (canToggleShiny
              ? ('<button type="button" class="hd-ctrl-btn is-shiny' + (curShiny ? ' active' : '') + '" id="btn-hd-toggle-shiny">★ 星辉闪光</button>')
              : '') +
          '</div>' +
          '<div class="hd-ctrl-group">' +
            '<button type="button" class="hd-ctrl-btn" id="btn-hd-zoom-out" title="缩小">−</button>' +
            '<button type="button" class="hd-ctrl-btn" id="btn-hd-zoom-reset" title="重置缩放"><span class="hd-zoom-val">' + Math.round(zoom * 100) + '%</span></button>' +
            '<button type="button" class="hd-ctrl-btn" id="btn-hd-zoom-in" title="放大">＋</button>' +
          '</div>' +
        '</div>';

      document.getElementById('btn-close-hd-portrait').addEventListener('click', closeHd);
      document.getElementById('hd-portrait-img').addEventListener('click', function () {
        zoomIdx = (zoomIdx + 1) % zoomSteps.length;
        renderHd();
      });
      const bHd = document.getElementById('btn-hd-mode-hd');
      if (bHd) bHd.addEventListener('click', function () {
        viewMode = 'hd';
        curShiny = false;
        renderHd();
      });
      const bPx = document.getElementById('btn-hd-mode-px');
      if (bPx) bPx.addEventListener('click', function () {
        viewMode = 'pixel';
        renderHd();
      });
      const bSh = document.getElementById('btn-hd-toggle-shiny');
      if (bSh) bSh.addEventListener('click', function () {
        curShiny = !curShiny;
        viewMode = curShiny ? 'pixel' : (hasHd ? 'hd' : 'pixel');
        renderHd();
      });
      document.getElementById('btn-hd-zoom-out').addEventListener('click', function () {
        zoomIdx = Math.max(0, zoomIdx - 1);
        renderHd();
      });
      document.getElementById('btn-hd-zoom-reset').addEventListener('click', function () {
        zoomIdx = 0;
        renderHd();
      });
      document.getElementById('btn-hd-zoom-in').addEventListener('click', function () {
        zoomIdx = Math.min(zoomSteps.length - 1, zoomIdx + 1);
        renderHd();
      });
    }

    modal.onclick = function (e) {
      if (e.target === modal) closeHd();
    };
    if (!hdEscBound) {
      hdEscBound = true;
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
          modal.classList.add('hidden');
        }
      });
    }

    renderHd();
    modal.classList.remove('hidden');
  };

  // ---------------- Boss 挑战活动 / 镜面圣域：队伍整备界面（仅限已通关/联通世界角色 + 一键推荐） ----------------
  Astral.openRaidPrepModal = function (eventIdOrOpts) {
    const modal = document.getElementById('modal-raid-prep');
    const body = document.getElementById('raid-prep-body');
    if (!modal || !body) return;
    const raidCfg = Astral.getRaidConfig ? Astral.getRaidConfig(eventIdOrOpts) : {
      raidId: 'yuanshen', bossSpeciesId: 9001, bossLv: 100, name: '远神',
      title: '星穹神域 · 远神降临', spaceName: '星穹神域'
    };
    const bossSpId = raidCfg.bossSpeciesId || raidCfg.speciesId || 9001;
    const bossLv = raidCfg.bossLv || raidCfg.level || 100;
    const bossSp = Astral.getSpecies(bossSpId);
    const bossName = (bossSp && bossSp.name) || raidCfg.name || '远神';
    const bEff = Astral.getEffectiveBaseStats(bossSp, false, 0);
    const bossStats = Astral.computeOfficialStats(bEff, bossLv, 1.0);
    const roster = Astral.getClearedWorldsRoster ? Astral.getClearedWorldsRoster() : Astral.getAllOwned();
    const linkedWorldNames = (Astral.MULTIVERSE_WORLDS || [])
      .filter(function (w) { return w.id !== 'otherworld' && w.unlocked && Astral.isWorldLinked(w.id); })
      .map(function (w) { return w.code + ' ' + w.name; })
      .join('、') || 'W-01 苍蓝星海';

    // 动态计算弱点与免疫属性
    const weakList = [];
    const immuneList = [];
    if (Astral.TYPE_ORDER && Astral.getTypeEffectiveness) {
      Astral.TYPE_ORDER.forEach(function (tid) {
        const eff = Astral.getTypeEffectiveness(tid, bossSp.types || []);
        const tName = (Astral.TYPES[tid] && Astral.TYPES[tid].name) || tid;
        if (eff >= 2) weakList.push(eff >= 4 ? (tName + '4×') : tName);
        else if (eff === 0) immuneList.push(tName);
      });
    }
    const matchupSummary = (weakList.length ? ('弱点：' + weakList.join(' / ')) : '无明显弱点') +
      (immuneList.length ? (' · 免疫：' + immuneList.join(' / ')) : '');

    const evalMap = {};
    const evaluated = roster.map(function (m) {
      const ev = Astral.evaluateMaidenVsRaidBoss
        ? Astral.evaluateMaidenVsRaidBoss(m, bossSp, bossLv, bossStats)
        : { maiden: m, score: m.level, dps: m.level, tankScore: m.level, pEff: 1, eEff: 1, tag: '主力输出' };
      evalMap[m.uid] = ev;
      return ev;
    }).sort(function (a, b) { return b.score - a.score; });

    // 初始化默认阵容：优先上次保存的 Raid 阵容，否则取已联通池当前队伍（最多 6 人）
    const rosterByUid = {};
    roster.forEach(function (m) { rosterByUid[m.uid] = m; });
    const saved = Array.isArray(Astral.state.lastRaidUids) ? Astral.state.lastRaidUids : [];
    let selectedUids = saved.filter(function (uid) { return !!rosterByUid[uid]; }).slice(0, 6);
    if (selectedUids.length === 0) {
      const linkedPool = Astral.getLinkedPoolRef ? Astral.getLinkedPoolRef().pool : Astral.state;
      const defaultSrc = (linkedPool.team && linkedPool.team.length ? linkedPool.team : roster);
      const seenKeys = {};
      for (let i = 0; i < defaultSrc.length && selectedUids.length < 6; i++) {
        const m = defaultSrc[i];
        const k = m.speciesId + '_' + (m.isShiny ? '1' : '0');
        if (seenKeys[k]) continue;
        seenKeys[k] = true;
        selectedUids.push(m.uid);
      }
    }

    function renderPrep() {
      const slotLabels = ['前排 1', '前排 2', '前排 3', '后排 4', '后排 5', '后排 6'];
      const slotsHtml = slotLabels.map(function (lbl, idx) {
        const uid = selectedUids[idx];
        const m = uid !== undefined ? rosterByUid[uid] : null;
        if (!m) {
          return '<div class="raid-prep-slot empty"><span class="rps-lbl">' + lbl + '</span><small>空位</small></div>';
        }
        const sp = Astral.getSpecies(m.speciesId);
        const ev = evalMap[m.uid];
        return '<button type="button" class="raid-prep-slot filled' + (m.isShiny ? ' shiny-ring' : '') + '" data-rp-remove="' + idx + '" title="点击移出此位">' +
          '<span class="rps-lbl">' + lbl + '</span>' +
          '<img src="' + Astral.getSpriteUrl(m.speciesId, m.isShiny) + '" alt="" />' +
          '<strong>' + Astral.formatMaidenName(sp, m.isShiny) + '</strong>' +
          '<small>Lv.' + m.level + (ev && ev.pEff >= 2 ? ' · 克制' : '') + '</small>' +
        '</button>';
      }).join('');

      const rosterHtml = evaluated.length
        ? evaluated.map(function (ev) {
            const m = ev.maiden;
            const sp = Astral.getSpecies(m.speciesId);
            const selIdx = selectedUids.indexOf(m.uid);
            const isSel = selIdx >= 0;
            const effCls = ev.pEff >= 2 ? 'is-super' : (ev.eEff <= 0.5 ? 'is-resist' : (ev.pEff === 0 ? 'is-immune' : ''));
            const effTxt = ev.pEff >= 4 ? '4× 克制' : (ev.pEff >= 2 ? '2× 克制' : (ev.pEff === 0 ? '无效' : (ev.eEff <= 0.5 ? '抗性' : ev.tag)));
            return '<button type="button" class="raid-prep-card' + (isSel ? ' is-selected' : '') + (m.isShiny ? ' shiny-card' : '') + '" data-rp-toggle="' + m.uid + '">' +
              (isSel ? ('<span class="rp-slot-badge">' + (selIdx + 1) + '</span>') : '') +
              '<span class="rp-lv">Lv.' + m.level + '</span>' +
              '<img src="' + Astral.getSpriteUrl(m.speciesId, m.isShiny) + '" alt="" />' +
              '<strong>' + Astral.formatMaidenName(sp, m.isShiny) + '</strong>' +
              '<div class="rp-types">' + typePillsHtml(sp.types) + '</div>' +
              '<span class="rp-eff-tag ' + effCls + '">' + effTxt + '</span>' +
            '</button>';
          }).join('')
        : '<div class="small-muted" style="grid-column:1/-1;text-align:center;padding:24px;">已联通世界暂无可出战角色</div>';

      const selAvgLv = selectedUids.length
        ? Math.round(selectedUids.reduce(function (s, id) { return s + ((rosterByUid[id] && rosterByUid[id].level) || 1); }, 0) / selectedUids.length)
        : 0;
      const underLvWarnHtml = (selectedUids.length > 0 && selAvgLv < 85)
        ? ('<div class="raid-prep-warn">⚠ 当前出战均级 <strong>Lv.' + selAvgLv + '</strong>，低于 Lv.' + bossLv + ' ' + bossName + '</div>')
        : '';

      body.innerHTML =
        '<div class="raid-prep-hero">' +
          '<img class="raid-prep-boss-img" src="' + Astral.getSpriteUrl(bossSpId, false) + '" alt="" />' +
          '<div class="raid-prep-boss-meta">' +
            '<div class="rpb-eyebrow">' + (raidCfg.raidId === 'mirror_sanctum' ? '主线 Boss · 队伍整备' : '高难挑战 · 队伍整备') + '</div>' +
            '<h3>' + (raidCfg.title || ('星穹神域 · ' + bossName)) + ' <small>Lv.' + bossLv + '</small></h3>' +
            '<div class="rpb-tags">' +
              typePillsHtml(bossSp.types) +
              '<span class="rpb-weak">' + matchupSummary + '</span>' +
              (raidCfg.slotLabel ? ('<span class="rpb-slot-pill">' + raidCfg.slotLabel + '</span>') : '') +
            '</div>' +
          '</div>' +
          '<button type="button" class="icon-close" id="btn-close-raid-prep">✕</button>' +
        '</div>' +
        '<div class="raid-prep-notice">' +
          '<span>可用范围：<strong>' + linkedWorldNames + '</strong></span>' +
        '</div>' +
        underLvWarnHtml +
        '<div class="raid-prep-toolbar">' +
          '<span class="rpt-title">出战阵容</span>' +
          '<div class="rpt-actions">' +
            '<button type="button" class="btn-astral btn-cyan" id="btn-raid-recommend">✦ 一键推荐</button>' +
            '<button type="button" class="btn-astral btn-glass" id="btn-raid-clear">清空阵容</button>' +
          '</div>' +
        '</div>' +
        '<div class="raid-prep-slots">' + slotsHtml + '</div>' +
        '<div class="section-label" style="margin:10px 0 6px;">候选角色（' + evaluated.length + '）</div>' +
        '<div class="raid-prep-roster">' + rosterHtml + '</div>' +
        '<div class="modal-foot" style="justify-content:space-between;margin-top:12px;">' +
          '<button type="button" class="btn-astral btn-glass" id="btn-raid-cancel">取消</button>' +
          '<button type="button" class="btn-astral btn-gold" id="btn-raid-confirm"' + (selectedUids.length === 0 ? ' disabled' : '') + '>确定开始挑战 (' + selectedUids.length + '/6)</button>' +
        '</div>';

      const closeFn = function () { modal.classList.add('hidden'); };
      document.getElementById('btn-close-raid-prep').addEventListener('click', closeFn);
      document.getElementById('btn-raid-cancel').addEventListener('click', closeFn);

      document.getElementById('btn-raid-recommend').addEventListener('click', function () {
        if (!Astral.recommendBestRaidSquad) return;
        const rec = Astral.recommendBestRaidSquad(bossSpId, bossLv);
        if (!rec.uids || rec.uids.length === 0) {
          Astral.toast('暂无可推荐的出战角色', 'warn');
          return;
        }
        selectedUids = rec.uids.slice(0, 6);
        const topNames = rec.items.slice(0, 3).map(function (it) { return Astral.formatMaidenName(it.maiden.speciesId, it.maiden.isShiny); }).join(' / ');
        Astral.toast('✦ 已按属性克制与战力推荐 ' + selectedUids.length + ' 人阵容（核心：' + topNames + '）', 'ok');
        renderPrep();
      });

      document.getElementById('btn-raid-clear').addEventListener('click', function () {
        selectedUids = [];
        renderPrep();
      });

      body.querySelectorAll('[data-rp-remove]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const idx = parseInt(btn.getAttribute('data-rp-remove'), 10);
          selectedUids.splice(idx, 1);
          renderPrep();
        });
      });

      body.querySelectorAll('[data-rp-toggle]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const uid = parseInt(btn.getAttribute('data-rp-toggle'), 10);
          const pos = selectedUids.indexOf(uid);
          if (pos >= 0) {
            selectedUids.splice(pos, 1);
            renderPrep();
            return;
          }
          if (selectedUids.length >= 6) {
            Astral.toast('最多上阵 6 位魔力少女', 'warn');
            return;
          }
          const cand = rosterByUid[uid];
          if (!cand) return;
          const cKey = cand.speciesId + '_' + (cand.isShiny ? '1' : '0');
          const hasDup = selectedUids.some(function (suid) {
            const sm = rosterByUid[suid];
            return sm && (sm.speciesId + '_' + (sm.isShiny ? '1' : '0')) === cKey;
          });
          if (hasDup) {
            Astral.toast('同队同名同态限 1 位', 'warn');
            return;
          }
          selectedUids.push(uid);
          renderPrep();
        });
      });

      const confirmBtn = document.getElementById('btn-raid-confirm');
      if (confirmBtn && !confirmBtn.disabled) {
        confirmBtn.addEventListener('click', function () {
          modal.classList.add('hidden');
          if (Astral.enterBossRaid) Astral.enterBossRaid(selectedUids.slice(), raidCfg);
          else Astral.enterYuanshenRaid(selectedUids.slice(), raidCfg);
        });
      }
    }

    renderPrep();
    modal.classList.remove('hidden');
  };

  // ---------------- 玩家信息卡（结晶按世界分类）与装扮工坊 ----------------
  Astral.runtime.contractorModalMode = 'profile';
  Astral.runtime.wardrobeTab = 'avatar';

  function buildWorldCrystalsHtml() {
    const worlds = (Astral.MULTIVERSE_WORLDS || []).filter(function (w) { return w.id !== 'otherworld'; });
    const crystalMap = Astral.WORLD_CRYSTAL_IDS || {};
    return worlds.map(function (w) {
      const ids = crystalMap[w.id];
      if (ids && ids.length) {
        const unlocked = Astral.isWorldUnlocked(w.id);
        const linked = Astral.isWorldLinked(w.id);
        let got = 0;
        const slotsHtml = ids.map(function (cid) {
          const ch = Astral.getChapterById(cid);
          const owned = !!Astral.state.crystals[cid];
          if (owned) got += 1;
          return '<div class="crystal-slot ' + (owned ? 'obtained' : 'locked') + '">' +
            '<img src="' + (ch ? ch.crystalIcon : w.icon) + '" alt="" />' +
            '<strong>' + (ch ? ch.badgeName : cid) + '</strong>' +
            '<small>' + (owned ? '✦ 已获得' : (unlocked ? '未获得' : '界门未开')) + '</small>' +
          '</div>';
        }).join('');
        const pillText = !unlocked ? '待解锁' : (linked ? ('已联通 · ' + got + '/' + ids.length) : ('独立 · ' + got + '/' + ids.length));
        return '<div class="world-crystal-card' + (unlocked ? '' : ' wc-locked') + '" style="--wc-accent:' + (w.accent || '#5ce6ff') + '">' +
          '<div class="wc-head">' +
            '<div class="wc-title-group">' +
              '<span class="wc-code">' + w.code + '</span>' +
              '<strong>' + w.name + '</strong>' +
              '<small>' + (w.enName || '') + '</small>' +
            '</div>' +
            '<span class="wc-count-pill' + (unlocked ? '' : ' locked') + '">' + pillText + '</span>' +
          '</div>' +
          '<div class="crystal-slot-grid">' + slotsHtml + '</div>' +
        '</div>';
      }
      // 未开放世界占位展位
      return '<div class="world-crystal-card wc-locked" style="--wc-accent:' + (w.accent || '#9db0d6') + '">' +
        '<div class="wc-head">' +
          '<div class="wc-title-group">' +
            '<span class="wc-code">' + w.code + '</span>' +
            '<strong>' + w.name + '</strong>' +
            '<small>' + (w.enName || '') + '</small>' +
          '</div>' +
          '<span class="wc-count-pill locked">待开放</span>' +
        '</div>' +
        '<div class="crystal-slot-grid">' +
          '<div class="crystal-slot upcoming"><img src="' + w.icon + '" alt="" /><strong>未知结晶</strong><small>航路待开放</small></div>' +
          '<div class="crystal-slot upcoming"><img src="' + w.icon + '" alt="" /><strong>未知结晶</strong><small>航路待开放</small></div>' +
          '<div class="crystal-slot upcoming"><img src="' + w.icon + '" alt="" /><strong>未知结晶</strong><small>航路待开放</small></div>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  Astral.openContractorModal = function (mode, wardrobeTab) {
    Astral.runtime.contractorModalMode = mode === 'wardrobe' ? 'wardrobe' : 'profile';
    if (wardrobeTab) Astral.runtime.wardrobeTab = wardrobeTab;
    const modal = document.getElementById('modal-contractor');
    if (!modal) return;
    Astral.renderContractorModal();
    modal.classList.remove('hidden');
  };

  Astral.renderContractorModal = function () {
    const body = document.getElementById('contractor-modal-body');
    if (!body) return;
    Astral.ensureContractorCosmetics();
    const mode = Astral.runtime.contractorModalMode || 'profile';
    const wTab = Astral.runtime.wardrobeTab || 'avatar';
    const c = Astral.state.contractor;
    const av = Astral.getPlayerAvatar();
    const app = Astral.getPlayerAppearance();
    const fr = Astral.getPlayerFrame();
    const crystalCount = Astral.getTotalCrystalCount ? Astral.getTotalCrystalCount() : Astral.getCrystalCount();
    const totalCrystals = Object.keys(Astral.WORLD_CRYSTAL_IDS || { w01_azure: Astral.MAIN_CRYSTAL_IDS || [] }).reduce(function (s, k) {
      return s + (Astral.WORLD_CRYSTAL_IDS[k] ? Astral.WORLD_CRYSTAL_IDS[k].length : 0);
    }, 0);
    const codexCount = Object.keys(Astral.state.pokedex || {}).filter(function (k) { return Astral.state.pokedex[k]; }).length;
    const safeName = String(c.name || '星海旅人').replace(/"/g, '&quot;');

    const headHtml =
      '<div class="contractor-modal-head">' +
        '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">' +
          '<h3 style="margin:0;font-size:17px;color:var(--gold);">' + (mode === 'wardrobe' ? '契约师装扮工坊' : '契约师信息卡') + '</h3>' +
          '<div class="contractor-mode-tabs">' +
            '<button type="button" class="cm-tab-btn ' + (mode === 'profile' ? 'active' : '') + '" data-cm-mode="profile">信息卡</button>' +
            '<button type="button" class="cm-tab-btn ' + (mode === 'wardrobe' ? 'active' : '') + '" data-cm-mode="wardrobe">装扮界面</button>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="icon-close" id="btn-close-contractor">✕</button>' +
      '</div>';

    let contentHtml = '';
    if (mode === 'profile') {
      contentHtml =
        '<div class="contractor-hero">' +
          '<div class="contractor-appearance-stage">' +
            '<img class="' + (app.isSprite ? 'is-sprite' : '') + '" src="' + app.img + '" alt="" />' +
          '</div>' +
          '<div class="contractor-info-col">' +
            '<div class="contractor-id-row">' +
              '<div class="avatar-frame-box contractor-avatar-lg ' + fr.cls + '">' +
                '<span class="avatar-frame-inner"><img class="' + (av.isSprite ? 'is-sprite' : '') + '" src="' + av.img + '" alt="" /></span>' +
                '<span class="avatar-frame-ornament" aria-hidden="true"></span>' +
              '</div>' +
              '<div class="contractor-name-block">' +
                '<span class="contractor-role-badge">' + (Astral.getPlayerTitle ? Astral.getPlayerTitle().name : '星海契约师') + '</span>' +
                '<div class="contractor-rename-row">' +
                  '<input id="inp-profile-name" class="astral-input" type="text" maxlength="12" value="' + safeName + '" placeholder="输入契约师名号" />' +
                  '<button type="button" id="btn-save-profile-name" class="btn-astral btn-glass" style="padding:0 12px;height:34px;white-space:nowrap;">保存名号</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="contractor-stats-grid is-clean-2">' +
              '<div class="c-stat-chip"><small>图鉴收录</small><strong>' + codexCount + '</strong></div>' +
              '<div class="c-stat-chip"><small>持有星币</small><strong>' + Astral.state.coins.toLocaleString() + '</strong></div>' +
            '</div>' +
            '<div class="contractor-hero-actions">' +
              '<div class="contractor-equipped-summary">当前佩戴：<strong>' + av.name + '</strong> · 形象 <strong>' + app.name + '</strong> · 框 <strong>' + fr.name + '</strong></div>' +
              '<button type="button" id="btn-goto-wardrobe" class="btn-astral btn-gold" style="padding:7px 16px;">✦ 装扮工坊</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="world-crystals-section-title">' +
          '<h4>已获结晶</h4>' +
        '</div>' +
        '<div class="world-crystals-list">' + buildWorldCrystalsHtml() + '</div>';
    } else {
      const previewHtml =
        '<div class="wardrobe-preview-stage">' +
          '<div class="wp-card">' +
            '<div class="avatar-frame-box ' + fr.cls + '">' +
              '<span class="avatar-frame-inner"><img class="' + (av.isSprite ? 'is-sprite' : '') + '" src="' + av.img + '" alt="" /></span>' +
              '<span class="avatar-frame-ornament" aria-hidden="true"></span>' +
            '</div>' +
            '<strong>' + av.name + ' · ' + fr.name + '</strong>' +
            '<small>头像与头像框</small>' +
          '</div>' +
          '<div class="wp-card">' +
            '<img class="wp-appearance-img" src="' + app.img + '" alt="" />' +
            '<strong>' + app.name + '</strong>' +
            '<small>契约师形象</small>' +
          '</div>' +
        '</div>';

      const wTabsHtml =
        '<div class="wardrobe-tabs">' +
          '<button type="button" class="wardrobe-tab-btn ' + (wTab === 'avatar' ? 'active' : '') + '" data-w-tab="avatar">头像</button>' +
          '<button type="button" class="wardrobe-tab-btn ' + (wTab === 'appearance' ? 'active' : '') + '" data-w-tab="appearance">形象</button>' +
          '<button type="button" class="wardrobe-tab-btn ' + (wTab === 'frame' ? 'active' : '') + '" data-w-tab="frame">头像框</button>' +
        '</div>';

      let gridHtml = '';
      if (wTab === 'avatar') {
        const presetCards = (Astral.COSMETIC_AVATARS || []).map(function (item) {
          const eq = c.avatarId === item.id;
          return '<button type="button" class="cosmetic-card ' + (eq ? 'equipped' : '') + '" data-equip-kind="avatar" data-equip-id="' + item.id + '">' +
            (item.tag ? '<span class="cosmetic-tag-badge">' + item.tag + '</span>' : '') +
            (eq ? '<span class="cosmetic-equipped-badge">已佩戴</span>' : '') +
            '<div class="cosmetic-preview-avatar"><img class="' + (item.isSprite ? 'is-sprite' : '') + '" src="' + item.img + '" alt="" /></div>' +
            '<strong>' + item.name + '</strong>' +
            '<small>' + item.desc + '</small>' +
          '</button>';
        }).join('');

        gridHtml = '<div class="wardrobe-grid">' + presetCards + '</div>';
      } else if (wTab === 'appearance') {
        gridHtml = '<div class="wardrobe-grid">' + (Astral.COSMETIC_APPEARANCES || []).map(function (item) {
          const eq = c.appearanceId === item.id;
          return '<button type="button" class="cosmetic-card ' + (eq ? 'equipped' : '') + '" data-equip-kind="appearance" data-equip-id="' + item.id + '">' +
            (item.tag ? '<span class="cosmetic-tag-badge">' + item.tag + '</span>' : '') +
            (eq ? '<span class="cosmetic-equipped-badge">已佩戴</span>' : '') +
            '<div class="cosmetic-preview-app"><img src="' + item.img + '" alt="" /></div>' +
            '<strong>' + item.name + '</strong>' +
            '<small>' + item.desc + '</small>' +
          '</button>';
        }).join('') + '</div>';
      } else {
        gridHtml = '<div class="wardrobe-grid">' + (Astral.COSMETIC_FRAMES || []).map(function (item) {
          const eq = c.frameId === item.id;
          return '<button type="button" class="cosmetic-card ' + (eq ? 'equipped' : '') + '" data-equip-kind="frame" data-equip-id="' + item.id + '">' +
            (item.rarity ? '<span class="cosmetic-tag-badge">' + item.rarity + '</span>' : '') +
            (eq ? '<span class="cosmetic-equipped-badge">已佩戴</span>' : '') +
            '<div class="avatar-frame-box cosmetic-preview-frame ' + item.cls + '">' +
              '<span class="avatar-frame-inner"><img class="' + (av.isSprite ? 'is-sprite' : '') + '" src="' + av.img + '" alt="" /></span>' +
              '<span class="avatar-frame-ornament" aria-hidden="true"></span>' +
            '</div>' +
            '<strong>' + item.name + '</strong>' +
            '<small>' + item.desc + '</small>' +
          '</button>';
        }).join('') + '</div>';
      }

      contentHtml = previewHtml + wTabsHtml + gridHtml;
    }

    body.innerHTML = headHtml + contentHtml;

    const closeBtn = document.getElementById('btn-close-contractor');
    if (closeBtn) closeBtn.onclick = function () { document.getElementById('modal-contractor').classList.add('hidden'); };

    body.querySelectorAll('[data-cm-mode]').forEach(function (btn) {
      btn.onclick = function () {
        Astral.runtime.contractorModalMode = btn.getAttribute('data-cm-mode');
        Astral.renderContractorModal();
      };
    });

    const goWardrobe = document.getElementById('btn-goto-wardrobe');
    if (goWardrobe) {
      goWardrobe.onclick = function () {
        Astral.runtime.contractorModalMode = 'wardrobe';
        Astral.renderContractorModal();
      };
    }

    const saveNameBtn = document.getElementById('btn-save-profile-name');
    if (saveNameBtn) {
      saveNameBtn.onclick = function () {
        const inp = document.getElementById('inp-profile-name');
        const nextName = (inp && inp.value || '').trim();
        Astral.state.contractor.name = nextName || '星海旅人';
        Astral.saveGame();
        Astral.refreshHud();
        Astral.toast('名号已更新为「' + Astral.state.contractor.name + '」', 'ok');
      };
    }

    body.querySelectorAll('[data-w-tab]').forEach(function (btn) {
      btn.onclick = function () {
        Astral.runtime.wardrobeTab = btn.getAttribute('data-w-tab');
        Astral.renderContractorModal();
      };
    });

    body.querySelectorAll('[data-equip-kind]').forEach(function (card) {
      card.onclick = function () {
        const kind = card.getAttribute('data-equip-kind');
        const id = card.getAttribute('data-equip-id');
        if (Astral.setContractorCosmetic(kind, id)) {
          Astral.refreshHud();
          Astral.renderContractorModal();
          const label = kind === 'avatar' ? '头像' : (kind === 'appearance' ? '形象' : '头像框');
          Astral.toast('已更换' + label, 'ok');
        }
      };
    });
  };

  // ---------------- 对方契约师 VS 亮相过场控制 ----------------
  Astral.showVsSplash = function (rival) {
    const ov = document.getElementById('vs-splash-overlay');
    if (!ov || !rival) return;
    if (Astral.isUiBlockingStage && Astral.isUiBlockingStage()) {
      ov.classList.add('hidden');
      return;
    }
    const pImg = document.getElementById('vs-player-img');
    const app = Astral.getPlayerAppearance ? Astral.getPlayerAppearance() : { img: 'art/icons/contractor_player_m.png', flipForVs: false };
    if (pImg) {
      pImg.src = app.img;
      pImg.classList.toggle('vs-img-flip', !!app.flipForVs);
    }
    const rImg = document.getElementById('vs-rival-img');
    if (rImg) rImg.src = rival.portrait || 'art/icons/contractor_rival.png';
    const pRoleEl = ov.querySelector('.vs-label-left .vs-role');
    if (pRoleEl && Astral.getPlayerTitle) pRoleEl.textContent = Astral.getPlayerTitle().name;
    const rRoleEl = ov.querySelector('.vs-label-right .vs-role');
    if (rRoleEl) rRoleEl.textContent = rival.roleTag || '对方契约师';
    const pName = document.getElementById('vs-player-name');
    if (pName) pName.textContent = (Astral.state.contractor && Astral.state.contractor.name) || '星海旅人';
    const pSub = document.getElementById('vs-player-sub');
    if (pSub) pSub.textContent = '出战编队 ' + (Astral.state.team ? Astral.state.team.length : 1) + ' 位';
    const rName = document.getElementById('vs-rival-name');
    if (rName) rName.textContent = rival.name || '对方契约师';
    const rSub = document.getElementById('vs-rival-sub');
    if (rSub) rSub.textContent = '持战少女 ' + (rival.team ? rival.team.length : 2) + ' 位';
    ov.classList.remove('hidden');
    Astral.updateVsSplash(0);
  };

  Astral.updateVsSplash = function (progress) {
    const ov = document.getElementById('vs-splash-overlay');
    if (!ov || ov.classList.contains('hidden')) return;
    const p = Math.max(0, Math.min(1, progress || 0));
    const bL = document.getElementById('vs-band-left');
    const bR = document.getElementById('vs-band-right');
    const slash = document.getElementById('vs-slash-line');
    const em = document.getElementById('vs-emblem');
    const easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
    const easeIn = function (t) { return t * t * t; };

    let txPct = 0;
    let vsScale = 1;
    let slashScale = 0;
    let ovAlpha = 1;

    if (p < 0.28) {
      // 滑入亮相
      const u = easeOut(p / 0.28);
      txPct = (1 - u) * 115;
      slashScale = Math.min(1, p / 0.22);
      vsScale = u < 0.6 ? 0 : Math.min(1.22, ((u - 0.6) / 0.4) * 1.22);
    } else if (p < 0.72) {
      // 中央定格蓄势 + VS 回弹
      const u = (p - 0.28) / 0.44;
      txPct = -1.2 * Math.sin(u * Math.PI);
      slashScale = 1;
      vsScale = u < 0.18 ? (1.22 - (u / 0.18) * 0.22) : (1.0 + Math.sin(u * Math.PI * 2) * 0.04);
    } else {
      // 双方快速退至框外开始对战
      const u = easeIn((p - 0.72) / 0.28);
      txPct = u * 125;
      slashScale = Math.max(0, 1 - u * 1.4);
      vsScale = Math.max(0, 1 - u * 1.3);
      ovAlpha = Math.max(0, 1 - u);
    }

    if (bL) bL.style.transform = 'translate(' + (-txPct).toFixed(2) + '%, -50%)';
    if (bR) bR.style.transform = 'translate(' + txPct.toFixed(2) + '%, -50%)';
    if (slash) slash.style.transform = 'translateX(-50%) skewX(-18deg) scaleY(' + slashScale.toFixed(3) + ')';
    if (em) em.style.transform = 'translate(-50%, -50%) scale(' + vsScale.toFixed(3) + ')';
    ov.style.opacity = ovAlpha.toFixed(3);
  };

  Astral.hideVsSplash = function () {
    const ov = document.getElementById('vs-splash-overlay');
    if (ov) {
      ov.classList.add('hidden');
      ov.style.opacity = '1';
    }
  };

  function boot() {
    bindGlobalEvents();
    const hadSave = Astral.loadGame();
    if (!hadSave || !Astral.state.started || !Astral.state.team.length) {
      showPrologue();
    } else {
      const elapsed = Math.floor((Date.now() - (Astral.state.lastSaveAt || Date.now())) / 1000);
      Astral.startChapter(Astral.state.currentChapterId || 'ch1', false, { preserveSteps: true });
      Astral.refreshHud();
      if (elapsed >= 60) Astral.runOfflineSimulation(elapsed);
    }
    Astral.startLoop();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
