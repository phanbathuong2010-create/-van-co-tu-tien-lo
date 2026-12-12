/* v9 · Thế giới chân thực: cây cổ thụ có thân/rễ/cành, quái có hình dạng riêng, nhân vật theo ảnh, nút chiêu thức.
   File này chỉ bọc thêm lên code cũ (World, Scene3D); lỗi ở đây không làm hỏng phần còn lại của game. */
(function () {
  'use strict';
  const T = window.TuTien, V = window.THREE; if (!T || !V) return;
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;

  /* ---------- hình học dùng chung ---------- */
  function jit(g, a) { // làm méo nhẹ để thân/tán không tròn trịa như đồ chơi
    const p = g.attributes.position, h = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s) - 0.5; };
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x + h(x, y, z) * a, y + h(y, z, x) * a, z + h(z, x, y) * a); }
  }
  function merge(parts, col) { // gộp thành một hình, tô sáng tối từng đỉnh (nhân với màu theme)
    const P = [], N = [], C = [], I = []; let off = 0;
    parts.forEach(({ g, t }) => {
      g.computeVertexNormals();
      const p = g.attributes.position, n = g.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        P.push(x, y, z); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push.apply(C, col(x, y, z, n.getY(i), t));
      }
      const ix = g.index ? g.index.array : null, cnt = ix ? ix.length : p.count;
      for (let i = 0; i < cnt; i++) I.push(off + (ix ? ix[i] : i));
      off += p.count;
    });
    const m = new V.BufferGeometry();
    m.setAttribute('position', new V.Float32BufferAttribute(P, 3)); m.setAttribute('normal', new V.Float32BufferAttribute(N, 3));
    m.setAttribute('color', new V.Float32BufferAttribute(C, 3)); m.setIndex(I); return m;
  }

  /* ---------- CÂY: tán lùm nhiều tầng, thân thon, rễ nổi, cành ---------- */
  function leafGeo(q) {
    const n = q >= 1 ? 7 : q >= 0.75 ? 5 : 4, ws = q >= 1 ? 9 : 7, hs = q >= 1 ? 7 : 5, P = [];
    const blob = (r, x, y, z, t) => { const g = new V.SphereGeometry(r, ws, hs); g.scale(1, 0.8, 1); g.translate(x, y, z); jit(g, r * 0.22); P.push({ g, t }); };
    blob(0.85, 0, 2.2, 0, 0.95);
    for (let i = 0; i < n - 2; i++) { const a = i * 2.4 + 0.6; blob(0.58 + rnd() * 0.16, Math.cos(a) * 0.62, 1.6 + (i % 3) * 0.42 + rnd() * 0.15, Math.sin(a) * 0.62, 0.8 + rnd() * 0.3); }
    blob(0.5, 0.05, 3.1, 0, 1.1);
    return merge(P, (x, y, z, ny, t) => { const b = (0.46 + 0.54 * Math.min(1, Math.max(0, (y - 1.1) / 2.3))) * t + 0.2 * Math.max(0, ny); return [b * 0.9, b, b * 0.88]; });
  }
  function trunkGeo(q) {
    const P = [], sdn = q >= 0.75 ? 8 : 6, tr = new V.CylinderGeometry(0.1, 0.2, 2.1, sdn, 4); tr.translate(0, 1.05, 0); jit(tr, 0.04); P.push({ g: tr, t: 1 });
    for (let i = 0; i < 4; i++) { const g = new V.ConeGeometry(0.085, 0.46, 4); g.translate(0, 0.23, 0); g.rotateZ(-1.35); g.rotateY(i * 1.57 + 0.4); g.translate(0, 0.07, 0); P.push({ g, t: 1 }); }
    for (let k = 0; k < 2; k++) { const g = new V.CylinderGeometry(0.03, 0.06, 0.8, 5); g.translate(0, 0.4, 0); g.rotateZ(-0.9); g.rotateY(k * 3.1 + 1); g.translate(0, 1.4 + k * 0.35, 0); P.push({ g, t: 1 }); }
    return merge(P, (x, y, z, ny) => { const ridge = 0.72 + 0.28 * Math.abs(Math.sin(Math.atan2(z, x) * 6 + y * 4)), b = ridge * (0.74 + 0.3 * Math.min(1, y / 1.6)); return [b, b * 0.95, b * 0.88]; });
  }
  function upgradeTrees(W) {
    const sc = W.sc; if (!sc || sc._real) return; sc._real = 1;
    const q = W._q || 0.75;
    [[sc.leaf, leafGeo(q)], [sc.trunk, trunkGeo(q)]].forEach(([m, g]) => {
      if (!m) return; m.geometry.dispose(); m.geometry = g; m.material.vertexColors = true; m.material.flatShading = false; m.material.needsUpdate = true;
    });
  }

  /* ---------- QUÁI: 5 dáng (thú bốn chân, rắn, chim, khôi lỗi đá, nhện) ---------- */
  const L = (c, o) => new V.MeshLambertMaterial(Object.assign({ color: c }, o));
  const SPH = (r, w, h) => new V.SphereGeometry(r, w || 10, h || 8), BOX = (x, y, z) => new V.BoxGeometry(x, y, z), CON = (r, h, s) => new V.ConeGeometry(r, h, s || 5), CYL = (a, b, h, s) => new V.CylinderGeometry(a, b, h, s || 6);
  function P(geo, mat, x, y, z, sx, sy, sz) { const m = new V.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); if (sx) m.scale.set(sx, sy || sx, sz || sx); return m; }
  const G = () => new V.Group();

  function quad(k, B) {
    const g = G(), A = [], body = P(SPH(0.34), k.fur, 0, 0.58, 0, 0.85, 0.82, 1.55); g.add(body, P(SPH(0.28), k.fur, 0, 0.66, 0.34, 1, 1, 0.9), P(SPH(0.2), k.lite, 0, 0.5, 0.05, 0.9, 0.55, 1.5));
    const head = G(); head.position.set(0, 0.74, 0.58);
    head.add(P(SPH(0.2), k.fur, 0, 0, 0, 1, 0.92, 1.05), P(BOX(0.15, 0.12, 0.24), k.lite, 0, -0.05, 0.2), P(SPH(0.035, 6, 5), k.dark, 0, 0, 0.33));
    [-1, 1].forEach(s => {
      head.add(P(CON(0.06, 0.18, 4), k.dark, s * 0.12, 0.2, -0.04), P(SPH(0.03, 6, 5), k.eye, s * 0.09, 0.06, 0.16, 1.5, 0.8, 0.8));
      const f = P(CON(0.02, 0.09, 4), k.bone, s * 0.05, -0.13, 0.27); f.rotation.x = Math.PI; head.add(f);
      if (B) { const h = P(CON(0.05, 0.3, 5), k.bone, s * 0.11, 0.3, 0); h.rotation.z = -s * 0.45; head.add(h); }
    });
    g.add(head);
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz]) => { const l = G(); l.position.set(sx * 0.21, 0.46, sz * 0.4); l.add(P(CYL(0.07, 0.045, 0.46), k.dark, 0, -0.23, 0), P(BOX(0.1, 0.05, 0.16), k.dark, 0, -0.46, 0.04)); g.add(l); A.push(l); });
    const tail = G(); tail.position.set(0, 0.62, -0.5); const tc = P(CON(0.07, 0.5, 5), k.fur, 0, 0.2, -0.08); tc.rotation.x = -1.2; tail.add(tc); g.add(tail);
    for (let i = 0; i < 6; i++) { const s = P(CON(0.045, B ? 0.26 : 0.15, 4), k.lite, 0, 0.9 - i * 0.012, 0.35 - i * 0.14); s.rotation.x = -0.25; g.add(s); }
    g.userData.anim = (t, mv) => { A.forEach((l, i) => { l.rotation.x = mv ? Math.sin(t * 9 + (i % 3 ? Math.PI : 0)) * 0.6 : 0; }); tail.rotation.y = Math.sin(t * 4) * 0.4; head.rotation.x = Math.sin(t * 2) * 0.04; body.scale.y = 0.82 + Math.sin(t * 2.2) * 0.015; };
    return g;
  }
  function snake(k, B) {
    const g = G(), S = [], n = B ? 12 : 9;
    for (let i = 0; i < n; i++) { const r = 0.2 - i * (0.13 / n), s = P(SPH(r, 9, 7), i % 2 ? k.fur : k.lite, 0, r * 0.95, 0.4 - i * 0.2); S.push(s); g.add(s); }
    const head = G(); head.position.set(0, 0.3, 0.55); head.add(P(SPH(0.2), k.fur, 0, 0, 0, 1, 0.75, 1.3));
    const tg = P(BOX(0.02, 0.01, 0.2), L(0xdc2626), 0, -0.04, 0.32); head.add(tg);
    [-1, 1].forEach(s => { head.add(P(SPH(0.032, 6, 5), k.eye, s * 0.11, 0.06, 0.15)); const f = P(CON(0.015, 0.08, 4), k.bone, s * 0.05, -0.07, 0.2); f.rotation.x = Math.PI; head.add(f); });
    g.add(head);
    g.userData.anim = (t, mv) => { const w = mv ? 6 : 2.2; S.forEach((s, i) => { s.position.x = Math.sin(t * w - i * 0.7) * (0.04 + i * 0.012); }); head.position.x = Math.sin(t * w + 0.7) * 0.05; head.rotation.y = Math.sin(t * 2.2) * 0.2; tg.scale.z = 0.6 + Math.abs(Math.sin(t * 7)) * 0.8; };
    return g;
  }
  function bird(k) {
    const g = G(), Wg = [], gold = L(0xfbbf24), beak = P(CON(0.05, 0.2, 4), gold, 0, 0.88, 0.52); beak.rotation.x = Math.PI / 2;
    g.add(P(SPH(0.22), k.fur, 0, 0.8, 0, 0.8, 0.8, 1.5), P(SPH(0.14), k.fur, 0, 0.9, 0.34), beak);
    [-1, 1].forEach(s => {
      g.add(P(SPH(0.025, 6, 5), k.eye, s * 0.07, 0.94, 0.42), P(CYL(0.012, 0.012, 0.25, 4), gold, s * 0.07, 0.55, 0));
      const w = G(); w.position.set(s * 0.17, 0.86, 0.02);
      for (let i = 0; i < 4; i++) w.add(P(BOX(0.5 - i * 0.07, 0.015, 0.14), i % 2 ? k.fur : k.lite, s * (0.25 - i * 0.03), 0, -i * 0.1));
      g.add(w); Wg.push([w, s]);
    });
    const tail = G(); tail.position.set(0, 0.8, -0.3);
    for (let i = -2; i <= 2; i++) { const f = P(BOX(0.05, 0.015, 0.34), k.lite, i * 0.05, 0, -0.17); f.rotation.y = i * 0.12; tail.add(f); }
    g.add(tail);
    g.userData.anim = (t, mv) => { const f = Math.sin(t * (mv ? 14 : 6)); Wg.forEach(([w, s]) => { w.rotation.z = s * f * 0.7; }); g.position.y = 0.25 + Math.abs(f) * 0.06; };
    return g;
  }
  function golem(k) {
    const g = G(), A = [];
    g.add(P(BOX(0.5, 0.52, 0.34), k.stone, 0, 0.9, 0), P(BOX(0.26, 0.24, 0.26), k.stone, 0, 1.3, 0.03), P(BOX(0.2, 0.05, 0.03), k.eye, 0, 1.31, 0.17), P(BOX(0.34, 0.2, 0.26), k.dark, 0, 0.6, 0), P(SPH(0.07, 6, 5), k.eye, 0, 0.92, 0.18));
    [-1, 1].forEach(s => {
      const a = G(); a.position.set(s * 0.36, 1.08, 0); a.add(P(BOX(0.15, 0.5, 0.15), k.stone, 0, -0.22, 0), P(BOX(0.22, 0.2, 0.22), k.dark, 0, -0.52, 0.02)); g.add(a); A.push(a);
      const l = G(); l.position.set(s * 0.14, 0.5, 0); l.add(P(BOX(0.17, 0.5, 0.17), k.stone, 0, -0.22, 0), P(BOX(0.2, 0.08, 0.28), k.dark, 0, -0.48, 0.04)); g.add(l); A.push(l);
      const sp = P(CON(0.07, 0.24, 4), k.bone, s * 0.3, 1.25, -0.02); sp.rotation.z = -s * 0.5; g.add(sp);
    });
    g.userData.anim = (t, mv) => { A.forEach((o, i) => { o.rotation.x = mv ? Math.sin(t * 7 + i * 1.6) * 0.5 : Math.sin(t * 1.5 + i) * 0.04; }); };
    return g;
  }
  function spider(k) {
    const g = G(), Lg = [];
    g.add(P(SPH(0.26), k.fur, 0, 0.42, -0.25, 1, 0.9, 1.25), P(SPH(0.18), k.dark, 0, 0.42, 0.18));
    for (let i = 0; i < 6; i++) g.add(P(SPH(0.022, 5, 4), k.eye, (i % 3 - 1) * 0.06, 0.5 + (i > 2 ? 0.05 : 0), 0.34));
    for (let i = 0; i < 8; i++) {
      const s = i < 4 ? -1 : 1, a = G(); a.position.set(s * 0.14, 0.42, 0.18 - (i % 4) * 0.14);
      const u = P(CYL(0.02, 0.016, 0.42, 4), k.dark, s * 0.2, 0.1, 0); u.rotation.z = -s * 1.0;
      const d = P(CYL(0.016, 0.008, 0.46, 4), k.dark, s * 0.44, -0.12, 0); d.rotation.z = s * 0.45; a.add(u, d); g.add(a); Lg.push(a);
    }
    [-1, 1].forEach(s => { const f = P(CON(0.03, 0.14, 4), k.bone, s * 0.06, 0.34, 0.32); f.rotation.x = Math.PI * 0.8; g.add(f); });
    g.userData.anim = (t, mv) => { Lg.forEach((a, i) => { a.rotation.y = mv ? Math.sin(t * 12 + i * 0.9) * 0.35 : Math.sin(t * 1.5 + i) * 0.03; }); };
    return g;
  }
  const KINDS = { quad, snake, bird, golem, spider };
  function kindOf(name) {
    const n = String(name || '').toLowerCase();
    if (/xà|rắn|mãng|trăn|giao|lươn/.test(n)) return 'snake';
    if (/điểu|ưng|hạc|phượng|chim|bằng|quạ|dơi|bức|diều|thứu|cú/.test(n)) return 'bird';
    if (/nhện|chu|rết|bò cạp|yết|bọ|ong|kiến|côn|trùng/.test(n)) return 'spider';
    if (/lang|sói|hổ|báo|sư|cẩu|hồ|ly|khuyển|thú|gấu|ngưu|trư|heo/.test(n)) return 'quad';
    if (/khôi|tượng|thạch|giáp|cốt|thi|quỷ|ma|hồn|linh|nhân|binh|vệ|tướng|tà/.test(n)) return 'golem';
    let h = 0; for (let i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) >>> 0;
    return ['quad', 'golem', 'spider', 'bird', 'snake'][h % 5];
  }
  function beast(name, hx, boss) {
    const c = new V.Color(hx), m = (f) => L(c.clone().multiplyScalar(f).getHex());
    const k = { fur: m(0.62), dark: m(0.3), lite: L(c.clone().lerp(new V.Color(0xf5f0e0), 0.6).getHex()), bone: L(0xe8e2d0), stone: L(new V.Color(0x7c8089).lerp(c, 0.3).getHex(), { flatShading: true }), eye: new V.MeshBasicMaterial({ color: boss ? 0xfacc15 : 0xff3b30 }) };
    return KINDS[kindOf(name)](k, boss);
  }
  function rebeast(W, m) {
    if (!m || !m.tpl || !m.b) return;
    if (m.beast) { m.g.remove(m.beast); W.S.disposeObject3D(m.beast); m.beast = null; }
    m.b.visible = false;
    m.g.children.forEach(o => { if (o.geometry && o.geometry.type === 'BoxGeometry' && o.material && o.material.type === 'MeshBasicMaterial') o.visible = false; });
    const hx = (T.DATA.ELEMENTS[m.tpl.element] || {}).hex || 0xef4444;
    m.beast = beast(m.tpl.name, hx, m.boss); m.g.add(m.beast);
  }
  function animateMobs(W, t) {
    (W.mon || []).forEach(m => {
      if (!m.beast || !m.g.visible) return;
      const px = m._ax === undefined ? m.x : m._ax, pz = m._az === undefined ? m.z : m._az;
      m._ax = m.x; m._az = m.z; m.beast.userData.anim(t + m.ph, Math.hypot(m.x - px, m.z - pz) > 1e-4);
    });
  }

  /* ---------- NHÂN VẬT: tóc bạc dựng, mắt đỏ, khăn cổ đen, áo đen, hào quang tím ---------- */
  function hero(S) {
    const g = S && S.charGroup; if (!g || g.userData.anime) return; g.userData.anime = 1;
    const s = T.State.data, custom = s && s.appearance && s.appearance.customRobeHex;
    g.children.slice().forEach(o => {
      if (!o.isMesh) return;
      const h = o.material && o.material.color && o.material.color.getHex(), gp = o.geometry.parameters || {};
      if (o.position.y >= 2.0 && o.position.y < 2.2) o.visible = false;                 // bỏ búi tóc, trâm, mão
      if (h === 0x111827) o.material.color.setHex(0xbfc6d4);                           // tóc bạc
      if (h === 0x0f172a) { o.material.color.setHex(0xff2233); o.scale.set(2, 0.7, 0.5); o.rotation.z = o.position.x > 0 ? -0.22 : 0.22; } // mắt đỏ xếch
      if (o.geometry.type === 'CylinderGeometry' && gp.height === 0.92 && !custom) o.material.color.setHex(0x14141c); // áo đen
      if (o.geometry.type === 'CylinderGeometry' && gp.height === 0.1) o.material.color.setHex(0x6d4fd0);            // đai tím
    });
    const hm = new V.MeshStandardMaterial({ color: 0xbfc6d4, roughness: 0.5, metalness: 0.15 }), sc = new V.MeshStandardMaterial({ color: 0x23232c, roughness: 0.95 });
    const add = (geo, mat, x, y, z, rx, ry, rz) => { const m = new V.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); g.add(m); return m; };
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, r = 0.09 + (i % 3) * 0.03, long = i === 2 || i === 7; add(new V.ConeGeometry(0.035, long ? 0.62 : 0.2 + (i % 4) * 0.05, 4), hm, Math.cos(a) * r, long ? 2.12 : 2.0, Math.sin(a) * r - 0.02, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); }
    for (let i = -3; i <= 3; i++) { const len = 0.16 + (i === 0 ? 0.1 : 0) + (Math.abs(i) === 1 ? 0.06 : 0); add(new V.ConeGeometry(0.05, len, 4), hm, i * 0.05, 2.05 - len / 2, 0.2 - Math.abs(i) * 0.012, Math.PI - 0.25, 0, i * -0.12); }
    [-1, 1].forEach(x => { add(new V.ConeGeometry(0.04, 0.62, 4), hm, x * 0.2, 1.62, 0.1, Math.PI, 0, x * 0.12); add(new V.ConeGeometry(0.03, 0.4, 4), hm, x * 0.22, 1.72, 0, Math.PI, 0, x * 0.18); });
    [[0.19, 0.06, 1.58], [0.225, 0.075, 1.5], [0.26, 0.08, 1.42]].forEach(([R, r, y]) => add(new V.TorusGeometry(R, r, 8, 20), sc, 0, y, 0.01, Math.PI / 2));
    add(new V.BoxGeometry(0.2, 0.34, 0.05), sc, 0.06, 1.22, 0.24, 0.12, 0, -0.08); add(new V.BoxGeometry(0.16, 0.5, 0.04), sc, -0.14, 1.2, -0.27, -0.12, 0, 0.1);
    const soft = T.Fx4D && T.Fx4D.tex ? T.Fx4D.tex('soft') : null;
    if (soft) {
      const glow = (c, w, h, x, y, z, o) => { const sp = new V.Sprite(new V.SpriteMaterial({ map: soft, color: c, transparent: true, depthWrite: false, blending: V.AdditiveBlending, opacity: o, fog: false })); sp.scale.set(w, h, 1); sp.position.set(x, y, z); g.add(sp); };
      glow(0xff2030, 0.16, 0.1, -0.075, 1.82, 0.2, 0.85); glow(0xff2030, 0.16, 0.1, 0.075, 1.82, 0.2, 0.85); glow(0x7c3aed, 2.2, 2.6, 0, 1.2, -0.3, 0.4);
    }
  }

  /* ---------- NÚT CHIÊU THỨC ngoài thế giới: bấm để tung chiêu đầu vào yêu thú gần nhất ---------- */
  const EL = { kim: '金', moc: '木', thuy: '水', hoa: '火', tho: '土' }, cd = {};
  const total = sk => (2 + 1.6 * (T.Combat && T.Combat.skillCd ? T.Combat.skillCd(sk) : 0)) * 1000;
  const hex = v => typeof v === 'number' ? '#' + (v >>> 0).toString(16).padStart(6, '0') : (v || '#f0a92a');
  function cast(sk) {
    const W = T.World, S = W && W.S, s = T.State.data, U = T.UI, now = performance.now();
    if (!W || !S || T.State.activeBattle || (cd[sk.id] || 0) > now) return;
    if (!(s.mp >= sk.mpCost || (s.custom && s.custom.godMode))) { U.toast('Không đủ linh lực để thi triển.', 'rose'); return; }
    let best = null, bd = 9;
    (W.mon || []).forEach(m => { if (m.dead || m.off > 0 || !m.g.visible) return; const d = Math.hypot(m.x - S.pos.x, m.z - S.pos.z); if (d < bd) { bd = d; best = m; } });
    if (!best) { U.toast('Chưa có yêu thú trong tầm 9 bước.', 'amber'); return; }
    cd[sk.id] = now + total(sk);
    W.encounter(best);
    if (T.State.activeBattle) T.Combat.useSkill(sk.id); else S.skillFx(sk.fx || 'burst', sk.fxColor);
    dock();
  }
  function dock() {
    const wrap = document.getElementById('stage-wrap'), W = T.World, s = T.State && T.State.data; let d = document.getElementById('skill-dock');
    if (!(wrap && W && W.dyn && s && !T.State.activeBattle)) { if (d) d.hidden = true; return; }
    if (!d) { d = document.createElement('div'); d.id = 'skill-dock'; wrap.appendChild(d); }
    d.hidden = false;
    const list = T.DATA.SKILLS.filter(k => k.cat !== 'bi_dong' && (!k.reqArt || ((s.arts || {})[k.reqArt] || 0) > 0 || (s.custom && s.custom.godMode))), sig = list.map(k => k.id).join();
    if (d._sig !== sig) {
      d._sig = sig; d.innerHTML = '';
      list.forEach(sk => {
        const b = document.createElement('button'); b.dataset.id = sk.id; b.title = sk.name + ' · ' + sk.mpCost + ' linh lực'; b.setAttribute('aria-label', sk.name);
        b.style.setProperty('--c', hex(sk.fxColor)); b.innerHTML = '<span class="han">' + (EL[sk.el] || '技') + '</span><i></i><b>' + sk.mpCost + '</b>';
        b.addEventListener('click', () => cast(sk)); d.appendChild(b);
      });
    }
    const now = performance.now();
    Array.prototype.forEach.call(d.children, b => {
      const sk = list.find(k => k.id === b.dataset.id), left = Math.max(0, (cd[b.dataset.id] || 0) - now);
      b.firstChild.nextSibling.style.setProperty('--cd', sk && left ? (left / total(sk) * 360).toFixed(0) + 'deg' : '0deg');
      b.style.opacity = s.mp >= (sk ? sk.mpCost : 0) || (s.custom && s.custom.godMode) ? 1 : 0.5;
    });
  }
  function css() {
    const st = document.createElement('style');
    st.textContent = '#skill-dock{position:absolute;right:.8rem;bottom:1.2rem;z-index:6;display:flex;flex-direction:column-reverse;flex-wrap:wrap-reverse;gap:.55rem;max-height:72%;pointer-events:none}'
      + '#skill-dock[hidden]{display:none}'
      + '#skill-dock button{pointer-events:auto;position:relative;width:46px;height:46px;border-radius:50%;border:1.5px solid var(--c);background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.2),rgba(10,14,36,.92) 65%);color:#fff;font-size:1.3rem;line-height:1;text-shadow:0 0 8px var(--c);box-shadow:0 0 12px -2px var(--c),inset 0 0 10px rgba(0,0,0,.6);transition:transform .08s;transform:scale(var(--ctrl-scale,1))}'
      + '#skill-dock button:active{transform:scale(.88)}'
      + '#skill-dock button i{position:absolute;inset:-1.5px;border-radius:50%;background:conic-gradient(rgba(2,6,23,.8) var(--cd,0deg),transparent 0);pointer-events:none}'
      + '#skill-dock button b{position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);font:700 9px/1 sans-serif;color:#7dd3fc;background:#0b1026;border-radius:6px;padding:1px 4px}'
      + 'body.ctrl-left #skill-dock{right:auto;left:.8rem}body.stage-compact #skill-dock,body.photo-mode #skill-dock{display:none}'
      + '.skill-atk-btn{border:1px solid rgba(251,191,36,.35);box-shadow:inset 0 -2px 0 rgba(0,0,0,.25);transition:transform .08s}.skill-atk-btn:active{transform:scale(.96)}';
    document.head.appendChild(st);
  }

  /* ---------- gắn vào code cũ ---------- */
  function hook() {
    const W = T.World, S = T.Scene3D; if (!W || !S || W._real) return;
    W._real = 1;
    const rs = W.respawn; W.respawn = function (m) { const r = rs.apply(this, arguments); try { rebeast(this, m); } catch (e) { /* giữ hình cũ */ } return r; };
    const mo = W.monsters; W.monsters = function (Sc, dt, t) { try { upgradeTrees(this); } catch (e) { /* giữ cây cũ */ } const r = mo.apply(this, arguments); try { animateMobs(this, t); } catch (e) { /* bỏ qua */ } return r; };
    const rc = S.rebuildCharacter; S.rebuildCharacter = function () { const r = rc.apply(this, arguments); try { hero(this); } catch (e) { /* giữ hình cũ */ } return r; };
    try { hero(S); } catch (e) { /* chưa dựng nhân vật */ }
  }
  css(); hook(); setInterval(() => { try { hook(); dock(); } catch (e) { /* bỏ qua */ } }, 250);
})();
