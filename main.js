window.TuTien = window.TuTien || {};

TuTien.Main = {
  loopTimer: null,
  tickCount: 0,

  init() {
    TuTien.State.load();

    document.getElementById('modal-close-x').addEventListener('click', () => TuTien.UI.closeModal());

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
  },

  startLoop() {
    if (this.loopTimer) clearInterval(this.loopTimer);
    this.loopTimer = setInterval(() => {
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
        TuTien.State.addLog('Thọ nguyên cạn kiệt, tự động chuyển sinh!', 'bad');
        TuTien.UI.toast('Thọ nguyên cạn! Đã chuyển sinh.', 'rose');
        TuTien.UI.renderAll();
      } else {
        TuTien.UI.updateHUD();
      }

      this.tickCount += 1;
      if (this.tickCount % 4 === 0) TuTien.State.save();
    }, 1000);
  }
};

window.addEventListener('load', () => TuTien.Main.init());
