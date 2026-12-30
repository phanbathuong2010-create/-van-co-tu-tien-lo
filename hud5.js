/* v35: một nút ⚙ bật/tắt, tự ẩn, góc nhìn rộng, tự giữ mượt */
addEventListener('load', () => {
  const T = TuTien, Sc = T.Scene3D, W = T.World, B = document.body;
  const wrap = document.getElementById('stage-wrap'), top = wrap && wrap.querySelector('.ng-top'), bars = wrap && wrap.querySelector('.ng-bars');
  if (!top || !bars) return;
  const o = { map: 1, quest: 0, dock: 0, cam: 0, auto: 1, wide: 1, hq: 1 };
  try { Object.assign(o, JSON.parse(localStorage.getItem('vc-hud'))); } catch (e) {}
  const ITEMS = { map: 'Bản đồ nhỏ', quest: 'Nhiệm vụ', dock: 'Nút tu luyện', cam: 'Nút camera', auto: 'Tự ẩn khi rảnh', wide: 'Góc nhìn rộng', hq: 'Đồ họa đẹp' };
  const mk = (tag, cls, parent, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text || ''; parent.append(e); return e; };
  mk('style', '', document.head, `
body.ng .ng-top button:not(.h5-g){display:none}
.h5-p{position:absolute;left:6px;top:44px;z-index:30;display:grid;grid-template-columns:1fr 1fr;gap:5px;width:290px;max-height:80%;overflow:auto;padding:8px;background:#071420f2;border:1px solid #5eead4;border-radius:10px}
.h5-p[hidden]{display:none}.h5-p button{min-height:36px;border-radius:7px;border:1px solid #334155;background:#14212e;color:#cbd5e1;font-size:12px}
.h5-p button.on{background:#0f5c54;border-color:#5eead4;color:#fff}
.h5-v{position:absolute;inset:0;pointer-events:none;z-index:1;background:radial-gradient(ellipse at 50% 45%,#0000 58%,#02060c8c)}
body.ng:not(.h5-map) .minimap{display:none!important}
body.ng:not(.h5-quest):not(.h5-claim) .st-box{display:none!important}
body.ng.h5-cam #stage-controls{display:flex!important}
body.ng.h5-dock #quick-dock{display:flex!important;position:fixed;z-index:27;left:48px;top:4px;max-width:55vw;overflow-x:auto}
.ng-bars,.ng-hot button,.ng-act button{transition:opacity .4s}
body.ng:not(.ng-fight) .ng-bars.h5-full{opacity:0}
body.ng.h5-idle:not(.ng-fight) :is(.ng-hot button,.ng-act button,.ng-menu,.ng-info,.h5-g){opacity:.35}
@media(max-width:760px){body.ng .ng-hot button{width:42px;height:42px}body.ng .ng-skills{width:120px}body.ng .ng-act{right:132px}}`);
  const hqBtn = top.children[2], flip = () => hqBtn.dispatchEvent(new PointerEvent('pointerdown'));
  mk('div', 'h5-v', wrap);
  const gear = mk('button', 'h5-g', top, '⚙'), panel = mk('div', 'h5-p', wrap), btn = {};
  panel.hidden = true; gear.onclick = () => panel.hidden = !panel.hidden;
  const fs = async () => { try { await document.documentElement.requestFullscreen(); await screen.orientation.lock('landscape'); } catch (e) {} };
  if (matchMedia('(pointer:coarse)').matches) addEventListener('pointerup', () => document.fullscreenElement || fs(), { once: true });
  // độ phân giải tự thích ứng theo FPS
  let scale = 1, n = 0, t0 = performance.now(), last = t0;
  const px = () => { const r = Sc.renderer; if (!r) return; const v = o.hq ? Math.max(.7, Math.min(devicePixelRatio || 1, Sc.pixelCap()) * scale) : 1; if (r.getPixelRatio() !== v) r.setPixelRatio(v); };
  const loop = now => {
    n++;
    if (now - t0 > 2000) {
      const f = n * 1000 / (now - t0); n = 0; t0 = now;
      if (!document.hidden) { scale = f < 45 ? Math.max(.6, scale - .1) : f > 56 ? Math.min(1, scale + .05) : scale; px(); }
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  const cam = () => { const c = Sc.camera; if (!c) return; c.fov = o.wide ? 54 : 44; c.updateProjectionMatrix(); Sc.targetRadius = o.wide ? 7.8 : 5.4; };
  Sc.zoom = d => Sc.targetRadius = Math.max(2.1, Math.min(16, Sc.targetRadius + d));
  const apply = () => {
    for (const k in ITEMS) { B.classList.toggle('h5-' + k, !!o[k]); btn[k].classList.toggle('on', !!o[k]); }
    try { localStorage.setItem('vc-hud', JSON.stringify(o)); } catch (e) {}
    px();
  };
  for (const k in ITEMS) (btn[k] = mk('button', '', panel, ITEMS[k])).onclick = () => { o[k] ^= 1; if (k === 'wide') cam(); if (k === 'hq') flip(); apply(); };
  mk('button', '', panel, 'Công cụ khác').onclick = () => B.classList.toggle('ng-more');
  mk('button', '', panel, 'Ẩn hết').onclick = () => { B.classList.toggle('ng-clean'); panel.hidden = true; };
  mk('button', '', panel, 'Toàn màn hình').onclick = fs;
  // linh khí bay quanh nhân vật
  const N = 90, p = new Float32Array(N * 3), g = new THREE.BufferGeometry();
  for (let i = 0; i < N; i++) p.set([(Math.random() - .5) * 14, Math.random() * 4, (Math.random() - .5) * 14], i * 3);
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const motes = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x9ff5e0, size: .07, transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending }));
  motes.frustumCulled = false;
  const update = W.update;
  W.update = function (sc, dt, t) {
    update.call(this, sc, dt, t);
    if (!motes.parent) sc.scene.add(motes);
    motes.visible = !!o.hq; motes.position.set(sc.pos.x, W.lift || 0, sc.pos.z);
    for (let i = 1; i < N * 3; i += 3) p[i] = (p[i] + dt * .35) % 4;
    g.attributes.position.needsUpdate = true;
  };
  ['pointerdown', 'pointermove', 'keydown'].forEach(e => addEventListener(e, () => last = performance.now(), true));
  setInterval(() => {
    const s = T.State.data, d = T.Stats.getDerived(), q = s.custom.act && s.custom.act.q;
    B.classList.toggle('h5-idle', !!o.auto && performance.now() - last > 4000);
    B.classList.toggle('h5-claim', !!q && q.n >= q.need);
    bars.classList.toggle('h5-full', !!o.auto && s.hp >= d.maxHp * .99 && s.mp >= d.maxMp * .99);
  }, 500);
  if (!o.hq) flip();
  apply(); setTimeout(cam, 900);
});
