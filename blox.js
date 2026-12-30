/* Bố cục kiểu Blox Fruits: điểm chỉ số, menu cạnh, ô nhanh 1-9, chế độ mượt */
(() => {
  const T = TuTien, S = () => T.State.data;
  const P = () => S().custom.blox || (S().custom.blox = { atk: 0, def: 0, mp: 0, spd: 0, fast: false });
  const NAMES = { atk: 'Công Kích', def: 'Phòng Ngự', mp: 'Linh Lực', spd: 'Thân Pháp' };
  const free = () => Math.max(0, ((S().realmIdx || 0) + 1) * 3 - Object.keys(NAMES).reduce((a, k) => a + P()[k], 0));
  const orig = T.Stats.getDerived;
  T.Stats.getDerived = function (...a) {
    const o = orig.apply(this, a), p = P(), up = (v, n) => Math.round(v * (1 + 0.03 * n));
    return { ...o, atk: up(o.atk, p.atk), def: up(o.def, p.def), maxHp: up(o.maxHp, p.def), maxMp: up(o.maxMp, p.mp), spd: up(o.spd, p.spd) };
  };
  const applyFast = () => {
    const c = S().custom, sc = T.Scene3D;
    if (P().fast) { c.quality = 'low'; c.autoQuality = false; if (T.Fx4D && T.Fx4D.on) { T.Fx4D.on = false; T.Fx4D.applyOn(); } }
    if (sc && sc.setQuality) sc.setQuality();
  };
  addEventListener('load', () => {
    const wrap = document.getElementById('stage-wrap'), bars = document.querySelector('header .grid');
    if (!wrap) return;
    if (bars) { bars.classList.add('bx-bars'); wrap.after(bars); }
    const btn = document.createElement('button'), box = document.createElement('div');
    btn.className = 'bx-menu'; btn.textContent = '☰ Menu'; box.className = 'bx-panel'; box.hidden = true;
    wrap.append(btn); document.body.append(box);
    const draw = () => {
      box.innerHTML = `<b>Chỉ số · còn ${free()} điểm</b>` +
        Object.entries(NAMES).map(([k, n]) => `<div><span>${n}: ${P()[k]} (+${P()[k] * 3}%)</span><button data-k="${k}" data-n="1">+1</button><button data-k="${k}" data-n="999">Tối đa</button></div>`).join('') +
        `<div><span>Tẩy điểm</span><button data-a="reset">Đặt lại</button></div><b>Cài đặt</b><div><span>Chế độ mượt (Fast Mode)</span><button data-a="fast">${P().fast ? 'Bật' : 'Tắt'}</button></div><button data-a="close">Đóng</button>`;
    };
    btn.onclick = () => { box.hidden = !box.hidden; draw(); };
    box.onclick = e => {
      const d = e.target.dataset; if (!d) return;
      if (d.k) P()[d.k] += Math.min(+d.n, free());
      if (d.a === 'reset') Object.keys(NAMES).forEach(k => P()[k] = 0);
      if (d.a === 'fast') { P().fast = !P().fast; if (!P().fast) { S().custom.quality = 'mid'; S().custom.autoQuality = true; } applyFast(); }
      if (d.a === 'close') box.hidden = true;
      T.State.save(); draw();
    };
    addEventListener('keydown', e => {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || !/^[1-9]$/.test(e.key)) return;
      const b = [...document.querySelectorAll('#quick-dock .qd-btn:not([hidden]):not(.qd-toggle)')][e.key - 1]; if (b) b.click();
    });
    if (window.IntersectionObserver) new IntersectionObserver(([x]) => { if (T.Scene3D) T.Scene3D._off = !x.isIntersecting; }).observe(wrap);
    applyFast();
  });
})();
