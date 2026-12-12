window.TuTien = window.TuTien || {};

TuTien.Main = {
  loopTimer: null,
  tickCount: 0,
  started: false,
  rebirthing: false, // đang chờ người chơi chọn công pháp giữ lại khi Luân Hồi (game tạm dừng)
  RB_TITLE: 'Luân Hồi · Chọn Công Pháp Giữ Lại',
  _rbOwned: null,
  _rbKeepN: 1,
  rbPick: [],

  init() {
    if (this.started) return;
    this.started = true;
    try {
      TuTien.Mods.init();
      TuTien.State.load();
      TuTien.State.muted = !!TuTien.State.data.custom.muted;

      const closeBtn = document.getElementById('modal-close-x');
      if (closeBtn) closeBtn.addEventListener('click', () => TuTien.UI.closeModal());

      const muteBtn = document.getElementById('btn-mute');
      if (muteBtn) {
        const paint = () => { muteBtn.textContent = TuTien.State.muted ? 'Tắt Âm' : 'Âm Thanh'; };
        paint();
        muteBtn.addEventListener('click', () => {
          TuTien.State.muted = !TuTien.State.muted;
          TuTien.State.data.custom.muted = TuTien.State.muted;
          TuTien.State.save();
          paint();
        });
      }

      document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          TuTien.State.currentTab = btn.dataset.tab;
          TuTien.UI.updateNav();
          TuTien.UI.renderCurrentTab();
          document.getElementById('main-content').scrollTop = 0;
        });
      });

      // Sân khấu 3D được dựng một lần duy nhất, không bị dựng lại khi đổi tab.
      TuTien.UI.bindStage();
      TuTien.Scene3D.init(document.getElementById('stage-3d'));
      TuTien.UI.updateNav();
      TuTien.UI.renderAll();
      this.applyOffline();
      this.startLoop();
      document.addEventListener('visibilitychange', () => { if (document.hidden) TuTien.State.saveIfDirty(); else this.applyOffline(); });
      window.addEventListener('pagehide', () => TuTien.State.saveIfDirty());
      window.addEventListener('beforeunload', () => TuTien.State.saveIfDirty());
    } catch (err) {
      console.error(err);
      const main = document.getElementById('main-content');
      if (main) {
        main.innerHTML = `<div class="jade-card p-4 text-xs text-rose-300 space-y-2"><div>Lỗi khởi tạo: ${err && err.message ? err.message : err}</div><button class="px-3 py-2 rounded-lg bg-amber-500 text-slate-950 font-bold" onclick="localStorage.removeItem(TuTien.Mods.KEY);location.reload()">Khôi phục dữ liệu game gốc</button></div>`;
      }
    }
  },

  // Bế quan ngoại tuyến: tối đa 8 giờ, hiệu suất 50%, không tính tuổi.
  applyOffline() {
    if (this.rebirthing) return;
    const s = TuTien.State.data;
    const sec = Math.min(8 * 3600, (Date.now() - (s.lastTick || Date.now())) / 1000);
    if (sec < 120) return;
    const st = TuTien.Stats.getDerived();
    const gain = Math.floor(Math.min(st.realm.reqXp - s.xp, sec * st.xpPerSec * 0.5));
    if (gain <= 0) return;
    s.xp += gain;
    const mins = Math.round(sec / 60);
    TuTien.State.addLog(`Bế quan ngoại tuyến ${mins} phút, +${gain.toLocaleString('vi-VN')} Tu vi.`, 'good');
    TuTien.State.save();
    TuTien.UI.renderAll();
    TuTien.UI.openModal('Xuất Quan', `<p class="text-xs">Trong ${mins} phút vắng mặt, đạo hữu hấp thu thêm <b class="text-emerald-300">${gain.toLocaleString('vi-VN')}</b> Tu vi (hiệu suất 50%).</p>`);
  },

  startLoop() {
    if (this.loopTimer) clearInterval(this.loopTimer);
    this.loopTimer = setInterval(() => this.tick(), 1000);
  },

  // Mỗi giây: tu vi, hồi phục, tuổi thọ (hết thọ nguyên thì Luân Hồi), tự đột phá, lưu.
  tick() {
    try {
      const D = TuTien.DATA;
      const s = TuTien.State.data;
      if (this.rebirthing) { this.keepRebirthModal(); return; }
      const stats = TuTien.Stats.getDerived();

      if (s.xp < stats.realm.reqXp) {
        s.xp = Math.min(stats.realm.reqXp, s.xp + stats.xpPerSec);
      }

      const bt = TuTien.State.activeBattle;
      if (!bt || bt.finished) { // trận đã kết thúc thì vẫn hồi phục tự nhiên
        if (s.hp < stats.maxHp) s.hp = Math.min(stats.maxHp, s.hp + stats.maxHp * 0.02 * stats.regenMult);
        if (s.mp < stats.maxMp) s.mp = Math.min(stats.maxMp, s.mp + stats.maxMp * 0.03);
      }

      s.age += 1 / 60;
      if (s.maxAge < (stats.realm.lifespan || 0)) s.maxAge = stats.realm.lifespan;
      if (s.age >= s.maxAge && !s.custom.godMode) {
        this.beginRebirth();
        return;
      }
      TuTien.UI.updateHUD();

      const next = D.REALMS[s.realmIdx + 1];
      if (s.custom.autoBreakthrough && next && !next.major && s.karma < 20 && s.xp >= stats.realm.reqXp) {
        TuTien.Cultivation.breakthrough();
      }

      TuTien.State.markDirty();
      this.tickCount += 1;
      if (this.tickCount % 20 === 0) TuTien.State.saveIfDirty();
    } catch (e) {
      console.error(e);
    }
  },

  // ---------- Luân Hồi (hết thọ nguyên) ----------
  // Cộng Đạo Vận theo cảnh giới đạt được, về Luyện Khí Tầng 1 và chỉ giữ lại một số công pháp (người chơi chọn).
  beginRebirth(early) {
    this._early = !!early; // true: người chơi chủ động Tọa Hóa (từ Kim Đan), nhận 75% Đạo Vận
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const keepN = TuTien.Stats.keepSlots(s);
    TuTien.Combat.stopFarm('', true);
    TuTien.Combat.stopAuto('', true);
    TuTien.State.activeBattle = null;
    const owned = D.ARTS.filter(a => (s.arts[a.id] || 0) > 0)
      .sort((a, b) => (s.arts[b.id] - s.arts[a.id]) || (b.minRealm - a.minRealm));
    // Ít công pháp hơn số được giữ thì giữ hết, không cần chọn.
    if (owned.length <= keepN) { this.finishRebirth(owned.map(a => a.id)); return; }
    this.rebirthing = true;
    this._rbOwned = owned.map(a => a.id);
    this._rbKeepN = keepN;
    this.rbPick = this._rbOwned.slice(0, keepN); // mặc định chọn các công pháp cấp cao nhất
    this.openRebirthModal();
  },

  rbGain() {
    const g = TuTien.Stats.daoVanGain(TuTien.State.data.realmIdx);
    return this._early ? Math.max(1, Math.floor(g * 0.75)) : g;
  },

  openRebirthModal() {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const U = TuTien.UI;
    const keepN = this._rbKeepN;
    const realm = D.REALMS[s.realmIdx] || D.REALMS[0];
    const gain = this.rbGain();
    const rows = this._rbOwned.map(id => {
      const a = D.ARTS.find(x => x.id === id);
      return `<button data-keep="${id}" class="rb-art w-full text-left px-2.5 py-2 rounded-lg border text-xs"><span class="font-bold">${U.escapeHtml(a.name)}</span> <span class="opacity-70">· Tầng ${s.arts[id]}/${a.maxLv}</span></button>`;
    }).join('');
    const nats = (D.NATAL_TREASURES || []).map(nt => `<option value="${nt.id}" ${(s.natalTreasure && s.natalTreasure.id === nt.id) ? 'selected' : ''}>${U.escapeHtml(nt.name)}</option>`).join('');
    U.openModal(this.RB_TITLE, `
      <div class="space-y-2">
        <p class="text-xs text-rose-300">${this._early ? 'Đạo hữu chủ động Tọa Hóa Chuyển Thế, chỉ nhận 75% Đạo Vận.' : 'Thọ nguyên đã cạn, đạo hữu bước vào Luân Hồi.'}</p>
        <p class="text-[11px] text-slate-300">Cảnh giới đạt được: <b class="text-amber-300">${U.escapeHtml(realm.name)}</b>, nhận <b class="text-amber-300">+${gain} Đạo Vận</b>.</p>
        <div><label class="text-[11px] text-amber-300">Chọn Bản Mệnh Pháp Bảo kiếp mới:</label><select id="rb-natal" class="w-full mt-1 bg-[#070c10] border border-slate-700 rounded-lg px-2 py-1 text-xs">${nats}</select></div>
        <p class="text-[11px] text-slate-400">Chọn <b class="text-amber-300">${keepN}</b> công pháp để giữ lại, các công pháp còn lại phải tu lại từ đầu. Đã chọn: <b id="rb-count" class="text-amber-300">0</b>/${keepN}</p>
        <div class="space-y-1.5">${rows}</div>
      </div>
    `, [{ label: 'Xác Nhận Luân Hồi', cls: 'bg-amber-500 text-slate-950', onClick: () => this.confirmRebirth() }]);
    const x = document.getElementById('modal-close-x');
    if (x) x.style.display = 'none'; // phải chọn xong mới được đóng
    const paint = () => {
      document.querySelectorAll('#modal-body .rb-art').forEach(b => {
        const on = this.rbPick.includes(b.dataset.keep);
        b.className = 'rb-art w-full text-left px-2.5 py-2 rounded-lg border text-xs ' + (on ? 'bg-amber-500/20 border-amber-400 text-amber-200' : 'bg-[#070c10] border-slate-700 text-slate-200');
      });
      const c = document.getElementById('rb-count');
      if (c) c.textContent = this.rbPick.length;
    };
    document.querySelectorAll('#modal-body .rb-art').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.keep;
      const i = this.rbPick.indexOf(id);
      if (i >= 0) this.rbPick.splice(i, 1);
      else if (this.rbPick.length < keepN) this.rbPick.push(id);
      else if (keepN === 1) this.rbPick = [id];
      else { U.toast(`Chỉ giữ được ${keepN} công pháp, hãy bỏ chọn một công pháp trước.`, 'amber'); return; }
      paint();
    }));
    paint();
  },

  // Hộp thoại chọn công pháp không được thoát khi chưa chọn: nếu bị đóng hoặc bị hộp thoại khác che thì mở lại.
  keepRebirthModal() {
    const ov = document.getElementById('modal-overlay');
    const ti = document.getElementById('modal-title');
    const open = ov && !ov.classList.contains('hidden') && ti && ti.textContent === this.RB_TITLE;
    if (!open && this._rbOwned) this.openRebirthModal();
  },

  confirmRebirth() {
    const need = Math.min(this._rbKeepN, (this._rbOwned || []).length);
    if (this.rbPick.length !== need) {
      TuTien.UI.toast(`Hãy chọn đủ ${need} công pháp để giữ lại.`, 'amber');
      return;
    }
    const natSel = document.getElementById('rb-natal');
    if (natSel && natSel.value) {
      const s = TuTien.State.data;
      s.natalTreasure = { id: natSel.value, lv: 1, xp: 0 };
    }
    this.finishRebirth(this.rbPick.slice());
  },

  finishRebirth(keepIds) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const U = TuTien.UI;
    const realm = D.REALMS[s.realmIdx] || D.REALMS[0];
    const gain = this.rbGain();
    const kept = {};
    keepIds.forEach(id => { if ((s.arts[id] || 0) > 0) kept[id] = s.arts[id]; });
    const keptNames = Object.keys(kept).map(id => (D.ARTS.find(a => a.id === id) || {}).name || id);

    s.daoVan = (s.daoVan || 0) + gain;
    s.daoVanTotal = (s.daoVanTotal || 0) + gain;
    s.bestRealm = Math.max(s.bestRealm || 0, s.realmIdx);
    s.stats.rebirths = (s.stats.rebirths || 0) + 1;

    // Kiếp mới: Luyện Khí Tầng 1, chỉ còn công pháp khởi đầu và các công pháp được giữ lại.
    // Đá, túi đồ, trang bị, trận pháp, linh thú, tông môn giữ nguyên như trước.
    s.arts = Object.assign({ dan_khi_quyet: 1 }, kept);
    s.age = 18;
    s.maxAge = D.REALMS[0].lifespan + TuTien.Stats.daoVan(s).lifeStart;
    s.realmIdx = 0;
    s.xp = 0;
    s.titleId = 'tan_tu';
    s.karma = 0;
    s.breakBonus = 0;
    s.placeId = 'thon';
    if (TuTien.World && TuTien.World.goPlace) TuTien.World.goPlace('thon', 0); // đời mới bắt đầu ở Sân Giữa Phàm Trần
    TuTien.State.activeBattle = null;
    const st = TuTien.Stats.getDerived();
    s.hp = st.maxHp;
    s.mp = st.maxMp;

    this.rebirthing = false;
    this._rbOwned = null;
    this.rbPick = [];
    const x = document.getElementById('modal-close-x');
    if (x) x.style.display = '';

    TuTien.State.addLog(this._early ? `Chủ động Tọa Hóa Chuyển Thế ở ${realm.name}, nhận +${gain} Đạo Vận (75%).` : `Thọ nguyên cạn kiệt ở ${realm.name}, Luân Hồi nhận +${gain} Đạo Vận.`, this._early ? 'good' : 'bad');
    TuTien.State.save();
    TuTien.Scene3D.rebuildCharacter();
    TuTien.Scene3D.triggerBurst(0xfacc15, 3);
    U.toast(`Luân Hồi! +${gain} Đạo Vận.`, 'amber');
    U.renderAll();
    U.openModal('Luân Hồi Chuyển Thế', `
      <div class="space-y-2 text-center">
        <p class="text-xs text-slate-300">Kiếp trước khép lại ở <b class="text-amber-300">${U.escapeHtml(realm.name)}</b>.</p>
        <p class="text-sm font-bold text-amber-300">+${gain} Đạo Vận <span class="text-[11px] font-normal text-slate-400">(hiện có ${s.daoVan.toLocaleString('vi-VN')})</span></p>
        <p class="text-[11px] text-slate-400">Giữ lại: ${keptNames.length ? U.escapeHtml(keptNames.join(', ')) : 'không có công pháp nào'}.</p>
        <p class="text-[11px] text-slate-500">Kiếp thứ ${s.stats.rebirths + 1} bắt đầu. Vào Luân Hồi Các để mua bonus vĩnh viễn.</p>
      </div>
    `, [
      { label: 'Luân Hồi Các', cls: 'bg-amber-500 text-slate-950', onClick: () => { U.closeModal(); U.openTab('extra', 'sec-luanhoi'); } },
      { label: 'Đóng', cls: 'bg-slate-700 text-white', onClick: () => U.closeModal() }
    ]);
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => TuTien.Main.init());
} else {
  TuTien.Main.init();
}
