/* v15: Trận đồ Bát Quái, kiếm trận hộ thể, linh khí tụ đan điền, bảng đột phá, giao diện cao cấp. */
(function () {
  'use strict';
  const T = window.TuTien, V = window.THREE;
  if (!T || !V || !T.Fx4D || !T.State) return;
  const F = T.Fx4D, COL = [0x5eead4, 0x60a5fa, 0xc084fc, 0xfbbf24, 0xfb7185], QI = 90;
  let scene, G, disc, swords, qi, last = null;

  const st = document.createElement('style');
  st.textContent = `
.jade-card{background-image:linear-gradient(160deg,rgba(96,165,250,.09),transparent 45%,rgba(251,191,36,.07));box-shadow:inset 0 1px 0 rgba(255,233,166,.18),0 6px 18px rgba(0,0,0,.35)}
#main-content button,.qd-btn,#modal-actions button{transition:transform .12s,filter .12s}
#main-content button:active,.qd-btn:active,#modal-actions button:active{transform:scale(.95);filter:brightness(1.25)}
.stage-3d-wrap{box-shadow:0 0 0 1px rgba(255,201,74,.55),0 0 0 4px #070a1f,0 0 0 5px rgba(255,201,74,.25),0 10px 30px rgba(0,0,0,.55)}
#hdr-hp-bar,#hdr-mp-bar,#hdr-xp-bar{transition:width .4s;background-image:linear-gradient(180deg,rgba(255,255,255,.45),transparent 60%)}
#modal-overlay:not(.hidden)>div{animation:v15in .22s ease-out}
@keyframes v15in{from{opacity:0;transform:scale(.94)}}
.v15-banner{position:fixed;left:0;right:0;top:28%;z-index:60;pointer-events:none;text-align:center;padding:14px;color:#efe8d4;font-weight:700;background:linear-gradient(90deg,transparent,rgba(5,7,25,.94),transparent);animation:v15b 2.6s both}
.v15-banner b{display:block;font:700 56px/1.2 serif;color:var(--c);text-shadow:0 0 22px var(--c)}
@keyframes v15b{0%{opacity:0;transform:scale(1.25)}15%,80%{opacity:1;transform:none}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.v15-banner,#modal-overlay>div{animation:none!important}}`;
  document.head.appendChild(st);

  const mat = o => new V.MeshBasicMaterial(Object.assign({ transparent: true, depthWrite: false, blending: V.AdditiveBlending, side: V.DoubleSide, fog: false }, o));

  // Trận đồ Tiên Thiên Bát Quái (vạch ghi từ ngoài vào trong)
  function bagua() {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d'); g.translate(256, 256); g.strokeStyle = g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    [[248, 5], [232, 2], [150, 3], [92, 2], [80, 6]].forEach(([r, w]) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); });
    ['111', '110', '010', '100', '000', '001', '101', '011'].forEach((q, i) => {
      g.save(); g.rotate(i * Math.PI / 4);
      for (let k = 0; k < 3; k++) {
        const y = -218 + k * 17;
        if (q[k] === '1') g.fillRect(-30, y, 60, 9); else { g.fillRect(-30, y, 25, 9); g.fillRect(5, y, 25, 9); }
      }
      g.font = '30px serif'; g.fillText('乾巽坎艮坤震離兌'[i], 0, -124);
      g.restore();
    });
    g.font = '100px serif'; g.fillText('道', 0, 4);
    return new V.CanvasTexture(c);
  }

  function build(S) {
    scene = S.scene; G = new V.Group(); G.userData.noShadow = true;
    disc = new V.Mesh(new V.PlaneGeometry(2.7, 2.7), mat({ map: bagua() }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.07;
    const blade = new V.OctahedronGeometry(1, 0), hilt = new V.BoxGeometry(0.11, 0.022, 0.035), grip = new V.BoxGeometry(0.022, 0.1, 0.022);
    swords = Array.from({ length: 7 }, () => {
      const s = new V.Group(), m = mat({ opacity: 0.85 }), b = new V.Mesh(blade, m), h = new V.Mesh(hilt, m), p = new V.Mesh(grip, m);
      b.scale.set(0.03, 0.27, 0.009); h.position.y = 0.2; p.position.y = 0.26; s.add(b, h, p); s.userData.m = m; G.add(s); return s;
    });
    const geo = new V.BufferGeometry(); geo.setAttribute('position', new V.BufferAttribute(new Float32Array(QI * 3), 3));
    qi = new V.Points(geo, new V.PointsMaterial({ size: 0.09, map: F.tex('soft'), transparent: true, depthWrite: false, blending: V.AdditiveBlending }));
    qi.frustumCulled = false;
    G.add(disc, qi); scene.add(G);
  }

  function banner(col) {
    const R = T.DATA.REALMS[T.State.data.realmIdx] || {}, d = document.createElement('div');
    d.className = 'v15-banner'; d.style.cssText = '--c:#' + col.toString(16).padStart(6, '0');
    d.innerHTML = '<b>突破</b><span></span>'; d.lastChild.textContent = 'Đột phá thành công: ' + (R.name || 'cảnh giới mới');
    document.body.appendChild(d); setTimeout(() => d.remove(), 2600);
  }

  // Màu trận và số phi kiếm (3 đến 7) tăng theo cảnh giới
  function tick(S, t) {
    if (scene !== S.scene) build(S);
    const D = T.State.data, lift = (T.World && T.World.lift) || 0;
    const tier = Math.max(0, Math.min(4, Math.floor(D.realmIdx * 5 / (T.DATA.REALMS.length || 1)))), col = COL[tier];
    if (last !== null && D.realmIdx > last) banner(col);
    last = D.realmIdx;
    G.visible = !!F.on; G.position.set(S.pos.x, lift, S.pos.z);
    disc.visible = lift < 1; disc.rotation.z = t * 0.18; disc.material.color.setHex(col);
    disc.material.opacity = D.isMeditating ? 0.6 + 0.2 * Math.sin(t * 2) : 0.28;
    const n = 3 + tier;
    swords.forEach((s, i) => {
      const a = t * 0.7 + i * 6.283 / n;
      s.visible = i < n; s.userData.m.color.setHex(col);
      s.position.set(Math.cos(a) * 1.15, 1.25 + 0.12 * Math.sin(t * 2 + i), Math.sin(a) * 1.15);
      s.rotation.set(0, -a, 0.16);
    });
    qi.visible = !!D.isMeditating; qi.material.color.setHex(col);
    const P = qi.geometry.attributes.position;
    for (let i = 0; i < QI; i++) {
      const p = (t * 0.22 + i / QI) % 1, r = 1.5 * (1 - p) + 0.08, a = i * 2.4 + p * 7;
      P.setXYZ(i, Math.cos(a) * r, 0.1 + p * 1.1, Math.sin(a) * r);
    }
    P.needsUpdate = true;
  }

  const pre = F.pre;
  F.pre = function (S) {
    pre.apply(this, arguments);
    try { if (T.State.data && S.pos) tick(S, arguments[2]); }
    catch (e) { console.warn('v15', e); F.pre = pre; }
  };
})();
