window.TuTien = window.TuTien || {};

TuTien.fmtBig = n => { n = +n; if (!isFinite(n)) return '∞'; if (n < 1e7) return Math.round(n).toLocaleString('vi-VN'); const e = Math.floor(Math.log10(n)); return (n / Math.pow(10, e)).toFixed(1).replace(/\.0$/, '') + '×10' + String(e).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); };
TuTien.UI = {
  subFilters: {
    arts: 'all',
    artsEl: 'all',
    bag: 'pill',
    bagTier: 'all'
  },

  _hudCache: {},
  _delegated: false,
  _q: { bag: '', arts: '' },

  escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  _setText(id, val) {
    const str = String(val ?? '');
    const k = 't:' + id;
    if (this._hudCache[k] === str) return;
    const el = document.getElementById(id);
    if (!el) return;
    this._hudCache[k] = str;
    el.textContent = str;
  },

  _setWidth(id, pct) {
    const str = pct + '%';
    const k = 'w:' + id;
    if (this._hudCache[k] === str) return;
    const el = document.getElementById(id);
    if (!el) return;
    this._hudCache[k] = str;
    el.style.width = str;
  },

  _setClass(id, cls) {
    const k = 'c:' + id;
    if (this._hudCache[k] === cls) return;
    const el = document.getElementById(id);
    if (!el) return;
    this._hudCache[k] = cls;
    el.className = cls;
  },

  toast(msg, color = 'emerald') {
    const wrap = document.getElementById('toast-container');
    if (!wrap) return;
    const clsMap = {
      emerald: 'bg-emerald-950/95 border-emerald-500/60 text-emerald-200',
      amber:   'bg-amber-950/95 border-amber-500/60 text-amber-200',
      rose:    'bg-rose-950/95 border-rose-500/60 text-rose-200',
      sky:     'bg-sky-950/95 border-sky-500/60 text-sky-200'
    };
    const div = document.createElement('div');
    div.className = `px-3.5 py-2 rounded-xl border text-xs font-medium shadow-lg transition-all duration-300 ${clsMap[color] || clsMap.emerald}`;
    div.textContent = msg;
    wrap.appendChild(div);
    setTimeout(() => {
      div.style.opacity = '0';
      setTimeout(() => div.remove(), 300);
    }, 2400);
  },

  floatText(x, y, text, color = '#5ff0c4') {
    const d = document.createElement('div');
    d.className = 'float-text';
    d.textContent = text;
    d.style.left = `${x - 16}px`;
    d.style.top = `${y - 24}px`;
    d.style.color = color;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 950);
  },

  openModal(title, bodyHtml, actions = []) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHtml;
    const actWrap = document.getElementById('modal-actions');
    actWrap.innerHTML = '';
    const list = actions.length ? actions : [{ label: 'Đóng', cls: 'bg-slate-700 text-white', onClick: () => this.closeModal() }];
    list.forEach(a => {
      const btn = document.createElement('button');
      btn.className = `px-3.5 py-2 rounded-lg text-xs font-semibold ${a.cls}`;
      btn.textContent = a.label;
      btn.addEventListener('click', a.onClick);
      actWrap.appendChild(btn);
    });
    const ov = document.getElementById('modal-overlay');
    ov.classList.remove('hidden');
    ov.classList.add('flex');
  },

  closeModal() {
    const ov = document.getElementById('modal-overlay');
    ov.classList.add('hidden');
    ov.classList.remove('flex');
  },

  openTab(tab, anchorId) {
    TuTien.State.currentTab = tab;
    this.updateNav();
    this.renderCurrentTab();
    const main = document.getElementById('main-content');
    if (!main) return;
    main.scrollTop = 0;
    const el = anchorId ? document.getElementById(anchorId) : null;
    if (el) main.scrollTop = Math.max(0, el.getBoundingClientRect().top - main.getBoundingClientRect().top - 6);
  },

  updateHUD() {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const stats = TuTien.Stats.getDerived();
    const elInfo = D.ELEMENTS[s.element];

    this._setText('hdr-name', s.name);
    this._setText('hdr-title', stats.title.name);
    this._setText('hdr-element', elInfo.name);
    this._setClass('hdr-element', `text-[10px] font-semibold px-1.5 py-0.5 rounded border shrink-0 ${elInfo.bg} ${elInfo.color}`);

    this._setText('hdr-realm', stats.realm.name);
    this._setText('stage-realm', stats.realm.name);
    this._setText('stage-sub', `${stats.root.name} · ${stats.talent.name}`);

    TuTien.Scene3D.setQi(s.xp / stats.realm.reqXp);

    const left = Math.max(0, Math.floor(s.maxAge - s.age));
    const low = !s.custom.godMode && left < s.maxAge * 0.12;
    this._setText('hdr-age', `${Math.floor(s.age)}/${TuTien.fmtBig(s.maxAge)} Tuổi${low ? ` · còn ${TuTien.fmtBig(left)} năm` : ''}`);
    this._setClass('hdr-age', low ? 'text-rose-400 font-bold' : 'text-slate-300');
    this._setText('hdr-stones', Math.floor(s.stones).toLocaleString('vi-VN'));

    const hpPct = Math.max(0, Math.min(100, Math.round((s.hp / stats.maxHp) * 100)));
    this._setText('hdr-hp-text', `${Math.floor(s.hp).toLocaleString('vi-VN')}/${stats.maxHp.toLocaleString('vi-VN')}`);
    this._setWidth('hdr-hp-bar', hpPct);

    const mpPct = Math.max(0, Math.min(100, Math.round((s.mp / stats.maxMp) * 100)));
    this._setText('hdr-mp-text', `${Math.floor(s.mp).toLocaleString('vi-VN')}/${stats.maxMp.toLocaleString('vi-VN')}`);
    this._setWidth('hdr-mp-bar', mpPct);

    const xpPct = Math.min(100, Math.floor((s.xp / stats.realm.reqXp) * 100));
    const xpFull = s.xp >= stats.realm.reqXp;
    this._setText('hdr-xp-text', `${xpPct}%`);
    this._setWidth('hdr-xp-bar', xpPct);
    if (this._hudCache['full:hdr'] !== xpFull) {
      this._hudCache['full:hdr'] = xpFull;
      const bar = document.getElementById('hdr-xp-bar');
      if (bar) bar.classList.toggle('is-full', xpFull);
    }

    const mainXp = document.getElementById('main-xp-val');
    if (mainXp) {
      const xpTxt = `${Math.floor(s.xp).toLocaleString('vi-VN')} / ${stats.realm.reqXp.toLocaleString('vi-VN')}`;
      if (mainXp.textContent !== xpTxt) mainXp.textContent = xpTxt;
      const mBar = document.getElementById('main-xp-bar');
      if (mBar) {
        if (mBar.style.width !== `${xpPct}%`) mBar.style.width = `${xpPct}%`;
        mBar.classList.toggle('is-full', xpFull);
      }
      const btnBrk = document.getElementById('btn-breakthrough');
      if (btnBrk) {
        const ready = (xpFull || s.custom.godMode) && s.realmIdx < D.REALMS.length - 1;
        const brkCls = ready
          ? 'w-full py-2.5 rounded-xl font-bold text-xs btn-gold-lg breakthrough-glow transition active:scale-95'
          : 'w-full py-2.5 rounded-xl font-semibold text-xs bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed';
        const tribTxt = (D.REALMS[s.realmIdx + 1]?.tribulation || 0) > 0 ? ` · Độ Kiếp ${D.REALMS[s.realmIdx + 1].tribulation} Lôi` : '';
        const brkTxt = s.realmIdx >= D.REALMS.length - 1
          ? 'Đã Đạt Đỉnh Phong Phi Thăng'
          : ready ? `Đột Phá Bình Cảnh (${stats.breakRate}%${tribTxt})` : `Tu Luyện Chưa Viên Mãn (${stats.breakRate}%)`;
        if (btnBrk.disabled !== !ready) btnBrk.disabled = !ready;
        if (btnBrk.className !== brkCls) btnBrk.className = brkCls;
        if (btnBrk.textContent !== brkTxt) btnBrk.textContent = brkTxt;
      }
    }
    try { this.updateDock(stats); this.updateBadges(stats); } catch (e) { console.error(e); }
  },

  updateDock(stats) {
    const dock = document.getElementById('quick-dock');
    if (!dock) return;
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    stats = stats || TuTien.Stats.getDerived();
    const q = id => document.getElementById(id);
    const el = D.ELEMENTS[s.element];
    if (el && this._hudCache['dock:el'] !== el.css) {
      this._hudCache['dock:el'] = el.css;
      dock.style.setProperty('--el', el.css);
    }

    const medOn = !!s.isMeditating;
    if (this._hudCache['dock:med'] !== medOn) {
      this._hudCache['dock:med'] = medOn;
      const med = q('qd-med');
      med.classList.toggle('is-on', medOn);
      med.querySelector('.qd-lb').textContent = medOn ? 'Bế Quan' : 'Tản Tu';
    }

    const full = s.xp >= stats.realm.reqXp;
    if (this._hudCache['dock:full'] !== full) {
      this._hudCache['dock:full'] = full;
      q('qd-tap').classList.toggle('is-full', full);
    }

    const top = s.realmIdx >= D.REALMS.length - 1;
    const ready = (full || !!s.custom.godMode) && !top;
    const brkTxt = top ? '' : `${stats.breakRate}%`;
    const brkKey = ready + ':' + brkTxt;
    if (this._hudCache['dock:brk'] !== brkKey) {
      this._hudCache['dock:brk'] = brkKey;
      const brk = q('qd-brk');
      brk.classList.toggle('is-ready', ready);
      brk.querySelector('.qd-badge').textContent = brkTxt;
      const qt = q('qd-toggle'); if (qt) { qt.classList.toggle('is-ready', ready); const qb = qt.querySelector('.qd-badge'); if (qb) qb.textContent = ready ? '破' : ''; }
    }

    const karmaRound = Math.round(s.karma);
    const demonKey = (s.karma > 0) + ':' + karmaRound;
    if (this._hudCache['dock:demon'] !== demonKey) {
      this._hudCache['dock:demon'] = demonKey;
      const demon = q('qd-demon');
      demon.hidden = !(s.karma > 0);
      demon.querySelector('.qd-badge').textContent = `${karmaRound}%`;
    }

    const count = eff => Object.values(D.ITEMS).reduce((n, i) => n + (i.cat === 'pill' && i.effect === eff ? (s.bag[i.id] || 0) : 0), 0);
    [['qd-hp', 'heal'], ['qd-mp', 'mp']].forEach(([id, eff]) => {
      const n = count(eff);
      const txt = n > 99 ? '99+' : String(n);
      const k = 'dock:' + id;
      if (this._hudCache[k] !== txt) {
        this._hudCache[k] = txt;
        const b = q(id);
        b.classList.toggle('is-empty', n <= 0);
        b.querySelector('.qd-badge').textContent = txt;
      }
    });
  },

  updateBadges(stats) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    stats = stats || TuTien.Stats.getDerived();
    const canBreak = s.xp >= stats.realm.reqXp && s.realmIdx < D.REALMS.length - 1;
    const claim = D.QUESTS.some(qs => (s.stats[qs.stat] || 0) >= qs.goal * ((s.questTier[qs.id] || 0) + 1))
      || D.ACHIEVEMENTS.some(a => !s.achievements[a.id] && TuTien.Systems.achDone(a));
    const set = (tab, on) => {
      const k = 'badge:' + tab;
      if (this._hudCache[k] === !!on) return;
      this._hudCache[k] = !!on;
      const b = document.querySelector(`.nav-btn[data-tab="${tab}"]`);
      if (!b) return;
      if (on) b.dataset.dot = '1'; else delete b.dataset.dot;
    };
    const ciUnclaimed = TuTien.Time && (!s.checkin || s.checkin.lastDate !== TuTien.Time.todayKey());
    set('cultivate', canBreak || ciUnclaimed);
    set('world', claim);
  },

  quickPill(effect) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const stats = TuTien.Stats.getDerived();
    const label = effect === 'heal' ? 'Sinh lực' : 'Linh lực';
    if (effect === 'heal' ? s.hp >= stats.maxHp : s.mp >= stats.maxMp) return this.toast(`${label} đã đầy!`, 'sky');
    const pills = Object.values(D.ITEMS)
      .filter(i => i.cat === 'pill' && i.effect === effect && (s.bag[i.id] || 0) > 0)
      .sort((a, b) => (a.val || 0) - (b.val || 0));
    if (!pills.length) return this.toast(`Hết đan hồi ${label.toLowerCase()}. Vào Túi & Đan để mua hoặc luyện thêm.`, 'rose');
    TuTien.Systems.useItem(pills[0].id);
  },

  renderCurrentTab() {
    const main = document.getElementById('main-content');
    const tab = TuTien.State.currentTab;
    const top = main.scrollTop;
    if (tab === 'cultivate') main.innerHTML = this.renderCultivateTab();
    else if (tab === 'arts') main.innerHTML = this.renderArtsTab();
    else if (tab === 'equip') main.innerHTML = this.renderEquipTab();
    else if (tab === 'bag') main.innerHTML = this.renderBagTab();
    else if (tab === 'world') main.innerHTML = this.renderWorldTab();
    else if (tab === 'extra') main.innerHTML = this.renderExtraTab();
    else if (tab === 'custom') main.innerHTML = this.renderCustomTab() + TuTien.Studio.render();

    if (tab === 'custom' && TuTien.Studio && TuTien.Studio.bind) TuTien.Studio.bind();
    this.updateHUD();
    this.mountExtras(tab, main);
    main.scrollTop = top;
  },

  _norm(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); },

  _applySearchFilter(tab, main) {
    const q = this._norm(this._q[tab]);
    main.querySelectorAll('div.rounded-xl.border-slate-800').forEach(r => {
      r.style.display = (!q || this._norm(r.textContent).includes(q)) ? '' : 'none';
    });
  },

  mountExtras(tab, main) {
    if (tab !== 'bag' && tab !== 'arts') return;
    const box = document.createElement('div');
    box.className = 'sticky top-0 z-10 pb-1';
    box.innerHTML = `<input id="tab-search-input" data-search-tab="${tab}" type="search" autocomplete="off" placeholder="${tab === 'arts' ? 'Tìm công pháp, kỹ năng...' : 'Tìm đan dược, nguyên liệu, đan phương...'}" class="w-full bg-[#070a1f] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100">`;
    main.insertBefore(box, main.firstChild);
    box.firstChild.value = this._q[tab] || '';
    this._applySearchFilter(tab, main);
  },

  renderAll() {
    this.updateHUD();
    this.renderCurrentTab();
  },

  bindStage() {
    this.initDelegation();
    const S = TuTien.Scene3D;
    const on = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    };
    on('btn-3d-zoom-in', () => S.zoom(-0.6));
    on('btn-3d-zoom-out', () => S.zoom(0.6));
    on('btn-3d-reset', () => S.resetCamera());
    on('btn-3d-auto', e => {
      const active = S.toggleAuto();
      e.currentTarget.classList.toggle('border-emerald-500/60', active);
      e.currentTarget.classList.toggle('text-emerald-300', active);
    });
    on('btn-3d-size', () => {
      const b = document.body.classList;
      if (b.contains('stage-compact')) b.remove('stage-compact');
      else if (b.contains('stage-full')) { b.remove('stage-full'); b.addClass ? b.addClass('stage-compact') : b.add('stage-compact'); }
      else b.add('stage-full');
      setTimeout(() => { if (S._onResize) S._onResize(); }, 30);
    });
    on('btn-3d-home', () => {
      const W = TuTien.World;
      if (W && W.goHome && !W.instance) W.goHome(); else { S.pos.x = S.pos.z = 0; } // trong hang/bí cảnh chỉ về giữa khu
      S.target = null;
      if (S.keys) S.keys.x = S.keys.y = 0;
      if (S.triggerBurst) S.triggerBurst(0xfacc15, 1.6);
      this.toast('Về sân giữa động phủ.', 'sky');
    });
    on('qd-med', () => TuTien.Cultivation.toggleMeditate());
    on('qd-tap', e => TuTien.Cultivation.tapCultivate(e));
    on('qd-enl', () => TuTien.Cultivation.enlighten());
    on('qd-brk', () => TuTien.Cultivation.breakthrough());
    on('qd-demon', () => TuTien.Cultivation.suppressDemon());
    on('qd-hp', () => this.quickPill('heal'));
    on('qd-mp', () => this.quickPill('mp'));
  },

  // Event Delegation duy nhất trên #main-content thay vì gắn lại listener sau mỗi lần renderCurrentTab()
  initDelegation() {
    if (this._delegated) return;
    const main = document.getElementById('main-content');
    if (!main) return;
    this._delegated = true;

    main.addEventListener('click', e => {
      const btn = e.target.closest('button, [data-place], [data-art], [data-art-filter], [data-art-el], [data-eq], [data-buy-eq], [data-enh], [data-enhance], [data-bag-filter], [data-bag-tier], [data-use], [data-buy-item], [data-sell-item], [data-craft], [data-dungeon], [data-boss], [data-dg-zone], [data-skill], [data-quest], [data-ach], [data-fm], [data-pet], [data-sect], [data-dv], [data-sock], [data-unsock], [data-natal], [data-dq], [data-cp-act], [data-cp-gift]');
      if (!btn || !main.contains(btn)) return;
      const d = btn.dataset;
      const id = btn.id;

      if (id === 'btn-tap-cultivate') return TuTien.Cultivation.tapCultivate(e);
      if (id === 'btn-toggle-med') return TuTien.Cultivation.toggleMeditate();
      if (id === 'btn-enlighten') return TuTien.Cultivation.enlighten();
      if (id === 'btn-breakthrough') return TuTien.Cultivation.breakthrough();
      if (id === 'btn-suppress-demon') return TuTien.Cultivation.suppressDemon();
      if (id === 'btn-checkin') return TuTien.Systems.claimCheckin();
      if (id === 'btn-open-luanhoi') return this.openTab('extra', 'sec-luanhoi');
      if (id === 'btn-early-rebirth') {
        return this.openModal('Tọa Hóa Chuyển Thế', '<p class="text-xs text-rose-300">Luân Hồi sớm (từ Kim Đan trở lên): về Luyện Khí Tầng 1, nhận 75% Đạo Vận của cảnh giới hiện tại và giữ lại công pháp đã chọn. Đạo hữu chắc chứ?</p>', [
          { label: 'Tọa Hóa', cls: 'bg-rose-600 text-white', onClick: () => { this.closeModal(); TuTien.Main.beginRebirth(true); } },
          { label: 'Hủy', cls: 'bg-slate-700 text-white', onClick: () => this.closeModal() }
        ]);
      }
      if (id === 'btn-log-full') {
        const s = TuTien.State.data;
        return this.openModal(`Nhật Ký Tu Hành (${s.logs.length}/200)`, `<div class="space-y-1 text-[11px]">${s.logs.map(l => `<div><span class="text-slate-500">[${this.escapeHtml(l.t)}]</span> <span class="${l.type === 'good' ? 'text-emerald-300' : l.type === 'bad' ? 'text-rose-400' : 'text-slate-300'}">${this.escapeHtml(l.msg)}</span></div>`).join('')}</div>`);
      }
      if (id === 'btn-log-export') {
        const txt = TuTien.State.data.logs.map(l => `[${l.t}] ${l.msg}`).join('\n');
        const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'nhat-ky-tu-tien.txt';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        return this.toast('Đã xuất nhật ký ra file TXT!', 'emerald');
      }
      if (id === 'btn-battle-exit') return TuTien.Combat.exitBattle();
      if (id === 'btn-battle-auto') return TuTien.Combat.toggleAuto();
      if (id === 'btn-battle-farm') return TuTien.Combat.toggleFarm();
      if (id === 'btn-cure-status') return TuTien.Combat.cureStatus();
      if (id === 'btn-tower-start') return TuTien.Combat.startTower();
      if (id === 'btn-daily-chest') return TuTien.Systems.claimDailyChest();
      if (id === 'btn-wq-claim') return TuTien.Systems.claimWeekly();
      if (id === 'btn-sect-salary') return TuTien.Systems.claimSectSalary();
      if (id === 'btn-sect-promote') return TuTien.Systems.promoteSectRank();
      if (id === 'btn-help') return this.openHelp();
      if (id === 'btn-battle-again') {
        const b = TuTien.State.activeBattle;
        if (b) TuTien.Combat.startDungeon(b.dungeonId, b.isBoss);
        return;
      }

      if (id === 'btn-cust-stones') {
        TuTien.State.data.stones += 10000;
        TuTien.State.save();
        this.renderAll();
        return this.toast('+10,000 Linh thạch!', 'amber');
      }
      if (id === 'btn-cust-items') {
        const bag = TuTien.State.data.bag;
        Object.keys(TuTien.DATA.ITEMS).forEach(k => { bag[k] = (bag[k] || 0) + 10; });
        TuTien.State.save();
        this.renderAll();
        return this.toast('Đã thêm +10 toàn bộ vật phẩm!', 'emerald');
      }
      if (id === 'btn-cust-tp-go') {
        const s = TuTien.State.data, W = TuTien.World;
        if (!s.custom.freeTeleport) return this.toast('Hãy bật Dịch Chuyển Tự Do trước.', 'amber');
        if (TuTien.State.activeBattle) return this.toast('Đang giao chiến, không thể dịch chuyển.', 'rose');
        const pid = document.getElementById('cust-tp-place')?.value;
        if (pid && W && W.goPlace) {
          if (W.instance && W.exitInstance) W.exitInstance();
          if (W.fly) W.land();
          W.goPlace(pid, 0);
          TuTien.State.save(); this.renderAll();
          if (TuTien.Scene3D && TuTien.Scene3D.skillFx) TuTien.Scene3D.skillFx('pillar', 0x5eead4);
          const pl = TuTien.DATA.PLACES.find(p => p.id === pid);
          return this.toast('Đã dịch chuyển tới ' + (pl ? pl.name : pid) + '!');
        }
        return;
      }
      if (id === 'btn-cust-tp-map') {
        if (TuTien.World && TuTien.World.openPlanetMap) TuTien.World.openPlanetMap();
        return;
      }
      if (id === 'btn-cust-save') {
        const s = TuTien.State.data;
        s.name = (document.getElementById('cust-name').value || '').trim() || s.name;
        s.titleId = document.getElementById('cust-title').value;
        s.appearance.hairId = document.getElementById('cust-hair').value;
        s.appearance.robeId = document.getElementById('cust-robe').value;
        s.appearance.customRobeHex = document.getElementById('cust-use-robe-hex')?.checked ? document.getElementById('cust-robe-hex').value : null;
        s.appearance.customAuraHex = document.getElementById('cust-use-aura-hex')?.checked ? document.getElementById('cust-aura-hex').value : null;
        s.appearance.scale = parseFloat(document.getElementById('cust-scale').value) || 1.0;
        s.element = document.getElementById('cust-element').value;
        s.rootIdx = parseInt(document.getElementById('cust-root').value, 10) || 0;
        s.talentId = document.getElementById('cust-talent').value;
        s.realmIdx = parseInt(document.getElementById('cust-realm').value, 10) || 0;
        s.custom.xpMult = parseFloat(document.getElementById('cust-xpmult').value) || 1;
        s.custom.godMode = document.getElementById('cust-god').checked;
        s.custom.freeTeleport = !!document.getElementById('cust-teleport')?.checked;
        const st = TuTien.Stats.getDerived();
        s.xp = Math.min(s.xp, st.realm.reqXp);
        s.hp = st.maxHp;
        s.mp = st.maxMp;
        TuTien.Scene3D.rebuildCharacter();
        TuTien.State.save();
        this.renderAll();
        return this.toast('Đã áp dụng tùy chỉnh nhân vật 3D!', 'amber');
      }
      if (id === 'btn-export-save') {
        const code = btoa(unescape(encodeURIComponent(JSON.stringify(TuTien.State.data))));
        return this.openModal('Xuất Mã & File Sao Lưu', `<textarea id="exp-txt" readonly class="w-full h-28 bg-[#070a1f] border border-slate-700 rounded-lg p-2 text-[11px] text-emerald-300">${code}</textarea>`, [
          { label: 'Tải .json', cls: 'bg-sky-600 text-white', onClick: () => { TuTien.State.exportJson(); this.toast('Đã tải file .json!', 'emerald'); } },
          { label: 'Sao Chép', cls: 'bg-emerald-600 text-white', onClick: () => {
            const box = document.getElementById('exp-txt');
            box.select();
            try { navigator.clipboard.writeText(box.value).catch(() => document.execCommand('copy')); } catch (_) { document.execCommand('copy'); }
            this.toast('Đã sao chép!', 'emerald');
          }},
          { label: 'Đóng', cls: 'bg-slate-700 text-white', onClick: () => this.closeModal() }
        ]);
      }
      if (id === 'btn-import-save') {
        this.openModal('Nhập Save (.json / Base64)', `<textarea id="imp-txt" class="w-full h-28 bg-[#070a1f] border border-slate-700 rounded-lg p-2 text-[11px] text-white" placeholder="Dán mã Base64 hoặc nội dung .json..."></textarea><label class="block mt-2 text-[11px] text-sky-300">Hoặc chọn file .json từ thiết bị:<input id="imp-file" type="file" accept=".json,application/json" class="mt-1 block w-full text-[10px] text-slate-300"></label>`, [
          { label: 'Khôi Phục', cls: 'bg-amber-500 text-slate-950', onClick: () => {
            try {
              const raw = document.getElementById('imp-txt').value.trim();
              if (TuTien.State.importJson(raw)) {
                this.closeModal();
                TuTien.Scene3D.rebuildCharacter();
                this.renderAll();
                this.toast('Khôi phục thành công!', 'emerald');
              } else {
                this.toast('Mã hoặc file không hợp lệ!', 'rose');
              }
            } catch (_) { this.toast('Mã hoặc file không hợp lệ!', 'rose'); }
          }},
          { label: 'Hủy', cls: 'bg-slate-700 text-white', onClick: () => this.closeModal() }
        ]);
        const fInp = document.getElementById('imp-file');
        if (fInp) fInp.addEventListener('change', () => {
          const f = fInp.files && fInp.files[0];
          if (!f) return;
          const r = new FileReader();
          r.onload = () => {
            const box = document.getElementById('imp-txt');
            if (box) box.value = String(r.result || '');
          };
          r.readAsText(f);
        });
        return;
      }
      if (id === 'btn-reset-save') {
        return this.openModal('Xác Nhận Chuyển Sinh', '<p class="text-xs text-rose-300">Reset toàn bộ tiến trình để bắt đầu kiếp mới?</p><p class="text-[11px] text-slate-400 mt-2">Đạo Vận và các bonus vĩnh viễn ở Luân Hồi Các được giữ lại. Chuyển sinh thủ công không nhận thêm Đạo Vận; chỉ khi hết thọ nguyên mới được.</p>', [
          { label: 'Chuyển Sinh', cls: 'bg-rose-600 text-white', onClick: () => {
            const old = TuTien.State.data;
            TuTien.State.data = TuTien.State.createInitial(old.name);
            TuTien.State.data.custom = old.custom;
            TuTien.State.data.appearance = old.appearance;
            TuTien.State.carryLegacy(old);
            TuTien.Scene3D.rebuildCharacter();
            TuTien.State.activeBattle = null;
            TuTien.State.save();
            this.closeModal();
            TuTien.State.currentTab = 'cultivate';
            this.updateNav();
            this.renderAll();
          }},
          { label: 'Hủy', cls: 'bg-slate-700 text-white', onClick: () => this.closeModal() }
        ]);
      }

      if (d.place) {
        const p = TuTien.DATA.PLACES.find(x => x.id === d.place);
        if (!p) return;
        if (TuTien.State.data.realmIdx < p.minRealm && !TuTien.State.data.custom.godMode) {
          return this.toast(`Cần đạt ${TuTien.DATA.REALMS[p.minRealm].name}!`, 'rose');
        }
        TuTien.State.data.placeId = p.id;
        TuTien.State.save();
        return this.renderAll();
      }
      if (d.artFilter) { this.subFilters.arts = d.artFilter; return this.renderCurrentTab(); }
      if (d.artEl) { this.subFilters.artsEl = d.artEl; return this.renderCurrentTab(); }
      if (d.art) return TuTien.Systems.upgradeArt(d.art);
      if (d.eq) return TuTien.Systems.equipItem(d.eq);
      if (d.buyEq) return TuTien.Systems.buyEquip(d.buyEq);
      if (d.enh || d.enhance) return TuTien.Systems.enhanceEquip(d.enh || d.enhance);
      if (d.sock) { const [eq, g] = d.sock.split(':'); return TuTien.Systems.socketGem(eq, g); }
      if (d.unsock) { const [eq, i] = d.unsock.split(':'); return TuTien.Systems.unsocketGem(eq, +i); }
      if (d.natal) return TuTien.Systems.chooseNatal(d.natal);
      if (d.bagFilter) { this.subFilters.bag = d.bagFilter; return this.renderCurrentTab(); }
      if (d.bagTier) { this.subFilters.bagTier = d.bagTier; return this.renderCurrentTab(); }
      if (d.use) return TuTien.Systems.useItem(d.use);
      if (d.buyItem) return TuTien.Systems.buyItem(d.buyItem);
      if (d.sellItem) return TuTien.Systems.sellItem(d.sellItem, d.n === 'all' ? Infinity : (parseInt(d.n, 10) || 1));
      if (d.craft) return TuTien.Systems.craftPill(d.craft, d.n === 'all' ? 'all' : (parseInt(d.n, 10) || 1));
      if (d.dungeon) return TuTien.Combat.startDungeon(d.dungeon, false);
      if (d.boss) return TuTien.Combat.startDungeon(d.boss, true);
      if (d.dgZone) { if (TuTien.World) TuTien.World.enterDungeonZone(d.dgZone); return; }
      if (d.skill) return TuTien.Combat.useSkill(d.skill);
      if (d.dq) return TuTien.Systems.claimDaily(d.dq);
      if (d.quest) return TuTien.Systems.claimQuest(d.quest);
      if (d.ach) return TuTien.Systems.claimAchievement(d.ach);
      if (d.fm) return TuTien.Systems.activateFormation(d.fm);
      if (d.pet) return TuTien.Systems.adoptPet(d.pet);
      if (d.cpAct) return TuTien.Systems.selectCompanion(d.cpAct);
      if (d.cpGift) return TuTien.Systems.giftCompanion(d.cpGift);
      if (d.sect) return TuTien.Systems.joinSect(d.sect);
      if (d.dv) return TuTien.Systems.buyDaoVan(d.dv);
    });

    main.addEventListener('input', e => {
      const t = e.target;
      if (t.id === 'tab-search-input') {
        const tab = t.dataset.searchTab;
        if (tab) { this._q[tab] = t.value; this._applySearchFilter(tab, main); }
        return;
      }
      if (t.id === 'cust-scale') {
        const lbl = document.getElementById('cust-scale-val');
        if (lbl) lbl.textContent = parseFloat(t.value).toFixed(2);
        return;
      }
      if (t.id === 'cust-xpmult') {
        const lbl = document.getElementById('cust-xpmult-val');
        if (lbl) lbl.textContent = `x${t.value}`;
        return;
      }
      if (t.id === 'cust-bgm') {
        TuTien.State.data.custom.bgmVol = +t.value / 100;
        const v = document.getElementById('cust-bgm-val'); if (v) v.textContent = t.value + '%';
        TuTien.State.markDirty();
        return;
      }
      if (t.id === 'ctrl-scale' || t.id === 'ctrl-sens' || t.id === 'ctrl-op') {
        const c = TuTien.State.data.custom.ctrl || (TuTien.State.data.custom.ctrl = {});
        const map = { 'ctrl-scale': ['scale', 'ctrl-scale-v'], 'ctrl-sens': ['sens', 'ctrl-sens-v'], 'ctrl-op': ['opacity', 'ctrl-op-v'] };
        const [k, vid] = map[t.id];
        c[k] = +t.value;
        const el = document.getElementById(vid); if (el) el.textContent = t.value + '%';
        if (TuTien.Scene3D && TuTien.Scene3D.applyControlPrefs) TuTien.Scene3D.applyControlPrefs();
        TuTien.State.markDirty();
      }
    });

    main.addEventListener('change', e => {
      const t = e.target;
      if (t.id === 'cust-teleport') {
        TuTien.State.data.custom.freeTeleport = t.checked;
        TuTien.State.save();
        this.renderCurrentTab();
        this.toast(t.checked ? 'Đã bật Dịch Chuyển Tự Do!' : 'Đã tắt Dịch Chuyển Tự Do.', t.checked ? 'emerald' : 'amber');
      } else if (t.id === 'cust-auto-q') {
        TuTien.State.data.custom.autoQuality = t.checked;
        TuTien.State.save();
      } else if (t.id === 'ctrl-left') {
        const c = TuTien.State.data.custom.ctrl || (TuTien.State.data.custom.ctrl = {});
        c.leftHand = t.checked;
        if (TuTien.Scene3D && TuTien.Scene3D.applyControlPrefs) TuTien.Scene3D.applyControlPrefs();
        TuTien.State.save();
      }
    });
  },

  updateNav() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.tab === TuTien.State.currentTab);
    });
  }
};
