window.TuTien = window.TuTien || {};

/* Bản v8: HÀNH TINH (lõi toán, không đụng tới Three.js nên kiểm thử được bằng Node).
   Quy ước: 1 đơn vị = 1 mét. Thế giới là mặt phẳng cuốn vòng cỡ Trái Đất (bán kính 6.371 km):
   - Chiều Đông-Tây (x): chu vi C = 40.030,2 km. Bay hết một vòng thì về đúng chỗ cũ (toạ độ x không bị chặn).
   - Chiều Bắc-Nam (z): từ cực Bắc (z = -ZMAX) tới cực Nam (z = +ZMAX), mỗi nửa 10.007,6 km. Hai cực có kết giới chặn.
   - Các địa điểm (PLACES) là những dải vĩ độ: Phàm Trần nằm ở xích đạo, càng ra hai cực càng cao cấp.
   - Mỗi địa điểm có Sân Giữa (thủ phủ) ở kinh tuyến gốc x = 0. Mọi cảnh vật khác sinh ra từ hàm băm theo ô 128 m
     (nên không tốn bộ nhớ, đi đâu cũng có cảnh, và cùng một chỗ luôn ra cùng một cảnh).
   - Ở độ cao lớn (ngự kiếm tầng Ⅲ trở lên) game chuyển sang các lớp cảnh LOD thô hơn (đồi, núi, rừng, hồ cỡ lớn). */
