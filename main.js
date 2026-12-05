window.TuTien = window.TuTien || {};

TuTien.Main = {
  loopTimer: null,
  tickCount: 0,
  started: false,

  init() {
    if (this.started) return;
    this.started = true;
    try {
      TuTien.State.load();

      const closeBtn = document.getElementById('modal-close-x');
      if (closeBtn) closeBtn.addEventListener('click', () => TuTien.UI.closeModal());

      const muteBtn = document.getElementById('btn-mute');
      if (muteBtn) {
        muteBtn.addEventListener('click', () => {
          TuTien.State.muted = !TuTien.State.muted;
          muteBtn.textContent = TuTien.State.muted ? 'Tắt Âm' : 'Âm Thanh';
        });
      }

      document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          TuTien.State.currentTab = btn.dataset.tab;
          TuTien.UI.updateNav();
          TuTien.UI.renderCurrentTab();
        });
      });

      TuTien.UI.updateNav();
      TuTien.UI.renderAll();
      this.startLoop();
    } catch (err) {
      const main = document.getElementById('main-content');
      if (main) {
        main.innerHTML = `<div class="jade-card p-4 text-xs text-rose-300">Lỗi khởi tạo: ${err && err.message ? err.message : err}</div>`;
      }
    }
  },

  startLoop() {
    if (this.loopTimer) clearInterval(this.loopTimer);
    this.loopTimer = setInterval(() => {
      try {
        const s = TuTien.State.data;
        const stats = TuTien.Stats.getDerived();

        if (s.xp < stats.realm.reqXp) {
          s.xp = Math.min(stats.realm.reqXp, s.xp + stats.xpPerSec);
        }

        if (!TuTien.State.activeBattle) {
          if (s.hp < stats.maxHp) s.hp = Math.min(stats.maxHp, s.hp + stats.maxHp * 0.02);
          if (s.mp < stats.maxMp) s.mp = Math.min(stats.maxMp, s.mp + stats.maxMp * 0.03);
        }

        s.age += 1 / 60;
        if (s.age >= s.maxAge && !s.custom.godMode) {
          s.age = 18;
          s.maxAge = 120;
          s.realmIdx = 0;
          s.xp = 0;
          s.hp = TuTien.DATA.REALMS[0].hp;
          s.mp = TuTien.DATA.REALMS[0].mp;
          TuTien.State.addLog('Thọ nguyên cạn kiệt, tự động chuyển sinh!', 'bad');
          TuTien.State.save();
          TuTien.Scene3D.rebuildCharacter();
          TuTien.UI.toast('Thọ nguyên cạn! Đã chuyển sinh.', 'rose');
          TuTien.UI.renderAll();
        } else {
          TuTien.UI.updateHUD();
        }

        this.tickCount += 1;
        if (this.tickCount % 4 === 0) TuTien.State.save();
      } catch (e) {}
    }, 1000);
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => TuTien.Main.init());
} else {
  TuTien.Main.init();
}
window.addEventListener('load', () => TuTien.Main.init());
