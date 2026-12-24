/* Thủy Mặc: hiệu ứng điện ảnh (mực loang, linh quang, dải lụa, đột phá) */
(() => {
  const S3 = TuTien.Scene3D, W = TuTien.World, TAU = Math.PI * 2, R = Math.random;
  if (!S3 || !W) return;
  const MODES = [
    ['Tiên Quang', 'saturate(1.12) contrast(1.07) brightness(1.03)', '255,214,130'],
    ['Thủy Mặc', 'grayscale(.88) contrast(1.18) sepia(.08)', '235,235,230'],
    ['Linh Lam', 'sepia(.55) hue-rotate(165deg) saturate(1.7) contrast(1.08)', '120,215,255'],
    ['Gốc', 'none', '255,230,180']];
  let mode = 0; try { mode = (+localStorage.getItem('tm_mode') || 0) % 4; } catch (e) {}
  let cv, g, btn, w = 0, h = 0, fx = [], rib = [[], []], last = null;
  const sprite = rgb => { const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c; };
  const glow = MODES.map(m => sprite(m[2])), mist = sprite('200,205,215');
  const P = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const motes = P(46, () => ({ x: R(), y: R(), s: 2 + R() * 6, v: .008 + R() * .03, p: R() * TAU }));
  const fog = P(7, i => ({ x: R(), y: .72 + R() * .3, s: .5 + R() * .5, v: (i % 2 ? 1 : -1) * (.006 + R() * .012) }));
  const chars = P(7, i => ({ c: '道天仙劍玄靈龍'[i], x: R(), y: R(), v: .006 + R() * .01, s: 14 + R() * 18 }));
  const flies = P(3, i => ({ p: R() * TAU, q: .25 + R() * .2, c: i ? '255,225,110' : '110,255,150' }));

  function mount(S) {
    const el = S.renderer.domElement, box = el.parentElement;
    el.style.filter = MODES[mode][1]; el.style.transition = 'filter .8s ease';
    if (cv && cv.parentElement === box) return;
    if (cv) { cv.remove(); btn.remove(); }
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    cv = document.createElement('canvas'); cv.className = 'tm-layer'; g = cv.getContext('2d');
    btn = document.createElement('button'); btn.className = 'tm-btn'; btn.textContent = '✦ ' + MODES[mode][0];
    btn.onclick = e => { e.stopPropagation(); mode = (mode + 1) % 4; btn.textContent = '✦ ' + MODES[mode][0];
      try { localStorage.setItem('tm_mode', mode); } catch (er) {} };
    el.after(cv, btn);
  }
  function dot(img, x, y, r, a) { g.globalAlpha = a; g.drawImage(img, x - r, y - r, r * 2, r * 2); }

  function ribbons(S, t, dt) {
    const p = S.pos, V = S._tmv || (S._tmv = new THREE.Vector3());
    const at = dy => { V.set(p.x, dy + (W.lift || 0), p.z).project(S.camera);
      return V.z < 1 ? { x: (V.x + 1) * w / 2, y: (1 - V.y) * h / 2 } : null; };
    const a = at(1.25), b = at(.25); if (!a || !b) return;
    const u = Math.min(Math.abs(b.y - a.y), h * .3);
    rib.forEach((r, j) => {
      const head = { x: a.x + (j ? 1 : -1) * u * .18, y: a.y };
      if (!r.length || Math.hypot(r[0].x - head.x, r[0].y - head.y) > u * 3) r.splice(0, 99, ...P(18, () => ({ ...head })));
      r[0] = head;
      const k = 1 - Math.exp(-dt * 22);
      for (let i = 1; i < r.length; i++) {
        const tx = r[i - 1].x + (j ? 1 : -1) * u * .035 + Math.sin(t * 3 - i * .55 + j * 2) * u * .03;
        const ty = r[i - 1].y + u * .025 + Math.cos(t * 2.4 - i * .5 + j) * u * .035;
        r[i].x += (tx - r[i].x) * k; r[i].y += (ty - r[i].y) * k;
      }
      g.lineCap = 'round'; g.strokeStyle = mode === 2 ? '#8fe4ff' : '#c4242f';
      for (let i = 1; i < r.length; i++) {
        const q = 1 - i / r.length; g.globalAlpha = q * .8; g.lineWidth = Math.max(.5, u * .07 * q * (.6 + .4 * Math.abs(Math.sin(t * 2 + i * .4))));
        g.beginPath(); g.moveTo(r[i - 1].x, r[i - 1].y); g.lineTo(r[i].x, r[i].y); g.stroke();
      }
    });
  }

  function burst(e, dt) {
    e.t += dt; const k = e.t / e.d, a = Math.sin(Math.PI * Math.min(k, 1)), cx = w / 2, cy = h * .4, m = Math.min(w, h), G = glow[mode];
    if (e.big) {
      dot(G, cx, cy, m * (.3 + k * .5), a * .9); g.strokeStyle = `rgb(${MODES[mode][2]})`;
      for (let i = 0; i < 26; i++) {
        const s = i * 2.4 + e.t * (1.2 + (i % 5) * .25), r = m * (.12 + (i % 9) * .04) * (.6 + k);
        g.globalAlpha = a * .55; g.lineWidth = 1 + i % 3; g.beginPath(); g.ellipse(cx, cy, r, r * .62, -.25, s, s + 1.4); g.stroke();
      }
    } else for (let i = 0; i < 18; i++) {
      const x = ((i * .618) % 1) * w * 1.3, y = ((k * 1.8 + i * .137) % 1) * h * 1.3 - h * .15;
      g.save(); g.translate(x - y * .35, y); g.rotate(.33); g.globalAlpha = a; g.drawImage(G, -3, -h * .13, 6, h * .26); g.restore();
    }
  }

  function draw(S, dt, t) {
    mount(S);
    const nw = cv.clientWidth, nh = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 1.5);
    if (nw !== w || nh !== h || cv.width !== Math.round(nw * d)) { w = nw; h = nh; cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    const low = TuTien.State.data?.custom?.quality === 'low';
    fog.forEach(f => { f.x = (f.x + f.v * dt + 1.4) % 1.4; g.globalAlpha = .16; g.drawImage(mist, (f.x - .4) * w, f.y * h - f.s * h * .15, f.s * w, f.s * h * .3); });
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { g.save(); g.translate(w * .72, -h * .1); g.rotate(.25 + i * .24 + Math.sin(t * .2 + i) * .05);
      g.globalAlpha = .07 + .03 * Math.sin(t * .7 + i * 2); g.drawImage(glow[mode], -w * .07, -h * .2, w * .14, h * 1.5); g.restore(); }
    motes.slice(0, low ? 18 : 46).forEach(o => { o.y = (o.y - o.v * dt + 1) % 1;
      dot(glow[mode], (o.x + Math.sin(t * .5 + o.p) * .02) * w, o.y * h, o.s, .35 + .35 * Math.sin(t * 2 + o.p)); });
    if (!low) flies.forEach(f => { const x = w * (.5 + .42 * Math.sin(t * f.q + f.p)), y = h * (.45 + .25 * Math.sin(t * f.q * 1.7 + f.p * 2)), flap = Math.abs(Math.sin(t * 11 + f.p));
      g.globalAlpha = .9; g.fillStyle = `rgb(${f.c})`; [-1, 1].forEach(s => { g.beginPath(); g.ellipse(x + s * 4 * flap, y, 4.5 * flap + .5, 3, s * .5, 0, TAU); g.fill(); }); });
    fx = fx.filter(e => e.t < e.d); fx.forEach(e => burst(e, dt));
    g.globalCompositeOperation = 'source-over';
    if (mode !== 3) chars.forEach(c => { c.y = (c.y + c.v * dt) % 1; g.globalAlpha = .2 * Math.sin(Math.PI * c.y); g.fillStyle = '#f4efe2'; g.font = `${c.s}px serif`; g.fillText(c.c, c.x * w, c.y * h); });
    ribbons(S, t, dt);
    g.globalAlpha = 1;
  }

  const up = W.update;
  W.update = function (S, dt, t) { up.apply(this, arguments); if (S.renderer && dt > 0) try { draw(S, dt, t); } catch (e) { if (!last) console.warn(last = e); } };

  // Camera quay/zoom mượt, không phụ thuộc FPS
  const cam = S3.updateCameraPos; let c = null, then = 0;
  S3.updateCameraPos = function (dt) {
    const real = [this.theta, this.phi, this.radius], now = performance.now(), k = 1 - Math.exp(-Math.min((now - then) / 1000, .1) * 11); then = now;
    if (!c || !dt) c = real.slice();
    c[0] += Math.atan2(Math.sin(real[0] - c[0]), Math.cos(real[0] - c[0])) * k; c[1] += (real[1] - c[1]) * k; c[2] += (real[2] - c[2]) * k;
    [this.theta, this.phi, this.radius] = c;
    try { cam.call(this, dt); } finally { [this.theta, this.phi, this.radius] = real; }
  };
  const hook = (o, name, d, big) => { const f = o && o[name]; if (f) o[name] = function () { fx.push({ t: 0, d, big }); return f.apply(this, arguments); }; };
  hook(TuTien.Cultivation, 'breakthrough', 4, true);
  hook(TuTien.Combat, 'useSkill', 1.3, false);
})();