TuTien.Planet = {
  RADIUS: 6371000,
  CH: 128,                 // cạnh một ô gần (m)
  NX: 312736,              // số ô gần quanh một vòng: C = NX * CH
  C: 40030208,             // chu vi (m). C = 2^12 x 29 x 337, nên chia hết cho các cỡ ô và cỡ nhiễu bên dưới
  ZMAX: 10007552,          // C / 4: tới cực
  SEED: 20261210,

  /* Các lớp cảnh theo độ cao. cell: cạnh ô (m, đều chia hết C); n: bán kính cửa sổ (số ô mỗi phía);
     hmax: chiều cao núi tối đa (m); npk/nhill/nfor: số núi/đồi/rừng mỗi ô; lake: xác suất có hồ mỗi ô. */
  LODS: [
    { cell: 128 },
    { cell: 1024,   n: 2, hmax: 30,    npk: 7,   nhill: 12,  nfor: 26,  lake: 0.35 },
    { cell: 4096,   n: 3, hmax: 240,   npk: 9,   nhill: 14,  nfor: 30,  lake: 0.4 },
    { cell: 29696,  n: 2, hmax: 1700,  npk: 24,  nhill: 30,  nfor: 46,  lake: 0.9 },
    { cell: 345088, n: 2, hmax: 14000, npk: 40,  nhill: 46,  nfor: 64,  lake: 1.4 }
  ],

  /* 6 tầng ngự kiếm. v: tốc độ (m/s); mp: linh lực mỗi giây khi bay hết tốc độ (đứng yên chỉ tốn 25%);
     alt: độ cao bay (m); realm: tên cảnh giới mở khoá (regex, mặc định Trúc Cơ); col: màu kiếm. */
  TIERS: [
    { name: 'Đạp Kiếm',        v: 30,      mp: 2,   alt: 3,     realm: /Trúc Cơ/,    col: 0x38bdf8 },
    { name: 'Ngự Phong',       v: 150,     mp: 4,   alt: 14,    realm: /Trúc Cơ/,    col: 0x34d399 },
    { name: 'Lăng Vân',        v: 1200,    mp: 9,   alt: 90,    realm: /Kim Đan/,    col: 0xfacc15 },
    { name: 'Phá Không',       v: 10000,   mp: 22,  alt: 700,   realm: /Nguyên Anh/, col: 0xfb923c },
    { name: 'Tinh Hà',         v: 80000,   mp: 55,  alt: 5000,  realm: /Hóa Thần/,   col: 0xf472b6 },
    { name: 'Thuấn Di Vạn Lý', v: 600000,  mp: 140, alt: 40000, realm: /Luyện Hư/,   col: 0xa78bfa }
  ],

  // ---------- Toạ độ ----------
  mod(a, n) { return ((a % n) + n) % n; },
  wrapDX(d) { return d - Math.round(d / this.C) * this.C; },          // chênh lệch Đông-Tây ngắn nhất
  normX(x) { return x - Math.round(x / this.C) * this.C; },           // đưa x về [-C/2, C/2]
  clampZ(z) { const m = this.ZMAX - 40; return z < -m ? -m : z > m ? m : z; },
  // Vector ngắn nhất từ A tới B (có xét cuốn vòng)
  vec(ax, az, bx, bz) { const dx = this.wrapDX(bx - ax), dz = bz - az; return { dx, dz, d: Math.hypot(dx, dz) }; },

  // ---------- Vùng (địa điểm) theo vĩ độ ----------
  EDGE_POW: 1.2,
  _eg: {},
  // Ranh giới các dải: [0, e1, ..., ZMAX]. Dải i nằm giữa e[i] và e[i+1] (tính theo |z|).
  edges(n) {
    n = Math.max(1, n | 0);
    if (!this._eg[n]) { const e = [0]; for (let i = 1; i < n; i++) e.push(this.ZMAX * Math.pow(i / n, this.EDGE_POW)); e.push(this.ZMAX); this._eg[n] = e; }
    return this._eg[n];
  },
  region(gz, n) { const a = Math.abs(gz), e = this.edges(n); for (let i = n - 1; i > 0; i--) if (a >= e[i]) return i; return 0; },
  // Sân Giữa của địa điểm k. sign < 0: nửa Bắc (z âm), sign > 0: nửa Nam. Phàm Trần (k = 0) ở xích đạo.
  hubZ(k, n, sign) { if (k <= 0) return 0; const e = this.edges(n); return (sign < 0 ? -1 : 1) * (e[k] + e[k + 1]) / 2; },
  _hb: {},
  hubs(n) {
    n = Math.max(1, n | 0);
    if (!this._hb[n]) {
      const out = [{ k: 0, gx: 0, gz: 0 }];
      for (let k = 1; k < n; k++) { out.push({ k, gx: 0, gz: this.hubZ(k, n, -1) }); out.push({ k, gx: 0, gz: this.hubZ(k, n, 1) }); }
      this._hb[n] = out;
    }
    return this._hb[n];
  },
  // Sân Giữa gần nhất tính theo toạ độ (gx, gz). Trả về { hub, d, dx, dz } (dx, dz: từ người chơi tới sân).
  nearestHub(gx, gz, n) {
    let best = null;
    for (const h of this.hubs(n)) {
      const dx = this.wrapDX(h.gx - gx), dz = h.gz - gz, d = Math.hypot(dx, dz);
      if (!best || d < best.d) best = { hub: h, d, dx, dz };
    }
    return best;
  },

  // ---------- Băm và nhiễu ----------
  hash(a, b, c) {
    let h = (Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul(b | 0, 0x165667b1) ^ Math.imul((c | 0) + 0x9e3779b9, 0x85ebca6b)) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0; h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
    return (h ^ (h >>> 15)) >>> 0;
  },
  rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  },
  // Nhiễu giá trị tuần hoàn theo x (chu kỳ C) nên không có đường nối ở chỗ cuốn vòng. L: bước lưới (m), phải chia hết C.
  noiseP(gx, gz, L, seed) {
    const per = Math.round(this.C / L), x = gx / L, z = gz / L, x0 = Math.floor(x), z0 = Math.floor(z), fx = x - x0, fz = z - z0;
    const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz), h = (i, j) => this.hash(this.mod(i, per), j, seed) / 4294967296;
    const a = h(x0, z0), b = h(x0 + 1, z0), c = h(x0, z0 + 1), d = h(x0 + 1, z0 + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  },
  // Sinh thái tại một điểm (gần: 3 tầng nhiễu 4096/1024/256 m).
  biome(gx, gz) {
    const F = this.noiseP(gx, gz, 4096, 11) * 0.55 + this.noiseP(gx, gz, 1024, 12) * 0.3 + this.noiseP(gx, gz, 256, 13) * 0.15;
    const R = this.noiseP(gx, gz, 4096, 21) * 0.5 + this.noiseP(gx, gz, 1024, 22) * 0.5;
    const W = this.noiseP(gx, gz, 4096, 31);
    return { F, R, W, dens: Math.max(0, Math.min(1.4, 1.7 * F - 0.35)) };
  },
  // Sinh thái cho lớp thô: một tầng nhiễu cỡ ô.
  biomeL(gx, gz, cell) {
    const F = this.noiseP(gx, gz, cell, 51), R = this.noiseP(gx, gz, cell, 52), W = this.noiseP(gx, gz, cell, 53);
    return { F, R, W, dens: Math.max(0, Math.min(1.4, 1.7 * F - 0.35)) };
  },

  // ---------- Sinh ô gần (128 m) ----------
  // Vùng loại trừ quanh các Sân Giữa (toạ độ trong ô): sân giữa bán kính 26 m và bia địa danh ở 90 m phía Bắc.
  hubExcl(cxm, cz, n) {
    const out = [], CH = this.CH;
    for (const h of this.hubs(n)) {
      const hx = this.wrapDX(h.gx - cxm * CH), hz = h.gz - cz * CH;
      if (hx > -130 && hx < CH + 130 && hz > -40 && hz < CH + 200) { out.push([hx, hz, 26]); out.push([hx, hz - 90, 12]); }
    }
    return out;
  },

  /* Nội dung một ô. ctx: { n: số địa điểm, hazW: [trọng số từng loại nguy hiểm tại địa điểm này], hazR: [[r nhỏ, r lớn]],
     poiW: [trọng số từng điểm bất ngờ], veinP: xác suất Linh Huyệt }. Toạ độ trả về nằm trong ô: x, z ∈ [0, 128). */
  chunk(cxm, cz, ctx) {
    ctx = ctx || {};
    const CH = this.CH, rnd = this.rng(this.hash(cxm, cz, this.SEED)), gx = cxm * CH + CH / 2, gz = cz * CH + CH / 2;
    const b = this.biome(gx, gz), ex = this.hubExcl(cxm, cz, ctx.n || 5);
    // Quanh Sân Giữa luôn có rừng thưa vừa phải (không bao giờ trọc), xa dần thì theo sinh thái tự nhiên
    let hd = 1e9; for (const h of this.hubs(ctx.n || 5)) hd = Math.min(hd, Math.hypot(this.wrapDX(h.gx - gx), h.gz - gz));
    if (hd < 700) { const w = 1 - hd / 700; b.dens = Math.max(b.dens, 0.4 + 0.4 * w); b.F = Math.max(b.F, 0.45 + 0.2 * w); b.R = Math.max(b.R, 0.3); }
    const out = { cxm, cz, F: b.F, trees: [], rocks: [], tufts: [], lakes: [], spots: [], haz: [], mons: [], veins: [], caves: [], isles: [] };
    const cnt = l => { const f = Math.floor(l); return f + (rnd() < l - f ? 1 : 0); };
    const clear = (x, z, r) => {
      for (let i = 0; i < ex.length; i++) { const e = ex[i], dx = x - e[0], dz = z - e[1], rr = e[2] + r; if (dx * dx + dz * dz < rr * rr) return false; }
      for (let i = 0; i < out.lakes.length; i++) { const l = out.lakes[i], dx = x - l[0], dz = z - l[1], rr = l[2] + r; if (dx * dx + dz * dz < rr * rr) return false; }
      return true;
    };
    const at = (r) => ({ x: r + rnd() * (CH - 2 * r), z: r + rnd() * (CH - 2 * r) });

    // Hồ nước (trang trí, đi qua được)
    if (b.W > 0.62 && rnd() < Math.min(0.9, (b.W - 0.55) * 3.2)) {
      const r = 14 + rnd() * 30, p = at(r); if (clear(p.x, p.z, r * 0.2)) out.lakes.push([p.x, p.z, r]);
    }
    // Cây
    const nt = Math.round(34 * b.dens * (0.8 + rnd() * 0.4));
    for (let i = 0; i < nt; i++) {
      const giant = rnd() < 0.03, k = giant ? 1.7 + rnd() * 0.5 : 0.7 + rnd() * 0.8, p = at(1.2);
      if (!clear(p.x, p.z, 0.9 * k)) continue;
      out.trees.push([p.x, p.z, k, k * (0.85 + rnd() * 0.5), rnd() * 6.283, giant ? 1 : 0]);
    }
    // Đá
    const nr = Math.round(2 + 8 * b.R * b.R * (0.8 + rnd() * 0.4));
    for (let i = 0; i < nr; i++) {
      const k = 0.5 + rnd() * 1.1 + (rnd() < 0.06 ? 1.2 : 0), p = at(1.5);
      if (!clear(p.x, p.z, 0.8 * k)) continue;
      out.rocks.push([p.x, p.z, k, k * (0.6 + rnd() * 0.7), rnd() * 6.283, k > 1.5 ? 1 : 0]);
    }
    // Cỏ
    const ng = Math.round(48 * (0.3 + b.F) * (0.8 + rnd() * 0.4));
    for (let i = 0; i < ng; i++) { const k = 0.7 + rnd(), p = at(0.5); if (clear(p.x, p.z, 0.3)) out.tufts.push([p.x, p.z, k, k, rnd() * 6.283]); }

    // Điểm hái thuốc, đào quặng, điểm bất ngờ
    const sp = (t, extra) => { const p = at(2), o = Object.assign({ t, x: p.x, z: p.z, ry: rnd() * 6.283 }, extra); return clear(p.x, p.z, 1.6) ? o : null; };
    for (let i = 0, n = cnt(1.0 * (0.4 + b.F)); i < n; i++) { const o = sp('h'); if (o) { o.i = i; out.spots.push(o); } }
    for (let i = 0, n = cnt(0.8 * (0.4 + b.R)); i < n; i++) { const o = sp('o'); if (o) { o.i = i; out.spots.push(o); } }
    const pw = Array.isArray(ctx.poiW) ? ctx.poiW : [], psum = pw.reduce((a, w) => a + (+w || 0), 0);
    if (psum > 0) {
      for (let i = 0, n = cnt(0.28); i < n; i++) {
        let r = rnd() * psum, q = 0; for (let j = 0; j < pw.length; j++) { r -= +pw[j] || 0; if (r <= 0) { q = j; break; } }
        const o = sp('p', { q }); if (o) { o.i = i; out.spots.push(o); }
      }
    }
    // Vùng nguy hiểm: mỗi loại tuỳ trọng số tại địa điểm
    const hw = Array.isArray(ctx.hazW) ? ctx.hazW : [], hr = Array.isArray(ctx.hazR) ? ctx.hazR : [];
    for (let i = 0; i < hw.length; i++) {
      const w = +hw[i] || 0; if (w <= 0 || rnd() >= Math.min(0.5, w * 0.035)) continue;
      const rr = hr[i] || [2.2, 3.4], r = (rr[0] + rnd() * Math.max(0, rr[1] - rr[0])) * 2.4, p = at(r + 1);
      if (clear(p.x, p.z, r)) out.haz.push({ i, x: p.x, z: p.z, r });
    }
    // Quái lang thang
    for (let i = 0, n = cnt(1.6 * (0.5 + b.F)); i < n; i++) { const p = at(3); if (clear(p.x, p.z, 1)) out.mons.push({ x: p.x, z: p.z, i }); }
    // Linh Huyệt, hang động, đảo nổi (hiếm)
    if (rnd() < (ctx.veinP == null ? 0.05 : ctx.veinP)) { const p = at(8); if (clear(p.x, p.z, 7)) out.veins.push({ x: p.x, z: p.z, r: 6 }); }
    if (rnd() < 0.035) { const p = at(6); if (clear(p.x, p.z, 4)) out.caves.push({ x: p.x, z: p.z }); }
    if (rnd() < 0.045) { const p = at(8); if (clear(p.x, p.z, 6)) out.isles.push({ x: p.x, z: p.z }); }
    return out;
  },

  // ---------- Sinh ô thô (lớp LOD 1..4) ----------
  // Toạ độ trả về tính từ góc ô, đơn vị mét. peaks/hills: [x, z, bán kính, cao, góc xoay]; forests: [x, z, bán kính, cao]; lakes: [x, z, r].
  macro(l, cxu, czu) {
    const L = this.LODS[l], cell = L.cell, ncx = Math.round(this.C / cell), cxm = this.mod(cxu, ncx);
    const rnd = this.rng(this.hash(cxm, czu, this.SEED + 100 + l)), out = { peaks: [], hills: [], forests: [], lakes: [] };
    const gx0 = cxm * cell, gz0 = czu * cell, h0 = L.hmax;
    for (let i = 0; i < L.npk; i++) {
      const x = rnd() * cell, z = rnd() * cell, b = this.biomeL(gx0 + x, gz0 + z, cell);
      if (rnd() > 0.15 + b.R * 1.1) continue;
      const h = h0 * (0.25 + 0.75 * rnd() * (0.4 + b.R)), rad = h * (2.2 + 2 * rnd());
      out.peaks.push([x, z, rad, Math.min(h, h0), rnd() * 6.283]);
    }
    for (let i = 0; i < L.nhill; i++) {
      const x = rnd() * cell, z = rnd() * cell, h = h0 * (0.08 + 0.2 * rnd()), rad = h * (3 + 3 * rnd());
      out.hills.push([x, z, rad, h, rnd() * 6.283]);
    }
    for (let i = 0; i < L.nfor; i++) {
      const x = rnd() * cell, z = rnd() * cell, b = this.biomeL(gx0 + x, gz0 + z, cell);
      if (rnd() > b.dens * 0.8 + 0.05) continue;
      const rad = h0 * (0.12 + 0.3 * rnd()) * (L.cell > 20000 ? 1.4 : 1);
      out.forests.push([x, z, rad, rad * (1.2 + rnd())]);
    }
    const bc = this.biomeL(gx0 + cell / 2, gz0 + cell / 2, cell);
    for (let i = 0, n = Math.floor(L.lake * (bc.W > 0.45 ? 1.6 : 0.5)) + (rnd() < (L.lake * (bc.W > 0.45 ? 1.6 : 0.5)) % 1 ? 1 : 0); i < n; i++) {
      const r = h0 * (0.8 + 2.2 * rnd()); out.lakes.push([rnd() * cell, rnd() * cell, r]);
    }
    return out;
  },

  // ---------- Ngự kiếm ----------
  lodForLift(lift) { return lift < 60 ? 0 : lift < 500 ? 1 : lift < 3000 ? 2 : lift < 25000 ? 3 : 4; },
  // Tầm nhìn (m): ở mặt đất ~110 m (như cũ), càng cao càng xa. Dùng cho sương mù và mặt phẳng cắt xa.
  visFor(lift) { return Math.max(110, 40 + lift * 12); },
  // Mức cảnh giới tối thiểu cho từng tầng: tìm cảnh giới đầu tiên khớp regex trong danh sách REALMS.
  tierRealm(i, realms) {
    const T = this.TIERS[i]; if (!T) return 0;
    const idx = (realms || []).findIndex(r => T.realm.test(r.name));
    return idx < 0 ? (i < 2 ? 9 : 12 + i * 2) : idx;
  },
  tierMax(realmIdx, realms, god) {
    if (god) return this.TIERS.length - 1;
    let m = -1; for (let i = 0; i < this.TIERS.length; i++) if (realmIdx >= this.tierRealm(i, realms)) m = i;
    return m;
  },

  // ---------- Định dạng ----------
  fmtN(n, d) { return Number(n).toLocaleString('vi-VN', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); },
  fmtDist(m) {
    m = Math.abs(m);
    if (m < 1000) return Math.round(m) + ' m';
    const km = m / 1000;
    return this.fmtN(km, km < 10 ? 2 : km < 100 ? 1 : 0) + ' km';
  },
  fmtSpeed(v) {
    v = Math.abs(v);
    if (v < 1000) return this.fmtN(v, v < 10 ? 1 : 0) + ' m/s';
    return this.fmtN(v / 1000, v < 10000 ? 2 : v < 100000 ? 1 : 0) + ' km/s';
  },
  fmtTime(s) {
    s = Math.max(0, Math.ceil(s));
    if (s < 60) return s + ' giây';
    if (s < 3600) return Math.floor(s / 60) + ' phút ' + (s % 60) + ' giây';
    if (s < 86400) return Math.floor(s / 3600) + ' giờ ' + Math.floor((s % 3600) / 60) + ' phút';
    return Math.floor(s / 86400) + ' ngày ' + Math.floor((s % 86400) / 3600) + ' giờ';
  },
  // Toạ độ dạng "123,4 km Đông, 56,7 km Bắc" (Bắc là z âm).
  fmtCoord(gx, gz) {
    const x = this.normX(gx), ew = x >= 0 ? 'Đ' : 'T', ns = gz <= 0 ? 'B' : 'N';
    return this.fmtDist(Math.abs(x)) + ' ' + ew + ' · ' + this.fmtDist(Math.abs(gz)) + ' ' + ns;
  },

  // ---------- Bản đồ và sương mù khám phá toàn cầu (96 x 48 ô, mỗi ô ~417 km) ----------
  FOG_W: 96, FOG_H: 48,
  mapXY(gx, gz, W, H) { return { x: (this.normX(gx) / this.C + 0.5) * W, y: ((gz + this.ZMAX) / (2 * this.ZMAX)) * H }; },
  mapInv(x, y, W, H) { return { gx: (x / W - 0.5) * this.C, gz: (y / H) * 2 * this.ZMAX - this.ZMAX }; },
  fogCell(gx, gz) {
    const cx = Math.floor(((this.normX(gx) + this.C / 2) / this.C) * this.FOG_W), cz = Math.floor(((gz + this.ZMAX) / (2 * this.ZMAX)) * this.FOG_H);
    return { cx: Math.max(0, Math.min(this.FOG_W - 1, cx)), cz: Math.max(0, Math.min(this.FOG_H - 1, cz)) };
  },
  fogEncode(u8) { let s = ''; for (let i = 0; i < u8.length; i += 4) s += ((u8[i] ? 8 : 0) | (u8[i + 1] ? 4 : 0) | (u8[i + 2] ? 2 : 0) | (u8[i + 3] ? 1 : 0)).toString(16); return s; },
  fogDecode(str) {
    const u8 = new Uint8Array(this.FOG_W * this.FOG_H);
    if (typeof str !== 'string') return u8;
    for (let i = 0; i < u8.length / 4 && i < str.length; i++) {
      const v = parseInt(str[i], 16); if (!(v >= 0)) continue;
      u8[i * 4] = v & 8 ? 1 : 0; u8[i * 4 + 1] = v & 4 ? 1 : 0; u8[i * 4 + 2] = v & 2 ? 1 : 0; u8[i * 4 + 3] = v & 1 ? 1 : 0;
    }
    return u8;
  }
};
