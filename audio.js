window.TuTien = window.TuTien || {};

TuTien.Audio = {
  ctx: null,

  ensure() {
    if (TuTien.State.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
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
    gain.connect(ctx.destination);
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
  }
};
