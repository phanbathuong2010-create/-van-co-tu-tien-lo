/* v18: đồ hoạ chân thực — ảnh nền có chiều sâu (parallax), tia sáng, sương, hạt khí quyển, ánh sáng 3D khớp màu ảnh */
(function () {
  'use strict';
  const T = window.TuTien, V = window.THREE;
  if (!T || !V || !T.World || typeof PHOTO2 === 'undefined') return;
  const W = T.World, F = T.Fx4D, KEY = 'vanco_tutien_hd18', R = Math.random;
  const SETS = { thon: ['tunnel', 'rice', 'grass'], tongmon: ['karst', 'swiss', 'sea'], linhson: ['fall', 'stream', 'lake'], tientri: ['glint', 'pier', 'lake'], hukhong: ['sea', 'glint'] };
  const GRADE = { hukhong: 'brightness(.64) saturate(1.25) hue-rotate(38deg) ', tientri: 'hue-rotate(-8deg) ' };
  const EXTRA = { hukhong: ['firefly', '201,162,255'], tientri: ['firefly', '255,226,138'] };
  const NAMES = ['Hiệu ứng: Tắt', 'Hiệu ứng: Vừa', 'Hiệu ứng: Cao'];
  const BASE = { petal: 22, pollen: 36, firefly: 12, glint: 20, spray: 12, mist: 5 };
  const old = W._applySky, pick = {}, SP = {}, P = [];
  let level = 2, S, box, back, rays, dim, cvs, ctx, vig, lv, shown, tags = new Set(), pc = null, imgs = [];
  let cw = 0, ch = 0, dpr = 1, raf = 0, dead = false, tPrev = 0, tint = null;
  try { const v = localStorage.getItem(KEY); if (v !== null && +v >= 0 && +v <= 2) level = +v; } catch (_) {}

  const place = () => W._place || 'thon';
  const list = () => (SETS[place()] || SETS.thon).map(k => PHOTO2[k]).concat(typeof PHOTOS !== 'undefined' ? (PHOTOS[place()] || []) : []);
  const cur = () => { const l = list(); return l[(pick[place()] || 0) % l.length]; };
  const el = (t, c, p) => { const e = document.createElement(t); e.className = c; if (p) p.appendChild(e); return e; };
  const rgb = h => { h = String(h).replace('#', ''); const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].join(','); };
  const spr = c => SP[c] || (SP[c] = (() => {
    const k = document.createElement('canvas'); k.width = k.height = 64;
    const g = k.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, `rgba(${c},1)`); r.addColorStop(.3, `rgba(${c},.4)`); r.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return k;
  })());
  const scale = () => { const q = S.pixelCap ? S.pixelCap() : 1; return (level === 2 ? 1 : .5) * (q > 1.5 ? 1 : q > 1 ? .8 : .6) * (S._lowBat ? .4 : 1); };
  const target = k => tags.has(k) ? Math.round(BASE[k] * scale()) : 0;

  // Toạ độ trên ảnh (0..1) -> px trong khung, theo cover + lề 7% của lớp ảnh
  function map(p, fx, fy) {
    const lw = cw * 1.14, lh = ch * 1.14, ar = p.ar || .56, H = Math.max(lw / ar, lh), Wd = H * ar;
    return [-.07 * cw + (lw - Wd) / 2 + fx * Wd, -.07 * ch + (lh - H) * (p.y == null ? 50 : p.y) / 100 + fy * H];
  }

  function spawn(k, warm) {
    const p = shown, s = ch / 300, col = p.col || ['#ffffff'];
    const o = { k, x: R() * cw, y: R() * ch, vx: 0, vy: 0, s: 1, r: R() * 6, vr: R() * 3 - 1.5, l: 0, m: 5, ph: R() * 6.28, c: '255,242,190' };
    if (k === 'petal') { o.y = warm ? R() * ch : -10; o.vy = (18 + R() * 22) * s; o.vx = (R() * 16 - 8) * s; o.s = (3 + R() * 3.5) * s; o.m = 99; o.c = col[(R() * col.length) | 0]; }
    else if (k === 'pollen') { o.y = ch * (.25 + .75 * R()); o.vy = -(3 + R() * 8) * s; o.vx = (2 + R() * 7) * s; o.s = (1 + R() * 2) * s; o.m = 6 + R() * 7; o.c = rgb(col[0]); }
    else if (k === 'firefly') { o.y = ch * (.3 + .6 * R()); o.vy = (R() * 8 - 4) * s; o.vx = (R() * 10 - 5) * s; o.s = (3 + R() * 3) * s; o.m = 7 + R() * 8; o.c = pc || '220,255,140'; }
    else if (k === 'glint') { const w = p.water || [.6, 1], a = map(p, .5, w[0])[1], b = map(p, .5, w[1])[1]; o.y = Math.max(ch * .3, Math.min(ch * .62, a + R() * (b - a))); o.x = cw * (.1 + .8 * R()); o.s = (5 + R() * 8) * s; o.m = .7 + R() * 1.2; o.c = '255,250,235'; }
    else if (k === 'spray') { const f = map(p, p.fall ? p.fall[0] : .5, p.fall ? p.fall[1] : .6); o.x = f[0] + (R() * 40 - 20) * s; o.y = Math.min(f[1], ch * .66); o.vy = -(6 + R() * 10) * s; o.vx = (R() * 10 - 5) * s; o.s = (14 + R() * 16) * s; o.m = 2.5 + R() * 2; o.c = '235,245,255'; }
    else { o.x = R() * cw * 1.2 - cw * .1; o.y = ch * (.38 + .28 * R()); o.vx = (3 + R() * 6) * s * (R() < .5 ? -1 : 1); o.s = cw * (.35 + .3 * R()); o.m = 22 + R() * 16; o.c = '235,240,246'; }
    return o;
  }

  function dress(p) {
    const ex = EXTRA[place()] || [];
    tags = new Set(((p.fx || 'mist,pollen') + (ex[0] ? ',' + ex[0] : '')).split(',')); pc = ex[1] || null;
    if (p.sun && level) {
      const [x, y] = map(p, p.sun[0], p.sun[1]), c = p.ray || '255,236,190';
      rays.style.display = 'block';
      rays.style.background = `radial-gradient(circle at ${x}px ${y}px,rgba(${c},.5),rgba(${c},.16) 16%,transparent 46%),repeating-conic-gradient(from var(--hd-a,0deg) at ${x}px ${y}px,rgba(${c},0) 0 5deg,rgba(${c},.2) 7.5deg,rgba(${c},0) 10deg 14deg)`;
      rays.style.webkitMaskImage = rays.style.maskImage = `radial-gradient(circle at ${x}px ${y}px,#000 0,rgba(0,0,0,.55) 35%,transparent 80%)`;
    } else rays.style.display = 'none';
    lv = null;
    if (tags.has('leaves') && level) { // lá cây mờ ở tiền cảnh tạo chiều sâu
      lv = document.createElement('canvas'); lv.width = cw; lv.height = ch;
      const g = lv.getContext('2d'), gs = ['14,58,28', '31,106,46', '58,143,58'];
      for (let i = 0; i < 16; i++) {
        const x = i % 2 ? R() * cw * .28 : cw - R() * cw * .28, y = R() * ch * .3 - ch * .04, rad = ch * (.1 + R() * .13), c = gs[i % 3];
        const r = g.createRadialGradient(x, y, 0, x, y, rad);
        r.addColorStop(0, `rgba(${c},.8)`); r.addColorStop(.6, `rgba(${c},.45)`); r.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = r; g.save(); g.translate(x, y); g.rotate(R() * 3); g.scale(1, .45); g.translate(-x, -y); g.beginPath(); g.arc(x, y, rad, 0, 6.283); g.fill(); g.restore();
      }
    }
    tint = p.key ? { k: new V.Color(p.key), a: new V.Color(p.amb || 0x6f8fb0) } : null;
    if (W.theme && W.theme.fog && p.fog != null) W.theme.fog.set(p.fog);
    back.style.setProperty('--hd-floor', '#' + ((p.floor || 0) >>> 0).toString(16).padStart(6, '0'));
    P.length = 0;
    if (level) for (const k in BASE) for (let i = 0, n = target(k) * .7; i < n; i++) { const o = spawn(k, true); o.l = R() * o.m * .8; P.push(o); }
  }

  function show(p) {
    const first = !shown; shown = p;
    const n = el('div', 'hd-img'); back.insertBefore(n, rays);
    n.style.cssText = `background-image:url(${p.src});background-position:50% ${p.y == null ? 50 : p.y}%;opacity:${first ? 1 : 0};filter:${GRADE[place()] || ''}saturate(1.12) contrast(1.05)`;
    const olds = imgs.slice(); imgs.push(n);
    if (!first) requestAnimationFrame(() => requestAnimationFrame(() => { n.style.opacity = 1; }));
    setTimeout(() => olds.forEach(o => { o.remove(); const i = imgs.indexOf(o); if (i >= 0) imgs.splice(i, 1); }), 1100);
    dress(p);
  }

  function fit() {
    cw = box.clientWidth || 360; ch = box.clientHeight || 300; dpr = Math.min(2, window.devicePixelRatio || 1);
    cvs.width = cw * dpr; cvs.height = ch * dpr;
    if (shown) dress(shown);
  }

  function build() {
    [back, cvs, vig].forEach(e => e && e.remove());
    box = S.container; imgs = []; shown = null;
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    box.style.overflow = 'hidden'; box.style.isolation = 'isolate';
    if (!document.getElementById('hd18-css')) {
      const s = document.createElement('style'); s.id = 'hd18-css';
      s.textContent = '.hd-back{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none;background:#02040f}.hd-back:after{content:"";position:absolute;inset:0;background:linear-gradient(to top,var(--hd-floor,#0b1220),transparent 36%);opacity:.75}' +
        '.hd-img{position:absolute;inset:-7%;background-size:cover;background-repeat:no-repeat;transition:opacity 1s;will-change:transform,opacity}' +
        '.hd-rays{position:absolute;inset:0;mix-blend-mode:screen;will-change:transform;animation:hd-sway 13s ease-in-out infinite alternate}.hd-dim{position:absolute;inset:0;z-index:1;background:#02040f;opacity:0}' +
        '.hd-fx,.hd-vig{position:absolute;left:0;top:0;width:100%;height:100%;z-index:0;pointer-events:none}' +
        '.hd-vig{background:radial-gradient(125% 95% at 50% 42%,transparent 58%,rgba(2,4,15,.5)),linear-gradient(to bottom,rgba(2,4,15,.18),transparent 22%)}' +
        '@property --hd-a{syntax:"<angle>";inherits:true;initial-value:0deg}@keyframes hd-sway{from{--hd-a:-5deg;opacity:.6}to{--hd-a:6deg;opacity:1}}';
      document.head.appendChild(s);
    }
    back = el('div', 'hd-back'); rays = el('div', 'hd-rays', back); dim = el('div', 'hd-dim', back);
    box.insertBefore(back, box.firstChild);
    cvs = el('canvas', 'hd-fx', box); ctx = cvs.getContext('2d'); vig = el('div', 'hd-vig', box);
    fit();
  }

  function hide() { tint = null; [back, cvs, vig].forEach(e => { if (e) e.style.display = 'none'; }); }
  function unhide() { [back, cvs, vig].forEach(e => { if (e) e.style.display = ''; }); cvs.style.display = level ? '' : 'none'; }

  function draw(t, dt, dx, dy) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cw, ch);
    if (lv) { ctx.globalAlpha = .9; ctx.drawImage(lv, Math.sin(t * .45) * 3 + dx * 1.8, Math.cos(t * .37) * 2 + dy * 1.8); }
    const cnt = {};
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.l += dt;
      if (p.l > p.m || p.y > ch + 30 || p.y < -60) { P.splice(i, 1); continue; }
      cnt[p.k] = (cnt[p.k] || 0) + 1;
      const e = Math.sin(Math.PI * Math.min(1, p.l / p.m));
      if (p.k === 'petal') {
        p.x += (p.vx + Math.sin(t * 1.3 + p.ph) * 14) * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = .9 * Math.min(1, p.l * 2);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, .45 + .55 * Math.abs(Math.sin(p.r * 1.7)));
        ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * .6, 0, 0, 6.283); ctx.fill(); ctx.restore();
        continue;
      }
      let x = p.x, y = p.y, a = e;
      if (p.k === 'pollen') { p.x += (p.vx + Math.sin(t * .6 + p.ph) * 5) * dt; p.y += (p.vy + Math.cos(t * .5 + p.ph) * 4) * dt; a = e * (.45 + .55 * Math.sin(t * 2.2 + p.ph)); }
      else if (p.k === 'firefly') { p.x += (p.vx + Math.sin(t * .6 + p.ph) * 6) * dt; p.y += (p.vy + Math.cos(t * .5 + p.ph) * 5) * dt; a = e * (.3 + .7 * Math.abs(Math.sin(t * 1.4 + p.ph))); }
      else if (p.k === 'glint') { x += dx * .9; y += dy * .9; a = e * e; }
      else if (p.k === 'spray') { p.x += p.vx * dt; p.y += p.vy * dt; p.s += dt * 5; x = p.x + dx * .9; y = p.y + dy * .9; a = e * .16; }
      else { p.x += p.vx * dt; a = e * .09; }
      ctx.globalCompositeOperation = (p.k === 'pollen' || p.k === 'firefly' || p.k === 'glint') ? 'lighter' : 'source-over';
      ctx.globalAlpha = Math.max(0, Math.min(1, a));
      if (p.k === 'mist') ctx.drawImage(spr(p.c), p.x - p.s, p.y - p.s * .22, p.s * 2, p.s * .44);
      else ctx.drawImage(spr(p.c), x - p.s, y - p.s, p.s * 2, p.s * 2);
      if (p.k === 'glint' && a > .15) { // tia lấp lánh bốn cánh trên mặt nước
        ctx.strokeStyle = `rgba(${p.c},.9)`; ctx.lineWidth = 1; ctx.beginPath();
        ctx.moveTo(x - p.s * 1.6, y); ctx.lineTo(x + p.s * 1.6, y); ctx.moveTo(x, y - p.s * 1.6); ctx.lineTo(x, y + p.s * 1.6); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    for (const k in BASE) { const n = target(k); if ((cnt[k] || 0) < n && R() < dt * n * .35 + .02) P.push(spawn(k)); }
  }

  function step(t) {
    const dt = Math.min(.05, t - tPrev || .016); tPrev = t;
    if (!S.renderer || !box.isConnected || !level) return;
    if (box.clientWidth !== cw || box.clientHeight !== ch) fit();
    const th = S.theta || 0, ph = S.phi || 1.4;
    const dx = -Math.sin(th) * cw * .045 + Math.sin(t * .07) * cw * .006, dy = (ph - 1.4) * ch * .07;
    const tr = `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0)`;
    imgs.forEach(i => { i.style.transform = tr; }); rays.style.transform = tr;
    draw(t, dt, dx, dy);
  }
  const frame = ms => {
    raf = requestAnimationFrame(frame);
    if (dead || document.hidden || !back || back.style.display === 'none') return;
    try { step(ms / 1000); } catch (e) { dead = true; hide(); try { old.call(W); } catch (_) {} }
  };

  W._applySky = function () {
    const s = this.S;
    try {
      if (dead || !s || !s.container || !s.renderer || this.instance) { hide(); return old.call(this); }
      S = s;
      if (box !== s.container || !back || !back.isConnected) build();
      unhide();
      const p = cur(); if (p !== shown) show(p);
      dim.style.opacity = Math.min(.85, Math.max(0, this._alt || 0) * .85);
      if (!raf) raf = requestAnimationFrame(frame);
    } catch (e) { dead = true; hide(); return old.call(this); }
  };

  // Gắn nút: "Đổi cảnh" dùng danh sách mới, thêm nút mức hiệu ứng (Tắt / Vừa / Cao) cho máy yếu
  let tries = 0;
  const ui = setInterval(() => {
    if (++tries > 100) clearInterval(ui);
    const wrap = document.querySelector('#stage-wrap .stage-tag');
    const sw = wrap && [...wrap.querySelectorAll('button')].find(b => b.textContent === 'Đổi cảnh');
    if (!sw) { if (W.S && W.S.renderer && !back) W._applySky(); return; }
    clearInterval(ui);
    sw.onclick = () => { pick[place()] = (pick[place()] || 0) + 1; W._applySky(); };
    const b = el('button', ''); b.style.cssText = sw.style.cssText; b.style.marginLeft = '4px'; b.textContent = NAMES[level];
    b.onclick = () => {
      level = (level + 1) % 3; try { localStorage.setItem(KEY, level); } catch (_) {}
      b.textContent = NAMES[level];
      if (!level) { imgs.forEach(i => { i.style.transform = ''; }); rays.style.transform = ''; }
      if (cvs) { cvs.style.display = level ? '' : 'none'; if (!level) ctx.clearRect(0, 0, cvs.width, cvs.height); }
      if (shown) dress(shown);
    };
    sw.parentNode.insertBefore(b, sw.nextSibling); W._applySky();
  }, 400);

  // Ánh sáng 3D (đèn chính + đèn nền) ngả theo màu của ảnh đang hiển thị
  if (F && F.pre) {
    const pre = F.pre;
    F.pre = function (S1) {
      pre.apply(this, arguments);
      try {
        const b = F.amb && (F.amb._hd || (F.amb._hd = F.amb.color.clone()));
        if (!tint || !F.on || !F.ready || S1 !== S) { if (b && F.amb.color !== b) F.amb.color.copy(b); return; }
        if (F.key) F.key.color.lerp(tint.k, .3);
        if (b) F.amb.color.copy(b).lerp(tint.a, .3);
      } catch (_) {}
    };
  }
})();
