window.TuTien = window.TuTien || {};

/* 1.5.0: điểm tương tác trong cảnh 3D (hái thuốc, đào quặng, đan lô, lò rèn, cổng bí cảnh): đi tới gần là hiện nút hành động
   (hoặc bấm phím E). 1.6.0: bảng điểm (DATA.WORLD_SPOTS) và cảnh theo địa điểm (DATA.PLACE_THEMES) nằm trong data.js;
   thêm màu trời, sương, núi xa và bộ trang trí riêng cho từng địa điểm; thời gian hồi của điểm hái/đào được lưu theo save. */
TuTien.World = {
  FALLBACK: { floor: 0x0b1820, rings: [0xeab308, 0x10b981], leaf: 0x1f7a52, glow: 0xfbbf24, sky: ['#102730', '#060b0f'], fog: 0x0a1c20, mtn: [0x0b1a23, 0x102733], decor: 'village' },
  items: [], grp: null, near: null, btn: null, S: null, theme: null, decorGrp: {}, _anim: null, _place: null, _tick: 0, _kd: null,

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
      const grp = new THREE.Group(); grp.userData.noShadow = true;
      this.spots().forEach((sp, i) => {
        const root = new THREE.Group(), body = this.make(sp);
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.7, 28), new THREE.MeshBasicMaterial({ color: sp.color, transparent: true, opacity: 0.4, side: THREE.DoubleSide }));
        ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04;
        const lb = this.label(sp.name || sp.id); lb.position.y = sp.shape === 'gate' ? 2.45 : 1.1;
        root.add(body.g, ring, lb);
        root.position.set(sp.x, 0.02, sp.z); root.rotation.y = Math.atan2(-sp.x, -sp.z);
        grp.add(root);
        this.items.push({ sp, body: body.g, ring, spin: body.spin, ph: i * 1.3 });
      });
      S.scene.add(grp); this.grp = grp;
      this.makeBtn();
      this._kd = e => {
        if (e.code === 'KeyE' && this.near && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) this.act(this.near.sp);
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
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const x = c.getContext('2d'); x.font = 'bold 26px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.shadowColor = '#000'; x.shadowBlur = 6; x.fillStyle = '#fde68a'; x.fillText(text, 128, 32);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false, fog: false }));
    sp.scale.set(1.6, 0.4, 1); sp.renderOrder = 5;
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
    b.textContent = left > 0 ? `${n.sp.name} · hồi ${left} giây` : (n.sp.hint || n.sp.name);
  },

  update(S, dt, t) {
    if (!this.grp) return;
    try {
      const p = S.pos, now = Date.now();
      let best = null, bd = 0.95;
      for (const it of this.items) { const d = Math.hypot(it.sp.x - p.x, it.sp.z - p.z); if (d < bd) { bd = d; best = it; } }
      for (const it of this.items) {
        const cool = it.sp.item && this.readyAt(it.sp.id) > now;
        it.body.scale.setScalar(cool ? 0.55 : 1 + Math.sin(t * 2 + it.ph) * 0.03);
        it.ring.material.opacity = cool ? 0.12 : it === best ? 0.8 : 0.35 + 0.15 * Math.sin(t * 3 + it.ph);
        if (it.spin) it.spin.rotation.z = t * 1.2;
      }
      this._tick += dt;
      if (best !== this.near || this._tick > 0.5) { this.near = best; this._tick = 0; this.paintBtn(); }
      const s = TuTien.State.data;
      if (s && s.placeId !== this._place) this.applyPlace();
      if (this._anim) this._anim(t, dt);
      // Khi tắt 4D thì sương không đổi theo giờ, đặt thẳng màu sương của địa điểm
      const F = TuTien.Fx4D, T = this.theme;
      if (T && S.scene && S.scene.fog && (!F || !F.on || !F.ready)) S.scene.fog.color.copy(T.fog);
    } catch (e) { console.error(e); this.grp = null; }
  },

  act(sp) {
    const s = TuTien.State.data, U = TuTien.UI, D = TuTien.DATA;
    if (sp.tab) { U.openTab(sp.tab, sp.anchor); return; }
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
    s.spotReady[sp.id] = now + Math.max(5, +sp.cd || 40) * 1000;
    s.stats.gathers = (s.stats.gathers || 0) + 1;
    TuTien.State.addLog(`${sp.hint || sp.name}: nhận ${got.join(', ')}.`, 'good');
    U.toast(`${sp.hint || sp.name}: +${got.join(', +')}`);
    TuTien.State.save(); U.updateHUD();
    if (TuTien.State.currentTab === 'bag' || TuTien.State.currentTab === 'world') U.renderCurrentTab();
    this.paintBtn();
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
    const b = document.getElementById('act-btn'); if (b) b.remove();
    if (this.S && this.S.container) this.S.container.style.background = '';
    this.grp = null; this.items = []; this.near = null; this.btn = null; this.S = null; this._place = null;
    this.theme = null; this.decorGrp = {}; this._anim = null;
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
