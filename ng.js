/* Giao diện ngang kiểu Blox Fruits: chỉ hiện thứ đang cần; thêm ánh sáng và hiệu ứng */
(() => {
  const T = TuTien, W = T.World, Sc = T.Scene3D, A = T.Action, S = () => T.State.data, B = document.body, parts = [];
  let hp, mp, info, lit, menu, hi = true, wait = 0, hitAt = -1e4;
  const CSS = `.ng-bars,.ng-info,.ng-menu,.ng-top,.ng-rot{display:none}.ng-hot,.ng-act,.ng-skills{display:contents}
body.ng{overflow:hidden}body.ng .app-shell{max-width:none!important;transform:none!important}
body.ng #stage-wrap{position:fixed!important;inset:0;z-index:25;margin:0;padding:0;background:#000}
body.ng #stage-3d{width:100%!important;height:100%!important;max-height:none!important;border:0;border-radius:0}
body.ng .ac-pad{display:contents}
body.ng .ng-hot{display:flex;position:absolute;left:50%;transform:translateX(-50%);bottom:4px;gap:4px;z-index:7}
body.ng .ng-hot button{width:50px;height:50px;border-radius:4px;background:#0009;border:2px solid #555;color:#fff;font-size:9px}
body.ng .ng-hot button:before{content:attr(data-i);display:block;font-size:18px}
body.ng .ng-hot button.on{border-color:#38bdf8;background:#0c4a6ecc}
body.ng .ng-bars{display:flex;gap:6px;position:absolute;left:50%;transform:translateX(-50%);bottom:58px;z-index:6;pointer-events:none}
.ng-bars div{position:relative;width:132px;height:17px;background:#000a}
.ng-bars i{position:absolute;inset:0;right:auto;background:#22c55e}.ng-bars .ng-mp i{background:#0ea5e9}
.ng-bars span{position:relative;display:block;text-align:center;color:#fff;font:11px/17px sans-serif;text-shadow:0 1px 2px #000}
body.ng .ng-act{display:block;position:absolute;right:170px;bottom:10px;width:112px;height:112px;z-index:7}
body.ng .ng-act button{position:absolute;width:44px;height:44px;border-radius:50%;background:#0008;border:2px solid #fff5;color:#fff;font-size:10px}
body.ng .ng-act .ng-j{right:0;bottom:0;width:62px;height:62px;font-size:12px;border-color:#fbbf24}
body.ng .ng-act .ng-dash{left:0;bottom:0}body.ng .ng-act .ng-jump{right:8px;top:0}body.ng .ng-act .ng-tab{left:0;top:10px}
body.ng .ng-skills{display:flex;flex-direction:column;gap:4px;position:absolute;right:6px;bottom:6px;width:156px;z-index:7}
body.ng .ng-skills button{height:32px;border:0;border-bottom:1px solid #fff6;border-radius:3px;background:#0008;color:#fff;font:bold 12px sans-serif;text-align:left;padding:0 8px}
body.ng .ng-skills button[data-key]:after{content:'[' attr(data-key) ']';float:right;color:#cbd5e1}
body.ng .st-box{top:44px}
body.ng .ng-top{display:flex;gap:4px;position:absolute;left:6px;top:6px;z-index:9}
.ng-top button{min-width:34px;height:32px;border-radius:16px;background:#0009;color:#fff;border:0;font-size:12px}
body.ng .ng-menu{display:block;position:absolute;left:6px;bottom:24px;z-index:9;background:#fde047;color:#000;font:bold 13px sans-serif;padding:2px 18px;border:0}
body.ng .ng-info{display:block;position:absolute;left:6px;bottom:3px;z-index:6;color:#fff;font:bold 12px sans-serif;text-shadow:0 1px 3px #000;pointer-events:none}
body.ng .joy{left:24px!important;bottom:56px!important;top:auto!important}
body.ng:not(.ng-fight) :is(.ng-skills,.ng-j,.ng-tab){display:none!important}
body.ng:not(.ng-more) :is(#stage-controls,#quick-dock,.stage-tag,.bx-menu,.fx4d-bar,.photo-bar,.tm-btn,.st-box button:nth-child(n+2)){display:none!important}
body.ng.ng-clean :is(.ng-hot,.ng-bars,.ng-act,.ng-skills,.st-box,.ng-info,.ng-menu,.ac-info,.minimap){display:none!important}
body.ng:not(.ng-open) #bottom-nav{display:none}
body.ng.ng-open #main-content{position:fixed;top:0;right:0;bottom:46px;width:min(460px,68vw);z-index:28;background:#070a1ff5}
body.ng.ng-open #bottom-nav{z-index:29;left:auto;right:0;transform:none;width:min(460px,68vw)}
body.ng.ng-open :is(.ng-skills,.ng-act){display:none!important}
@media (orientation:portrait){body.ng .ng-rot{display:flex;position:fixed;inset:0;z-index:99;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#070a1f;color:#fde68a}}
.ng-rot button{padding:10px 24px;border-radius:10px;border:1px solid #fbbf24;color:#fde68a}`;
  const el = (tag, cls, parent, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; parent.append(e); return e; };
  const tap = (e, fn) => e.onpointerdown = ev => { ev.preventDefault(); ev.stopPropagation(); fn(); };
  const resize = () => setTimeout(() => dispatchEvent(new Event('resize')), 80);
  const landscape = async () => { try { await document.documentElement.requestFullscreen(); } catch (e) {} try { await screen.orientation.lock('landscape'); } catch (e) {} resize(); };
  const drawer = on => { B.classList.toggle('ng-open', on); if (menu) menu.textContent = on ? 'Đóng' : 'Menu'; };
  const gfx = () => {
    const r = Sc.renderer; if (!r) return;
    r.setPixelRatio(Math.min(devicePixelRatio || 1, hi ? 2 : 1)); r.domElement.style.filter = hi ? 'saturate(1.14) contrast(1.06)' : '';
    if (lit) lit.visible = hi; resize();
  };
  const spark = m => {
    const n = 28, pos = new Float32Array(n * 3), vel = [];
    for (let i = 0; i < n; i++) { pos.set([m.x, 1, m.z], i * 3); const a = Math.random() * 6.283, v = 2 + Math.random() * 4; vel.push([Math.cos(a) * v, 1 + Math.random() * 5, Math.sin(a) * v]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ color: A.SK[1][7], size: .24, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    p.frustumCulled = false; Sc.scene.add(p); parts.push({ p, vel, life: .5 });
  };
  const hit = A.hit;
  A.hit = (m, d) => {
    hitAt = performance.now();
    if (hi) { spark(m); document.getElementById('stage-3d').animate([{ transform: 'translate(3px,-2px)' }, { transform: 'none' }], 110); }
    hit(m, d);
  };

  const update = W.update;
  W.update = function (sc, dt, t) {
    update.call(this, sc, dt, t);
    if (!lit) { lit = new THREE.DirectionalLight(0x9db8ff, .55); lit.position.set(-6, 8, -10); sc.scene.add(lit); gfx(); }
    for (let i = parts.length; i--;) {
      const o = parts[i], a = o.p.geometry.attributes.position; o.life -= dt;
      o.vel.forEach((v, j) => { v[1] -= 12 * dt; a.setXYZ(j, a.getX(j) + v[0] * dt, a.getY(j) + v[1] * dt, a.getZ(j) + v[2] * dt); });
      a.needsUpdate = true; o.p.material.opacity = Math.max(0, o.life * 2);
      if (o.life <= 0) { sc.scene.remove(o.p); o.p.geometry.dispose(); o.p.material.dispose(); parts.splice(i, 1); }
    }
    if ((wait -= dt) > 0 || !hp) return;
    wait = .2;
    const s = S(), st = T.Stats.getDerived();
    const bar = (b, name, v, max) => { b.firstChild.style.width = Math.max(0, Math.min(100, v / max * 100)) + '%'; b.lastChild.textContent = `${name} ${Math.round(v)}/${Math.round(max)}`; };
    bar(hp, 'Máu', s.hp, st.maxHp); bar(mp, 'Linh lực', s.mp, st.maxMp);
    info.textContent = `${document.getElementById('stage-realm')?.textContent || ''} · 💎 ${Math.floor(s.stones).toLocaleString('vi-VN')}`;
    B.classList.toggle('ng-fight', performance.now() - hitAt < 4000 || this.mon.some(m => !m.dead && !(m.off > 0) && !m.gone && Math.hypot(m.x - sc.pos.x, m.z - sc.pos.z) < 14));
  };

  addEventListener('load', () => {
    const wrap = document.getElementById('stage-wrap'), pad = wrap && wrap.querySelector('.ac-pad'), box = wrap && wrap.querySelector('.st-box');
    if (!pad || !box) return;
    el('style', '', document.head, CSS);
    const b = [...pad.children], hot = el('div', 'ng-hot', pad), act = el('div', 'ng-act', pad), sk = el('div', 'ng-skills', pad);
    const icon = { quyen: '👊', kiem: '🗡️', bao: '🔮', qua: '🍑' };
    b.slice(0, 4).forEach(x => { x.dataset.i = icon[x.dataset.k]; hot.append(x); });
    [['ng-tab', 6], ['ng-jump', 5], ['ng-dash', 4], ['ng-j', 12]].forEach(([c, i]) => { b[i].className = c; act.append(b[i]); });
    sk.append(box.children[1]);
    b.slice(8, 12).forEach((x, i) => { x.dataset.key = 'ZXCV'[i]; sk.append(x); });
    b[7].remove();
    const bars = el('div', 'ng-bars', wrap);
    hp = el('div', 'ng-hp', bars, '<i></i><span></span>'); mp = el('div', 'ng-mp', bars, '<i></i><span></span>');
    info = el('div', 'ng-info', wrap);
    menu = el('button', 'ng-menu', wrap, 'Menu');
    tap(menu, () => drawer(!B.classList.contains('ng-open')));
    const top = el('div', 'ng-top', wrap);
    tap(el('button', '', top, '👁'), () => B.classList.toggle('ng-clean'));
    tap(el('button', '', top, '⋯'), () => B.classList.toggle('ng-more'));
    const q = el('button', '', top, 'Đẹp');
    tap(q, () => { hi = !hi; q.textContent = hi ? 'Đẹp' : 'Mượt'; gfx(); });
    el('button', '', top, '⛶').onclick = landscape;
    const rot = el('div', 'ng-rot', B, '<p>Xoay ngang điện thoại để chơi</p>');
    el('button', '', rot, 'Xoay ngang').onclick = landscape;
    el('button', '', rot, 'Chơi dọc').onclick = () => { B.classList.remove('ng'); rot.remove(); resize(); };
    B.classList.add('ng'); resize();
    setTimeout(() => ['switchTab', 'setTab', 'showTab', 'openTab'].forEach(k => {
      const f = T.UI[k];
      if (f) T.UI[k] = function (...a) { drawer(true); return f.apply(this, a); };
    }), 800);
  });
})();
