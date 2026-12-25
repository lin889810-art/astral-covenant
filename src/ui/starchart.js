// ============================================================================
// 《星海契约 · ASTRAL COVENANT》万界航标轨道 + W-01 交互式星图 + 地域生态详情面板
// 地图结构：世界 (World) → 地域 (Region) → 区域 (Zone)
// ============================================================================
(function () {
  const Astral = (window.Astral = window.Astral || {});

  const THEME_BG_URLS = {
    azure_harbor:   'art/bg/bg_voyage_azure.png',
    azure_sunset:   'art/bg/bg_voyage_azure.png',
    sakura_isle:    'art/bg/bg_voyage_sakura.png',
    iron_storm:     'art/bg/bg_voyage_iron.png',
    polar_ice:      'art/bg/bg_voyage_polar.png',
    mirror_sanctum: 'art/bg/bg_voyage_sanctum.png',
    raid_yuanshen:  'art/bg/bg_raid_yuanshen.png'
  };

  function renderWorldOrbits() {
    const row = document.getElementById('multiverse-orbits');
    if (!row) return;
    const sel = Astral.runtime.selectedWorldId || 'w01_azure';
    row.innerHTML = Astral.MULTIVERSE_WORLDS.filter(function (w) { return w.id !== 'otherworld'; }).map(function (w) {
      const gated = w.unlocked && !Astral.isWorldUnlocked(w.id);
      const isLinked = Astral.isWorldLinked(w.id);
      const cls = 'world-orb-card' + (w.id === sel ? ' active' : '') + ((!w.unlocked || gated) ? ' locked' : '') + (w.id === 'w02_shinobi' ? ' orb-crimson' : '');
      let tagText = '待开放';
      let tagCls = 'world-orb-tag';
      if (w.unlocked) {
        if (gated) {
          tagText = '通关W-01解锁';
          tagCls += ' is-gated';
        } else if (isLinked) {
          tagText = '已联通';
          tagCls += ' is-linked';
        } else {
          tagText = '独立开荒';
          tagCls += ' is-isolated';
        }
      }
      return '<button class="' + cls + '" data-pick-world="' + w.id + '">' +
        '<img src="' + w.icon + '" alt="" />' +
        '<div><strong>' + w.code + ' ' + w.name + '</strong><small>' + w.enName + '</small></div>' +
        '<span class="' + tagCls + '">' + tagText + '</span>' +
      '</button>';
    }).join('');
    row.querySelectorAll('[data-pick-world]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Astral.runtime.selectedWorldId = btn.getAttribute('data-pick-world');
        Astral.renderStarChart();
      });
    });
  }

  function renderZoneEcologyHtml(zone) {
    if (!zone) return '';
    const spawns = zone.spawns || [];
    const listHtml = spawns.map(function (it) {
      const sp = Astral.getSpecies(it.id);
      const caught = !!Astral.state.pokedex[it.id];
      const rar = sp.rarity || 1;
      return '<div class="zone-eco-card rarity-' + rar + (caught ? ' is-caught' : '') + '">' +
        '<img src="' + Astral.getSpriteUrl(it.id, false) + '" alt="" />' +
        '<div class="zone-eco-meta">' +
          '<strong>' + sp.name + '</strong>' +
          '<small>' + (sp.types || []).map(function (tid) { return (Astral.TYPES[tid] && Astral.TYPES[tid].name) || tid; }).join(' / ') + '</small>' +
        '</div>' +
      '</div>';
    }).join('');
    return '<div class="zone-eco-panel">' +
      '<div class="zone-eco-head">' +
        '<div><strong>' + zone.name + '</strong><span class="zlp-tier tier-' + (zone.tier || 0) + '">' + (zone.tierLabel || '区域') + '</span></div>' +
        '<small>等级范围 Lv.' + zone.minLv + '~' + zone.maxLv + '</small>' +
      '</div>' +
      '<p class="zone-eco-desc">' + (zone.ecologyDesc || '该区域栖息着独特的魔力少女生态。') + '</p>' +
      '<div class="zone-eco-grid">' + listHtml + '</div>' +
    '</div>';
  }

  function openChapterModal(reg, selectedZoneIdx) {
    if (!reg) return;
    const unlocked = Astral.isChapterUnlocked(reg);
    const prog = Astral.getRegionProgress(reg.id);
    const cleared = !!prog.bossDefeated;
    const trialReady = Astral.isRegionTrialReady(reg.id);
    const isCurrentReg = Astral.state.currentChapterId === reg.id && !Astral.runtime.raidMode;
    const zones = reg.zones || [];
    const activeZIdx = (selectedZoneIdx !== undefined)
      ? Math.max(0, Math.min(zones.length - 1, selectedZoneIdx))
      : (isCurrentReg ? Math.max(0, Math.min(zones.length - 1, Astral.runtime.zoneIndex || 0)) : 0);
    const activeZone = zones[activeZIdx];
    const prereq = reg.trialPrereq || { minSteps: 4, minZones: 1 };
    const stepOk = (prog.steps || 0) >= (prereq.minSteps || 0);
    const zoneOk = prog.discoveredZones.length >= (prereq.minZones || 1);

    const modalEl = document.getElementById('modal-chapter');
    const glass = modalEl ? modalEl.querySelector('.modal-glass') : null;
    if (glass) {
      glass.classList.remove('modal-md');
      glass.classList.add('modal-lg');
    }

    const bgUrl = THEME_BG_URLS[reg.theme] || THEME_BG_URLS.azure_harbor;
    const bossInfo = reg.trialBoss || { name: '地域镇灵使', roleLabel: '镇灵使试炼', quote: '', waves: [] };
    const firstWave = (bossInfo.waves && bossInfo.waves[0]) || { team: [] };
    const lastWave = (bossInfo.waves && bossInfo.waves[bossInfo.waves.length - 1]) || firstWave;
    const aceId = lastWave.team && lastWave.team.length ? lastWave.team[lastWave.team.length - 1].id : 13;
    const isGauntlet = !!reg.isGauntlet;
    const isHorizon = !!reg.noCrystal;
    const wDef = Astral.getWorldDef ? Astral.getWorldDef(reg.worldId || 'w01_azure') : { code: 'W-01', name: '苍蓝星海', id: 'w01_azure' };
    const isShinobi = wDef.id === 'w02_shinobi';
    const bossPortraitUrl = bossInfo.isContractor ? (bossInfo.portrait || 'art/icons/contractor_rival.png') : Astral.getSpriteUrl(aceId, false);
    const waveLabel = (bossInfo.waves && bossInfo.waves.length > 1) ? ('共 ' + bossInfo.waves.length + ' 轮连战') : ((firstWave.team || []).length + ' 位魔力少女');

    const body = document.getElementById('chapter-body');
    if (isGauntlet) {
      const halls = reg.gauntletHalls || [];
      const sanctumName = isShinobi ? '绯月真源 · 深渊圣域' : '奇点 · 镜面圣域';
      const horizonName = isShinobi ? '断界长廊' : '遥远地平线';
      const rewardLineText = isShinobi
        ? ('登顶奖励：' + reg.rewardMin.toLocaleString() + '~' + reg.rewardMax.toLocaleString() + ' 星币 + 冠位结晶（永久联通双界资产，并解锁「' + sanctumName + '」）')
        : ('登顶奖励：' + reg.rewardMin.toLocaleString() + '~' + reg.rewardMax.toLocaleString() + ' 星币 + 冠位结晶（解锁「' + sanctumName + '」）');
      const hallsHtml = halls.map(function (h) {
        const aceSp = Astral.getSpecies(h.aceId);
        return '<div class="gauntlet-hall-card' + (h.stageIdx === 4 ? ' is-champion' : '') + '">' +
          '<div class="gh-head">' +
            '<span class="gh-role">' + h.roleTag + '</span>' +
            (h.healAfter ? '<span class="gh-heal-tag">战后全队恢复</span>' : '<span class="gh-heal-tag is-final">终极冠位战</span>') +
          '</div>' +
          '<div class="gh-title">' + h.hallName + '</div>' +
          '<div class="gh-master"><strong>' + h.masterName + '</strong></div>' +
          '<div class="gh-ace">' +
            '<img src="' + Astral.getSpriteUrl(h.aceId, false) + '" alt="" />' +
            '<div><span>王牌少女 · <b>' + (h.aceName || (aceSp && aceSp.name) || '') + '</b></span><small>' + h.retainerCount + ' 名手下 → 挑战' + h.roleTag + '</small></div>' +
          '</div>' +
        '</div>';
      }).join('');

      body.innerHTML =
        '<div class="region-modal-hero" style="background-image:url(' + bgUrl + ');">' +
          '<div class="region-hero-scrim"></div>' +
          '<button class="icon-close region-hero-close" id="btn-close-chapter">✕</button>' +
          '<div class="region-hero-content">' +
            '<div class="region-hero-title-row">' +
              '<img class="region-hero-crystal" src="' + reg.crystalIcon + '" alt="" />' +
              '<div>' +
                '<div class="region-hero-eyebrow">' + wDef.code + ' ' + wDef.name + ' · 冠位连战殿堂</div>' +
                '<h3>' + reg.badgeName + ' <small>' + (reg.regionName || reg.subTitle) + '</small></h3>' +
              '</div>' +
              '<span class="region-status-badge ' + (cleared ? 'rs-cleared' : (unlocked ? 'rs-open' : 'rs-locked')) + '">' +
                (cleared ? '已登顶' : (unlocked ? '已解锁' : '未解锁')) +
              '</span>' +
            '</div>' +
            '<div class="region-hero-stats">' +
              '<span>推荐等级 <strong>' + reg.recLv + '</strong></span>' +
              '<span>赛制 <strong>五殿25连战</strong></span>' +
              '<span>休整 <strong>每击败四天王全队恢复</strong></span>' +
              '<span>生态 <strong>无野生出没</strong></span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="region-section">' +
          '<div class="section-label">冠位殿堂赛程（全员女性契约师 · 击败每殿 4 名手下后直面四天王 / 冠军）</div>' +
          '<div class="gauntlet-halls-grid">' + hallsHtml + '</div>' +
        '</div>' +
        '<div class="region-section">' +
          '<div class="trial-boss-card' + (unlocked ? ' is-ready' : '') + '">' +
            '<div class="trial-boss-left">' +
              '<div class="trial-boss-portrait-wrap">' +
                '<div class="trial-boss-halo"></div>' +
                '<img class="trial-boss-portrait" src="' + bossPortraitUrl + '" alt="" />' +
              '</div>' +
              '<div class="trial-boss-info">' +
                '<div class="trial-boss-head">' +
                  '<img class="trial-crest-ico" src="art/icons/ico_trial_boss.png" alt="" />' +
                  '<strong>' + bossInfo.name + '</strong>' +
                  '<span class="trial-role-pill">' + bossInfo.roleLabel + '</span>' +
                '</div>' +
                '<p class="trial-boss-quote">「' + (bossInfo.quote || '') + '」</p>' +
                '<div class="trial-reward-line">' +
                  '<img src="art/icons/ico_starcoin.png" alt="" />' +
                  '<span>' + rewardLineText + '</span>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="trial-prereq-list">' +
              '<div class="prereq-title">殿堂规则说明</div>' +
              '<div class="prereq-item ok"><span>◆ 无随机巡航</span><strong>直接连战</strong></div>' +
              '<div class="prereq-item ok"><span>✓ 战后休整</span><strong>击败天王满血</strong></div>' +
              '<div class="prereq-item ' + (cleared ? 'ok' : 'todo') + '"><span>' + (cleared ? '✓' : '!') + ' 全灭判定</span><strong>' + (cleared ? '已登顶' : '回起点重战') + '</strong></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="modal-foot region-modal-foot">' +
          (unlocked
            ? '<button class="btn-astral btn-gold region-trial-btn" id="btn-challenge-boss"><img src="art/icons/ico_trial_boss.png" alt="" />' + (cleared ? '再次进入冠位殿堂 · 25连战' : '进入冠位殿堂 · 开始连战') + '</button>'
            : '<button class="btn-astral btn-glass" disabled>需先在「' + horizonName + '」击败劲敌契约师</button>') +
        '</div>';

      modalEl.classList.remove('hidden');
      document.getElementById('btn-close-chapter').addEventListener('click', function () {
        modalEl.classList.add('hidden');
      });
      const bossBtn = document.getElementById('btn-challenge-boss');
      if (bossBtn && !bossBtn.disabled) {
        bossBtn.addEventListener('click', function () {
          modalEl.classList.add('hidden');
          Astral.challengeRegionBoss(reg.id, true);
        });
      }
      return;
    }

    // 3 区域生态选择卡片
    const zonesStripHtml = zones.map(function (z, idx) {
      const discovered = prog.discoveredZones.indexOf(z.id) >= 0;
      const sailingHere = isCurrentReg && (Astral.runtime.zoneIndex || 0) === idx;
      const stateText = sailingHere ? '巡航中' : (discovered ? '已踏足' : '未踏足');
      const stateCls = sailingHere ? 'zs-active' : (discovered ? 'zs-seen' : 'zs-lock');
      return '<button type="button" class="zone-atlas-card' + (idx === activeZIdx ? ' selected' : '') + (discovered ? '' : ' undiscovered') + '" data-select-zone="' + idx + '">' +
        '<div class="zac-top"><span class="zlp-tier tier-' + (z.tier || 0) + '">' + z.tierLabel + '</span><span class="zac-state ' + stateCls + '">' + stateText + '</span></div>' +
        '<strong>' + z.name + '</strong>' +
        '<small>Lv.' + z.minLv + '~' + z.maxLv + ' · ' + (z.spawns ? z.spawns.length : 0) + ' 种生态</small>' +
      '</button>';
    }).join('');

    // 试炼阵容头像预览（去重展示核心压阵阵容）
    const previewTeam = (lastWave.team || []).map(function (it) {
      const sp = Astral.getSpecies(it.id);
      return '<span class="trial-team-chip"><img src="' + Astral.getSpriteUrl(it.id, false) + '" alt="" /><span>' + sp.name + ' Lv.' + it.lv + '</span></span>';
    }).join('');

    const crownName = isShinobi ? '绯月冠位通行证' : '冠位通行证';
    const eyebrowText = isHorizon
      ? (wDef.code + ' ' + wDef.name + ' · 终途地域（无镇灵使）')
      : (wDef.code + ' ' + wDef.name + ' · ' + (reg.isDungeon ? '秘境地域' : '主线地域'));
    const rewardText = isHorizon
      ? ('试炼奖励：' + reg.rewardMin.toLocaleString() + '~' + reg.rewardMax.toLocaleString() + ' 星币 + 解锁「' + crownName + '」地域')
      : ('试炼奖励：' + reg.rewardMin.toLocaleString() + '~' + reg.rewardMax.toLocaleString() + ' 星币' + (reg.isDungeon ? '' : ' + 世界结晶（解锁下一地域）'));
    const bossActionLabel = isHorizon
      ? (cleared ? '再次挑战劲敌契约师' : (trialReady ? '挑战劲敌契约师' : ('需探索满 ' + prereq.minSteps + ' 步')))
      : (cleared ? '再次挑战镇灵使' : (trialReady ? '挑战镇灵使' : ('需探索满 ' + prereq.minSteps + ' 步并踏足 ' + prereq.minZones + ' 区域')));

    body.innerHTML =
      '<div class="region-modal-hero" style="background-image:url(' + bgUrl + ');">' +
        '<div class="region-hero-scrim"></div>' +
        '<button class="icon-close region-hero-close" id="btn-close-chapter">✕</button>' +
        '<div class="region-hero-content">' +
          '<div class="region-hero-title-row">' +
            '<img class="region-hero-crystal" src="' + reg.crystalIcon + '" alt="" />' +
            '<div>' +
              '<div class="region-hero-eyebrow">' + eyebrowText + '</div>' +
              '<h3>' + reg.badgeName + ' <small>' + (reg.regionName || reg.subTitle) + '</small></h3>' +
            '</div>' +
            '<span class="region-status-badge ' + (cleared ? 'rs-cleared' : (unlocked ? 'rs-open' : 'rs-locked')) + '">' +
              (cleared ? '已征服' : (unlocked ? '已解锁' : '未解锁')) +
            '</span>' +
          '</div>' +
          '<div class="region-hero-stats">' +
            '<span>推荐等级 <strong>' + reg.recLv + '</strong></span>' +
            '<span>已探索 <strong>' + (prog.steps || 0) + (isHorizon ? (' / ' + prereq.minSteps) : '') + '</strong> 步</span>' +
            '<span>已踏足区域 <strong>' + prog.discoveredZones.length + '/' + zones.length + '</strong></span>' +
            '<span>开启宝箱 <strong>' + (prog.chestsOpened || 0) + '</strong></span>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="region-section">' +
        '<div class="section-label">地域下辖区域生态（点击查看各区域出没魔力少女）</div>' +
        '<div class="zone-atlas-strip">' + zonesStripHtml + '</div>' +
        '<div id="region-zone-eco-box">' + renderZoneEcologyHtml(activeZone) + '</div>' +
      '</div>' +

      '<div class="region-section">' +
        '<div class="trial-boss-card' + (trialReady ? ' is-ready' : '') + '">' +
          '<div class="trial-boss-left">' +
            '<div class="trial-boss-portrait-wrap">' +
              '<div class="trial-boss-halo"></div>' +
              '<img class="trial-boss-portrait" src="' + bossPortraitUrl + '" alt="" />' +
            '</div>' +
            '<div class="trial-boss-info">' +
              '<div class="trial-boss-head">' +
                '<img class="trial-crest-ico" src="art/icons/ico_trial_boss.png" alt="" />' +
                '<strong>' + bossInfo.name + '</strong>' +
                '<span class="trial-role-pill">' + (bossInfo.roleLabel || '镇灵使试炼') + ' · ' + waveLabel + '</span>' +
              '</div>' +
              '<p class="trial-boss-quote">「' + (bossInfo.quote || '') + '」</p>' +
              '<div class="trial-team-row">' + previewTeam + '</div>' +
              '<div class="trial-reward-line">' +
                '<img src="art/icons/ico_starcoin.png" alt="" />' +
                '<span>' + rewardText + '</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="trial-prereq-list">' +
            '<div class="prereq-title">挑战前置条件</div>' +
            '<div class="prereq-item ' + ((stepOk || cleared) ? 'ok' : 'todo') + '"><span>' + ((stepOk || cleared) ? '✓' : '○') + ' 地域探索步数</span><strong>' + (prog.steps || 0) + ' / ' + prereq.minSteps + '</strong></div>' +
            (isHorizon ? '' : ('<div class="prereq-item ' + ((zoneOk || cleared) ? 'ok' : 'todo') + '"><span>' + ((zoneOk || cleared) ? '✓' : '○') + ' 踏足不同区域</span><strong>' + prog.discoveredZones.length + ' / ' + prereq.minZones + '</strong></div>')) +
            '<div class="prereq-item ' + (cleared ? 'ok' : 'todo') + '"><span>' + (cleared ? '✓' : '◆') + ' ' + (isHorizon ? '劲敌试炼' : '镇灵使试炼') + '</span><strong>' + (cleared ? '已击败' : (trialReady ? '已就绪' : '待解锁')) + '</strong></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="modal-foot region-modal-foot">' +
        (unlocked
          ? '<button class="btn-astral btn-glass" id="btn-sail-ch">' + (isCurrentReg ? '返回初始区域巡航' : '前往初始区域巡航') + '</button>'
          : '<button class="btn-astral btn-glass" disabled>需先击败前置地域镇灵使</button>') +
        (unlocked
          ? ('<button class="btn-astral ' + (trialReady ? 'btn-gold' : 'btn-glass') + ' region-trial-btn" id="btn-challenge-boss" ' + (trialReady ? '' : 'disabled') + '>' +
              '<img src="art/icons/ico_trial_boss.png" alt="" />' +
              bossActionLabel +
            '</button>')
          : '') +
      '</div>';

    modalEl.classList.remove('hidden');
    document.getElementById('btn-close-chapter').addEventListener('click', function () {
      modalEl.classList.add('hidden');
    });
    body.querySelectorAll('[data-select-zone]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const zIdx = parseInt(btn.getAttribute('data-select-zone'), 10);
        openChapterModal(reg, zIdx);
      });
    });
    const sailBtn = document.getElementById('btn-sail-ch');
    if (sailBtn) {
      sailBtn.addEventListener('click', function () {
        modalEl.classList.add('hidden');
        Astral.switchTab('voyage');
        const okSail = Astral.startChapter(reg.id, false);
        if (okSail !== false) {
          const initZ = reg.zones && reg.zones[0] ? reg.zones[0].name : '';
          Astral.pushLog('已抵达 ' + reg.badgeName + ' · ' + initZ + ' 开始巡航', 'voyage');
          if (Astral.toast) Astral.toast('已前往 ' + reg.badgeName + ' 初始区域', 'info');
        }
      });
    }
    const bossBtn = document.getElementById('btn-challenge-boss');
    if (bossBtn && !bossBtn.disabled) {
      bossBtn.addEventListener('click', function () {
        modalEl.classList.add('hidden');
        Astral.challengeRegionBoss(reg.id, false);
      });
    }
  }

  Astral.openRegionDetail = function (regionId) {
    const reg = Astral.getChapterById(regionId || Astral.state.currentChapterId);
    openChapterModal(reg);
  };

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

    if (!Astral.isWorldUnlocked(selWorld.id)) {
      box.innerHTML =
        '<div class="locked-world-preview is-gated">' +
          '<img src="' + selWorld.icon + '" alt="" />' +
          '<h3>' + selWorld.code + ' ' + selWorld.name + '</h3>' +
          '<p>' + selWorld.desc + '</p>' +
          '<span class="hud-chip">需先通关 W-01 苍蓝星海「冠位通行证」以开启界门</span>' +
        '</div>';
      return;
    }

    const isShinobi = selWorld.id === 'w02_shinobi';
    const isLinked = Astral.isWorldLinked(selWorld.id);
    const bannerHtml = isShinobi
      ? ('<div class="world-isolation-banner ' + (isLinked ? 'is-linked' : 'is-isolated') + '">' +
          '<span class="wib-badge">' + (isLinked ? '✦ 双界已联通' : '⚠ 独立开荒中') + '</span>' +
          '<p>' + (isLinked
            ? '已通关「绯月冠位通行证」，W-01 苍蓝星海与 W-02 绯月忍都的魔力少女、星币、游戏币与道具已永久共享（星海后宅空位全万界通用），点击任意地域即可往返。'
            : '进入后暂不共享苍蓝星海的魔力少女、星币、游戏币与道具（星海后宅空位全万界通用；首次进入可选择绯月初始契约少女）。通关「绯月冠位通行证」后将永久联通双界！') + '</p>' +
        '</div>')
      : '';

    const worldChapters = Astral.CHAPTERS.filter(function (c) {
      return (c.worldId || 'w01_azure') === selWorld.id;
    });
    const chMap = {};
    worldChapters.forEach(function (c) { chMap[c.id] = c; });

    let linesSvg = '';
    worldChapters.forEach(function (c) {
      (c.links || []).forEach(function (tid) {
        const t = chMap[tid];
        if (!t) return;
        const lit = Astral.state.crystals[c.id] || Astral.state.clearedChapters[c.id];
        if (lit) {
          linesSvg += '<line x1="' + c.mapX + '" y1="' + c.mapY + '" x2="' + t.mapX + '" y2="' + t.mapY + '" ' +
            'stroke="' + (isShinobi ? 'rgba(255,105,155,0.34)' : 'rgba(244,208,120,0.28)') + '" stroke-width="6" stroke-linecap="round" />' +
            '<line class="chart-route-flow" x1="' + c.mapX + '" y1="' + c.mapY + '" x2="' + t.mapX + '" y2="' + t.mapY + '" ' +
            'stroke="' + (isShinobi ? '#ff6ea8' : '#f4d078') + '" stroke-width="2.5" stroke-dasharray="10 8" stroke-linecap="round" />';
        } else {
          const dash = t.isDungeon ? 'stroke-dasharray="6 6"' : 'stroke-dasharray="4 6"';
          linesSvg += '<line x1="' + c.mapX + '" y1="' + c.mapY + '" x2="' + t.mapX + '" y2="' + t.mapY + '" ' +
            'stroke="' + (isShinobi ? 'rgba(255,79,139,0.38)' : 'rgba(92,230,255,0.34)') + '" stroke-width="2" ' + dash + ' />';
        }
      });
    });

    const gridColor = isShinobi ? 'rgba(255,79,139,0.08)' : 'rgba(92,230,255,0.06)';
    let gridSvg = '';
    for (let x = 100; x < 1000; x += 150) {
      gridSvg += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="480" stroke="' + gridColor + '" stroke-width="1" />';
    }
    for (let y = 80; y < 480; y += 100) {
      gridSvg += '<line x1="0" y1="' + y + '" x2="1000" y2="' + y + '" stroke="' + gridColor + '" stroke-width="1" />';
    }
    const islandsSvg = isShinobi
      ? ('<g opacity="0.22">' +
          '<circle cx="760" cy="115" r="95" fill="url(#crimsonMoonGlow)" />' +
          '<circle cx="760" cy="115" r="56" fill="none" stroke="rgba(255,105,155,0.45)" stroke-width="1.5" stroke-dasharray="6 4"/>' +
        '</g>' +
        '<g fill="rgba(78,20,50,0.42)" stroke="rgba(255,95,150,0.22)" stroke-width="1.5">' +
          '<path d="M55,355 Q120,285 215,315 Q245,355 180,415 Q95,420 55,355 Z" />' +
          '<path d="M235,145 Q315,92 415,130 Q420,205 330,218 Q255,205 235,145 Z" />' +
          '<path d="M525,85 Q645,48 730,105 Q710,188 615,180 Q530,165 525,85 Z" />' +
          '<path d="M475,275 Q590,235 670,295 Q645,388 530,382 Q465,345 475,275 Z" />' +
          '<path d="M745,215 Q865,165 945,245 Q935,345 810,335 Q735,285 745,215 Z" />' +
        '</g>' +
        '<g fill="rgba(255,140,185,0.52)">' +
          '<circle cx="140" cy="110" r="1.5"/><circle cx="290" cy="390" r="1.8"/><circle cx="465" cy="70" r="1.6"/>' +
          '<circle cx="620" cy="430" r="1.5"/><circle cx="885" cy="115" r="2"/><circle cx="940" cy="385" r="1.5"/>' +
          '<circle cx="410" cy="275" r="1.3"/><circle cx="710" cy="260" r="1.5"/><circle cx="190" cy="220" r="1.3"/>' +
        '</g>' +
        '<g transform="translate(918, 72)" opacity="0.78">' +
          '<circle cx="0" cy="0" r="34" fill="rgba(28,8,24,0.58)" stroke="rgba(255,110,160,0.48)" stroke-width="1.2"/>' +
          '<circle cx="0" cy="0" r="26" fill="none" stroke="rgba(244,208,120,0.28)" stroke-width="1" stroke-dasharray="3 3"/>' +
          '<polygon points="0,-30 5,-6 0,-11 -5,-6" fill="#ff6ea8"/>' +
          '<polygon points="0,30 4,6 0,11 -4,6" fill="#ffd978"/>' +
          '<polygon points="30,0 6,4 11,0 6,-4" fill="#d4a0be"/>' +
          '<polygon points="-30,0 -6,4 -11,0 -6,-4" fill="#d4a0be"/>' +
          '<circle cx="0" cy="0" r="3.5" fill="#fff0f6"/>' +
          '<text x="0" y="-38" text-anchor="middle" fill="#ff8db8" font-size="9" font-weight="700">N</text>' +
        '</g>')
      : ('<g fill="rgba(34,74,132,0.36)" stroke="rgba(110,185,255,0.16)" stroke-width="1.5">' +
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
        '</g>');

    let nodesSvg = '';
    worldChapters.forEach(function (c) {
      const unlocked = Astral.isChapterUnlocked(c);
      const prog = Astral.getRegionProgress(c.id);
      const cleared = !!prog.bossDefeated;
      const ready = unlocked && !cleared && Astral.isRegionTrialReady(c.id);
      const isCur = Astral.state.currentChapterId === c.id && !Astral.runtime.raidMode;
      const ringCol = isCur ? (isShinobi ? '#ff6ea8' : '#5ce6ff') : (ready ? '#ff7c8c' : (cleared ? '#f4d078' : (unlocked ? (isShinobi ? '#ff9cc3' : '#8bc9ff') : '#4f5d80')));
      const fillCol = cleared ? '#362a0f' : (isCur ? (isShinobi ? '#4a1230' : '#123866') : (unlocked ? (isShinobi ? '#2a0f26' : '#102046') : '#0b1228'));
      const r = (c.isCrown || c.isSanctum) ? 28 : 22;

      nodesSvg +=
        '<g class="map-node-group" data-open-ch="' + c.id + '">' +
          (isCur ? '<circle class="chart-pulse-ring" cx="' + c.mapX + '" cy="' + c.mapY + '" r="' + (r + 9) + '" fill="none" stroke="' + (isShinobi ? '#ff6ea8' : '#5ce6ff') + '" stroke-width="2" />' : '') +
          (ready ? '<circle class="chart-pulse-ring" cx="' + c.mapX + '" cy="' + c.mapY + '" r="' + (r + 7) + '" fill="none" stroke="#ff7c8c" stroke-width="2" />' : '') +
          '<circle class="node-halo" cx="' + c.mapX + '" cy="' + c.mapY + '" r="' + (r + 13) + '" fill="' + (isCur ? (isShinobi ? 'rgba(255,79,139,0.28)' : 'rgba(92,230,255,0.22)') : 'rgba(244,208,120,0.16)') + '" opacity="' + (isCur ? '1' : '0') + '" />' +
          '<circle cx="' + c.mapX + '" cy="' + c.mapY + '" r="' + r + '" fill="' + fillCol + '" stroke="' + ringCol + '" stroke-width="' + ((isCur || ready) ? 3.5 : 2.2) + '" />' +
          '<image href="' + c.crystalIcon + '" x="' + (c.mapX - 16) + '" y="' + (c.mapY - 16) + '" width="32" height="32" style="image-rendering:pixelated;' + (unlocked ? '' : 'opacity:0.35;filter:grayscale(1);') + '" />' +
          (ready ? ('<image href="art/icons/ico_trial_boss.png" x="' + (c.mapX + r - 11) + '" y="' + (c.mapY - r - 6) + '" width="20" height="20" style="image-rendering:pixelated;" />') : '') +
          (cleared ? ('<circle cx="' + (c.mapX + r - 4) + '" cy="' + (c.mapY - r + 4) + '" r="8" fill="#1b3a28" stroke="#5ce085" stroke-width="1.4" /><text x="' + (c.mapX + r - 4) + '" y="' + (c.mapY - r + 7.5) + '" text-anchor="middle" fill="#8af5aa" font-size="10" font-weight="800">✓</text>') : '') +
          '<rect x="' + (c.mapX - 52) + '" y="' + (c.mapY + r + 3) + '" width="104" height="30" rx="7" fill="rgba(6,13,34,0.88)" stroke="rgba(160,190,255,0.18)" stroke-width="0.8" />' +
          '<text x="' + c.mapX + '" y="' + (c.mapY + r + 15) + '" text-anchor="middle" fill="' + (unlocked ? '#f4f7ff' : '#7382a6') + '" font-size="11" font-weight="700">' + c.badgeName + '</text>' +
          '<text x="' + c.mapX + '" y="' + (c.mapY + r + 28) + '" text-anchor="middle" fill="' + (ready ? '#ff9aa4' : (isCur ? (isShinobi ? '#ff8db8' : '#5ce6ff') : '#9db0d6')) + '" font-size="9.5">' +
            (c.isGauntlet
              ? (cleared ? '已登顶 · 连战' : '五殿25连战')
              : (ready
                  ? (c.noCrystal ? '可挑战劲敌' : '可挑战镇灵使')
                  : (c.noCrystal
                      ? ((prog.steps || 0) + '/' + ((c.trialPrereq && c.trialPrereq.minSteps) || 50) + ' 步' + (isCur ? ' · 当前' : ''))
                      : (prog.discoveredZones.length + '/' + (c.zones ? c.zones.length : 1) + ' 区域' + (isCur ? ' · 当前' : ''))))) +
          '</text>' +
        '</g>';
    });

    const defsSvg = isShinobi
      ? ('<defs>' +
          '<radialGradient id="seaGlow" cx="50%" cy="45%" r="62%"><stop offset="0%" stop-color="#4e1435" stop-opacity="0.72"/><stop offset="100%" stop-color="#120616" stop-opacity="0.25"/></radialGradient>' +
          '<radialGradient id="crimsonMoonGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ff4f8b" stop-opacity="0.85"/><stop offset="55%" stop-color="#a61e4d" stop-opacity="0.35"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>' +
        '</defs>')
      : '<defs><radialGradient id="seaGlow" cx="50%" cy="50%" r="60%"><stop offset="0%" stop-color="#193b78" stop-opacity="0.65"/><stop offset="100%" stop-color="#07112b" stop-opacity="0"/></radialGradient></defs>';

    box.innerHTML =
      bannerHtml +
      '<svg class="archipelago-svg' + (isShinobi ? ' theme-crimson' : '') + '" viewBox="0 0 1000 480" xmlns="http://www.w3.org/2000/svg">' +
        defsSvg +
        '<rect x="0" y="0" width="1000" height="480" fill="url(#seaGlow)" />' +
        gridSvg + islandsSvg + linesSvg + nodesSvg +
      '</svg>';

    box.querySelectorAll('[data-open-ch]').forEach(function (el) {
      el.addEventListener('click', function () {
        const ch = Astral.getChapterById(el.getAttribute('data-open-ch'));
        openChapterModal(ch);
      });
    });
  };
})();
