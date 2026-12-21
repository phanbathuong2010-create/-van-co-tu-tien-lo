window.TuTien = window.TuTien || {};
TuTien.World = TuTien.World || {};

/* Bản v8: HÀNH TINH. Luồng cảnh theo ô, gốc toạ độ nổi, Sân Giữa di động, kết giới theo vĩ độ.
   Toạ độ toàn cầu (mét) = (ox + S.pos.x, oz + S.pos.z). S.pos luôn nhỏ (dưới ~640 m) nhờ "rebase":
   khi người chơi đi xa gốc thì dời gốc theo bội số 128 m và trừ đều vị trí mọi vật đang có trong cảnh. */
Object.assign(TuTien.World, {
  ox: 0, oz: 0, reg: 0, lod: 0, chunks: null, win: null, anchor: null, wgrp: null, hub: null, hubK: -1, landmark: null, wall: null,
  _cc: null, _mc: null, _pctx: null, _fogU: null, _saveT: 0, _barT: 0, _bossT: 0, _expT: 0, _alt: -1, _fogK: 1, _spdF: 0, pull: 0, minRad: 0,
  _fov0: 44, _far: 180, _near: 0.1, _cap: null, _stc: null, _hubD: 1e9, instRet: null,

  n() { return TuTien.DATA.PLACES.length; },
  gx() { return this.ox + this.S.pos.x; },
  gz() { return this.oz + this.S.pos.z; },
  cut(n) { return Math.ceil(n * (this._q || 1)); },
  placeIdx(id) { return Math.max(0, TuTien.DATA.PLACES.findIndex(p => p.id === id)); },

  // ---------- Khởi tạo ----------
  planetInit(S) {
    const P = TuTien.Planet, s = TuTien.State.data;
    this.ox = 0; this.oz = 0; this.lod = 0; this.win = null; this.chunks = new Map(); this._cc = new Map(); this._mc = new Map(); this._pctx = {};
    this.anchor = { x: 0, z: 0 }; this.hubK = -1; this.landmark = null; this.auto = null; this.wp = null; this.autoOn = false;
    this.pull = 0; this._alt = -1; this._fogK = 1; this._spdF = 0; this._saveT = 0; this._barT = 0; this._bossT = 0; this._expT = 0; this.instRet = null;
    this._fov0 = (S.camera && S.camera.fov) || 44; this._far = 180; this._near = 0.1; this._stc = null;
    this.R = 1e12; S.MOVE_R = 1e15; S.auto = null;
    this._fogStr = (s && s.planetFog) || ''; this._fogU = P.fogDecode(this._fogStr);
    const k = this.placeIdx(s && s.placeId), pl = s && s.planet;
    if (pl && isFinite(pl.gx) && isFinite(pl.gz) && P.region(+pl.gz, this.n()) === k) this.setGlobal(+pl.gx, P.clampZ(+pl.gz));
    else this.setGlobal(0, P.hubZ(k, this.n(), -1));
    if (pl && isFinite(pl.tier)) this.FLY.tier = Math.max(0, Math.min(P.TIERS.length - 1, Math.floor(pl.tier)));
  },

  // Đặt vị trí theo toạ độ toàn cầu (không đụng tới cảnh: gọi resetStream sau đó nếu cần)
  setGlobal(gx, gz) {
    const S = this.S, P = TuTien.Planet; gx = P.normX(gx);
    this.ox = Math.round(gx / P.CH) * P.CH; this.oz = Math.round(gz / P.CH) * P.CH;
    S.pos.x = gx - this.ox; S.pos.z = gz - this.oz;
  },

  // Dịch chuyển tức thời (chọn địa điểm, cổng, về sân giữa, thoát hang)
  teleportTo(gx, gz) {
    const S = this.S, P = TuTien.Planet, D = TuTien.DATA, s = TuTien.State.data;
    gz = P.clampZ(gz); this.setGlobal(gx, gz);
    S.target = null; S.vx = S.vz = 0; S.slip = 0; this.gliding = false; this.cancelAuto();
    const r = P.region(gz, this.n()); if (D.PLACES[r]) s.placeId = D.PLACES[r].id;
    if (this.tide) { this._tideIn = 240 + Math.random() * 120; this.tide = null; this.paintTide(); }
    this.applyPlace();
    this.lod = 0; this.resetStream(); this.updateHub(true);
    this._lock = 1.5; this._tick = 9;
  },

  // Đến Sân Giữa của một địa điểm. arrive: -1/+1 đứng lệch sang một bên (khi qua cổng), 0 đứng giữa.
  goPlace(id, arrive) {
    const P = TuTien.Planet, k = this.placeIdx(id), n = this.n(), sign = this.gz() < 0 ? -1 : 1;
    if (this.fly) this.land(); // tới Sân Giữa thì hạ kiếm xuống
    this.teleportTo((arrive || 0) * 16, P.hubZ(k, n, sign)); // qua cổng thì đứng gần cổng đối diện
  },

  // Về Sân Giữa gần nhất của địa điểm hiện tại (nút 歸)
  goHome() {
    const P = TuTien.Planet, n = this.n(), gz = this.gz(), k = this.reg, sign = gz < 0 ? -1 : 1;
    this.teleportTo(0, P.hubZ(k, n, sign));
  },

  // ---------- Dựng ô và cửa sổ cảnh ----------
  pctx(k) {
    let c = this._pctx[k]; if (c) return c;
    const D = TuTien.DATA, place = D.PLACES[k] || D.PLACES[0], haz = Array.isArray(D.HAZARDS) ? D.HAZARDS : [];
    const pois = (Array.isArray(D.WORLD_POIS) ? D.WORLD_POIS : []).filter(q => q && q.id && +(q.weight && q.weight[place.id]) > 0);
    const lo = h => +(h && h.r && h.r[0]) || 2;
    c = this._pctx[k] = {
      k, place, haz, pois, tier: Math.floor(k / 2), ex: this.EXTRA[place.id] || [],
      dgs: D.DUNGEONS.filter(d => (d.recRealm || 0) <= place.minRealm + 3).slice(-2),
      ctx: { n: this.n(), hazW: haz.map(h => +(h && h.places && h.places[place.id]) || 0), hazR: haz.map(h => [lo(h), Math.max(lo(h), +(h && h.r && h.r[1]) || lo(h))]), poiW: pois.map(q => +q.weight[place.id]), veinP: k >= 2 ? 0.07 : 0.05 }
    };
    return c;
  },

  chunkData(cxu, cz) {
    const P = TuTien.Planet, cxm = P.mod(cxu, P.NX), key = cxm + '|' + cz;
    let d = this._cc.get(key); if (d) return d;
    const k = P.region((cz + 0.5) * P.CH, this.n());
    d = P.chunk(cxm, cz, this.pctx(k).ctx); d.k = k;
    if (this._cc.size > 400) this._cc.clear();
    this._cc.set(key, d); return d;
  },

  macroData(l, cxu, cz) {
    const P = TuTien.Planet, ncx = Math.round(P.C / P.LODS[l].cell), key = l + '|' + P.mod(cxu, ncx) + '|' + cz;
    let d = this._mc.get(key); if (d) return d;
    d = P.macro(l, cxu, cz);
    if (this._mc.size > 500) this._mc.clear();
    this._mc.set(key, d); return d;
  },

  setMat(m, i, x, y, z, kx, ky, ry) {
    const a = m.instanceMatrix.array, o = i * 16, c = Math.cos(ry), s = Math.sin(ry);
    a[o] = c * kx; a[o + 1] = 0; a[o + 2] = -s * kx; a[o + 3] = 0; a[o + 4] = 0; a[o + 5] = ky; a[o + 6] = 0; a[o + 7] = 0;
    a[o + 8] = s * kx; a[o + 9] = 0; a[o + 10] = c * kx; a[o + 11] = 0; a[o + 12] = x; a[o + 13] = y; a[o + 14] = z; a[o + 15] = 1;
  },

  resetStream() {
    if (!this.S || !this.grp || !this.sc) return;
    this.syncChunks(null); this.win = null;
    this.streamTick(this.S, true);
  },

  // Dựng lại cửa sổ cảnh khi qua ô mới hoặc đổi lớp LOD theo độ cao
  streamTick(S, force) {
    const P = TuTien.Planet, lod = P.lodForLift(this.lift), L = P.LODS[lod], w = this.win;
    const cxu = Math.floor(this.gx() / L.cell), cz = Math.floor(this.gz() / L.cell);
    if (!force && w && w.l === lod && w.cx === cxu && w.cz === cz) return;
    this.lod = lod;
    if (lod === 0) { this.buildNear(cxu, cz); this.syncChunks(cxu, cz); } else { this.buildMacro(lod, cxu, cz); this.syncChunks(null); }
    this.win = { l: lod, cx: cxu, cz };
    this._stc = null;
  },

  // Lớp gần: cây, đá, cỏ, hồ của 5x5 ô quanh người chơi (một InstancedMesh mỗi loại, toạ độ tính từ góc cửa sổ)
  buildNear(cxu, cz) {
    const P = TuTien.Planet, sc = this.sc, N = 2, CH = P.CH, cap = this._cap, ax = (cxu - N) * CH, az = (cz - N) * CH;
    let nl = 0, nr = 0, ng = 0, nk = 0;
    for (let iz = 0; iz <= 2 * N; iz++) {
      for (let ix = 0; ix <= 2 * N; ix++) {
        const d = this.chunkData(cxu - N + ix, cz - N + iz), bx = ix * CH, bz = iz * CH;
        for (let i = 0, n = this.cut(d.trees.length); i < n && nl < cap.leaf; i++) { const t = d.trees[i]; this.setMat(sc.leaf, nl, bx + t[0], 0, bz + t[1], t[2], t[3], t[4]); this.setMat(sc.trunk, nl, bx + t[0], 0, bz + t[1], t[2], t[3], t[4]); nl++; }
        for (let i = 0, n = this.cut(d.rocks.length); i < n && nr < cap.rock; i++) { const t = d.rocks[i]; this.setMat(sc.rock, nr++, bx + t[0], 0, bz + t[1], t[2], t[3], t[4]); }
        for (let i = 0, n = this.cut(d.tufts.length); i < n && ng < cap.tuft; i++) { const t = d.tufts[i]; this.setMat(sc.tuft, ng++, bx + t[0], 0, bz + t[1], t[2], t[3], t[4]); }
        for (let i = 0; i < d.lakes.length && nk < cap.lake; i++) { const t = d.lakes[i]; this.setMat(sc.lake, nk++, bx + t[0], 0.03, bz + t[1], t[2], 1, 0); }
      }
    }
    sc.leaf.count = sc.trunk.count = nl; sc.rock.count = nr; sc.tuft.count = ng; sc.lake.count = nk; sc.peak.count = 0;
    this.placeWindow(ax, az);
  },

  // Lớp thô: đồi, núi, rừng, hồ cỡ lớn (khi bay cao)
  buildMacro(l, cxu, cz) {
    const P = TuTien.Planet, L = P.LODS[l], sc = this.sc, cell = L.cell, N = L.n, cap = this._cap, ax = (cxu - N) * cell, az = (cz - N) * cell;
    let np = 0, nh = 0, nf = 0, nk = 0;
    for (let iz = 0; iz <= 2 * N; iz++) {
      for (let ix = 0; ix <= 2 * N; ix++) {
        const d = this.macroData(l, cxu - N + ix, cz - N + iz), bx = ix * cell, bz = iz * cell;
        for (let i = 0; i < d.peaks.length && np < cap.peak; i++) { const p = d.peaks[i]; this.setMat(sc.peak, np++, bx + p[0], 0, bz + p[1], p[2], p[3], p[4]); }
        for (let i = 0; i < d.hills.length && nh < cap.rock; i++) { const h = d.hills[i], ky = h[3] / 1.2; this.setMat(sc.rock, nh++, bx + h[0], 0.3 * ky, bz + h[1], h[2] / 0.6, ky, h[4]); }
        for (let i = 0; i < d.forests.length && nf < cap.tuft; i++) { const f = d.forests[i]; this.setMat(sc.tuft, nf++, bx + f[0], 0, bz + f[1], f[2] / 0.16, f[3] / 0.5, 0); }
        for (let i = 0; i < d.lakes.length && nk < cap.lake; i++) { const k = d.lakes[i]; this.setMat(sc.lake, nk++, bx + k[0], 0.04, bz + k[1], k[2], 1, 0); }
      }
    }
    sc.leaf.count = sc.trunk.count = 0; sc.peak.count = np; sc.rock.count = nh; sc.tuft.count = nf; sc.lake.count = nk;
    this.placeWindow(ax, az);
  },

  placeWindow(ax, az) {
    Object.keys(this.sc).forEach(k => { const m = this.sc[k]; if (m && m.instanceMatrix) m.instanceMatrix.needsUpdate = true; }); // v24: bỏ qua các cờ _real, _v10 đặt chung trong sc
    this.anchor.x = ax; this.anchor.z = az;
    this.wgrp.position.set(ax - this.ox, 0, az - this.oz);
  },

  // ---------- Các ô gần có vật tương tác (hái thuốc, quặng, quái, nguy hiểm...) ----------
  syncChunks(cxu, cz) {
    if (cxu == null) { if (this.chunks.size) { Array.from(this.chunks.values()).forEach(c => this.unloadChunk(c)); this.rebuildObs(); } return; }
    let changed = false;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (!this.chunks.has((cxu + dx) + '|' + (cz + dz))) { this.loadChunk(cxu + dx, cz + dz); changed = true; } }
    Array.from(this.chunks.values()).forEach(c => { if (Math.max(Math.abs(c.cxu - cxu), Math.abs(c.cz - cz)) > 2) { this.unloadChunk(c); changed = true; } });
    if (changed) this.rebuildObs();
  },

  loadChunk(cxu, cz) {
    const P = TuTien.Planet, S = this.S, dyn = this.dyn, data = this.chunkData(cxu, cz), px = this.pctx(data.k), place = px.place, k = px.k;
    const lx0 = cxu * P.CH - this.ox, lz0 = cz * P.CH - this.oz, key = cxu + '|' + cz, tag = data.cxm + '.' + data.cz;
    const c = { key, cxu, cz, data, k, lx0, lz0, items: [], mons: [], haz: [], veins: [], isles: [] };
    this.chunks.set(key, c);
    const sps = this.spots(), herb = sps.find(x => x.id === 'herb'), ore = sps.find(x => x.id === 'ore');
    const add = (sp, i) => { const it = this.addSpot(sp, i, dyn, true); it.dyn = true; it.chunk = key; c.items.push(it); return it; };

    data.spots.forEach(sp => {
      const x = lx0 + sp.x, z = lz0 + sp.z;
      if (sp.t === 'h' && herb && herb.item) {
        const ext = px.ex[0];
        add(Object.assign({}, herb, { id: `${place.id}_h${tag}.${sp.i}`, x, z, ry: sp.ry, cd: 75, min: (+herb.min || 1) + px.tier, max: (+herb.max || 2) + px.tier,
          bonus: (Array.isArray(herb.bonus) ? herb.bonus : []).concat(ext ? [{ item: ext[0], rate: ext[1], minRealm: place.minRealm }] : []) }), 20 + sp.i);
      } else if (sp.t === 'o' && ore && ore.item) {
        const ext = px.ex[1];
        add(Object.assign({}, ore, { id: `${place.id}_o${tag}.${sp.i}`, x, z, ry: sp.ry, cd: 110, min: (+ore.min || 1) + px.tier, max: (+ore.max || 2) + px.tier,
          bonus: (Array.isArray(ore.bonus) ? ore.bonus : []).concat(ext ? [{ item: ext[0], rate: ext[1], minRealm: place.minRealm }] : []) }), 40 + sp.i);
      } else if (sp.t === 'p') {
        const q = px.pois[sp.q]; if (!q) return;
        add(Object.assign({}, q, { id: `${place.id}_p${tag}.${sp.i}`, poi: q.id, x, z, ry: sp.ry, cd: Math.max(30, +q.cd || 1200) }), 60 + sp.i);
      }
    });

    data.haz.forEach(hz => {
      const h = px.haz[hz.i]; if (!h) return;
      const x = lx0 + hz.x, z = lz0 + hz.z, r = hz.r, col = h.color != null ? h.color : 0xef4444;
      const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.42, depthWrite: false }));
      disc.rotation.x = -Math.PI / 2; disc.position.set(x, 0.03, z);
      const rim = new THREE.Mesh(new THREE.RingGeometry(r - 0.16, r, 36), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }));
      rim.rotation.x = -Math.PI / 2; rim.position.set(x, 0.035, z);
      dyn.add(disc, rim);
      const e = { h, x, z, r, disc, rim, ph: (hz.x * 7 + hz.z * 3) % 6, css: '#' + (col >>> 0).toString(16).padStart(6, '0'), chunk: key };
      this.haz.push(e); c.haz.push(e);
    });

    data.mons.forEach(mn => {
      if (!px.dgs.length) return;
      const m = this.spawn(px.dgs[mn.i % px.dgs.length], { x: lx0 + mn.x, z: lz0 + mn.z }, dyn, { chunk: key }); c.mons.push(m);
    });

    data.veins.forEach(v => {
      const x = lx0 + v.x, z = lz0 + v.z, vr = v.r;
      const disc = new THREE.Mesh(new THREE.CircleGeometry(vr, 28), this.basic(0xfde047, { transparent: true, opacity: 0.2, depthWrite: false }));
      disc.rotation.x = -Math.PI / 2; disc.position.set(x, 0.025, z);
      const ring = new THREE.Mesh(new THREE.RingGeometry(vr - 0.2, vr, 6), this.basic(0xfacc15, { transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.035, z);
      const lb = this.label(`Linh Huyệt (×${k >= 2 ? 3 : 2} Tu Vi)`); lb.position.set(x, 1.3, z);
      dyn.add(disc, ring, lb);
      const e = { x, z, r: vr, ring, disc, lb, chunk: key }; this.veins.push(e); c.veins.push(e);
    });

    data.caves.forEach((cv, i) => add({ id: `cave_ent_${place.id}_${tag}.${i}`, name: 'Cửa Hang Động', shape: 'cave', x: lx0 + cv.x, z: lz0 + cv.z, color: 0x3ff0d8, cavePortal: true }, 97));

    data.isles.forEach((is, i) => {
      const ix = lx0 + is.x, iz = lz0 + is.z, islG = new THREE.Group(); islG.position.set(ix, 1.55, iz);
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4, 0), this.std(0x475569)); rock.scale.set(1.2, 0.35, 1.2); rock.position.y = -0.35;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.3, 0.25, 12), this.std(0x10b981));
      const rim = new THREE.Mesh(new THREE.RingGeometry(2.65, 2.8, 24), this.basic(0x38bdf8, { transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
      rim.rotation.x = -Math.PI / 2; rim.position.y = 0.15;
      islG.add(rock, top, rim); dyn.add(islG);
      const e = { x: ix, z: iz, r: 2.8, g: islG, chunk: key }; this.islands.push(e); c.isles.push(e);
      add({ id: `${place.id}_isl_chest_${tag}.${i}`, name: 'Rương Đảo Nổi', hint: 'Mở Rương Hiếm', shape: 'chest', poi: 'chest', x: ix, y: 1.7, z: iz, color: 0xfde047, cd: 1200, islandOnly: true,
        effect: { type: 'loot', stones: [110, 220], items: ['ngoc_tuy', 'linh_tinh', 'ngoc_kim', 'ngoc_moc', 'ngoc_thuy'], count: [2, 3], amount: [1, 2] } }, 110);
      for (let h = 0; h < 3; h++) {
        const ha = (h / 3) * 6.283;
        add({ id: `${place.id}_isl_h_${tag}.${i}_${h}`, name: 'Linh Thảo Đảo Tiên', hint: 'Hái Thảo Quý', shape: 'bush', item: 'huyet_sam', min: 2 + k, max: 4 + k, cd: 90, x: ix + Math.cos(ha) * 1.4, y: 1.7, z: iz + Math.sin(ha) * 1.4, color: 0xf472b6, islandOnly: true,
          bonus: [{ item: 'ngoc_tuy', rate: 0.45, minRealm: 0 }] }, 120 + h);
      }
    });
    return c;
  },

  unloadChunk(c) {
    const S = this.S, dyn = this.dyn, kill = o => { if (o && o.parent) o.parent.remove(o); if (o) S.disposeObject3D(o); };
    c.items.forEach(it => this.unmount(it));
    this.items = this.items.filter(it => it.chunk !== c.key);
    if (this.near && this.near.chunk === c.key) this.near = null;
    c.mons.forEach(m => kill(m.g));
    this.mon = this.mon.filter(m => m.chunk !== c.key);
    c.haz.forEach(z => { kill(z.disc); kill(z.rim); });
    this.haz = this.haz.filter(z => z.chunk !== c.key);
    c.veins.forEach(v => { kill(v.disc); kill(v.ring); kill(v.lb); });
    this.veins = this.veins.filter(v => v.chunk !== c.key);
    c.isles.forEach(i => kill(i.g));
    this.islands = this.islands.filter(i => i.chunk !== c.key);
    this.chunks.delete(c.key);
  },

  // Vật cản va chạm (cây, đá, đảo nổi) của các ô đang nạp
  rebuildObs() {
    const out = [];
    for (const c of this.chunks.values()) {
      const d = c.data;
      for (let i = 0, n = this.cut(d.trees.length); i < n; i++) { const t = d.trees[i]; out.push(t[5] ? [c.lx0 + t[0], c.lz0 + t[1], 0.5 * t[2], 1] : [c.lx0 + t[0], c.lz0 + t[1], 0.3 * t[2]]); }
      for (let i = 0, n = this.cut(d.rocks.length); i < n; i++) { const t = d.rocks[i]; out.push(t[5] ? [c.lx0 + t[0], c.lz0 + t[1], 0.55 * t[2], 1] : [c.lx0 + t[0], c.lz0 + t[1], 0.5 * t[2]]); }
      c.isles.forEach(is => out.push([is.x, is.z, 3.1, 0]));
    }
    this.obs = out;
  },

  // ---------- Sân Giữa di động ----------
  buildHub(k) {
    const D = TuTien.DATA, place = D.PLACES[k]; if (!place || !this.hub) return;
    this.items.filter(it => it.hub).forEach(it => this.unmount(it));
    this.items = this.items.filter(it => !it.hub);
    if (this.landmark) { this.hub.remove(this.landmark); this.S.disposeObject3D(this.landmark); this.landmark = null; }
    this.hubK = k;
    const hub = this.hub, add = (sp, i) => { const it = this.addSpot(Object.assign({}, sp, { hx: sp.x, hz: sp.z }), i, hub, true); it.hub = true; return it; };
    this.spots().forEach((sp, i) => add(sp, i));
    add({ id: 'linh_dien', name: 'Linh Điền', hint: 'Mở Linh Điền', x: 0, z: 3.1, color: 0x10b981, shape: 'farm', farmSpot: true }, 95);
    add({ id: 'dong_phu', name: 'Động Phủ', hint: 'Nâng Động Phủ', x: 3.2, z: 0.4, color: 0xfde047, shape: 'abode', abodeSpot: true }, 96);
    (Array.isArray(D.WORLD_NPCS) ? D.WORLD_NPCS : []).forEach((npc, i) => add(Object.assign({}, npc, { shape: 'npc', npc: npc.role }), 80 + i));
    [[-1, k - 1], [1, k + 1]].forEach(([side, to]) => {
      const dst = D.PLACES[to]; if (!dst) return;
      add({ id: 'gate_' + dst.id, name: 'Cổng → ' + dst.name, shape: 'gate', x: side * 20, z: 0, color: 0xb06bff, gate: { to: dst.id, side, min: dst.minRealm } }, 90 + to);
    });
    add({ id: 'cave_ent_' + place.id, name: 'Cửa Hang Động', shape: 'cave', x: 0, z: 20, color: 0x3ff0d8, cavePortal: true }, 97);
    this.landmark = this.buildLandmark(place.id, 91, hub);
    this.applyHubTheme(k);
  },

  applyHubTheme(k) {
    const D = TuTien.DATA, S = this.S, id = D.PLACES[k].id, T = Object.assign({}, this.FALLBACK, this.themeOf(id)), d = S.decor;
    if (d) {
      const rings = Array.isArray(T.rings) ? T.rings : this.FALLBACK.rings;
      d.floor.color.setHex(T.floor);
      d.rings.forEach((m, i) => m.color.setHex(rings[i] != null ? rings[i] : rings[0]));
      if (d.leaf) d.leaf.color.setHex(T.leaf);
      d.lamps.concat(d.glows).forEach(m => m.color.setHex(T.glow));
    }
    this.showDecor(T.decor || id);
  },

  syncHubItems() {
    const h = this.hub; if (!h) return;
    for (const it of this.items) if (it.hub) { it.sp.x = h.position.x + it.sp.hx; it.sp.z = h.position.z + it.sp.hz; }
  },

  updateHub(force) {
    const P = TuTien.Planet, S = this.S, nh = P.nearestHub(this.gx(), this.gz(), this.n());
    this._hubD = nh.d;
    const show = nh.d < 1800 && this.lod <= 2 && !this.instance;
    if (show && (force || this.hubK !== nh.hub.k)) this.buildHub(nh.hub.k);
    if (this.hub.visible !== show) this.hub.visible = show;
    if (show) { this.hub.position.set(S.pos.x + nh.dx, 0, S.pos.z + nh.dz); this.syncHubItems(); }
    this._hubNear = show ? { x: this.hub.position.x, z: this.hub.position.z, k: nh.hub.k } : null;
  },

  // ---------- Gốc toạ độ nổi ----------
  rebase(dx, dz) {
    const S = this.S, sh = o => { if (o) { o.position.x -= dx; o.position.z -= dz; } };
    this.ox += dx; this.oz += dz;
    S.shiftWorld(dx, dz);
    for (const c of this.chunks.values()) { c.lx0 -= dx; c.lz0 -= dz; }
    for (const it of this.items) { if (it.hub) continue; it.sp.x -= dx; it.sp.z -= dz; if (it.root) sh(it.root); }
    for (const m of this.mon) { m.x -= dx; m.z -= dz; m.hx -= dx; m.hz -= dz; sh(m.g); }
    for (const z of this.haz) { z.x -= dx; z.z -= dz; sh(z.disc); sh(z.rim); }
    for (const v of this.veins) { v.x -= dx; v.z -= dz; sh(v.disc); sh(v.ring); sh(v.lb); }
    for (const i of this.islands) { i.x -= dx; i.z -= dz; sh(i.g); }
    if (this.hub) sh(this.hub);
    if (this.trib) { this.trib.rx -= dx; this.trib.rz -= dz; sh(this.trib.ring); }
    if (this._petals) { const p = this._petals.pts.geometry.attributes.position; for (let i = 0; i < this._petals.n; i++) p.setXYZ(i, p.getX(i) - dx, p.getY(i), p.getZ(i) - dz); p.needsUpdate = true; }
    this.wgrp.position.set(this.anchor.x - this.ox, 0, this.anchor.z - this.oz);
    this.rebuildObs(); this.syncHubItems();
  },

  // ---------- Mỗi khung hình ----------
  planetTick(S, dt, t, inB) {
    const P = TuTien.Planet, D = TuTien.DATA, s = TuTien.State.data, p = S.pos, n = this.n(), god = !!(s.custom && s.custom.godMode);
    if (s.placeId !== this._place) { this.goPlace(s.placeId, 0); return true; }
    if (Math.abs(p.x) > 640 || Math.abs(p.z) > 640) this.rebase(Math.round(p.x / P.CH) * P.CH, Math.round(p.z / P.CH) * P.CH);

    // Cực và kết giới giữa các vùng
    let gz = this.oz + p.z; const sign = gz < 0 ? -1 : 1;
    if (Math.abs(gz) > P.ZMAX - 40) {
      p.z = sign * (P.ZMAX - 44) - this.oz; gz = this.oz + p.z; S.vz = 0; this.cancelAuto(); S.target = null;
      if (this._barT <= 0) { this._barT = 4; TuTien.UI.toast('Cực Quang Kết Giới: đã tới tận cùng hành tinh, không đi xa hơn được nữa.', 'sky'); }
    }
    if (this._barT > 0) this._barT -= dt;
    const r = P.region(gz, n);
    if (r !== this.reg) {
      let blocked = -1;
      if (r > this.reg && !god) for (let q = this.reg + 1; q <= r; q++) if (s.realmIdx < D.PLACES[q].minRealm) { blocked = q; break; }
      if (blocked >= 0) {
        const e = P.edges(n)[blocked];
        p.z = sign * (e - 3) - this.oz; gz = this.oz + p.z; S.vz = 0; S.vx *= 0.2; S.target = null; this.cancelAuto();
        if (this._barT <= 0) { this._barT = 3; TuTien.UI.toast(`Kết giới ${D.PLACES[blocked].name}: cần đạt ${D.REALMS[D.PLACES[blocked].minRealm].name} mới vào được.`, 'rose'); }
      } else this.enterRegion(r);
    }

    this.streamTick(S, false);
    this.updateHub(false);
    this.updateWall(S, gz, t);
    this.cameraTick(S, dt);
    this.exploreTick(dt);
    this.bossTick(dt, inB);

    this._saveT += dt;
    if (this._saveT > 1.5) {
      this._saveT = 0;
      const old = s.planet, gxn = P.normX(this.gx());
      s.planet = { gx: Math.round(gxn), gz: Math.round(gz), tier: this.FLY.tier };
      if (!old || Math.abs(old.gx - s.planet.gx) + Math.abs(old.gz - s.planet.gz) > 60) { this._dirtyT = (this._dirtyT || 0) + 1; if (this._dirtyT % 4 === 0 && TuTien.State.markDirty) TuTien.State.markDirty(); }
    }
    return true;
  },

  enterRegion(r, silent) {
    const D = TuTien.DATA, s = TuTien.State.data, place = D.PLACES[r]; if (!place) return;
    this.reg = r; s.placeId = place.id; this.applyPlace();
    if (!silent) {
      s.stats.gates = (s.stats.gates || 0) + 1; TuTien.State.save();
      TuTien.UI.toast(`Tiến vào ${place.name}.`, 'sky'); TuTien.UI.renderAll();
    }
  },

  // Bức tường kết giới hiện ra khi tới gần ranh giới vùng hoặc cực
  updateWall(S, gz, t) {
    const w = this.wall; if (!w) return;
    const P = TuTien.Planet, D = TuTien.DATA, s = TuTien.State.data, n = this.n(), e = P.edges(n), a = Math.abs(gz), sign = gz < 0 ? -1 : 1;
    let q = 1, bd = Infinity; for (let i = 1; i <= n; i++) { const d = Math.abs(a - e[i]); if (d < bd) { bd = d; q = i; } }
    const vis = P.visFor(this.lift), near = Math.max(260, vis * 1.2);
    if (bd > near) { if (w.visible) w.visible = false; return; }
    const pole = q === n, locked = !pole && !(s.custom && s.custom.godMode) && s.realmIdx < D.PLACES[q].minRealm;
    w.visible = true; w.material.color.setHex(pole ? 0xbfe9ff : locked ? 0xff5d73 : 0x5eead4);
    const h = Math.max(70, vis * 0.5);
    w.scale.set(vis * 6, h, 1); w.position.set(S.pos.x, h / 2, sign * e[q] - this.oz);
    w.material.opacity = (bd < 40 ? 0.34 : 0.17) + 0.06 * Math.sin(t * 2.2);
  },

  // Tầm nhìn, mặt phẳng cắt, FOV theo độ cao và tốc độ
  cameraTick(S, dt) {
    const P = TuTien.Planet, cam = S.camera; if (!cam) return;
    const vis = P.visFor(this.lift), far = vis * 1.64, near = far <= 300 ? 0.1 : Math.min(1.5, 0.1 + (far - 300) / 1800);
    this._fogK = 110 / vis; this.minRad = near > 0.1 ? near * 2.6 : 0;
    const T = P.TIERS[this.FLY.tier] || P.TIERS[0], sf = this.fly ? Math.min(1, Math.hypot(S.vx || 0, S.vz || 0) / Math.max(1, T.v)) : 0;
    this._spdF += (sf - this._spdF) * Math.min(1, dt * 3);
    this.pull = 0.45 * this._spdF;
    const fov = this._fov0 + (8 + 3.5 * this.FLY.tier) * this._spdF * this._spdF; // mở rộng góc nhìn khi bay nhanh, tầng cao mở rộng hơn
    if (Math.abs(far - this._far) > this._far * 0.02 || Math.abs(fov - cam.fov) > 0.15 || near !== this._near) {
      this._far = far; this._near = near; cam.far = far; cam.near = near; cam.fov = fov; cam.updateProjectionMatrix();
    }
    // Mặt đất bám theo người chơi, rộng tới tận mặt phẳng cắt xa
    if (this.gnd && !this.instance) { this.gnd.position.set(S.pos.x, -(0.01 + far * 0.00004), S.pos.z); this.gnd.scale.set(far * 1.1, far * 1.1, 1); }
    const F = TuTien.Fx4D; if (F && F.ground) F.ground.visible = this.lift < 8;
    if (this._mistLayer) this._mistLayer.g.visible = this.lift < 30;
    // Trời tối dần về phía vũ trụ khi lên cao (lượng tử hoá để ít vẽ lại nền CSS)
    const a = Math.round(Math.max(0, Math.min(1, Math.log10(Math.max(this.lift, 300) / 300) / Math.log10(40000 / 300))) * 20) / 20;
    if (a !== this._alt) { this._alt = a; this._applySky(); }
  },

  // ---------- Khám phá toàn cầu ----------
  exploreTick(dt) {
    this._expT -= dt; if (this._expT > 0) return; this._expT = 0.6;
    const P = TuTien.Planet, s = TuTien.State.data;
    if ((s.planetFog || '') !== this._fogStr) { this._fogStr = s.planetFog || ''; this._fogU = P.fogDecode(this._fogStr); } // dữ liệu lưu bị thay từ bên ngoài (nhập save)
    const c = P.fogCell(this.gx(), this.gz()), rad = this.lod >= 3 ? 1 : 0, u = this._fogU; let ch = false;
    for (let dz = -rad; dz <= rad; dz++) for (let dx = -rad; dx <= rad; dx++) {
      const cx = P.mod(c.cx + dx, P.FOG_W), cz = c.cz + dz; if (cz < 0 || cz >= P.FOG_H) continue;
      const i = cz * P.FOG_W + cx; if (!u[i]) { u[i] = 1; ch = true; }
    }
    if (ch) { s.planetFog = this._fogStr = P.fogEncode(u); if (TuTien.State.markDirty) TuTien.State.markDirty(); }
  },
  planetSeen() { let n = 0; const u = this._fogU; if (u) for (let i = 0; i < u.length; i++) n += u[i]; return n / (u ? u.length : 1); },

  // ---------- Hang động, bí cảnh: cất cảnh hành tinh rồi quay về đúng chỗ cũ ----------
  suspendWorld() {
    const S = this.S; if (!S) return;
    if (this.fly) this.land();
    this.instRet = { gx: this.gx(), gz: this.gz() };
    this.cancelAuto(); this.clearRandEvent();
    if (this.tide) { this._tideIn = 240 + Math.random() * 120; this.tide = null; this.paintTide(); }
    this.syncChunks(null); this.win = null;
    this.lift = 0; this.lod = 0; this._fogK = 1; this.pull = 0; this._spdF = 0; this.minRad = 0; this._alt = 0; this._rootUp = false; this._applySky();
    const cam = S.camera; if (cam) { cam.far = 180; cam.near = 0.1; cam.fov = this._fov0; cam.updateProjectionMatrix(); this._far = 180; this._near = 0.1; }
    if (this.hub) this.hub.visible = false;
    if (this.wall) this.wall.visible = false;
    S.target = null; S.vx = S.vz = 0; this.gliding = false;
  },

  resumeWorld() {
    const S = this.S, r = this.instRet || { gx: 0, gz: 0 };
    if (this.dyn) { this.grp.remove(this.dyn); S.disposeObject3D(this.dyn); }
    this.dyn = new THREE.Group(); this.dyn.userData.noShadow = true; this.grp.add(this.dyn);
    this.items = this.items.filter(it => it.hub); this.mon = []; this.haz = []; this.obs = []; this.veins = []; this.islands = []; this.near = null; this.randEvt = null;
    this.R = 1e12; S.MOVE_R = 1e15; S.slip = 0; this._stc = null;
    this.teleportTo(r.gx, r.gz);
  },

  // ---------- Thủ lĩnh xuất hiện quanh người chơi (không còn điểm cố định) ----------
  bossTick(dt, inB) {
    this._bossT -= dt; if (this._bossT > 0) return; this._bossT = 3;
    if (inB || this.lod > 0 || this.fly || this.instance || !this.zone || !this.zone.up) return;
    if (!this.mon.some(m => m.boss && !m.dead)) this.spawnBoss(true);
  }
});
