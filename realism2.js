/* v10: cây lá thật + cỏ, quái có vân da và dáng riêng, nhân vật chi tiết, thêm chiêu. Bọc thêm sau realism.js. */
(function () {
  'use strict';
  const T = window.TuTien, V = window.THREE; if (!T || !V || !T.World || !T.Scene3D) return;
  const W = T.World, S = T.Scene3D;
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const V3 = (x, y, z) => new V.Vector3(x, y, z);

  /* ----- hoạ tiết vẽ bằng canvas ----- */
  const tex = (draw, rep) => { const c = document.createElement('canvas'); c.width = c.height = 128; draw(c.getContext('2d')); const t = new V.CanvasTexture(c); if (rep) { t.wrapS = t.wrapT = V.RepeatWrapping; t.repeat.set(rep, rep); } return t; };
  const oval = (x, c, px, py, rx, ry, a) => { x.fillStyle = c; x.beginPath(); x.ellipse(px, py, rx, ry, a, 0, 6.3); x.fill(); };
  const dab = (x, c, n, rx, ry, a) => { for (let i = 0; i < n; i++) oval(x, c, rnd() * 128, rnd() * 128, rx, ry, a == null ? rnd() * 3 : a); };
  const fill = (x, c) => { x.fillStyle = c; x.fillRect(0, 0, 128, 128); };
  const leafT = tex(x => { for (let i = 0; i < 95; i++) { const a = rnd() * 6.3, r = Math.sqrt(rnd()) * 52, v = 150 + rnd() * 105 | 0; oval(x, `rgb(${v * 0.85 | 0},${v},${v * 0.7 | 0})`, 64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 11, 5, rnd() * 3); } });
  const barkT = tex(x => { fill(x, '#b9a58e'); dab(x, '#5b4632', 90, 2, 16, 0); dab(x, '#e3d4bb', 40, 1, 9, 0); }, 1);
  const furT = tex(x => { fill(x, '#ddd'); dab(x, '#888', 260, 1, 6, 1.3); dab(x, '#fff', 180, 1, 5, 1.3); }, 2);
  const tigerT = tex(x => { fill(x, '#fff'); for (let i = 0; i < 8; i++) { oval(x, '#1a1008', i * 16 + 4, 30, 3, 30, 0.2); oval(x, '#1a1008', i * 16 + 8, 95, 3, 27, -0.2); } }, 1);
  const spotT = tex(x => { fill(x, '#fff'); dab(x, '#222', 38, 6, 5); dab(x, '#ccc', 38, 3, 2); }, 1);
  const scaleT = tex(x => { fill(x, '#eee'); x.strokeStyle = '#555'; x.lineWidth = 2; for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) { x.beginPath(); x.arc(i * 14 + (j % 2) * 7, j * 13, 8, 0, 3.14); x.stroke(); } }, 2);

  /* ----- cây và cỏ ----- */
  function buf(P, N, U, C, I) { const g = new V.BufferGeometry(); [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3]].forEach(a => g.setAttribute(a[0], new V.Float32BufferAttribute(a[1], a[2]))); g.setIndex(I); return g; }
  function crown(n) {
    const P = [], N = [], U = [], C = [], I = [], v = V3(), e = new V.Euler();
    [[0, 2.5, 0, 0.85], [0.75, 2.05, 0.2, 0.6], [-0.7, 2.15, -0.25, 0.62], [0.15, 1.95, -0.75, 0.55], [-0.2, 2, 0.75, 0.55], [0, 3.2, 0, 0.55]].forEach(([cx, cy, cz, R]) => {
      for (let i = 0; i < n; i++) {
        const p = V3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize().multiplyScalar(R * (0.55 + 0.45 * rnd())).add(V3(cx, cy, cz)), s = R * 0.55, o = P.length / 3;
        const nm = p.clone().sub(V3(0, 2.2, 0)).normalize(), b = Math.min(1.15, 0.5 + (p.y - 1.5) * 0.28 + rnd() * 0.15);
        e.set(rnd() * 3, rnd() * 3, rnd() * 3);
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, c]) => { v.set(a * s, c * s, 0).applyEuler(e).add(p); P.push(v.x, v.y, v.z); N.push(nm.x, nm.y + 0.3, nm.z); U.push((a + 1) / 2, (c + 1) / 2); C.push(b, b, b * 0.9); });
        I.push(o, o + 1, o + 2, o, o + 2, o + 3, o + 2, o + 1, o, o + 3, o + 2, o);
      }
    });
    return buf(P, N, U, C, I);
  }
  function wood() {
    const P = [], N = [], U = [], C = [], I = [], up = V3(0, 1, 0);
    function limb(a, dir, len, r, depth) {
      const g = new V.CylinderGeometry(r * 0.6, r, len, depth > 1 ? 8 : 5, 1, true);
      g.translate(0, len / 2, 0); g.applyQuaternion(new V.Quaternion().setFromUnitVectors(up, dir)); g.translate(a.x, a.y, a.z);
      const o = P.length / 3, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
      for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(u.getX(i) * 2, u.getY(i) * len * 1.5); C.push(1, 1, 1); }
      for (const k of g.index.array) I.push(o + k);
      g.dispose();
      if (!depth) return;
      const end = a.clone().addScaledVector(dir, len * 0.92);
      for (let i = 0; i < 3; i++) { const q = i * 2.1 + depth + rnd(); limb(end, V3(Math.cos(q) * 0.8, 0.75 + rnd() * 0.5, Math.sin(q) * 0.8).add(dir).normalize(), len * 0.62, r * 0.55, depth - 1); }
    }
    limb(V3(0, 0, 0), up, 1.35, 0.2, 2);
    for (let i = 0; i < 5; i++) limb(V3(0, 0.22, 0), V3(Math.cos(i * 1.26), -0.45, Math.sin(i * 1.26)).normalize(), 0.48, 0.09, 0);
    return buf(P, N, U, C, I);
  }
  function grass() {
    const P = [], N = [], U = [], C = [], I = [];
    for (let i = 0; i < 9; i++) {
      const a = rnd() * 6.3, r = rnd() * 0.25, x = Math.cos(a) * r, z = Math.sin(a) * r, o = P.length / 3;
      P.push(x - 0.03, 0, z, x + 0.03, 0, z, x * 1.8, 0.25 + rnd() * 0.3, z * 1.8);
      N.push(0, 1, 0, 0, 1, 0, 0, 1, 0); U.push(0, 0, 1, 0, 0, 1); C.push(0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 1.2, 1.2, 1);
      I.push(o, o + 1, o + 2, o + 2, o + 1, o);
    }
    return buf(P, N, U, C, I);
  }
  function world() {
    const sc = W.sc; if (!sc || !sc._real) return;
    if (!sc._v10) {
      sc._v10 = 1;
      const set = (m, g, map, alpha) => { m.geometry.dispose(); m.geometry = g; Object.assign(m.material, { map, vertexColors: true, alphaTest: alpha || 0, needsUpdate: true }); };
      set(sc.leaf, crown(W._q >= 0.75 ? 16 : 10), leafT, 0.5); set(sc.trunk, wood(), barkT); set(sc.tuft, grass(), null);
    }
    // kéo màu theo vùng về gần màu tự nhiên cho hài hoà
    [[sc.leaf, 0x86b255, 0.6], [sc.tuft, 0x7fa650, 0.55], [sc.trunk, 0x9a7656, 0.8]].forEach(([m, nat, k]) => { const c = m.material.color; if (c.getHex() !== m._h) { c.lerp(new V.Color(nat), k); m._h = c.getHex(); } });
  }

  /* ----- quái ----- */
  const L = (c, map) => new V.MeshLambertMaterial({ color: c, map: map || null });
  function M(g, geo, mat, x, y, z, s, r) { const m = new V.Mesh(geo, mat); m.position.set(x, y, z); if (s) m.scale.set(s[0], s[1], s[2]); if (r) m.rotation.set(r[0], r[1], r[2]); g.add(m); return m; }
  const SP = r => new V.SphereGeometry(r, 12, 9), CN = (r, h) => new V.ConeGeometry(r, h, 6), CY = (a, b, h) => new V.CylinderGeometry(a, b, h, 8), BX = (x, y, z) => new V.BoxGeometry(x, y, z);
  const G = () => new V.Group(), eye = new V.MeshBasicMaterial({ color: 0xffc21c });
  function dragon() {
    const g = G(), body = L(0x6fc4e0, scaleT), belly = L(0xe8f4f8), horn = L(0xf0e6c8), seg = [];
    for (let i = 0; i < 16; i++) { const r = 0.24 - i * 0.012, s = G(); M(s, SP(r), body, 0, 0, 0); M(s, SP(r * 0.75), belly, 0, -r * 0.4, 0); M(s, CN(r * 0.3, r), horn, 0, r, 0); s.position.z = 0.45 - i * 0.17; g.add(s); seg.push(s); }
    const h = G(); g.add(h);
    M(h, SP(0.22), body, 0, 0, 0, [1, 0.85, 1.15]); M(h, BX(0.24, 0.12, 0.32), body, 0, -0.02, 0.26); M(h, BX(0.2, 0.05, 0.28), belly, 0, -0.15, 0.22);
    [-1, 1].forEach(k => {
      M(h, SP(0.045), eye, k * 0.13, 0.07, 0.17); M(h, CN(0.05, 0.45), horn, k * 0.12, 0.28, -0.12, 0, [-0.8, 0, -k * 0.35]);
      M(h, CY(0.006, 0.012, 0.55), horn, k * 0.2, -0.08, 0.42, 0, [1, 0, -k * 0.9]); M(h, CN(0.03, 0.1), horn, k * 0.07, -0.1, 0.4, 0, [3.14, 0, 0]);
      [2, 8].forEach(i => { M(seg[i], CY(0.06, 0.04, 0.34), body, k * 0.22, -0.15, 0, 0, [0, 0, k * 0.7]); M(seg[i], CN(0.05, 0.14), horn, k * 0.36, -0.31, 0.05, 0, [2.2, 0, 0]); });
    });
    g.userData.anim = t => { seg.forEach((s, i) => { s.position.x = Math.sin(t * 3 - i * 0.55) * 0.18; s.position.y = 0.55 + Math.max(0, 4 - i) * 0.11 + Math.sin(t * 2 - i * 0.5) * 0.05; }); h.position.set(seg[0].position.x, seg[0].position.y + 0.16, 0.72); };
    return g;
  }
  function ape() {
    const g = G(), fur = L(0x9a4a32, furT), skin = L(0x5a3a30), rock = L(0x77726e), arms = [];
    M(g, SP(0.34), fur, 0, 0.86, 0, [1.15, 1.1, 0.85]); M(g, SP(0.22), fur, 0, 0.52, -0.04); M(g, SP(0.2), fur, 0, 1.3, 0.12); M(g, SP(0.13), skin, 0, 1.26, 0.25, [1, 1, 0.7]);
    [-1, 1].forEach(k => {
      M(g, SP(0.03), eye, k * 0.06, 1.32, 0.34); M(g, SP(0.07), skin, k * 0.21, 1.32, 0.1); M(g, new V.DodecahedronGeometry(0.15), rock, k * 0.36, 1.12, 0);
      const a = G(); a.position.set(k * 0.42, 1.05, 0); M(a, CY(0.11, 0.08, 0.5), fur, k * 0.05, -0.24, 0.02); M(a, CY(0.085, 0.11, 0.42), fur, k * 0.08, -0.62, 0.1, 0, [-0.4, 0, 0]); M(a, SP(0.13), rock, k * 0.08, -0.84, 0.19); g.add(a); arms.push(a);
      M(g, CY(0.11, 0.08, 0.42), fur, k * 0.17, 0.26, 0); M(g, BX(0.18, 0.08, 0.28), skin, k * 0.17, 0.04, 0.06);
    });
    g.userData.anim = (t, mv) => arms.forEach((a, i) => { a.rotation.x = mv ? Math.sin(t * 7 + i * 3.14) * 0.6 : Math.sin(t * 2 + i) * 0.06; });
    return g;
  }
  function treant() {
    const g = G(), bk = L(0x8a6a4a, barkT), arms = [], lf = new V.MeshLambertMaterial({ color: 0x7fae4a, map: leafT, alphaTest: 0.5, vertexColors: true });
    M(g, CY(0.2, 0.32, 1.1), bk, 0, 0.65, 0); M(g, crown(8), lf, 0, 0.5, 0, [0.55, 0.55, 0.55]); M(g, BX(0.2, 0.05, 0.05), L(0x1c100a), 0, 0.72, 0.27);
    [-1, 1].forEach(k => {
      M(g, SP(0.05), eye, k * 0.09, 0.95, 0.23); M(g, CN(0.12, 0.45), bk, k * 0.26, 0.12, 0.1, 0, [0, 0, k * 2.6]);
      const a = G(); a.position.set(k * 0.2, 1, 0); M(a, CY(0.05, 0.1, 0.7), bk, k * 0.28, -0.1, 0, 0, [0, 0, k * 1.15]); [-0.1, 0, 0.1].forEach(z => M(a, CN(0.025, 0.3), bk, k * 0.65, -0.28, z, 0, [z * 3, 0, -k * 2.4])); g.add(a); arms.push(a);
    });
    g.userData.anim = t => arms.forEach((a, i) => { a.rotation.z = Math.sin(t * 2 + i * 3) * 0.15; });
    return g;
  }
  function flower() {
    const g = G(), red = L(0xc8243c), stem = L(0x3f7a3a), head = G();
    M(g, CY(0.05, 0.12, 0.9), stem, 0, 0.5, 0); head.position.y = 1; g.add(head);
    for (let i = 0; i < 12; i++) { const p = G(); p.rotation.y = i / 12 * 6.283; M(p, new V.TorusGeometry(0.27, 0.025, 5, 12, 3.5), red, 0, 0, 0.27, 0, [0, 1.57, 0]); M(p, CY(0.005, 0.005, 0.6), red, 0, 0.24, 0.2, 0, [0.75, 0, 0]); head.add(p); }
    M(head, SP(0.15), L(0x7a1028), 0, 0.03, 0); [-1, 1].forEach(k => M(head, SP(0.03), eye, k * 0.06, 0.07, 0.14));
    for (let i = 0; i < 5; i++) { const a = i * 1.26; M(g, CN(0.07, 0.7), stem, Math.cos(a) * 0.33, 0.1, Math.sin(a) * 0.33, 0, [Math.sin(a) * 1.35, 0, -Math.cos(a) * 1.35]); }
    g.userData.anim = t => { head.rotation.y = t * 0.4; head.position.x = Math.sin(t * 1.8) * 0.06; };
    return g;
  }
  function mob(m) {
    const b = m.beast; if (!b || b.userData.v10) return;
    const n = String((m.tpl && m.tpl.name) || '').toLowerCase();
    const make = /long/.test(n) ? dragon : /hầu|vượn/.test(n) ? ape : /thụ yêu|mộc linh/.test(n) ? treant : /hoa yêu/.test(n) ? flower : null;
    if (make) { m.g.remove(b); W.S.disposeObject3D(b); m.beast = make(); if (m.boss) m.beast.scale.setScalar(1.15); m.g.add(m.beast); }
    else {
      const skin = /hổ/.test(n) ? [tigerT, 0xe8862c] : /báo/.test(n) ? [spotT, 0xdfe6ee] : /lang|sói/.test(n) ? [furT, 0x8e96a6] : /xà|mãng/.test(n) ? [scaleT, 0x5c9a52] : null, seen = new Set();
      b.traverse(o => {
        const mt = o.material; if (!mt || !mt.isMeshLambertMaterial || seen.has(mt)) return; seen.add(mt);
        if (skin) { const l = mt.color.getHSL({}).l; mt.color.setHex(skin[1]).multiplyScalar(l < 0.25 ? 0.45 : l > 0.6 ? 1.15 : 1); mt.map = skin[0]; }
        else if (o.geometry.type === 'SphereGeometry') mt.map = furT;
        mt.needsUpdate = true;
      });
    }
    m.beast.userData.v10 = 1;
  }

  /* ----- nhân vật: tóc xám tro dựng 2 chỏm cao, mái tỉa, 2 lọn mai dài, mắt đỏ sắc, khăn cổ đen ----- */
  function hero() {
    const g = S.charGroup; if (!g || g.userData.v10 || g.userData.v28Hero) return; g.userData.v10 = 1;
    const std = (c, r, m, side) => new V.MeshStandardMaterial({ color: c, roughness: r, metalness: m || 0, side: side || V.FrontSide });
    const hairs = [std(0x6c717e, 0.5, 0.12), std(0x555a66, 0.55, 0.1), std(0x888e9e, 0.45, 0.15)];
    function strand(pts, r, i) {
      const c = new V.CatmullRomCurve3(pts.map(a => V3(a[0], a[1], a[2]))), geo = new V.TubeGeometry(c, 12, r, 5), p = geo.attributes.position, v = V3();
      for (let s = 0; s <= 12; s++) { const o = c.getPointAt(s / 12), k = 1 - 0.94 * Math.pow(s / 12, 1.4); for (let j = 0; j <= 5; j++) { const q = s * 6 + j; v.fromBufferAttribute(p, q).sub(o).multiplyScalar(k).add(o); p.setXYZ(q, v.x, v.y, v.z); } }
      M(g, geo, hairs[i % 3], 0, 0, 0);
    }
    // 2 chỏm tóc dựng cao đặc trưng trên đỉnh đầu (giống ảnh) + các chỏm phụ
    strand([[-0.07, 1.98, 0.01], [-0.12, 2.16, 0.0], [-0.11, 2.34, -0.02]], 0.042, 2);
    strand([[0.05, 1.98, 0.0], [0.11, 2.17, -0.01], [0.16, 2.33, -0.03]], 0.040, 0);
    strand([[0.12, 1.96, -0.02], [0.21, 2.12, -0.03], [0.26, 2.22, -0.05]], 0.032, 2);
    strand([[-0.13, 1.95, -0.02], [-0.21, 2.08, -0.04], [-0.25, 2.16, -0.06]], 0.030, 1);
    strand([[0.0, 1.99, -0.04], [0.02, 2.14, -0.08], [0.05, 2.22, -0.11]], 0.030, 1);
    // Tóc mái nhọn tỉa lớp che trán xuống gần mắt
    for (let i = 0; i < 11; i++) {
      const x = (i - 5) * 0.035;
      strand([[x * 0.35, 2.02, 0.01], [x * 0.95, 1.96, 0.18], [x * 1.15, 1.845 - (i % 3) * 0.016, 0.225]], 0.026, i);
    }
    // 2 lọn tóc mai dài rủ hai bên mặt xuống trước khăn cổ
    [-1, 1].forEach((s, idx) => {
      strand([[s * 0.16, 1.95, 0.05], [s * 0.21, 1.76, 0.14], [s * 0.185, 1.54, 0.20], [s * 0.155, 1.32, 0.23]], 0.030, idx);
      strand([[s * 0.18, 1.92, 0.0], [s * 0.23, 1.74, 0.06], [s * 0.215, 1.56, 0.10]], 0.024, idx + 1);
    });
    // Tóc sau gáy & hai bên tỉa nhọn nhiều tầng
    for (let i = 0; i < 20; i++) {
      const a = 1.2 + (i / 19) * 3.88, x = Math.sin(a), z = Math.cos(a);
      strand([[x * 0.06, 2.01, z * 0.06], [x * 0.23, 1.88, z * 0.22], [x * 0.25, 1.66, z * 0.24 - 0.02], [x * (0.23 + rnd() * 0.06), 1.48 - rnd() * 0.12, z * 0.23 - 0.04]], 0.032, i);
    }

    const flat = c => new V.MeshBasicMaterial({ color: c }), white = std(0xf4f0f2, 0.35), iris = flat(0xe11d2e), ink = flat(0x0b0b10), glint = flat(0xffffff), skin = std(0xf2d5c4, 0.62);
    const coat = std(0x111319, 0.88), lapel = std(0x1b1e27, 0.85);
    [-1, 1].forEach(s => {
      const x = s * 0.072;
      // Mắt đỏ sắc bén + mí mắt đen đậm hơi xếch
      M(g, SP(0.028), white, x, 1.812, 0.186, [1.35, 0.58, 0.45]);
      M(g, SP(0.017), iris, x, 1.812, 0.201, [0.95, 0.95, 0.4]);
      M(g, SP(0.008), ink, x, 1.812, 0.209);
      M(g, SP(0.0038), glint, x + 0.006, 1.819, 0.215);
      M(g, BX(0.082, 0.012, 0.014), ink, x, 1.830, 0.204, 0, [0, 0, s * 0.14]);
      M(g, BX(0.070, 0.007, 0.010), ink, x, 1.797, 0.202, 0, [0, 0, -s * 0.05]);
      // Tai & vai áo đen
      M(g, SP(0.036), skin, s * 0.206, 1.80, 0, [0.45, 0.95, 0.7]);
      M(g, SP(0.125), coat, s * 0.27, 1.48, 0, [1.0, 0.55, 1.05], [0, 0, -s * 0.3]);
      // Cổ áo khoác đen chữ V dưới khăn quàng
      M(g, BX(0.045, 0.44, 0.025), lapel, s * 0.075, 1.18, 0.24, 0, [0, 0, -s * 0.18]);
    });
    // Sống mũi thanh tú
    M(g, CN(0.014, 0.05), skin, 0, 1.775, 0.212, 0, [0.35, 0, 0]);
  }

  /* ----- 6 chiêu mới ----- */
  const NEW = [['phong_nhan', '風', 'Phong Nhẫn Liên Trảm', 'kim', 16, 1.5, 'wind', 0x9ff5e1], ['dia_liet', '岩', 'Địa Liệt Thạch Thương', 'tho', 28, 1.8, 'spike', 0xc99a5b], ['bang_truy', '冰', 'Hàn Băng Chùy', 'thuy', 34, 1.95, 'rain', 0xa5e8ff], ['thanh_dang', '藤', 'Thanh Đằng Phược', 'moc', 38, 2.05, 'spike', 0x6fbf4a], ['huyet_sat', '血', 'Huyết Đồng Sát', 'hoa', 48, 2.2, 'slash', 0xff2a3d], ['tu_dien', '雷', 'Tử Điện Xuyên Vân', 'kim', 58, 2.3, 'lightning', 0xb57bff]];
  NEW.forEach(([id, , name, el, mpCost, mult, fx, fxColor]) => { if (!T.DATA.SKILLS.some(k => k.id === id)) T.DATA.SKILLS.push({ id, fx, cat: 'chu_dong', name, mpCost, mult, el, reqArt: null, fxColor, desc: 'Chiêu ' + name + ', dùng được ngay không cần công pháp.' }); });
  const oldFx = S.skillFx;
  S.skillFx = function (type, color) {
    if (type !== 'wind' && type !== 'spike') return oldFx.apply(this, arguments);
    if (!this.scene) return;
    const wind = type === 'wind';
    for (let i = 0; i < (wind ? 6 : 14); i++) {
      const mesh = new V.Mesh(wind ? new V.TorusGeometry(0.35 + i * 0.09, 0.02, 5, 24, 4) : CN(0.09, 0.5 + rnd() * 0.6), new V.MeshBasicMaterial({ color, transparent: true }));
      const a = i * 2.4, r = wind ? 0 : 0.5 + rnd();
      mesh.position.set(this.pos.x + Math.cos(a) * r, wind ? 0.3 + i * 0.25 : 0.2, this.pos.z + Math.sin(a) * r);
      if (wind) mesh.rotation.set(1.57, 0, a);
      this.scene.add(mesh); this.fxList.push({ mesh, age: 0, life: 0.7, vy: wind ? 0.5 : 0.8, grow: wind ? 1.2 : 0 });
    }
  };

  /* ----- gắn vào game ----- */
  const oldMon = W.monsters;
  W.monsters = function () { const r = oldMon.apply(this, arguments); try { world(); (this.mon || []).forEach(mob); } catch (e) { console.warn('v10', e); } return r; };
  const oldChar = S.rebuildCharacter;
  S.rebuildCharacter = function () { const r = oldChar.apply(this, arguments); try { hero(); } catch (e) { console.warn('v10', e); } return r; };
  try { hero(); } catch (e) { console.warn('v10', e); }
  const st = document.createElement('style'); st.textContent = '#skill-dock button{width:40px;height:40px;font-size:1.1rem}#skill-dock{gap:.5rem}'; document.head.appendChild(st);
  setInterval(() => NEW.forEach(([id, glyph]) => { const e = document.querySelector('#skill-dock button[data-id="' + id + '"] span'); if (e && e.textContent !== glyph) e.textContent = glyph; }), 300);
})();
