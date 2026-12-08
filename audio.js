window.TuTien = window.TuTien || {};

TuTien.Audio = {
  ctx: null,
  bgmTimer: null,
  bgmStep: 0,
  _bgmBound: false,

  ensure() {
    if (TuTien.State.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this._bgmBound) {
      this._bgmBound = true;
      const start = () => { this.startBGM(); };
      window.addEventListener('pointerdown', start, { once: true, passive: true });
      window.addEventListener('keydown', start, { once: true, passive: true });
    }
    return this.ctx;
  },

  playTone(freq = 520, duration = 0.14, type = 'sine', gainVal = 0.08) {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) {
      pan.pan.value = Math.sin((TuTien.Scene3D && TuTien.Scene3D.theta) || 0) * 0.6;
      gain.connect(pan);
      pan.connect(ctx.destination);
    } else {
      gain.connect(ctx.destination);
    }
    osc.start();
    osc.stop(ctx.currentTime + duration);
  },

  playBreakthrough() {
    [440, 554, 659, 880].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.25, 'triangle', 0.1), i * 90);
    });
  },

  playThunder() {
    this.playTone(95, 0.45, 'sawtooth', 0.14);
    setTimeout(() => this.playTone(65, 0.5, 'square', 0.12), 140);
    setTimeout(() => this.playTone(42, 0.8, 'sine', 0.16), 60);
  },

  // 2.0: Nhạc nền sáo trúc ngũ cung sinh bằng WebAudio, đổi theo địa điểm & nhịp nhanh khi vào trận
  SCALES: {
    thon:    [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50], // C5 ngũ cung sáng
    tongmon: [440.00, 493.88, 587.33, 659.25, 783.99, 880.00],  // A4 cổ tự trầm ấm
    linhson: [587.33, 659.25, 739.99, 880.00, 987.77, 1174.66], // D5 thanh sơn
    tientri: [493.88, 554.37, 659.25, 739.99, 880.00, 987.77],  // B4 tiên trì
    hukhong: [392.00, 440.00, 523.25, 587.33, 659.25, 783.99]   // G4 huyền bí
  },

  startBGM() {
    if (this.bgmTimer) return;
    const step = () => {
      const s = TuTien.State.data;
      const vol = s && s.custom && s.custom.bgmVol != null ? s.custom.bgmVol : 0.35;
      const inBattle = !!(TuTien.State.activeBattle && !TuTien.State.activeBattle.finished);
      const silent = TuTien.State.muted || document.hidden || vol <= 0.01;
      const delay = silent ? 1500 : (inBattle ? 260 : 620); // im lặng: giãn nhịp hẹn giờ để tiết kiệm CPU
      if (!TuTien.State.muted && !document.hidden && vol > 0.01 && this.ctx && this.ctx.state === 'running') {
        this.playFluteNote(s ? s.placeId : 'thon', vol, inBattle);
      }
      this.bgmTimer = setTimeout(step, delay);
    };
    this.bgmTimer = setTimeout(step, 400);
  },

  playFluteNote(placeId, vol, inBattle) {
    const ctx = this.ctx;
    if (!ctx) return;
    const scale = this.SCALES[placeId] || this.SCALES.thon;
    this.bgmStep = (this.bgmStep + 1) % 16;
    if (!inBattle && (this.bgmStep % 4 === 3) && Math.random() < 0.45) return; // khoảng lặng tự nhiên
    const pat = inBattle ? [0, 2, 4, 3, 5, 4, 2, 1] : [0, 2, 1, 4, 3, 2, 5, 3];
    const idx = pat[(this.bgmStep + Math.floor(Math.random() * 2)) % pat.length];
    const freq = scale[idx % scale.length] * (inBattle ? 1 : 0.998 + Math.random() * 0.004);
    const dur = inBattle ? 0.24 : 0.72;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filt = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = inBattle ? 'triangle' : 'sine';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now); // hòa âm nhẹ kiểu sáo trúc

    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(inBattle ? 2200 : 1450, now);

    const gMax = Math.min(0.12, 0.055 * vol);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gMax, now + (inBattle ? 0.03 : 0.12));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    const g2 = ctx.createGain();
    g2.gain.value = 0.18;
    osc.connect(filt);
    osc2.connect(g2);
    g2.connect(filt);
    filt.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + dur + 0.02);
    osc2.stop(now + dur + 0.02);
  }
};
