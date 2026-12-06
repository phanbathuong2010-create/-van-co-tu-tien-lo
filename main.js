window.TuTien = window.TuTien || {};

TuTien.Main = {
  loopTimer: null,
  tickCount: 0,
  started: false,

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
      document.addEventListener('visibilitychange', () => { if (!document.hidden) this.applyOffline(); });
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
    this.loopTimer = setInterval(() => {
      try {
        const D = TuTien.DATA;
        const s = TuTien.State.data;
        const stats = TuTien.Stats.getDerived();

        if (s.xp < stats.realm.reqXp) {
          s.xp = Math.min(stats.realm.reqXp, s.xp + stats.xpPerSec);
        }

        if (!TuTien.State.activeBattle) {
          if (s.hp < stats.maxHp) s.hp = Math.min(stats.maxHp, s.hp + stats.maxHp * 0.02 * stats.regenMult);
          if (s.mp < stats.maxMp) s.mp = Math.min(stats.maxMp, s.mp + stats.maxMp * 0.03);
        }

        s.age += 1 / 60;
        if (s.maxAge < (stats.realm.lifespan || 0)) s.maxAge = stats.realm.lifespan;
        if (s.age >= s.maxAge && !s.custom.godMode) {
          s.age = 18;
          s.maxAge = D.REALMS[0].lifespan;
          s.realmIdx = 0;
          s.xp = 0;
          s.titleId = 'tan_tu';
          s.karma = 0;
          s.breakBonus = 0;
          TuTien.State.activeBattle = null;
          s.hp = D.REALMS[0].hp;
          s.mp = D.REALMS[0].mp;
          TuTien.State.addLog('Thọ nguyên cạn kiệt, tự động chuyển sinh!', 'bad');
          TuTien.State.save();
          TuTien.Scene3D.rebuildCharacter();
          TuTien.UI.toast('Thọ nguyên cạn! Đã chuyển sinh.', 'rose');
          TuTien.UI.renderAll();
        } else {
          TuTien.UI.updateHUD();
        }

        const next = D.REALMS[s.realmIdx + 1];
        if (s.custom.autoBreakthrough && next && !next.major && s.karma < 20 && s.xp >= stats.realm.reqXp) {
          TuTien.Cultivation.breakthrough();
        }

        this.tickCount += 1;
        if (this.tickCount % 4 === 0) TuTien.State.save();
      } catch (e) {
        console.error(e);
      }
    }, 1000);
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => TuTien.Main.init());
} else {
  TuTien.Main.init();
}
