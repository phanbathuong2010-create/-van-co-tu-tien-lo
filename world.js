window.TuTien = window.TuTien || {};

/* 1.5.0: điểm tương tác trong cảnh 3D (hái thuốc, đào quặng, đan lô, lò rèn, cổng bí cảnh): đi tới gần là hiện nút hành động
   (hoặc bấm phím E). 1.6.0: bảng điểm (DATA.WORLD_SPOTS) và cảnh theo địa điểm (DATA.PLACE_THEMES) nằm trong data.js;
   thêm màu trời, sương, núi xa và bộ trang trí riêng cho từng địa điểm; thời gian hồi của điểm hái/đào được lưu theo save. */
TuTien.World = {
  FALLBACK: { floor: 0x0b1820, rings: [0xeab308, 0x10b981], leaf: 0x1f7a52, glow: 0xfbbf24, sky: ['#102730', '#060b0f'], fog: 0x0a1c20, mtn: [0x0b1a23, 0x102733], decor: 'village' },
  items: [], grp: null, near: null, btn: null, S: null, theme: null, decorGrp: {}, _anim: null, _place: null, _tick: 0, _kd: null,

  // 1.7.0: khu rộng (bán kính = base + step * thứ tự địa điểm, trước đây chỉ 3,3), cổng nối các địa điểm, bản đồ nhỏ, quái lang thang, điểm hái/đào rải khắp nơi.
  AREA: { base: 22, step: 2 },
  // Ngự kiếm phi hành (mở từ cảnh giới Trúc Cơ): hệ số tốc độ, linh lực tốn mỗi giây, linh lực tối thiểu để cất cánh.
  FLY: { speed: 1.8, cost: 2, minMp: 10 },
  // Nguyên liệu bậc cao hái/đào thêm được ở địa điểm cấp cao: [điểm hái, điểm đào] = [vật phẩm, xác suất]
  EXTRA: { linhson: [['moc_linh_chi', 0.06], ['bang_phach_tinh', 0.05]], tientri: [['moc_linh_chi', 0.1], ['chien_hon_tinh', 0.06]], hukhong: [['hoang_tuyen_dich', 0.08], ['thien_loi_tinh', 0.06]] },
  mon: [], dyn: null, map: null, R: 0, sc: null, gnd: null, _lc: {}, _lock: 0, _mapT: 0, _pl: null, _arrive: null, _q: 1, haz: [], obs: [], _hzT: 0, _dmg: 0, _warn: 0, fly: false, lift: 0, _mp: 0, sword: null, flyBtn: null, tide: null, zone: null, bs: {}, banner: null, dgs: [], bossHome: null, _tideIn: 400, _tk: '', _ft: 0, _pr: 0,

  spots() {
    const w = TuTien.DATA.WORLD_SPOTS;
    if (!Array.isArray(w)) return [];
    return w.filter(sp => sp && sp.id && isFinite(sp.x) && isFinite(sp.z))
      .map(sp => Object.assign({}, sp, { x: +sp.x, z: +sp.z, color: sp.color != null ? sp.color : 0xfacc15 }));
  },

  readyAt(id) {
    const s = TuTien.State.data;
    return (s && s.spotReady && Number(s.spotReady[id])) || 0;
  },

  build(S) {
    try {
      this.S = S; this.items = []; this.near = null; this.decorGrp = {}; this._anim = null; this.theme = null; this._place = null;
      this.mon = []; this.dyn = null; this._lc = {}; this._lock = 0; this._mapT = 0; this._pl = null; this._arrive = null; this.fly = false; this.lift = 0; this._mp = 0;
      this.bs = {}; this.tide = null; this._tideIn = 360 + Math.random() * 120; this._ft = 0; this._pr = 0;
      const grp = new THREE.Group(); grp.userData.noShadow = true;
      this.grp = grp; S.scene.add(grp);
      this.buildBase(S, grp);
      this.spots().forEach((sp, i) => this.addSpot(sp, i, grp));
      this.makeBtn(); this.makeMap(); this.makeFly(); this.makeBanner();
      this._kd = e => {
        if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return;
        if (e.code === 'KeyE' && this.near) this.act(this.near.sp);
        else if (e.code === 'KeyF') this.toggleFly();
      };
      window.addEventListener('keydown', this._kd);
      this.applyPlace();
    } catch (e) { console.error(e); this.grp = null; }
  },

  make(sp) {
    const g = new THREE.Group(), M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6 }, o));
    const glow = M(sp.color, { emissive: sp.color, emissiveIntensity: 0.9 });
    let spin = null;
    if (sp.shape === 'bush') {
      for (let i = 0; i < 6; i++) { const a = i * 1.05, m = new THREE.Mesh(new THREE.SphereGeometry(0.15 + (i % 3) * 0.03, 8, 8), M(0x1f8f5f)); m.position.set(Math.cos(a) * 0.22, 0.16 + (i % 2) * 0.1, Math.sin(a) * 0.22); g.add(m); }
      for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4, f = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), glow); f.position.set(Math.cos(a) * 0.18, 0.42, Math.sin(a) * 0.18); g.add(f); }
    } else if (sp.shape === 'rock') {
      const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), M(0x475569, { flatShading: true })); r.position.y = 0.26; r.scale.y = 0.8; g.add(r);
      for (let i = 0; i < 3; i++) { const a = i * 2.1, c = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), glow); c.position.set(Math.cos(a) * 0.3, 0.38, Math.sin(a) * 0.3); c.scale.y = 1.8; g.add(c); }
    } else if (sp.shape === 'urn') {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.4, 12), M(0x92400e, { metalness: 0.5 })); body.position.y = 0.4; g.add(body);
      for (let i = 0; i < 3; i++) { const a = i * 2.09, l = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.22, 6), M(0x78350f)); l.position.set(Math.cos(a) * 0.2, 0.11, Math.sin(a) * 0.2); g.add(l); }
      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8, 0, 6.283, 0, 1.2), M(0xb45309, { metalness: 0.6 })); lid.position.y = 0.6; g.add(lid);
      const fire = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), glow); fire.position.y = 0.78; g.add(fire);
    } else if (sp.shape === 'chest') {
      const wood = M(0x7c4a1e), gold = M(0xfbbf24, { metalness: 0.5 });
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.3, 0.38), wood); base.position.y = 0.15;
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.4), wood); lid.position.y = 0.37;
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.42), gold); band.position.y = 0.25;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 0), glow); gem.position.y = 0.52;
      g.add(base, lid, band, gem); spin = gem;
    } else if (sp.shape === 'spring') {
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.14, 16), M(0x475569)); basin.position.y = 0.07;
      const water = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 16), glow); water.position.y = 0.15;
      g.add(basin, water);
      for (let i = 0; i < 3; i++) { const dr = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), glow); dr.position.set(Math.cos(i * 2.1) * 0.15, 0.35 + i * 0.12, Math.sin(i * 2.1) * 0.15); g.add(dr); }
    } else if (sp.shape === 'stele') {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.34), M(0x475569)); foot.position.y = 0.06;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.0, 0.12), M(0x64748b)); slab.position.y = 0.62;
      const rune = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.52, 0.02), glow); rune.position.set(0, 0.64, 0.07);
      g.add(foot, slab, rune);
    } else if (sp.shape === 'anvil') {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.3), M(0x334155, { metalness: 0.7 })); base.position.y = 0.15; g.add(base);
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.16, 0.3), M(0x64748b, { metalness: 0.8 })); top.position.y = 0.38; g.add(top);
      const hot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.12), glow); hot.position.y = 0.48; g.add(hot);
    } else {
      [-0.6, 0.6].forEach(x => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.5, 8), M(0x4c1d95)); p.position.set(x, 0.75, 0); g.add(p); });
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.07, 8, 20, Math.PI), M(0x6d28d9, { emissive: 0x4c1d95, emissiveIntensity: 0.6 })); arch.position.y = 1.5; g.add(arch);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.62, 24), new THREE.MeshBasicMaterial({ color: sp.color, transparent: true, opacity: 0.45, side: THREE.DoubleSide })); disc.position.y = 0.95; g.add(disc); spin = disc;
    }
    return { g, spin };
  },

  label(text) {
    let e = this._lc[text];
    if (!e) {
      const c = document.createElement('canvas'), x = c.getContext('2d');
      x.font = 'bold 26px sans-serif'; c.width = Math.max(256, Math.ceil(x.measureText(text).width) + 24); c.height = 64;
      x.font = 'bold 26px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.shadowColor = '#000'; x.shadowBlur = 6; x.fillStyle = '#fde68a'; x.fillText(text, c.width / 2, 32);
      e = this._lc[text] = { map: new THREE.CanvasTexture(c), w: c.width / 160 };
    }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: e.map, transparent: true, depthTest: false, fog: false }));
    sp.scale.set(e.w, 0.4, 1); sp.renderOrder = 5;
    return sp;
  },

  makeBtn() {
    const wrap = document.getElementById('stage-wrap');
    if (!wrap) return;
    const old = document.getElementById('act-btn'); if (old) old.remove();
    const b = document.createElement('button');
    b.id = 'act-btn'; b.className = 'act-btn'; b.hidden = true;
    b.addEventListener('click', () => { if (this.near) this.act(this.near.sp); });
    wrap.appendChild(b); this.btn = b;
  },

  paintBtn() {
    const b = this.btn, n = this.near;
    if (!b) return;
    if (!n) { b.hidden = true; return; }
    const left = Math.ceil((this.readyAt(n.sp.id) - Date.now()) / 1000);
    b.hidden = false; b.classList.toggle('cool', left > 0);
    b.textContent = left > 0 ? `${n.sp.name} · hồi ${left > 120 ? Math.ceil(left / 60) + ' phút' : left + ' giây'}` : (n.sp.hint || n.sp.name);
  },

  update(S, dt, t) {
    if (!this.grp) return;
    try {
      const p = S.pos, now = Date.now(), inB = !!TuTien.State.activeBattle || !!(TuTien.Main && TuTien.Main.rebirthing); // đang đánh hoặc đang chờ chọn công pháp Luân Hồi thì quái, cổng, vùng nguy hiểm đứng yên
      let best = null, bd = 0.95;
      if (this._lock > 0) this._lock -= dt;
      if (this._warn > 0) this._warn -= dt;
      for (const it of this.items) {
        const sp = it.sp, d = Math.hypot(sp.x - p.x, sp.z - p.z);
        it.d = d; it.root.visible = d < 24;
        if (d >= 24) continue;
        it.lb.visible = d < 9 || !!sp.gate;
        if (sp.gate) { if (d < 1.1 && this._lock <= 0 && !inB) { this._lock = 2; this.travel(sp.gate); return; } }
        else if (d < bd) { bd = d; best = it; }
      }
      for (const it of this.items) {
        if (it.d >= 24) continue;
        const cool = (it.sp.item || it.sp.poi) && this.readyAt(it.sp.id) > now;
        it.body.scale.setScalar(cool ? 0.55 : 1 + Math.sin(t * 2 + it.ph) * 0.03);
        it.ring.material.opacity = cool ? 0.12 : it === best ? 0.8 : 0.35 + 0.15 * Math.sin(t * 3 + it.ph);
        if (it.spin) it.spin.rotation.z = t * 1.2;
      }
      this._tick += dt;
      if (best !== this.near || this._tick > 0.5) { this.near = best; this._tick = 0; this.paintBtn(); this.paintFly(); }
      const s = TuTien.State.data;
      if (s && s.placeId !== this._place) this.applyPlace();
      this.monsters(S, dt, t, inB);
      this.tideTick(S, dt, inB);
      this.hazards(S, dt, t, inB);
      this.flight(S, dt, t, inB);
      this.follow(S);
      this._mapT += dt; if (this._mapT > 0.12) { this._mapT = 0; this.drawMap(); }
      if (this._anim) this._anim(t, dt);
      // Khi tắt 4D thì sương không đổi theo giờ, đặt thẳng màu sương của địa điểm
      const F = TuTien.Fx4D, T = this.theme;
      if (T && S.scene && S.scene.fog && (!F || !F.on || !F.ready)) S.scene.fog.color.copy(T.fog);
    } catch (e) { console.error(e); this.grp = null; }
  },

  act(sp) {
    const s = TuTien.State.data, U = TuTien.UI, D = TuTien.DATA;
    if (this.fly) this.land();
    if (sp.tab) { U.openTab(sp.tab, sp.anchor); return; }
    if (sp.poi) { this.usePoi(sp); return; }
    if (!sp.item) return;
    const now = Date.now(), left = Math.ceil((this.readyAt(sp.id) - now) / 1000);
    if (left > 0) { U.toast(`${sp.name} chưa mọc lại, còn ${left} giây.`, 'amber'); return; }
    const nameOf = id => (D.ITEMS[id] || {}).name || id;
    const lo = Math.max(1, Math.floor(+sp.min || 1)), hi = Math.max(lo, Math.floor(+sp.max || lo));
    const base = lo + Math.floor(Math.random() * (hi - lo + 1)) + Math.floor(s.realmIdx / 6);
    const n = Math.max(1, Math.round(base * ((s.custom && s.custom.dropMult) || 1)));
    s.bag[sp.item] = (s.bag[sp.item] || 0) + n;
    const got = [`${n} ${nameOf(sp.item)}`];
    // Nguyên liệu quý hiếm hơn rơi thêm theo xác suất, mở dần theo cảnh giới
    (Array.isArray(sp.bonus) ? sp.bonus : []).forEach(b => {
      if (!b || !b.item || s.realmIdx < (b.minRealm || 0)) return;
      if (Math.random() < (b.rate || 0) + (s.luck || 0) * 0.002) { s.bag[b.item] = (s.bag[b.item] || 0) + 1; got.push(`1 ${nameOf(b.item)}`); }
    });
    if (!s.spotReady) s.spotReady = {};
    for (const k in s.spotReady) if (s.spotReady[k] < now) delete s.spotReady[k];
    s.spotReady[sp.id] = now + Math.max(5, +sp.cd || 40) * 1000;
    s.stats.gathers = (s.stats.gathers || 0) + 1;
    const ck = sp.shape === 'rock' ? 'mines' : 'herbs'; s.stats[ck] = (s.stats[ck] || 0) + 1;
    TuTien.State.addLog(`${sp.hint || sp.name}: nhận ${got.join(', ')}.`, 'good');
    U.toast(`${sp.hint || sp.name}: +${got.join(', +')}`);
    TuTien.State.save(); U.updateHUD();
    if (TuTien.State.currentTab === 'bag' || TuTien.State.currentTab === 'world') U.renderCurrentTab();
    this.paintBtn();
  },

  // ---------- 1.7.0: khu rộng, cổng, quái lang thang, bản đồ nhỏ ----------
  addSpot(sp, i, parent) {
    const root = new THREE.Group(), body = this.make(sp);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.7, 28), new THREE.MeshBasicMaterial({ color: sp.color, transparent: true, opacity: 0.4, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04;
    const lb = this.label(sp.name || sp.id); lb.position.y = sp.shape === 'gate' ? 2.45 : sp.shape === 'stele' ? 1.45 : 1.1;
    root.add(body.g, ring, lb);
    root.position.set(sp.x, 0.02, sp.z); root.rotation.y = Math.atan2(-sp.x, -sp.z);
    parent.add(root);
    const it = { sp, root, body: body.g, ring, lb, spin: body.spin, ph: i * 1.3, d: 0 };
    this.items.push(it);
    return it;
  },

  // Nền đất rộng và cây, đá, cỏ rải bằng InstancedMesh (vài lệnh vẽ cho cả khu) để mượt trên Android.
  buildBase(S, grp) {
    const L = c => new THREE.MeshLambertMaterial({ color: c });
    this.gnd = new THREE.Mesh(new THREE.CircleGeometry(1, 56), L(0x10202a));
    this.gnd.rotation.x = -Math.PI / 2; this.gnd.position.y = -0.01; grp.add(this.gnd);
    const q = S.pixelCap ? S.pixelCap() : 1; this._q = q > 1.5 ? 1 : q > 1 ? 0.75 : 0.5;
    const mk = (g, c, n) => { const m = new THREE.InstancedMesh(g, L(c), n); m.frustumCulled = false; m.count = 0; grp.add(m); return m; };
    const cone = new THREE.ConeGeometry(0.9, 2.4, 6); cone.translate(0, 2.2, 0);
    const trunk = new THREE.CylinderGeometry(0.12, 0.17, 1.2, 5); trunk.translate(0, 0.6, 0);
    const rock = new THREE.DodecahedronGeometry(0.6, 0); rock.translate(0, 0.3, 0);
    const tuft = new THREE.ConeGeometry(0.16, 0.5, 4); tuft.translate(0, 0.25, 0);
    this.sc = { leaf: mk(cone, 0x1f7a52, 170), trunk: mk(trunk, 0x4a3826, 170), rock: mk(rock, 0x334155, 110), tuft: mk(tuft, 0x2f9e6b, 170) };
    // Thanh kiếm dưới chân khi ngự kiếm (nhóm riêng, bám theo nhân vật trong flight())
    const bm = (c, o) => new THREE.MeshBasicMaterial(o ? { color: c, transparent: true, opacity: o, depthWrite: false } : { color: c });
    const sw = new THREE.Group(), hilt = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.08), bm(0xfbbf24)); hilt.position.z = -0.55;
    sw.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 1.5), bm(0xe0f2fe)), new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.02, 1.7), bm(0x38bdf8, 0.35)), hilt);
    sw.visible = false; grp.add(sw); this.sword = sw;
  },

  // Dựng lại khu theo địa điểm đang đứng: cổng, điểm hái/đào, quái, cây đá cỏ. Chạy mỗi khi đổi địa điểm.
  populate() {
    const S = this.S, s = TuTien.State.data, D = TuTien.DATA;
    if (!S || !s || !this.grp || !this.sc) return;
    const idx = Math.max(0, D.PLACES.findIndex(p => p.id === s.placeId)), place = D.PLACES[idx], R = this.AREA.base + this.AREA.step * idx;
    this.R = R; S.MOVE_R = R;
    if (this.tide) { this._tideIn = 240 + Math.random() * 120; this.tide = null; this.paintTide(); }
    if (this.dyn) { this.grp.remove(this.dyn); S.disposeObject3D(this.dyn); }
    this.items = this.items.filter(it => !it.dyn); this.mon = []; this.haz = []; this.obs = []; this.near = null; S.slip = 0;
    const dyn = (this.dyn = new THREE.Group()); dyn.userData.noShadow = true; this.grp.add(dyn);
    const rnd = this.rng(101 + idx * 37), occ = [[0, 0, 8.5]];
    const free = (x, z, r) => !occ.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + r);
    const put = (a0, a1, r) => {
      for (let k = 0; k < 40; k++) { const a = rnd() * 6.283, d = a0 + rnd() * (a1 - a0), x = Math.cos(a) * d, z = Math.sin(a) * d; if (free(x, z, r)) { occ.push([x, z, r]); return { x, z }; } }
      return null;
    };
    const add = (sp, i) => { this.addSpot(sp, i, dyn).dyn = true; };
    // Cổng: bên trái về địa điểm trước, bên phải sang địa điểm sau
    [[-1, idx - 1], [1, idx + 1]].forEach(([side, to]) => {
      const dst = D.PLACES[to]; if (!dst) return;
      const x = side * (R - 1.8); occ.push([x, 0, 4]);
      add({ id: 'gate_' + dst.id, name: 'Cổng → ' + dst.name, shape: 'gate', x, z: 0, color: 0xc084fc, gate: { to: dst.id, side, min: dst.minRealm } }, 90 + to);
    });
    // Vùng nguy hiểm (bảng HAZARDS): đĩa màu trên nền, đứng trong thì mất sinh lực hoặc bị trơn
    (Array.isArray(D.HAZARDS) ? D.HAZARDS : []).forEach(h => {
      const n = Math.min(8, Math.floor(+(h && h.places && h.places[place.id]) || 0)), lo = +(h && h.r && h.r[0]) || 2, hi = Math.max(lo, +(h && h.r && h.r[1]) || lo);
      for (let i = 0; i < n; i++) {
        const r = lo + rnd() * (hi - lo); if (R - 3 - r < 9 + r) continue;
        const p = put(9 + r, R - 3 - r, r + 0.8); if (!p) continue;
        const col = h.color != null ? h.color : 0xef4444;
        const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.45, depthWrite: false }));
        disc.rotation.x = -Math.PI / 2; disc.position.set(p.x, 0.03, p.z);
        const rim = new THREE.Mesh(new THREE.RingGeometry(r - 0.12, r, 36), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }));
        rim.rotation.x = -Math.PI / 2; rim.position.set(p.x, 0.035, p.z);
        dyn.add(disc, rim);
        this.haz.push({ h, x: p.x, z: p.z, r, disc, ph: rnd() * 6, css: '#' + (col >>> 0).toString(16).padStart(6, '0') });
      }
    });
    // Điểm bất ngờ (bảng WORLD_POIS): 4-6 điểm mỗi khu, loại chọn theo trọng số của địa điểm
    const pois = (Array.isArray(D.WORLD_POIS) ? D.WORLD_POIS : []).filter(q => q && q.id && +(q.weight && q.weight[place.id]) > 0), wsum = pois.reduce((a, q) => a + +q.weight[place.id], 0);
    for (let i = 0, n = wsum ? 4 + Math.floor(rnd() * 3) : 0; i < n; i++) {
      let r = rnd() * wsum, q = pois[0]; for (const c of pois) { r -= +c.weight[place.id]; if (r <= 0) { q = c; break; } }
      const p = put(9.5, R - 3, 1.6); if (!p) continue;
      add(Object.assign({}, q, { id: `${place.id}_p${i}`, poi: q.id, x: p.x, z: p.z, cd: Math.max(30, +q.cd || 1200) }), 40 + i);
    }
    // Điểm hái thuốc, đào quặng: lấy mẫu từ WORLD_SPOTS (herb, ore), số lượng tăng theo bậc địa điểm
    const sps = this.spots(), ex = this.EXTRA[place.id] || [], tier = Math.floor(idx / 2);
    const gat = (t, k, n, ext) => {
      if (!t || !t.item) return;
      for (let i = 0; i < n; i++) {
        const p = put(9.5, R - 3, 1.6); if (!p) continue;
        add(Object.assign({}, t, { id: `${place.id}_${k}${i}`, x: p.x, z: p.z, cd: k === 'h' ? 75 : 110, min: (+t.min || 1) + tier, max: (+t.max || 2) + tier,
          bonus: (Array.isArray(t.bonus) ? t.bonus : []).concat(ext ? [{ item: ext[0], rate: ext[1], minRealm: place.minRealm }] : []) }), 20 + i);
      }
    };
    gat(sps.find(x => x.id === 'herb'), 'h', 9, ex[0]); gat(sps.find(x => x.id === 'ore'), 'o', 6, ex[1]);
    // Quái lang thang: lấy từ 2 bí cảnh phù hợp với địa điểm
    const dgs = D.DUNGEONS.filter(d => (d.recRealm || 0) <= place.minRealm + 3).slice(-2);
    for (let i = 0; i < 7 && dgs.length; i++) { const p = put(10, R - 4, 0.5); if (p) this.spawn(dgs[i % dgs.length], p, dyn); }
    // Thủ lĩnh lang thang: nơi ở chọn sẵn, hiện ra khi đủ 10 quái trong khu (tiến độ giữ suốt phiên chơi)
    this.dgs = dgs; this.zone = this.bs[place.id] = this.bs[place.id] || { kills: 0, up: false }; this.bossHome = put(12, R - 5, 2.2);
    if (this.zone.up) this.spawnBoss(true);
    // Cây, đá, cỏ
    const sc = this.sc, f = this._q, dm = new THREE.Object3D(), T = Object.assign({}, this.FALLBACK, this.themeOf(s.placeId));
    const set = (m, i, x, z, k, h, ry) => { dm.position.set(x, 0, z); dm.rotation.set(0, ry, 0); dm.scale.set(k, h, k); dm.updateMatrix(); m.setMatrixAt(i, dm.matrix); };
    const NT = Math.round(150 * f), NR = Math.round(90 * f), NG = Math.round(170 * f);
    let nt = 0, nr = 0, ng = 0;
    // Vật cản lớn chặn đường: đá lớn và cổ thụ (dùng chung InstancedMesh, không thêm lệnh vẽ); cây đá nhỏ bên dưới cũng là vật cản hình tròn
    for (let i = 0; i < 8; i++) { const k = 1.9 + rnd() * 0.9, p = put(10, R - 4, 0.6 * k); if (!p) continue; set(sc.rock, nr++, p.x, p.z, k, k * (0.7 + rnd() * 0.4), rnd() * 6.283); this.obs.push([p.x, p.z, 0.55 * k, 1]); }
    for (let i = 0; i < 6; i++) { const k = 1.8 + rnd() * 0.5, p = put(10, R - 4, 0.7 * k); if (!p) continue; const ry = rnd() * 6.283; set(sc.leaf, nt, p.x, p.z, k, k, ry); set(sc.trunk, nt, p.x, p.z, k, k, ry); nt++; this.obs.push([p.x, p.z, 0.5 * k, 1]); }
    for (let i = 0; i < NT; i++) {
      const edge = i < NT * 0.5, a = rnd() * 6.283, d = edge ? R - 0.6 + rnd() * 4 : 9.5 + rnd() * (R - 11), x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (edge ? Math.abs(z) < 3.4 && Math.abs(x) > R - 5 : !free(x, z, 0.9)) continue;
      const k = 0.7 + rnd() * 0.8, h = k * (0.85 + rnd() * 0.5), ry = rnd() * 6.283;
      set(sc.leaf, nt, x, z, k, h, ry); set(sc.trunk, nt, x, z, k, h, ry); nt++;
      if (d < R + 1) this.obs.push([x, z, 0.3 * k]);
    }
    for (let i = 0; i < NR; i++) {
      const a = rnd() * 6.283, d = 9 + rnd() * (R - 6), x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z, 0.8)) continue;
      const k = 0.5 + rnd() * 1.1; set(sc.rock, nr++, x, z, k, k * (0.6 + rnd() * 0.7), rnd() * 6.283); if (d < R + 1) this.obs.push([x, z, 0.5 * k]);
    }
    for (let i = 0; i < NG; i++) { const a = rnd() * 6.283, d = 8.8 + rnd() * (R - 7), k = 0.7 + rnd(); set(sc.tuft, ng++, Math.cos(a) * d, Math.sin(a) * d, k, k, rnd() * 6.283); }
    sc.leaf.count = sc.trunk.count = nt; sc.rock.count = nr; sc.tuft.count = ng;
    Object.keys(sc).forEach(k => { sc[k].instanceMatrix.needsUpdate = true; });
    const C = h => new THREE.Color(h), mtn = Array.isArray(T.mtn) ? T.mtn : this.FALLBACK.mtn;
    sc.leaf.material.color.copy(C(T.leaf).multiplyScalar(1.15)); sc.tuft.material.color.copy(C(T.leaf).multiplyScalar(1.5));
    sc.rock.material.color.copy(C(mtn[1] != null ? mtn[1] : mtn[0]).multiplyScalar(2.4));
    this.gnd.material.color.copy(C(T.floor).multiplyScalar(1.6)); this.gnd.scale.set(R + 8, R + 8, 1);
    // Vị trí xuất hiện: qua cổng thì đứng sát cổng đối diện, đổi địa điểm bằng nút thì về sân giữa
    if (this._arrive != null) { S.pos.x = this._arrive * (R - 4.6); S.pos.z = 0; this._lock = 1.5; this._arrive = null; }
    else { S.pos.x = S.pos.z = 0; }
    S.target = null; this._tick = 9;
  },

  spawn(dg, p, parent, o) {
    o = o || {};
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 0), new THREE.MeshLambertMaterial({ color: 0xef4444, emissiveIntensity: o.tide ? 0.6 : 0.3 }));
    b.position.y = 0.5; b.scale.set(1, 0.85, 1.15);
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.05), new THREE.MeshBasicMaterial({ color: o.boss ? 0xfacc15 : 0xffffff })); e.position.set(0, 0.62, 0.5);
    g.add(b, e); g.position.set(p.x, 0, p.z);
    if (o.boss) { // thủ lĩnh: to gấp 1,8 lần, có vòng vàng dưới chân
      g.scale.setScalar(1.8);
      const r = new THREE.Mesh(new THREE.RingGeometry(0.85, 0.95, 32), new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
      r.rotation.x = -Math.PI / 2; r.position.y = 0.05; g.add(r);
    }
    parent.add(g);
    const m = { g, b, dg, boss: !!o.boss, tide: !!o.tide, dead: false, tpl: null, hx: p.x, hz: p.z, x: p.x, z: p.z, h: Math.random() * 6.283, t: 0, mv: false, off: 0, stun: 0, lb: null, ph: Math.random() * 6 };
    this.respawn(m); this.mon.push(m);
    return m;
  },

  // Thủ lĩnh dùng boss của bí cảnh, rơi nhiều hơn: drop x1,5 và drop2 tối thiểu 60%.
  bossTpl(dg) {
    const b = dg.boss, ex = (this.EXTRA[TuTien.State.data.placeId] || [])[0];
    return Object.assign({}, b, { dropRate: Math.min(1, (+b.dropRate || 0.3) * 1.5), drop2: b.drop2 || (ex && ex[0]) || 'linh_tinh', dropRate2: Math.max(+b.dropRate2 || 0, 0.6) });
  },

  // Chọn lại quái trong bí cảnh, đặt về chỗ cũ, đổi màu theo hệ.
  respawn(m) {
    const D = TuTien.DATA, tpl = m.boss ? this.bossTpl(m.dg) : m.dg.enemies[Math.floor(Math.random() * m.dg.enemies.length)], hx = (D.ELEMENTS[tpl.element] || {}).hex || 0xef4444;
    m.tpl = tpl; m.off = 0; m.x = m.hx; m.z = m.hz; m.g.visible = true;
    m.b.material.color.setHex(hx); m.b.material.emissive.setHex(hx);
    if (m.lb) { m.g.remove(m.lb); m.lb.material.dispose(); m.lb = null; }
  },

  // Quái đi lang thang quanh chỗ ở, thấy người thì đuổi chậm hơn người chơi (Thú Triều đuổi cả khu); chạm vào là vào trận.
  monsters(S, dt, t, inB) {
    const p = S.pos;
    for (const m of this.mon) {
      if (m.off > 0) { m.off -= dt; if (m.off <= 0 && !m.dead) this.respawn(m); continue; }
      const dx = p.x - m.x, dz = p.z - m.z, d = Math.hypot(dx, dz) || 0.001, far = m.tide ? 60 : 26;
      m.g.visible = d < far; if (d >= far) continue;
      if (d < 7 && !m.lb) { m.lb = this.label((m.boss ? 'Thủ Lĩnh ' : '') + m.tpl.name); m.lb.position.y = 1.5; m.g.add(m.lb); }
      if (m.lb) m.lb.visible = d < 7;
      let vx = 0, vz = 0;
      if (!inB) {
        if (m.stun > 0) m.stun -= dt;
        else {
          const sp = m.tide ? 1.25 : m.boss ? 0.8 : 1, aggro = m.tide ? 99 : m.boss ? 7 : 5.5;
          if (d < aggro && !this.fly) { vx = dx / d * sp; vz = dz / d * sp; m.h = Math.atan2(vx, vz); }
          else {
            m.t -= dt;
            if (m.t <= 0) { m.t = 1.5 + Math.random() * 2.5; m.mv = Math.random() < 0.7; m.h = Math.hypot(m.x - m.hx, m.z - m.hz) > 6 ? Math.atan2(m.hx - m.x, m.hz - m.z) : Math.random() * 6.283; }
            if (m.mv) { vx = Math.sin(m.h) * 0.6; vz = Math.cos(m.h) * 0.6; }
          }
          m.x += vx * dt; m.z += vz * dt;
          const r = Math.hypot(m.x, m.z), lim = this.R - 2.5; if (r > lim) { m.x *= lim / r; m.z *= lim / r; }
          if (d < (m.boss ? 1.5 : 0.9) && this._lock <= 0 && !this.fly) { this.encounter(m); continue; }
        }
      }
      m.g.position.set(m.x, vx || vz ? Math.abs(Math.sin(t * 6 + m.ph)) * 0.12 : 0, m.z);
      m.g.rotation.y = m.h;
    }
  },

  encounter(m) {
    const U = TuTien.UI, S = this.S, src = m.boss ? 'boss' : m.tide ? 'tide' : 'wander';
    TuTien.Combat.startDungeon(m.dg.id, m.boss, m.tpl, { src });
    if (!TuTien.State.activeBattle) { // sinh lực quá thấp nên không vào trận: quái lùi lại
      const a = Math.atan2(m.x - S.pos.x, m.z - S.pos.z); m.stun = 4; m.x += Math.sin(a) * 1.5; m.z += Math.cos(a) * 1.5; return;
    }
    m.off = m.tide ? 1e9 : 45; m.dead = m.tide; m.g.visible = false;
    if (TuTien.Audio && TuTien.Audio.playTone) TuTien.Audio.playTone(m.boss ? 140 : 170, 0.25, 'square', 0.08);
    U.toast(m.boss ? `Thủ lĩnh ${m.tpl.name} chặn đường!` : `Chạm trán ${m.tpl.name}!`, 'rose'); U.openTab('world');
  },

  spawnBoss(quiet) {
    const dg = this.dgs[this.dgs.length - 1], h = this.bossHome;
    if (!dg || !dg.boss || !h || !this.dyn || this.mon.some(m => m.boss)) return;
    this.spawn(dg, h, this.dyn, { boss: true });
    if (!quiet) { TuTien.UI.toast(`Thủ lĩnh ${dg.boss.name} xuất hiện! Tìm chấm vàng trên bản đồ nhỏ.`, 'amber'); if (TuTien.Audio && TuTien.Audio.playTone) TuTien.Audio.playTone(220, 0.4, 'triangle', 0.09); }
  },

  // Gọi từ Combat khi thắng một trận mở từ khu rộng (b.src = wander, boss, tide): đếm thành tựu, hiện thủ lĩnh sau 10 quái, theo dõi Thú Triều.
  onWin(b) {
    const s = TuTien.State.data, z = this.zone, st = s.stats;
    if (!b || !z) return;
    if (b.src === 'boss') { st.bossKills = (st.bossKills || 0) + 1; z.up = false; z.kills = 0; this.mon.forEach(m => { if (m.boss) { m.off = 1e9; m.dead = true; } }); return; }
    if (b.src !== 'wander' && b.src !== 'tide') return;
    st.wanderKills = (st.wanderKills || 0) + 1;
    if (b.src === 'tide') {
      st.tideKills = (st.tideKills || 0) + 1;
      if (this.tide && ++this.tide.wins >= 12) { st.tideClears = (st.tideClears || 0) + 1; this.endTide(); }
    }
    if (!z.up && ++z.kills >= 10) { z.up = true; z.kills = 0; this.spawnBoss(); }
  },

  // Thú Triều: mỗi 6-8 phút (chỉ đếm khi đang đi trong khu), 90 giây, 12 quái đổ ra từ cổng, thắng thì linh thạch gấp đôi.
  tideTick(S, dt, inB) {
    if (inB || !this.dyn) return;
    if (!this.tide) { this._tideIn -= dt; if (this._tideIn <= 0) this.startTide(); return; }
    this.tide.t -= dt; this.paintTide();
    if (this.tide.t <= 0) this.endTide();
  },

  startTide() {
    const gs = this.items.filter(it => it.sp.gate);
    if (!gs.length || !this.dgs.length) { this._tideIn = 60; return; }
    this.tide = { t: 90, wins: 0 };
    for (let i = 0; i < 12; i++) {
      const g = gs[i % gs.length].sp;
      this.spawn(this.dgs[i % this.dgs.length], { x: g.x - Math.sign(g.x) * (1.2 + Math.random() * 3), z: (Math.random() - 0.5) * 12 }, this.dyn, { tide: true });
    }
    TuTien.UI.toast('Thú Triều ập tới từ cổng! Cầm cự 90 giây hoặc hạ cả 12 con.', 'rose');
    if (TuTien.Audio && TuTien.Audio.playTone) TuTien.Audio.playTone(110, 0.5, 'sawtooth', 0.1);
    this.paintTide();
  },

  endTide(silent) {
    const T = this.tide; if (!T) return;
    this.mon = this.mon.filter(m => { if (!m.tide) return true; this.dyn.remove(m.g); this.S.disposeObject3D(m.g); return false; });
    this.tide = null; this._tideIn = 360 + Math.random() * 120; this.paintTide();
    if (!silent) TuTien.UI.toast(T.wins >= 12 ? 'Phá được Thú Triều!' : `Thú Triều lui, hạ được ${T.wins}/12 quái.`);
  },

  paintTide() {
    const b = this.banner, T = this.tide; if (!b) return;
    if (!T) { b.hidden = true; this._tk = ''; return; }
    const left = this.mon.filter(m => m.tide && !m.dead).length, k = Math.ceil(T.t) + ':' + left + ':' + T.wins;
    if (k === this._tk) return; this._tk = k;
    b.hidden = false; b.textContent = `Thú Triều! còn ${Math.ceil(T.t)} giây · ${left} quái · hạ ${T.wins}/12`;
  },

  travel(g) {
    const s = TuTien.State.data, D = TuTien.DATA, U = TuTien.UI, S = this.S, p = D.PLACES.find(x => x.id === g.to);
    if (!p) return;
    if (s.realmIdx < p.minRealm && !(s.custom && s.custom.godMode)) {
      U.toast(`Cần đạt ${D.REALMS[p.minRealm].name} để qua cổng tới ${p.name}.`, 'rose');
      S.pos.x -= g.side * 2.2; S.target = null; return;
    }
    this._arrive = -g.side; s.placeId = p.id; s.stats.gates = (s.stats.gates || 0) + 1; TuTien.State.save();
    U.toast(`Qua cổng tới ${p.name}.`); U.renderAll();
  },

  // Đèn, núi xa (Fx4D.root), bóng đổ bám theo nhân vật để đi xa vẫn đúng cảnh.
  follow(S) {
    const p = S.pos, F = TuTien.Fx4D;
    if (!this._pl) this._pl = S.scene.children.filter(o => o.isPointLight).map(o => ({ o, x: o.position.x, z: o.position.z }));
    this._pl.forEach(l => l.o.position.set(l.x + p.x, l.o.position.y, l.z + p.z));
    if (!F) return;
    if (F.root) F.root.position.set(p.x, 0, p.z);
    if (F.ground) F.ground.position.set(p.x, 0.04, p.z);
    if (F.key) { F.key.position.set(p.x + 4, 7, p.z + 5); F.key.target.position.set(p.x, 0, p.z); F.key.target.updateMatrixWorld(); }
  },

  // Đứng trong vùng nguy hiểm: mất % sinh lực tối đa mỗi giây (tính mỗi 0,25 giây cho nhẹ máy, không xuống dưới 1; bỏ qua khi đang đánh hoặc God Mode); băng thì báo độ trơn cho Scene3D.
  hazards(S, dt, t, inB) {
    const p = S.pos, s = TuTien.State.data; let dps = 0, slip = 0, name = '', pz = false;
    for (const z of this.haz) {
      z.disc.material.opacity = 0.42 + 0.1 * Math.sin(t * 2 + z.ph);
      if (Math.hypot(p.x - z.x, p.z - z.z) < z.r) { if (z.h.id === 'poison') pz = true; if (+z.h.dps > dps) { dps = +z.h.dps; name = z.h.name; } slip = Math.max(slip, +z.h.slip || 0); }
    }
    S.slip = this.fly ? 0 : slip;
    if (pz && !this.fly && !inB && s) { this._pr += dt; const f = Math.floor(this._pr); if (f > (s.stats.poisonBest || 0)) s.stats.poisonBest = f; } else this._pr = 0;
    if (this.fly || !dps || inB || !s || (s.custom && s.custom.godMode)) { this._hzT = 0; return; }
    this._hzT += dt; if (this._hzT < 0.25) return;
    const el = this._hzT; this._hzT = 0;
    this._dmg += TuTien.Stats.getDerived().maxHp * dps * el;
    const hit = Math.floor(this._dmg);
    if (hit >= 1) { this._dmg -= hit; s.hp = Math.max(1, s.hp - hit); TuTien.UI.updateHUD(); }
    if (this._warn <= 0) { this._warn = 4; TuTien.UI.toast(`${name}: mất ${Math.round(dps * 100)}% sinh lực mỗi giây, mau rời đi!`, 'rose'); }
  },

  // Đẩy nhân vật ra khỏi vật cản hình tròn [x, z, bán kính] (gọi từ Scene3D.stepMove).
  collide(p) {
    for (const o of this.obs) {
      const dx = p.x - o[0], dz = p.z - o[1], rr = o[2] + 0.3;
      if (dx > rr || dx < -rr || dz > rr || dz < -rr) continue;
      const d2 = dx * dx + dz * dz;
      if (d2 < rr * rr) { const d = Math.sqrt(d2) || 0.001; p.x = o[0] + (dx / d) * rr; p.z = o[1] + (dz / d) * rr; }
    }
  },

  // ---------- Ngự kiếm phi hành: nút 飛 cạnh cần điều khiển (hoặc phím F) ----------
  flyRealm() { const i = TuTien.DATA.REALMS.findIndex(r => /Trúc Cơ/.test(r.name)); return i < 0 ? 9 : i; },

  toggleFly() {
    const s = TuTien.State.data, U = TuTien.UI, god = s.custom && s.custom.godMode;
    if (!this.grp) return;
    if (this.fly) { this.land(); return; }
    if (s.realmIdx < this.flyRealm()) { U.toast(`Đạt ${TuTien.DATA.REALMS[this.flyRealm()].name} mới ngự kiếm được.`, 'rose'); return; }
    if (TuTien.State.activeBattle) return;
    if (!god && s.mp < this.FLY.minMp) { U.toast(`Cần ít nhất ${this.FLY.minMp} linh lực để ngự kiếm.`, 'rose'); return; }
    this.fly = true; this._mp = 0; this.paintFly();
    U.toast('Ngự kiếm phi hành: bay qua vật cản, quái không chạm được.');
  },

  // Hạ xuống: đẩy ra khỏi vật cản (nếu đáp trúng) và khoá chạm quái 1,2 giây.
  land() {
    if (!this.fly) return;
    this.fly = false; this._lock = Math.max(this._lock, 1.2);
    if (this.S) this.collide(this.S.pos);
    this.paintFly();
  },

  // Tốn linh lực mỗi giây (God Mode thì miễn); hết linh lực tự hạ xuống.
  drain(dt) {
    const s = TuTien.State.data;
    if (s.custom && s.custom.godMode) return;
    this._mp += this.FLY.cost * dt;
    const n = Math.floor(this._mp);
    if (n >= 1) { this._mp -= n; s.mp = Math.max(0, s.mp - n); TuTien.UI.updateHUD(); }
    if (s.mp <= 0) { this.land(); TuTien.UI.toast('Hết linh lực, ngự kiếm hạ xuống.', 'rose'); }
  },

  flight(S, dt, t, inB) {
    if (this.fly && (inB || TuTien.State.data.realmIdx < this.flyRealm())) this.land();
    if (this.fly) { this.drain(dt); this._ft += dt; if (this._ft >= 1) { const n = Math.floor(this._ft), st = TuTien.State.data.stats; this._ft -= n; st.flyTime = (st.flyTime || 0) + n; } }
    this.lift += ((this.fly ? 0.85 : 0) - this.lift) * Math.min(1, dt * 6);
    const sw = this.sword; if (!sw) return;
    sw.visible = this.lift > 0.05;
    if (sw.visible) { sw.position.set(S.pos.x, this.lift + 0.2 + Math.sin(t * 3) * 0.02, S.pos.z); sw.rotation.y = S.facing; }
  },

  makeFly() {
    const wrap = document.getElementById('stage-wrap');
    if (!wrap) return;
    const old = document.getElementById('fly-btn'); if (old) old.remove();
    const b = document.createElement('button');
    b.id = 'fly-btn'; b.className = 'han fly-btn'; b.textContent = '飛'; b.title = 'Ngự kiếm phi hành (phím F)'; b.setAttribute('aria-label', 'Ngự kiếm phi hành');
    b.addEventListener('click', () => this.toggleFly());
    wrap.appendChild(b); this.flyBtn = b; this.paintFly();
  },

  paintFly() {
    const b = this.flyBtn, s = TuTien.State.data;
    if (!b || !s) return;
    b.style.display = s.realmIdx >= this.flyRealm() ? '' : 'none';
    b.classList.toggle('on', this.fly);
    b.classList.toggle('dim', !this.fly && s.mp < this.FLY.minMp && !(s.custom && s.custom.godMode));
  },

  // Dùng điểm bất ngờ (rương, linh tuyền, bia đá): hiệu ứng theo sp.effect trong bảng WORLD_POIS; chỉ tính hồi khi thực sự dùng được.
  usePoi(sp) {
    const s = TuTien.State.data, U = TuTien.UI, D = TuTien.DATA, now = Date.now(), e = sp.effect || {};
    const left = Math.ceil((this.readyAt(sp.id) - now) / 1000);
    if (left > 0) { U.toast(`${sp.name} đã dùng, còn ${left > 120 ? Math.ceil(left / 60) + ' phút' : left + ' giây'}.`, 'amber'); return; }
    const st = TuTien.Stats.getDerived(), nameOf = id => (D.ITEMS[id] || {}).name || id;
    const rnd = (a, def) => { const lo = Math.floor(+(a && a[0]) || def), hi = Math.max(lo, Math.floor(+(a && a[1]) || lo)); return lo + Math.floor(Math.random() * (hi - lo + 1)); };
    let msg = '';
    if (e.type === 'restore') {
      if (s.hp >= st.maxHp && s.mp >= st.maxMp) { U.toast('Sinh lực và linh lực còn đầy, chưa cần uống.', 'amber'); return; }
      s.hp = st.maxHp; s.mp = st.maxMp; msg = 'sinh lực và linh lực hồi đầy.';
    } else if (e.type === 'cultivate') {
      const g = Math.max(0, Math.min(st.realm.reqXp - s.xp, Math.round(st.xpPerSec * 60 * (+e.minutes || 3))));
      if (g <= 0) { U.toast('Tu vi đã viên mãn, hãy đột phá trước.', 'amber'); return; }
      s.xp += g; msg = `+${g.toLocaleString('vi-VN')} tu vi.`;
    } else {
      const tier = 1 + 0.6 * Math.max(0, D.PLACES.findIndex(p => p.id === s.placeId)), pool = (e.items || []).filter(id => D.ITEMS[id]), ex = (this.EXTRA[s.placeId] || []).map(x => x[0]).filter(id => D.ITEMS[id]);
      const stones = Math.round(rnd(e.stones, 40) * tier * ((s.custom && s.custom.dropMult) || 1)), got = [`${stones.toLocaleString('vi-VN')} linh thạch`];
      s.stones += stones;
      for (let i = rnd(e.count, 1); i > 0 && (pool.length || ex.length); i--) {
        const id = ex.length && (Math.random() < 0.3 || !pool.length) ? ex[Math.floor(Math.random() * ex.length)] : pool[Math.floor(Math.random() * pool.length)], n = rnd(e.amount, 1);
        s.bag[id] = (s.bag[id] || 0) + n; got.push(`${n} ${nameOf(id)}`);
      }
      msg = `nhận ${got.join(', ')}.`;
    }
    if (!s.spotReady) s.spotReady = {};
    for (const k in s.spotReady) if (s.spotReady[k] < now) delete s.spotReady[k];
    s.spotReady[sp.id] = now + Math.max(30, +sp.cd || 1200) * 1000;
    s.stats.poiUsed = (s.stats.poiUsed || 0) + 1;
    TuTien.State.addLog(`${sp.hint || sp.name}: ${msg}`, 'good'); U.toast(`${sp.name}: ${msg}`);
    TuTien.State.save(); U.updateHUD();
    if (TuTien.State.currentTab === 'bag' || TuTien.State.currentTab === 'world') U.renderCurrentTab();
    this.paintBtn();
  },

  makeBanner() {
    const wrap = document.getElementById('stage-wrap');
    if (!wrap) return;
    const old = document.getElementById('tide-banner'); if (old) old.remove();
    const b = document.createElement('div'); b.id = 'tide-banner'; b.className = 'tide-banner'; b.hidden = true;
    wrap.appendChild(b); this.banner = b;
  },

  makeMap() {
    const wrap = document.getElementById('stage-wrap');
    if (!wrap) return;
    const old = document.getElementById('minimap'); if (old) old.remove();
    const c = document.createElement('canvas'); c.id = 'minimap'; c.className = 'minimap'; c.width = c.height = 144;
    c.addEventListener('click', () => c.classList.toggle('big'));
    wrap.appendChild(c); this.map = c;
  },

  // Bản đồ nhỏ (chạm để phóng to): xanh = hái thuốc, xanh nhạt = quặng, vàng = tiện ích, tím = cổng, đỏ = quái.
  drawMap() {
    const c = this.map, S = this.S, R = this.R;
    if (!c || !S || !R) return;
    const x = c.getContext('2d'), W = c.width, h = W / 2, k = (h - 8) / R, s = TuTien.State.data, now = Date.now();
    x.clearRect(0, 0, W, W);
    x.fillStyle = 'rgba(6,12,16,.74)'; x.beginPath(); x.arc(h, h, h - 1, 0, 6.283); x.fill();
    x.strokeStyle = 'rgba(250,204,21,.55)'; x.lineWidth = 2; x.stroke();
    x.fillStyle = 'rgba(250,204,21,.12)'; x.beginPath(); x.arc(h, h, 8.5 * k, 0, 6.283); x.fill();
    const dot = (px, pz, r, col) => { x.fillStyle = col; x.beginPath(); x.arc(h + px * k, h + pz * k, r, 0, 6.283); x.fill(); };
    this.haz.forEach(z => { x.globalAlpha = 0.5; x.fillStyle = z.css; x.beginPath(); x.arc(h + z.x * k, h + z.z * k, z.r * k, 0, 6.283); x.fill(); });
    x.globalAlpha = 1;
    this.obs.forEach(o => { if (o[3]) dot(o[0], o[1], 2.5, '#64748b'); });
    for (const it of this.items) {
      const sp = it.sp, cool = (sp.item || sp.poi) && this.readyAt(sp.id) > now;
      dot(sp.x, sp.z, sp.gate ? 6 : 4, sp.gate ? (s && s.realmIdx < sp.gate.min ? '#64748b' : '#c084fc') : cool ? '#475569' : sp.poi ? '#f0abfc' : sp.shape === 'bush' ? '#4ade80' : sp.shape === 'rock' ? '#93c5fd' : '#fbbf24');
    }
    for (const m of this.mon) if (m.off <= 0) dot(m.x, m.z, m.boss ? 6 : m.tide ? 4 : 3.5, m.boss ? '#fde047' : m.tide ? '#fb923c' : '#f87171');
    x.save(); x.translate(h + S.pos.x * k, h + S.pos.z * k); x.rotate(Math.PI - S.facing);
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, -7); x.lineTo(5, 5); x.lineTo(0, 2); x.lineTo(-5, 5); x.closePath(); x.fill();
    if (this.fly) { x.strokeStyle = '#38bdf8'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 10, 0, 6.283); x.stroke(); }
    x.restore();
    const pl = TuTien.DATA.PLACES.find(p => p.id === (s && s.placeId));
    x.font = 'bold 11px sans-serif'; x.textAlign = 'center'; x.fillStyle = '#fde68a'; x.fillText(pl ? pl.name : '', h, 24);
    const zn = this.zone; if (zn) { x.font = '10px sans-serif'; x.fillStyle = '#fca5a5'; x.fillText(zn.up ? 'Thủ lĩnh đang lang thang' : `Thủ lĩnh: ${zn.kills}/10`, h, 36); }
  },

  // ---------- cảnh theo địa điểm (D.PLACES): màu nền, màu trời, sương, núi xa và trang trí riêng ----------
  themeOf(id) {
    const T = TuTien.DATA.PLACE_THEMES;
    return (T && (T[id] || T.thon)) || this.FALLBACK;
  },

  applyPlace() {
    const s = TuTien.State.data, S = this.S;
    if (!s || !S) return;
    this._place = s.placeId;
    const T = Object.assign({}, this.FALLBACK, this.themeOf(s.placeId)), d = S.decor, C = h => new THREE.Color(h);
    const mtn = Array.isArray(T.mtn) ? T.mtn : this.FALLBACK.mtn;
    this.theme = { fog: C(T.fog), mtn: [C(mtn[0]), C(mtn[1] != null ? mtn[1] : mtn[0])] };
    if (d) {
      const rings = Array.isArray(T.rings) ? T.rings : this.FALLBACK.rings;
      d.floor.color.setHex(T.floor);
      d.rings.forEach((m, i) => m.color.setHex(rings[i] != null ? rings[i] : rings[0]));
      if (d.leaf) d.leaf.color.setHex(T.leaf);
      d.lamps.concat(d.glows).forEach(m => m.color.setHex(T.glow));
    }
    const sky = Array.isArray(T.sky) ? T.sky : this.FALLBACK.sky;
    if (S.container) S.container.style.background = `radial-gradient(circle at 50% 40%, ${sky[0]} 0%, ${sky[1] || sky[0]} 85%)`;
    this.showDecor(T.decor || s.placeId);
    this.populate();
  },

  // Pha màu địa điểm vào sương và núi xa mà 4D (đổi theo giờ) vừa tính; được gọi từ Fx4D.world ở cuối file.
  tint(S) {
    const T = this.theme, F = TuTien.Fx4D;
    if (!T || !S || !S.scene || !S.scene.fog) return;
    S.scene.fog.color.lerp(T.fog, 0.45);
    if (F && F.mtn) F.mtn.forEach((m, i) => m.color.lerp(T.mtn[i % 2], 0.5));
  },

  showDecor(kind) {
    if (!this.grp) return;
    if (!this.decorGrp[kind] && this.BUILDERS[kind]) {
      try {
        const r = this.BUILDERS[kind].call(this);
        r.group.userData.noShadow = true;
        this.grp.add(r.group);
        this.decorGrp[kind] = r;
      } catch (e) { console.error(e); }
    }
    Object.keys(this.decorGrp).forEach(k => { this.decorGrp[k].group.visible = k === kind; });
    this._anim = (this.decorGrp[kind] && this.decorGrp[kind].anim) || null;
  },

  std(c, o) { return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85, flatShading: true }, o)); },
  basic(c, o) { return new THREE.MeshBasicMaterial(Object.assign({ color: c }, o)); },
  rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; },

  // Mỗi bộ trang trí trả { group, anim(t, dt) }. Ít khối, vật liệu dùng chung, nằm ngoài vòng đi lại (bán kính 3,3).
  BUILDERS: {
    // Phàm Trần Linh Mạch: làng quê. Hàng rào gỗ, giếng đá, đống rơm, đèn lồng đỏ.
    village() {
      const g = new THREE.Group(), PI = Math.PI;
      const wood = this.std(0x6b4423), dark = this.std(0x3f2a16), stone = this.std(0x52606d), hay = this.std(0xcaa43a), lant = this.basic(0xef4444);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * PI * 2, p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 0.08), wood);
        p.position.set(Math.cos(a) * 4.4, 0.27, Math.sin(a) * 4.4); g.add(p);
      }
      [0.22, 0.42].forEach(y => {
        const r = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.025, 4, 48), dark);
        r.rotation.x = PI / 2; r.position.y = y; g.add(r);
      });
      const well = new THREE.Group(), wa = PI * 1.3;
      well.position.set(Math.cos(wa) * 5.1, 0, Math.sin(wa) * 5.1);
      const wb = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.4, 10), stone); wb.position.y = 0.2;
      const wr = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.05, 5, 12), stone); wr.rotation.x = PI / 2; wr.position.y = 0.42;
      const wp1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.8, 0.06), wood); wp1.position.set(-0.3, 0.8, 0);
      const wp2 = wp1.clone(); wp2.position.x = 0.3;
      const wroof = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.3, 4), dark); wroof.position.y = 1.3; wroof.rotation.y = PI / 4;
      well.add(wb, wr, wp1, wp2, wroof); g.add(well);
      [[1.75, 5.2], [0.85, 5.1]].forEach(([k, r]) => {
        const a = PI * k, h = new THREE.Group(); h.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.46, 0.35, 8), hay); b.position.y = 0.18;
        const t = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.5, 8), hay); t.position.y = 0.6;
        h.add(b, t); g.add(h);
      });
      for (let i = 0; i < 4; i++) {
        const a = PI / 8 + (i * PI) / 2, L = new THREE.Group(); L.position.set(Math.cos(a) * 4.0, 0, Math.sin(a) * 4.0);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.3, 5), dark); pole.position.y = 0.65;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), lant); bulb.position.y = 1.32;
        L.add(pole, bulb); g.add(L);
      }
      return { group: g, anim: null };
    },

    // Tông Môn Động Phủ: bảo tháp ba tầng, cờ hiệu bay, bia đá.
    sect() {
      const g = new THREE.Group(), PI = Math.PI;
      const stone = this.std(0x64748b), wall = this.std(0xe2e8f0), roof = this.std(0x1e3a8a), gold = this.basic(0xfacc15);
      const cloth = this.std(0x93c5fd, { side: THREE.DoubleSide, emissive: 0x1d4ed8, emissiveIntensity: 0.3 });
      const tw = new THREE.Group(), ta = PI * 1.5 + 0.25;
      tw.position.set(Math.cos(ta) * 6.2, 0, Math.sin(ta) * 6.2);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.2, 0.3, 8), stone); base.position.y = 0.15; tw.add(base);
      for (let i = 0; i < 3; i++) {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.5 - i * 0.1, 0.56 - i * 0.1, 0.7, 8), wall); body.position.y = 0.65 + i * 1.0;
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.9 - i * 0.2, 0.45, 8), roof); cap.position.y = 1.2 + i * 1.0;
        tw.add(body, cap);
      }
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), gold); tip.position.y = 3.45; tw.add(tip);
      g.add(tw);
      const flags = [];
      [1.15, 1.35, 1.65, 1.85].forEach((k, i) => {
        const a = PI * k, x = Math.cos(a) * 4.7, z = Math.sin(a) * 4.7;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.4, 6), stone); pole.position.set(x, 1.2, z);
        const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.9), cloth);
        flag.position.set(x - Math.sin(a) * 0.28, 1.85, z + Math.cos(a) * 0.28);
        flag.rotation.y = PI / 2 - a;
        g.add(pole, flag); flags.push({ flag, base: PI / 2 - a, ph: i * 1.3 });
      });
      [1.05, 1.95].forEach(k => {
        const a = PI * k, s = new THREE.Group(); s.position.set(Math.cos(a) * 4.9, 0, Math.sin(a) * 4.9); s.rotation.y = PI / 2 - a;
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.0, 0.12), stone); b.position.y = 0.5;
        const c = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.2), stone); c.position.y = 1.06;
        s.add(b, c); g.add(s);
      });
      return { group: g, anim: t => flags.forEach(f => { f.flag.rotation.y = f.base + Math.sin(t * 1.6 + f.ph) * 0.18; }) };
    },

    // Thái Cổ Linh Sơn: nấm khổng lồ phát sáng, cụm tinh thể, cổ tùng linh khí.
    spirit() {
      const g = new THREE.Group(), PI = Math.PI, rnd = this.rng(17);
      const stem = this.std(0xe7e5e4), pine = this.std(0x14532d), bark = this.std(0x57534e);
      const capMats = [0x34d399, 0xa3e635, 0x22d3ee].map(c => this.std(c, { emissive: c, emissiveIntensity: 0.55 }));
      for (let i = 0; i < 6; i++) {
        const a = rnd() * PI * 2, r = 4.3 + rnd() * 1.1, h = 0.35 + rnd() * 0.55, cr = 0.22 + rnd() * 0.2, m = new THREE.Group();
        m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, h, 6), stem); st.position.y = h / 2;
        const cap = new THREE.Mesh(new THREE.SphereGeometry(cr, 10, 6, 0, PI * 2, 0, PI / 2), capMats[i % 3]); cap.position.y = h;
        m.add(st, cap); g.add(m);
      }
      const crys = this.basic(0x86efac, { transparent: true, opacity: 0.85 });
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * PI * 2 + 0.6, r = 4.6 + rnd() * 1.0, c = new THREE.Group();
        c.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
        for (let k = 0; k < 3; k++) {
          const s = 0.1 + rnd() * 0.08, o = new THREE.Mesh(new THREE.OctahedronGeometry(s, 0), crys);
          o.scale.y = 2.2; o.position.set((k - 1) * 0.16, s * 2.2, (rnd() - 0.5) * 0.12); o.rotation.y = rnd() * 3; c.add(o);
        }
        g.add(c);
      }
      [1.2, 1.55, 1.85].forEach(k => {
        const a = PI * k, t = new THREE.Group(); t.position.set(Math.cos(a) * 6.0, 0, Math.sin(a) * 6.0);
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 1.6, 6), bark); tr.position.y = 0.8; t.add(tr);
        [[0.95, 1.0, 1.5], [0.72, 0.9, 2.15], [0.5, 0.8, 2.75]].forEach(([r, h, y]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), pine); c.position.y = y; t.add(c); });
        g.add(t);
      });
      return { group: g, anim: t => { crys.opacity = 0.7 + 0.2 * Math.sin(t * 2); } };
    },

    // Dao Trì Tiên Mạch: ao sen, cầu ngọc, đào hoa, đảo tiên lơ lửng.
    immortal() {
      const g = new THREE.Group(), PI = Math.PI, rnd = this.rng(29);
      const water = this.basic(0x7dd3fc, { transparent: true, opacity: 0.6, side: THREE.DoubleSide });
      const pad = this.std(0x15803d, { side: THREE.DoubleSide }), flower = this.std(0xf9a8d4, { emissive: 0xf472b6, emissiveIntensity: 0.5 });
      const bark = this.std(0x78350f), bloom = this.std(0xfbcfe8, { emissive: 0xf9a8d4, emissiveIntensity: 0.25 });
      const jade = this.std(0x5eead4, { emissive: 0x2dd4bf, emissiveIntensity: 0.35 }), rock = this.std(0x6b5b7b), grass = this.std(0x86efac);
      const pond = new THREE.Group(), pa = PI * 1.25;
      pond.position.set(Math.cos(pa) * 4.7, 0, Math.sin(pa) * 4.7);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(1.0, 20), water); disc.rotation.x = -PI / 2; disc.position.y = 0.03; pond.add(disc);
      for (let i = 0; i < 5; i++) {
        const a = rnd() * PI * 2, r = 0.2 + rnd() * 0.6, p = new THREE.Mesh(new THREE.CircleGeometry(0.16, 8), pad);
        p.rotation.x = -PI / 2; p.position.set(Math.cos(a) * r, 0.045, Math.sin(a) * r); pond.add(p);
        if (i < 4) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 5), flower); f.position.set(p.position.x, 0.12, p.position.z); pond.add(f); }
      }
      const bridge = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.05, 6, 14, PI), jade); bridge.position.y = 0.02; bridge.rotation.y = pa; pond.add(bridge);
      g.add(pond);
      [1.55, 1.85, 0.75].forEach(k => {
        const a = PI * k, t = new THREE.Group(); t.position.set(Math.cos(a) * 5.6, 0, Math.sin(a) * 5.6);
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.2, 6), bark); tr.position.y = 0.6; t.add(tr);
        [[0, 1.45, 0, 0.5], [0.3, 1.25, 0.1, 0.38], [-0.28, 1.3, -0.1, 0.4]].forEach(([x, y, z, r]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), bloom); b.position.set(x, y, z); t.add(b); });
        g.add(t);
      });
      const isles = [];
      [[1.35, 7.4, 3.0], [1.7, 8.2, 3.8], [0.6, 8.0, 3.4]].forEach(([k, r, y], i) => {
        const a = PI * k, isl = new THREE.Group(); isl.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8, 0), rock); rk.scale.y = 0.55; rk.position.y = -0.1;
        const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.1, 10), grass); gr.position.y = 0.2;
        isl.add(rk, gr); g.add(isl); isles.push({ isl, y, ph: i * 2.1 });
      });
      return { group: g, anim: t => isles.forEach(o => { o.isl.position.y = o.y + Math.sin(t * 0.8 + o.ph) * 0.18; o.isl.rotation.y = t * 0.1 + o.ph; }) };
    },

    // Hư Không Đạo Tràng: bia đá lơ lửng, tinh thạch xoay quanh, cổng hư không, trận đồ dưới đất.
    void() {
      const g = new THREE.Group(), PI = Math.PI, rnd = this.rng(41);
      const mono = this.std(0x1e1b4b, { emissive: 0x4c1d95, emissiveIntensity: 0.55, metalness: 0.4 });
      const shard = this.basic(0xc4b5fd), portal = this.basic(0xa855f7), veil = this.basic(0x6366f1, { transparent: true, opacity: 0.14, side: THREE.DoubleSide });
      const rune = this.basic(0x8b5cf6, { transparent: true, opacity: 0.55, side: THREE.DoubleSide });
      const monos = [], shards = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * PI * 2 + 0.3, r = 4.8 + rnd() * 0.9, m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.3, 0.3), mono), y = 0.95 + rnd() * 0.5;
        m.position.set(Math.cos(a) * r, y, Math.sin(a) * r); g.add(m); monos.push({ m, y, ph: i * 1.1 });
      }
      for (let i = 0; i < 10; i++) {
        const o = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), shard); o.scale.y = 1.8; g.add(o);
        shards.push({ o, a: rnd() * PI * 2, r: 3.9 + rnd() * 0.3, y: 0.6 + rnd() * 1.6, sp: 0.25 + rnd() * 0.3 });
      }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.06, 8, 40), portal); ring.position.set(0, 3.4, -9.5);
      const dsk = new THREE.Mesh(new THREE.CircleGeometry(2.3, 32), veil); dsk.position.set(0, 3.4, -9.5);
      g.add(ring, dsk);
      [0, PI].forEach(ry => {
        const h = new THREE.Group(); h.rotation.y = ry;
        const tri = new THREE.Mesh(new THREE.RingGeometry(3.0, 3.06, 3), rune); tri.rotation.x = -PI / 2; tri.position.y = 0.025; h.add(tri); g.add(h);
      });
      return {
        group: g,
        anim: (t, dt) => {
          monos.forEach(o => { o.m.position.y = o.y + Math.sin(t * 0.9 + o.ph) * 0.12; o.m.rotation.y = t * 0.25 + o.ph; });
          shards.forEach(o => { const a = o.a + t * o.sp; o.o.position.set(Math.cos(a) * o.r, o.y + Math.sin(t + o.a) * 0.1, Math.sin(a) * o.r); o.o.rotation.y = t; });
          ring.rotation.z = t * 0.2;
        }
      };
    }
  },

  dispose() {
    if (this._kd) { window.removeEventListener('keydown', this._kd); this._kd = null; }
    ['act-btn', 'minimap', 'fly-btn', 'tide-banner'].forEach(id => { const b = document.getElementById(id); if (b) b.remove(); });
    Object.keys(this._lc || {}).forEach(k => this._lc[k].map.dispose());
    if (this.sc) Object.keys(this.sc).forEach(k => this.sc[k].dispose && this.sc[k].dispose());
    if (this.S && this.S.container) this.S.container.style.background = '';
    this.grp = null; this.items = []; this.near = null; this.btn = null; this.map = null; this.S = null; this._place = null;
    this.theme = null; this.decorGrp = {}; this._anim = null; this.mon = []; this.dyn = null; this._lc = {}; this._pl = null; this.sc = null; this.gnd = null; this.haz = []; this.obs = []; this.fly = false; this.lift = 0; this.sword = null; this.flyBtn = null; this.tide = null; this.zone = null; this.bs = {}; this.banner = null; this.dgs = [];
  }
};

// Cắm vào Fx4D.world: sau khi 4D tính sương và núi xa theo giờ thì pha thêm màu của địa điểm đang đứng.
(function () {
  const F = TuTien.Fx4D;
  if (!F || F._worldHook || typeof F.world !== 'function') return;
  const orig = F.world;
  F.world = function () {
    const r = orig.apply(this, arguments);
    try { TuTien.World.tint(arguments[0]); } catch (e) {}
    return r;
  };
  F._worldHook = true;
})();
