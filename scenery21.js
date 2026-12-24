/* v21: cảnh 3D thật ở xa. Núi đá tiên cảnh (kiểu Trương Gia Giới), đảo bay có thác nước, đàn tiên hạc.
   Dùng shader riêng: sáng tối theo mặt trời và mặt trăng, sương theo khoảng cách và theo màu chân trời của bầu trời v19.
   Chỉ hiện khi trời ở chế độ mô phỏng. Lỗi sẽ tự tắt. */
(function () {
  'use strict';
  const T = window.TuTien, V = window.THREE;
  if (!T || !V || !T.World || !T.Fx4D || !T.Sky || !T.Sky.U) return;
  const W = T.World, F = T.Fx4D, Sky = T.Sky, U0 = Sky.U, TAU = 6.2832;
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const mixc = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
  const ROCK = [.42, .38, .34], MOSS = [.2, .38, .15], PINE = [.1, .27, .14], GRASS = [.3, .5, .2];

  const UN = { uSun: { value: Sky.sun }, uMoon: { value: Sky.moon }, uHor: U0.uHor, uZen: U0.uZen, uSunCol: U0.uSunCol, uDay: { value: 1 }, uCam: { value: new V.Vector3() }, uHaze: { value: .011 } };
  const MAT = new V.ShaderMaterial({
    uniforms: UN, vertexColors: true, side: V.DoubleSide,
    vertexShader: 'varying vec3 vC,vN,vW;void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec3 vC,vN,vW;uniform vec3 uSun,uMoon,uHor,uZen,uSunCol,uCam;uniform float uDay,uHaze;
void main(){vec3 n=normalize(vN);float ds=max(dot(n,uSun),0.),dm=max(dot(n,uMoon),0.);
vec3 amb=mix(vec3(.09,.12,.22),mix(uZen,uHor,.45)*1.1+.1,uDay);
vec3 col=vC*(amb+uSunCol*ds*uDay*1.1+vec3(.35,.45,.8)*dm*(1.-uDay)*.3);
float d=length(vW-uCam),f=clamp(1.-exp(-d*uHaze),0.,.93),m=exp(-max(vW.y+3.,0.)*.09)*.55;
col=mix(col,uHor*(.88+.12*uDay),clamp(f+m,0.,.95));gl_FragColor=vec4(col,1.);}`
  });
  const WFM = new V.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uDay: UN.uDay }, transparent: true, depthWrite: false, blending: V.AdditiveBlending, side: V.DoubleSide,
    vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 vU;uniform float uT,uDay;void main(){float y=1.-vU.y,s=.5+.5*sin(y*38.-uT*5.+sin(vU.x*9.)*2.),e=smoothstep(0.,.25,vU.x)*smoothstep(1.,.75,vU.x),a=e*(1.-y*.8)*(.3+.4*s);gl_FragColor=vec4(vec3(.8,.92,1.)*(.4+.6*uDay),a);}'
  });

  function Geo() { return { p: [], n: [], c: [], i: [] }; }
  function vert(g, x, y, z, nx, ny, nz, c) { const l = Math.hypot(nx, ny, nz) || 1; g.p.push(x, y, z); g.n.push(nx / l, ny / l, nz / l); g.c.push(c[0], c[1], c[2]); return g.p.length / 3 - 1; }
  function cone(g, x, y, z, r, h, c) { // cây thông
    const b = g.p.length / 3, top = vert(g, x, y + h, z, 0, 1, 0, mixc(c, [.3, .5, .25], .35));
    for (let s = 0; s < 6; s++) { const a = s / 6 * TAU; vert(g, x + Math.cos(a) * r, y, z + Math.sin(a) * r, Math.cos(a), .6, Math.sin(a), c); }
    for (let s = 0; s < 6; s++) g.i.push(top, b + 1 + s, b + 1 + (s + 1) % 6);
  }
  function pillar(g, cx, cz, rad, h, y0, R) { // cột đá cao, chân loe, đỉnh phủ rừng
    const SEG = 18, RING = 14, ph = R() * TAU, b = g.p.length / 3;
    for (let k = 0; k <= RING; k++) {
      const t = k / RING, fl = (1 + 1.1 * Math.exp(-t * 7)) * (1 - .28 * t) * (k === RING ? .8 : 1);
      for (let s = 0; s < SEG; s++) {
        const a = s / SEG * TAU, r = rad * fl * (1 + .2 * Math.sin(a * 3 + t * 4 + ph) + .12 * Math.sin(a * 7 + t * 9 + ph * 2));
        let c = ROCK.map(v => v * (.8 + .2 * Math.sin(a * 11 + ph)) * (.75 + .25 * Math.sin(t * 17 + ph)));
        if (t > .8 || Math.sin(t * 22 + a * 2 + ph) > .78) c = mixc(c, MOSS, t > .8 ? .9 : .5);
        vert(g, cx + Math.cos(a) * r, y0 + t * h + (k === RING ? .7 * Math.sin(a * 5 + ph) : 0), cz + Math.sin(a) * r, Math.cos(a), k === RING ? 1.6 : .3, Math.sin(a), c);
      }
    }
    for (let k = 0; k < RING; k++) for (let s = 0; s < SEG; s++) { const a = b + k * SEG + s, d = b + k * SEG + (s + 1) % SEG; g.i.push(a, a + SEG, d, d, a + SEG, d + SEG); }
    const ct = vert(g, cx, y0 + h + .5, cz, 0, 1, 0, GRASS); for (let s = 0; s < SEG; s++) g.i.push(ct, b + RING * SEG + s, b + RING * SEG + (s + 1) % SEG);
    for (let k = 0, n = 3 + (R() * 4 | 0); k < n; k++) { const a = R() * TAU, d = R() * rad * .55; cone(g, cx + Math.cos(a) * d, y0 + h + .2, cz + Math.sin(a) * d, .7 + R() * .6, 2.2 + R() * 2.4, PINE); }
  }
  function island(rad, R) { // đảo bay: mặt cỏ, bụng đá nhọn, cây trên đảo
    const g = Geo(), N = 16, ph = R() * TAU, rings = [[0, 1, 0], [-rad * .35, .8, 1], [-rad * .75, .45, 1], [-rad * 1.3, 0, 1]];
    const top = vert(g, 0, .5, 0, 0, 1, 0, mixc(GRASS, [.5, .65, .3], .4));
    rings.forEach(([y, f, rk], k) => {
      for (let s = 0; s < N; s++) { const a = s / N * TAU, r = rad * f * (1 + .14 * Math.sin(a * 3 + ph) + .08 * Math.sin(a * 7 + k)) * (k ? 1 + .12 * Math.sin(s * 5 + k * 3) : 1); vert(g, Math.cos(a) * r, y, Math.sin(a) * r, Math.cos(a), k ? -.2 : .5, Math.sin(a), k ? mixc(ROCK, [.3, .24, .2], k / 3) : GRASS.map(v => v * .8)); }
    });
    for (let s = 0; s < N; s++) g.i.push(top, 1 + s, 1 + (s + 1) % N);
    for (let k = 0; k < 3; k++) for (let s = 0; s < N; s++) { const a = 1 + k * N + s, d = 1 + k * N + (s + 1) % N; g.i.push(a, a + N, d, d, a + N, d + N); }
    const ap = vert(g, 0, rings[3][0] - rad * .3, 0, 0, -1, 0, [.25, .2, .17]); for (let s = 0; s < N; s++) g.i.push(ap, 1 + 3 * N + s, 1 + 3 * N + (s + 1) % N);
    for (let k = 0; k < 4; k++) { const a = R() * TAU, d = R() * rad * .6; cone(g, Math.cos(a) * d, .5, Math.sin(a) * d, .8 + R() * .5, 2.6 + R() * 2.2, PINE); }
    return g;
  }
  const buf = g => { const b = new V.BufferGeometry(); b.setAttribute('position', new V.Float32BufferAttribute(g.p, 3)); b.setAttribute('normal', new V.Float32BufferAttribute(g.n, 3)); b.setAttribute('color', new V.Float32BufferAttribute(g.c, 3)); b.setIndex(g.i); return b; };

  let G, isl = [], cr = [], dead = false;
  function build(sc) {
    G = new V.Group(); G.frustumCulled = false; isl = []; cr = [];
    const R = rng(2026), g = Geo();
    [[12, 68, 85, 14, 30, 2.5, 4], [14, 95, 115, 24, 46, 3.5, 6], [14, 130, 150, 35, 65, 5, 9]].forEach(([n, r0, r1, h0, h1, w0, w1]) => {
      for (let k = 0; k < n; k++) { const a = (k + .15 + R() * .7) / n * TAU, r = r0 + R() * (r1 - r0); pillar(g, Math.cos(a) * r, Math.sin(a) * r, w0 + R() * (w1 - w0), h0 + R() * (h1 - h0), -6, R); }
    });
    const m = new V.Mesh(buf(g), MAT); m.frustumCulled = false; G.add(m);
    for (let k = 0; k < 5; k++) {
      const rad = 6 + R() * 5, o = new V.Mesh(buf(island(rad, R)), MAT), a = (k + R() * .6) / 5 * TAU, r = 62 + R() * 48; o.frustumCulled = false;
      o.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); o.userData.y = 28 + R() * 26; G.add(o); isl.push(o);
      for (let q = 0; q < 2; q++) { const wf = new V.Mesh(new V.PlaneGeometry(1.2, 20), WFM); wf.position.set(rad * .72, -10, 0); wf.rotation.y = q * 1.5708; wf.frustumCulled = false; o.add(wf); }
    }
    for (let k = 0; k < 7; k++) { // tiên hạc
      const wg = Geo(); vert(wg, 0, 0, 0, 0, 1, 0, [.95, .95, .92]); vert(wg, .3, 0, 2.2, 0, 1, 0, [.12, .12, .14]); vert(wg, -.9, 0, .5, 0, 1, 0, [.9, .9, .88]); wg.i.push(0, 1, 2);
      const bg = Geo(); vert(bg, 1.3, 0, 0, 0, 1, 0, [.95, .95, .9]); vert(bg, -.7, .12, .12, 0, 1, 0, [.9, .9, .88]); vert(bg, -.7, .12, -.12, 0, 1, 0, [.9, .9, .88]); vert(bg, -.7, -.15, 0, 0, 1, 0, [.85, .85, .82]); bg.i.push(0, 1, 2, 0, 3, 1, 0, 2, 3, 1, 3, 2);
      const c = new V.Group(), wr = new V.Mesh(buf(wg), MAT), wl = new V.Mesh(buf(wg), MAT); wl.scale.z = -1; c.add(new V.Mesh(buf(bg), MAT), wr, wl);
      c.children.forEach(x => { x.frustumCulled = false; }); c.userData = { a: R() * TAU, r: 38 + R() * 50, h: 16 + R() * 22, w: (.05 + R() * .05) * (R() < .5 ? 1 : -1), wr, wl, ph: R() * 6 }; G.add(c); cr.push(c);
    }
    sc.add(G);
  }
  function frame(S1, t) {
    if (!G || G.parent !== S1.scene) build(S1.scene);
    const on = Sky.st.on && !W.instance && (W._alt || 0) < .35; G.visible = on; if (!on) return;
    const cp = S1.camera.position; G.position.set(cp.x, 0, cp.z); G.scale.setScalar(Math.max(.5, Math.min(2, (S1.camera.far || 180) / 180)));
    UN.uCam.value.copy(cp); UN.uDay.value = Sky.day; WFM.uniforms.uT.value = t;
    isl.forEach((o, i) => { o.position.y = o.userData.y + Math.sin(t * .30 + i * 2.1) * 1.45; o.rotation.y = t * .008 * (i % 2 ? 1 : -1); o.rotation.z = Math.sin(t * .22 + i) * 0.015; });
    cr.forEach(c => { const u = c.userData, a = u.a + t * u.w, f = Math.sin(t * 4.2 + u.ph) * .52 + Math.sin(t * 8.4 + u.ph) * .08; c.position.set(Math.cos(a) * u.r, u.h + Math.sin(t * .4 + u.ph) * 3, Math.sin(a) * u.r); c.rotation.y = (u.w > 0 ? -a - Math.PI / 2 : -a + Math.PI / 2); u.wr.rotation.x = -f; u.wl.rotation.x = f; });
  }
  const pre = F.pre;
  F.pre = function (S1, dt, t) {
    pre.apply(this, arguments);
    if (dead || S1 !== W.S) return;
    try { frame(S1, t); } catch (e) { dead = true; console.warn('v21 cảnh 3D', e); if (G) G.visible = false; }
  };
})();
