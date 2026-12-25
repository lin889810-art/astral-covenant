// ============================================================================
// 《星海契约 · ASTRAL COVENANT》万界航标轨道 + W-01 交互式 SVG 群岛星图
// ============================================================================
(function () {
  const Astral = (window.Astral = window.Astral || {});

  function renderWorldOrbits() {
    const row = document.getElementById('multiverse-orbits');
    if (!row) return;
    const sel = Astral.runtime.selectedWorldId || 'w01_azure';
    row.innerHTML = Astral.MULTIVERSE_WORLDS.filter(function (w) { return w.id !== 'otherworld'; }).map(function (w) {
      const cls = 'world-orb-card' + (w.id === sel ? ' active' : '') + (!w.unlocked ? ' locked' : '');
      return '<button class="' + cls + '" data-pick-world="' + w.id + '">' +
        '<img src="' + w.icon + '" alt="" />' +
        '<div><strong>' + w.code + ' ' + w.name + '</strong><small>' + w.enName + '</small></div>' +
        '<span class="world-orb-tag">' + (w.unlocked ? '已开放' : '待开放') + '</span>' +
      '</button>';
    }).join('');
    row.querySelectorAll('[data-pick-world]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Astral.runtime.selectedWorldId = btn.getAttribute('data-pick-world');
        Astral.renderStarChart();
      });
    });
  }

  function openChapterModal(ch) {
    const unlocked = Astral.isChapterUnlocked(ch);
    const cleared = !!Astral.state.crystals[ch.id] || !!Astral.state.clearedChapters[ch.id];
    const inLoop = Astral.state.loopQueue.indexOf(ch.id) >= 0;
    const spawns = {};
    ch.segments.forEach(function (s) {
      (s.spawns || []).forEach(function (it) { spawns[it.id] = true; });
    });
    const spIds = Object.keys(spawns).map(Number);

    const body = document.getElementById('chapter-body');
    body.innerHTML =
      '<div class="modal-head">' +
        '<div style="display:flex;align-items:center;gap:10px;"><img class="px" src="' + ch.crystalIcon + '" style="width:28px;height:28px;" /><h3>' + ch.badgeName + ' · ' + ch.subTitle + '</h3></div>' +
        '<button class="icon-close" id="btn-close-chapter">✕</button>' +
      '</div>' +
      '<p class="small-muted">推荐等级：<strong>' + ch.recLv + '</strong> · 航路奖励：<strong>' + ch.rewardMin.toLocaleString() + '~' + ch.rewardMax.toLocaleString() + ' 星币</strong> · 状态：' + (cleared ? '<span class="gold-text">已通关</span>' : (unlocked ? '可启航' : '未解锁')) + '</p>' +
      (spIds.length ? '<div style="margin:12px 0;"><div class="section-label">本海域可遇少女</div><div style="display:flex;flex-wrap:wrap;gap:6px;">' +
        spIds.slice(0, 14).map(function (id) {
          const sp = Astral.getSpecies(id);
          return '<div style="display:flex;align-items:center;gap:4px;padding:3px 7px;border-radius:999px;background:rgba(16,26,56,0.85);border:1px solid rgba(255,255,255,0.12);font-size:11px;">' +
            '<img class="px" src="' + Astral.getSpriteUrl(id, false) + '" style="width:20px;height:20px;object-fit:contain;" />' +
            '<span>' + sp.name + '</span></div>';
        }).join('') +
      '</div></div>' : '') +
      '<div class="modal-foot">' +
        (unlocked ? '<button class="btn-astral btn-glass" id="btn-toggle-loop-ch">' + (inLoop ? '移出循环队列' : '加入循环队列') + '</button>' : '') +
        (unlocked ? '<button class="btn-astral btn-gold" id="btn-sail-ch">立即启航</button>' : '<button class="btn-astral btn-glass" disabled>需先通关前置海域</button>') +
      '</div>';

    document.getElementById('modal-chapter').classList.remove('hidden');
    document.getElementById('btn-close-chapter').addEventListener('click', function () {
      document.getElementById('modal-chapter').classList.add('hidden');
    });
    const sailBtn = document.getElementById('btn-sail-ch');
    if (sailBtn) {
      sailBtn.addEventListener('click', function () {
        document.getElementById('modal-chapter').classList.add('hidden');
        Astral.switchTab('voyage');
        Astral.startChapter(ch.id, false);
        Astral.pushLog('航线切换至：' + ch.badgeName, 'voyage');
        if (Astral.toast) Astral.toast('已启航前往 ' + ch.badgeName, 'info');
      });
    }
    const loopBtn = document.getElementById('btn-toggle-loop-ch');
    if (loopBtn) {
      loopBtn.addEventListener('click', function () {
        const i = Astral.state.loopQueue.indexOf(ch.id);
        if (i >= 0) Astral.state.loopQueue.splice(i, 1);
        else Astral.state.loopQueue.push(ch.id);
        Astral.saveGame();
        openChapterModal(ch);
        Astral.renderStarChart();
      });
    }
  }

  Astral.renderStarChart = function () {
    renderWorldOrbits();
    const box = document.getElementById('world-map-stage');
    if (!box) return;
    const selWorld = Astral.MULTIVERSE_WORLDS.find(function (w) { return w.id === Astral.runtime.selectedWorldId; }) || Astral.MULTIVERSE_WORLDS[0];

    if (!selWorld.unlocked) {
      box.innerHTML =
        '<div class="locked-world-preview">' +
          '<img src="' + selWorld.icon + '" alt="" />' +
          '<h3>' + selWorld.code + ' ' + selWorld.name + '</h3>' +
          '<p>' + selWorld.desc + '</p>' +
          '<span class="hud-chip">星轨界门尚未开启 · 敬请期待</span>' +
        '</div>';
      return;
    }

    // 绘制 SVG 群岛星图（柔和海岛剪影 + 动态流光航线 + 罗盘玫瑰 + 双层星轨脉冲环）
    const chMap = {};
    Astral.CHAPTERS.forEach(function (c) { chMap[c.id] = c; });

    let linesSvg = '';
    Astral.CHAPTERS.forEach(function (c) {
      (c.links || []).forEach(function (tid) {
        const t = chMap[tid];
        if (!t) return;
        const lit = Astral.state.crystals[c.id] || Astral.state.clearedChapters[c.id];
        if (lit) {
          linesSvg += '<line x1="' + c.mapX + '" y1="' + c.mapY + '" x2="' + t.mapX + '" y2="' + t.mapY + '" ' +
            'stroke="rgba(244,208,120,0.28)" stroke-width="6" stroke-linecap="round" />' +
            '<line class="chart-route-flow" x1="' + c.mapX + '" y1="' + c.mapY + '" x2="' + t.mapX + '" y2="' + t.mapY + '" ' +
            'stroke="#f4d078" stroke-width="2.5" stroke-dasharray="10 8" stroke-linecap="round" />';
        } else {
          const dash = t.isDungeon ? 'stroke-dasharray="6 6"' : 'stroke-dasharray="4 6"';
          linesSvg += '<line x1="' + c.mapX + '" y1="' + c.mapY + '" x2="' + t.mapX + '" y2="' + t.mapY + '" ' +
            'stroke="rgba(92,230,255,0.34)" stroke-width="2" ' + dash + ' />';
        }
      });
    });

    // 背景星海经纬线、岛屿柔光轮廓与星尘点缀
    let gridSvg = '';
    for (let x = 100; x < 1000; x += 150) {
      gridSvg += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="480" stroke="rgba(92,230,255,0.06)" stroke-width="1" />';
    }
    for (let y = 80; y < 480; y += 100) {
      gridSvg += '<line x1="0" y1="' + y + '" x2="1000" y2="' + y + '" stroke="rgba(92,230,255,0.06)" stroke-width="1" />';
    }
    const islandsSvg =
      '<g fill="rgba(34,74,132,0.36)" stroke="rgba(110,185,255,0.16)" stroke-width="1.5">' +
        '<path d="M55,355 Q120,285 215,315 Q245,355 180,415 Q95,420 55,355 Z" />' +
        '<path d="M235,145 Q315,92 415,130 Q420,205 330,218 Q255,205 235,145 Z" />' +
        '<path d="M525,85 Q645,48 730,105 Q710,188 615,180 Q530,165 525,85 Z" />' +
        '<path d="M475,275 Q590,235 670,295 Q645,388 530,382 Q465,345 475,275 Z" />' +
        '<path d="M745,215 Q865,165 945,245 Q935,345 810,335 Q735,285 745,215 Z" />' +
      '</g>' +
      '<g fill="rgba(244,208,120,0.45)">' +
        '<circle cx="140" cy="110" r="1.5"/><circle cx="290" cy="390" r="1.8"/><circle cx="465" cy="70" r="1.6"/>' +
        '<circle cx="620" cy="430" r="1.5"/><circle cx="885" cy="115" r="2"/><circle cx="940" cy="385" r="1.5"/>' +
        '<circle cx="410" cy="275" r="1.3"/><circle cx="710" cy="260" r="1.5"/><circle cx="190" cy="220" r="1.3"/>' +
      '</g>' +
      '<g transform="translate(918, 72)" opacity="0.72">' +
        '<circle cx="0" cy="0" r="34" fill="rgba(7,17,43,0.45)" stroke="rgba(244,208,120,0.42)" stroke-width="1.2"/>' +
        '<circle cx="0" cy="0" r="26" fill="none" stroke="rgba(92,230,255,0.28)" stroke-width="1" stroke-dasharray="3 3"/>' +
        '<polygon points="0,-30 5,-6 0,-11 -5,-6" fill="#f4d078"/>' +
        '<polygon points="0,30 4,6 0,11 -4,6" fill="#5ce6ff"/>' +
        '<polygon points="30,0 6,4 11,0 6,-4" fill="#9db0d6"/>' +
        '<polygon points="-30,0 -6,4 -11,0 -6,-4" fill="#9db0d6"/>' +
        '<circle cx="0" cy="0" r="3.5" fill="#fff9db"/>' +
        '<text x="0" y="-38" text-anchor="middle" fill="#f4d078" font-size="9" font-weight="700">N</text>' +
      '</g>';

    let nodesSvg = '';
    Astral.CHAPTERS.forEach(function (c) {
      const unlocked = Astral.isChapterUnlocked(c);
      const cleared = !!Astral.state.crystals[c.id] || !!Astral.state.clearedChapters[c.id];
      const isCur = Astral.state.currentChapterId === c.id;
      const inLoop = Astral.state.loopQueue.indexOf(c.id) >= 0;
      const ringCol = isCur ? '#5ce6ff' : (cleared ? '#f4d078' : (unlocked ? '#8bc9ff' : '#4f5d80'));
      const fillCol = cleared ? '#362a0f' : (isCur ? '#123866' : (unlocked ? '#102046' : '#0b1228'));
      const r = (c.isCrown || c.isSanctum) ? 28 : 22;

      nodesSvg +=
        '<g class="map-node-group" data-open-ch="' + c.id + '">' +
          (isCur ? '<circle class="chart-pulse-ring" cx="' + c.mapX + '" cy="' + c.mapY + '" r="' + (r + 9) + '" fill="none" stroke="#5ce6ff" stroke-width="2" />' : '') +
          '<circle class="node-halo" cx="' + c.mapX + '" cy="' + c.mapY + '" r="' + (r + 13) + '" fill="' + (isCur ? 'rgba(92,230,255,0.22)' : 'rgba(244,208,120,0.16)') + '" opacity="' + (isCur ? '1' : '0') + '" />' +
          (inLoop ? '<circle cx="' + c.mapX + '" cy="' + c.mapY + '" r="' + (r + 6) + '" fill="none" stroke="#5ce085" stroke-width="2" stroke-dasharray="4 4" />' : '') +
          '<circle cx="' + c.mapX + '" cy="' + c.mapY + '" r="' + r + '" fill="' + fillCol + '" stroke="' + ringCol + '" stroke-width="' + (isCur ? 3.5 : 2.2) + '" />' +
          '<image href="' + c.crystalIcon + '" x="' + (c.mapX - 16) + '" y="' + (c.mapY - 16) + '" width="32" height="32" style="image-rendering:pixelated;' + (unlocked ? '' : 'opacity:0.35;filter:grayscale(1);') + '" />' +
          '<rect x="' + (c.mapX - 46) + '" y="' + (c.mapY + r + 3) + '" width="92" height="30" rx="7" fill="rgba(6,13,34,0.84)" stroke="rgba(160,190,255,0.16)" stroke-width="0.8" />' +
          '<text x="' + c.mapX + '" y="' + (c.mapY + r + 15) + '" text-anchor="middle" fill="' + (unlocked ? '#f4f7ff' : '#7382a6') + '" font-size="11.5" font-weight="700">' + c.badgeName + '</text>' +
          '<text x="' + c.mapX + '" y="' + (c.mapY + r + 28) + '" text-anchor="middle" fill="' + (isCur ? '#5ce6ff' : '#9db0d6') + '" font-size="9.5">' + c.recLv + (isCur ? ' · 当前' : '') + '</text>' +
        '</g>';
    });

    box.innerHTML =
      '<svg class="archipelago-svg" viewBox="0 0 1000 480" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><radialGradient id="seaGlow" cx="50%" cy="50%" r="60%"><stop offset="0%" stop-color="#193b78" stop-opacity="0.65"/><stop offset="100%" stop-color="#07112b" stop-opacity="0"/></radialGradient></defs>' +
        '<rect x="0" y="0" width="1000" height="480" fill="url(#seaGlow)" />' +
        gridSvg + islandsSvg + linesSvg + nodesSvg +
      '</svg>';

    box.querySelectorAll('[data-open-ch]').forEach(function (el) {
      el.addEventListener('click', function () {
        const ch = Astral.getChapterById(el.getAttribute('data-open-ch'));
        openChapterModal(ch);
      });
    });

    const loopTxt = document.getElementById('loop-queue-text');
    if (loopTxt) {
      loopTxt.textContent = Astral.state.loopQueue.length
        ? ('循环队列：' + Astral.state.loopQueue.map(function (id) { return Astral.getChapterById(id).badgeName; }).join(' → '))
        : '点击海域节点可加入循环队列';
    }
    const chkAdv = document.getElementById('chk-auto-advance');
    const chkLoop = document.getElementById('chk-auto-loop');
    if (chkAdv) chkAdv.checked = !!Astral.state.settings.autoAdvance;
    if (chkLoop) chkLoop.checked = !!Astral.state.settings.autoLoop;
  };
})();
