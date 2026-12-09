window.TuTien = window.TuTien || {};

/* Nâng cấp 2.0: Theme Hoàng Hôn Cổ Tự & Thanh Sơn Ban Ngày, ánh sáng Hemisphere/Directional/FogExp2,
   cây cổ thụ tán hoa lớn, cầu đá/gỗ, mây sương tầng thấp, hạt cánh hoa rơi, địa danh rìa khu,
   NPC, sương mù khám phá 24x24, đảo nổi (ngự kiếm), hang động, linh điền, linh huyệt,
   bí cảnh khu riêng 3 đợt, sự kiện ngẫu nhiên, Thiên Kiếp 9 đợt sét né vòng đỏ. */
TuTien.World = {
  FALLBACK: {
    preset: 'green_day', floor: 0x12303a, rings: [0x3ff0c8, 0x8b5cf6], leaf: 0x2ee6b0,
    petal: 0x9ff5d4, stream: 0x2dd4bf, bridge: 0x92400e, moss: 0x84cc16, glow: 0xffd36a,
    sky: ['#0a1236', '#24407a'], fog: 0x1b2a58, fogD: 0.017,
    hemi: [0xa9bcff, 0x1b9a86, 1.1], sun: [0xc9d6ff, 1.3], mtn: [0x1a2460, 0x2a3480], decor: 'village'
  },
  items: [], grp: null, near: null, btn: null, S: null, theme: null, decorGrp: {}, _anim: null, _place: null, _tick: 0, _kd: null,

  AREA: { base: 36, step: 6, scale: 30 }, // scale: hệ số nhân bán kính mỗi khu (30 = cỡ hành tinh; giảm nếu thấy quá rộng)
  FLY: { speed: 1.8, cost: 2, minMp: 10, tiers: [6, 14, 30, 60], costs: [2, 3, 5, 8], tier: 1 }, // tiers: bội số tốc độ đi bộ theo 4 tầng; costs: linh lực/giây
  EXTRA: {
    linhson: [['moc_linh_chi', 0.06], ['bang_phach_tinh', 0.05]],
    tientri: [['moc_linh_chi', 0.1], ['chien_hon_tinh', 0.06]],
    hukhong: [['hoang_tuyen_dich', 0.08], ['thien_loi_tinh', 0.06]]
  },

  mon: [], dyn: null, map: null, R: 0, sc: null, gnd: null, _lc: {}, _lock: 0, _mapT: 0, _pl: null, _arrive: null, _q: 1,
  haz: [], obs: [], veins: [], islands: [], inVein: false,
  _hzT: 0, _dmg: 0, _warn: 0, fly: false, lift: 0, _mp: 0, sword: null, flyBtn: null,
  tide: null, zone: null, bs: {}, banner: null, dgs: [], bossHome: null, _tideIn: 400, _tk: '', _ft: 0, _pr: 0,
  instance: null, // { type: 'dungeon'|'cave', dg, wave, maxWaves, returnPlace, ... }
  randEvt: null, _evtIn: 280,
  trib: null, // Thiên Kiếp 9 đợt sét
  _mistLayer: null, _petals: null, _abodeMesh: null, _farmMeshes: [],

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
      this.mon = []; this.dyn = null; this._lc = {}; this._lock = 0; this._mapT = 0; this._pl = null; this._arrive = null;
      this.fly = false; this.lift = 0; this._mp = 0; this.bs = {}; this.tide = null; this._tideIn = 360 + Math.random() * 120;
      this._ft = 0; this._pr = 0; this.instance = null; this.randEvt = null; this._evtIn = 240 + Math.random() * 120;
      this.trib = null; this.veins = []; this.islands = []; this.inVein = false;

      const grp = new THREE.Group(); grp.userData.noShadow = true;
      this.grp = grp; S.scene.add(grp);
      this.buildBase(S, grp);
      this.spots().forEach((sp, i) => this.addSpot(sp, i, grp));

      // Linh Điền & Động Phủ cố định ở sân giữa
      this.addSpot({ id: 'linh_dien', name: 'Linh Điền', hint: 'Mở Linh Điền', x: 0, z: 3.1, color: 0x10b981, shape: 'farm', farmSpot: true }, 95, grp);
      this.addSpot({ id: 'dong_phu', name: 'Động Phủ', hint: 'Nâng Động Phủ', x: 3.2, z: 0.4, color: 0xfde047, shape: 'abode', abodeSpot: true }, 96, grp);

      this.makeBtn(); this.makeMap(); this.makeFly(); this.makeBanner(); this.makePhotoBtn();
      this._kd = e => {
        if (TuTien.isTyping(e)) return;
        if (e.code === 'KeyE' && this.near) this.act(this.near.sp);
        else if (e.code === 'KeyF') this.toggleFly();
        else if (e.code === 'KeyG') this.cycleFlyTier();
      };
      window.addEventListener('keydown', this._kd);
      this.applyPlace();
    } catch (e) { console.error(e); this.grp = null; }
  },

  make(sp) {
    const g = new THREE.Group(), M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55 }, o));
    const glow = M(sp.color, { emissive: sp.color, emissiveIntensity: 0.9 });
    let spin = null;
    if (sp.shape === 'bush') {
      for (let i = 0; i < 6; i++) { const a = i * 1.05, m = new THREE.Mesh(new THREE.SphereGeometry(0.15 + (i % 3) * 0.03, 8, 8), M(0x10b981)); m.position.set(Math.cos(a) * 0.22, 0.16 + (i % 2) * 0.1, Math.sin(a) * 0.22); g.add(m); }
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
      const wood = M(0x92400e), gold = M(0xfde047, { metalness: 0.5 });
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
    } else if (sp.shape === 'npc') {
      const robe = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.9, 10), M(sp.robe || 0x1e3a8a)); robe.position.y = 0.45;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), M(0xfde68a)); head.position.y = 1.05;
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.18, 10), M(sp.color || 0xfbbf24)); hat.position.y = 1.24;
      const halo = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), glow); halo.position.y = 1.5;
      g.add(robe, head, hat, halo); spin = halo;
    } else if (sp.shape === 'cave') {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.25, 6, 14, Math.PI), M(0x334155, { flatShading: true })); arch.position.y = 0.6;
      const hole = new THREE.Mesh(new THREE.CircleGeometry(0.75, 14), new THREE.MeshBasicMaterial({ color: 0x05090c, side: THREE.DoubleSide })); hole.position.y = 0.65;
      g.add(arch, hole);
    } else if (sp.shape === 'farm') {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 1.0), M(0x78350f)); frame.position.y = 0.04;
      const soil = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.09, 0.86), M(0x451a03)); soil.position.y = 0.05;
      g.add(frame, soil);
      for (let i = -1; i <= 1; i += 2) {
        const sp1 = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 6), glow); sp1.position.set(i * 0.32, 0.22, 0); g.add(sp1);
      }
    } else if (sp.shape === 'abode') {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.16, 6), M(0x1e293b)); base.position.y = 0.08;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.65, 6), M(0x92400e)); body.position.y = 0.48;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.45, 6), M(0xfde047, { emissive: 0xca8a04, emissiveIntensity: 0.4 })); roof.position.y = 1.02;
      g.add(base, body, roof);
    } else if (sp.shape === 'event') {
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), glow); orb.position.y = 0.7;
      g.add(orb); spin = orb;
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

  makePhotoBtn() {
    const col = document.getElementById('stage-controls');
    if (!col || document.getElementById('btn-3d-photo')) return;
    const b = document.createElement('button');
    b.id = 'btn-3d-photo';
    b.className = 'w-8 h-8 rounded-lg bg-black/60 border border-slate-600 text-amber-200 text-[10px] font-bold';
    b.textContent = 'Chụp';
    b.title = 'Chụp ảnh cảnh 3D (1280px)';
    b.addEventListener('click', () => { if (TuTien.Scene3D) TuTien.Scene3D.enterPhotoMode(); });
    col.appendChild(b);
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
      const p = S.pos, now = Date.now(), inB = !!TuTien.State.activeBattle || !!(TuTien.Main && TuTien.Main.rebirthing);
      let best = null, bd = 1.15;
      if (this._lock > 0) this._lock -= dt;
      if (this._warn > 0) this._warn -= dt;

      for (const it of this.items) {
        const sp = it.sp, d = Math.hypot(sp.x - p.x, sp.z - p.z);
        it.d = d; it.root.visible = d < 46;
        if (d >= 28) continue;
        it.lb.visible = d < 10 || !!sp.gate || !!sp.cavePortal;
        if (sp.islandOnly && !this.fly) continue; // đảo nổi chỉ tương tác khi đang ngự kiếm
        if (sp.gate) {
          if (d < 1.15 && this._lock <= 0 && !inB) {
            this._lock = 2;
            if (sp.gate.exitInstance) { this.exitInstance(); return; }
            else { this.travel(sp.gate); return; }
          }
        } else if (sp.cavePortal) {
          if (d < 1.15 && this._lock <= 0 && !inB) { this._lock = 2; this.enterCave(); return; }
        } else if (d < bd) { bd = d; best = it; }
      }

      for (const it of this.items) {
        if (it.d >= 28) continue;
        const cool = (it.sp.item || it.sp.poi) && this.readyAt(it.sp.id) > now;
        it.body.scale.setScalar(cool ? 0.55 : 1 + Math.sin(t * 2 + it.ph) * 0.03);
        it.ring.material.opacity = cool ? 0.12 : it === best ? 0.85 : 0.35 + 0.15 * Math.sin(t * 3 + it.ph);
        if (it.spin) it.spin.rotation.z = t * 1.2;
      }

      this._tick += dt;
      if (best !== this.near || this._tick > 0.5) { this.near = best; this._tick = 0; this.paintBtn(); this.paintFly(); }
      const s = TuTien.State.data;
      if (s && s.placeId !== this._place && !this.instance) this.applyPlace();

      // Khám phá sương mù 24x24
      if (!this.instance && s) this.updateFogExplore(S.pos.x, S.pos.z);

      // Kiểm tra Linh Huyệt
      this.inVein = false;
      for (const v of this.veins) {
        if (v.ring) v.ring.rotation.z = t * 0.5;
        if (Math.hypot(p.x - v.x, p.z - v.z) < v.r) this.inVein = true;
      }

      this.monsters(S, dt, t, inB);
      if (!this.instance) {
        this.tideTick(S, dt, inB);
        this.eventTick(S, dt, inB);
      }
      this.hazards(S, dt, t, inB);
      this.flight(S, dt, t, inB);
      this.tribulationTick(S, dt);
      this.follow(S);
      this._mapT += dt; if (this._mapT > 0.12) { this._mapT = 0; this.drawMap(); this.dgTick(); }
      if (this._anim) this._anim(t, dt);
      this.animateAmbient(t, dt);

      this._k = 1 - Math.exp(-dt * 3.2); this._skyStep(dt); this.islandHint(S);
      const F = TuTien.Fx4D;
      if (!F || !F.on || !F.ready) this._fadeLights(S, this._k);
    } catch (e) { console.error(e); }
  },

  act(sp) {
    const s = TuTien.State.data, U = TuTien.UI, D = TuTien.DATA;
    if (this.fly && !sp.islandOnly) this.land();
    if (sp.tab) { U.openTab(sp.tab, sp.anchor); return; }
    if (sp.npc) { this.openNpc(sp.npc); return; }
    if (sp.farmSpot) { this.openFarmModal(); return; }
    if (sp.abodeSpot) { this.openAbodeModal(); return; }
    if (sp.randEvt) { this.useRandEvent(sp); return; }
    if (sp.poi) { this.usePoi(sp); return; }
    if (!sp.item) return;

    const now = Date.now(), left = Math.ceil((this.readyAt(sp.id) - now) / 1000);
    if (left > 0) { U.toast(`${sp.name} chưa mọc lại, còn ${left} giây.`, 'amber'); return; }
    const nameOf = id => (D.ITEMS[id] || {}).name || id;
    const lo = Math.max(1, Math.floor(+sp.min || 1)), hi = Math.max(lo, Math.floor(+sp.max || lo));
    const canh = (TuTien.Time && sp.shape === 'bush') ? TuTien.Time.getCanhGio().extraHerb : 0;
    const base = lo + Math.floor(Math.random() * (hi - lo + 1)) + Math.floor(s.realmIdx / 6) + canh;
    const n = Math.max(1, Math.round(base * ((s.custom && s.custom.dropMult) || 1)));
    s.bag[sp.item] = (s.bag[sp.item] || 0) + n;
    const got = [`${n} ${nameOf(sp.item)}`];
    (Array.isArray(sp.bonus) ? sp.bonus : []).forEach(b => {
      if (!b || !b.item || s.realmIdx < (b.minRealm || 0)) return;
      if (Math.random() < (b.rate || 0) + (s.luck || 0) * 0.002) { s.bag[b.item] = (s.bag[b.item] || 0) + 1; got.push(`1 ${nameOf(b.item)}`); }
    });
    if (!s.spotReady) s.spotReady = {};
    for (const k in s.spotReady) if (s.spotReady[k] < now) delete s.spotReady[k];
    const isRain = sp.shape === 'bush' && TuTien.Fx4D && TuTien.Fx4D.on && TuTien.Fx4D.weather === 'rain';
    const cdSec = Math.max(5, (+sp.cd || 40) * (isRain ? 0.7 : 1));
    s.spotReady[sp.id] = now + cdSec * 1000;
    s.stats.gathers = (s.stats.gathers || 0) + 1;
    const ck = sp.shape === 'rock' ? 'mines' : 'herbs'; s.stats[ck] = (s.stats[ck] || 0) + 1;
    TuTien.State.addLog(`${sp.hint || sp.name}: nhận ${got.join(', ')}.`, 'good');
    U.toast(`${sp.hint || sp.name}: +${got.join(', +')}${canh ? ' (Giờ Mão/Dậu +1)' : ''}`);
    TuTien.State.save(); U.updateHUD();
    if (TuTien.State.currentTab === 'bag' || TuTien.State.currentTab === 'world') U.renderCurrentTab();
    this.paintBtn();
  },

  addSpot(sp, i, parent) {
    const root = new THREE.Group(), body = this.make(sp);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.7, 28), new THREE.MeshBasicMaterial({ color: sp.color, transparent: true, opacity: 0.4, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04;
    const lb = this.label(sp.name || sp.id); lb.position.y = sp.shape === 'gate' ? 2.45 : sp.shape === 'stele' || sp.shape === 'npc' ? 1.75 : 1.1;
    root.add(body.g, ring, lb);
    root.position.set(sp.x, sp.y || 0.02, sp.z); root.rotation.y = Math.atan2(-sp.x, -sp.z);
    parent.add(root);
    const it = { sp, root, body: body.g, ring, lb, spin: body.spin, ph: i * 1.3, d: 0 };
    this.items.push(it);
    return it;
  },

  buildBase(S, grp) {
    const L = c => new THREE.MeshLambertMaterial({ color: c });
    this.gnd = new THREE.Mesh(new THREE.CircleGeometry(1, 56), L(0x1e3a2f));
    this.gnd.rotation.x = -Math.PI / 2; this.gnd.position.y = -0.01; grp.add(this.gnd);
    const q = S.pixelCap ? S.pixelCap() : 1; this._q = q > 1.5 ? 1 : q > 1 ? 0.75 : 0.5;
    const mk = (g, c, n) => { const m = new THREE.InstancedMesh(g, L(c), n); m.frustumCulled = false; m.count = 0; grp.add(m); return m; };
    const cone = new THREE.ConeGeometry(0.9, 2.4, 6); cone.translate(0, 2.2, 0);
    const trunk = new THREE.CylinderGeometry(0.12, 0.17, 1.2, 5); trunk.translate(0, 0.6, 0);
    const rock = new THREE.DodecahedronGeometry(0.6, 0); rock.translate(0, 0.3, 0);
    const tuft = new THREE.ConeGeometry(0.16, 0.5, 4); tuft.translate(0, 0.25, 0);
    this.sc = { leaf: mk(cone, 0x2ee6b0, 420), trunk: mk(trunk, 0x5c3d2e, 420), rock: mk(rock, 0x84cc16, 270), tuft: mk(tuft, 0x2ee6b0, 440) };

    const bm = (c, o) => new THREE.MeshBasicMaterial(o ? { color: c, transparent: true, opacity: o, depthWrite: false } : { color: c });
    const sw = new THREE.Group(), hilt = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.08), bm(0xfbbf24)); hilt.position.z = -0.55;
    sw.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 1.5), bm(0xe0f2fe)), new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.02, 1.7), bm(0x38bdf8, 0.35)), hilt);
    sw.visible = false; grp.add(sw); this.sword = sw;

    // Lớp mây sương tầng thấp & hạt cánh hoa rơi nhẹ
    const mistG = new THREE.Group();
    const mistMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 6.283, r = 10 + (i % 3) * 6;
      const cl = new THREE.Mesh(new THREE.CircleGeometry(4.2 + (i % 2) * 1.8, 16), mistMat);
      cl.rotation.x = -Math.PI / 2; cl.position.set(Math.cos(a) * r, 0.08 + (i % 2) * 0.14, Math.sin(a) * r);
      mistG.add(cl);
    }
    grp.add(mistG); this._mistLayer = { g: mistG, mat: mistMat };

    const pN = 90, pPos = new Float32Array(pN * 3), pGeo = new THREE.BufferGeometry();
    for (let i = 0; i < pN; i++) { pPos[i * 3] = (Math.random() - 0.5) * 20; pPos[i * 3 + 1] = Math.random() * 5.5; pPos[i * 3 + 2] = (Math.random() - 0.5) * 20; }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0xf472b6, size: 0.12, transparent: true, opacity: 0.85, depthWrite: false });
    const petals = new THREE.Points(pGeo, pMat);
    grp.add(petals); this._petals = { pts: petals, mat: pMat, n: pN };
  },

  animateAmbient(t, dt) {
    if (this._mistLayer) {
      this._mistLayer.g.rotation.y += dt * 0.015;
    }
    if (this._petals && this.S) {
      const p = this._petals.pts.geometry.attributes.position, px = this.S.pos.x, pz = this.S.pos.z;
      for (let i = 0; i < this._petals.n; i++) {
        let y = p.getY(i) - dt * 0.45;
        let x = p.getX(i) + Math.sin(t + i) * dt * 0.25;
        let z = p.getZ(i) + Math.cos(t * 0.8 + i) * dt * 0.2;
        if (y < 0.05) { y = 5.2; x = px + (Math.random() - 0.5) * 18; z = pz + (Math.random() - 0.5) * 18; }
        p.setXYZ(i, x, y, z);
      }
      p.needsUpdate = true;
    }
  },

  applyAutoQuality(q) {
    this._q = q === 'low' ? 0.45 : q === 'mid' ? 0.75 : 1;
    if (this._petals) this._petals.pts.visible = q !== 'low';
    this.populate();
  },

  populate() {
    const S = this.S, s = TuTien.State.data, D = TuTien.DATA;
    if (!S || !s || !this.grp || !this.sc) return;
    if (this.instance) { this.populateInstance(); return; }

    const idx = Math.max(0, D.PLACES.findIndex(p => p.id === s.placeId)), place = D.PLACES[idx], R = (this.AREA.base + this.AREA.step * idx) * (this.AREA.scale || 1);
    this.R = R; S.MOVE_R = R; const AK = Math.min(3, Math.pow(R / 22, 1.5)), LK = Math.min(2.6, R / 22);
    if (this.tide) { this._tideIn = 240 + Math.random() * 120; this.tide = null; this.paintTide(); }
    if (this.dyn) { this.grp.remove(this.dyn); S.disposeObject3D(this.dyn); }
    this.items = this.items.filter(it => !it.dyn); this.mon = []; this.haz = []; this.obs = []; this.veins = []; this.islands = []; this.near = null; S.slip = 0;
    const dyn = (this.dyn = new THREE.Group()); dyn.userData.noShadow = true; this.grp.add(dyn);
    const rnd = this.rng(101 + idx * 37), occ = [[0, 0, 8.5]], BI = R > 120 ? 2.4 : 1, bz = (lo, hi) => lo + Math.pow(rnd(), BI) * (hi - lo); // khu rộng: vật thể dày gần trung tâm, thưa dần ra xa
    const free = (x, z, r) => !occ.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + r);
    const put = (a0, a1, r) => {
      for (let k = 0; k < 40; k++) { const a = rnd() * 6.283, d = bz(a0, a1), x = Math.cos(a) * d, z = Math.sin(a) * d; if (free(x, z, r)) { occ.push([x, z, r]); return { x, z }; } }
      return null;
    };
    const add = (sp, i) => { const it = this.addSpot(sp, i, dyn); it.dyn = true; return it; };

    // NPC sân giữa (Thương Nhân & Trưởng Lão)
    (Array.isArray(D.WORLD_NPCS) ? D.WORLD_NPCS : []).forEach((npc, i) => {
      add(Object.assign({}, npc, { shape: 'npc', npc: npc.role }), 80 + i);
    });

    // Cổng chuyển khu
    [[-1, idx - 1], [1, idx + 1]].forEach(([side, to]) => {
      const dst = D.PLACES[to]; if (!dst) return;
      const x = side * (R - 1.8); occ.push([x, 0, 4]);
      add({ id: 'gate_' + dst.id, name: 'Cổng → ' + dst.name, shape: 'gate', x, z: 0, color: 0xb06bff, gate: { to: dst.id, side, min: dst.minRealm } }, 90 + to);
    });

    // Cửa Hang Động ở rìa (dưới Z)
    occ.push([0, R - 2.2, 3.5]);
    add({ id: 'cave_ent_' + place.id, name: 'Cửa Hang Động', shape: 'cave', x: 0, z: R - 2.2, color: 0x3ff0d8, cavePortal: true }, 97);

    // 1-2 Đảo Nổi ở rìa (chỉ lên được khi ngự kiếm)
    const islAngles = [Math.PI * 0.35, Math.PI * 1.65];
    const nIsl = idx >= 1 ? 2 : 1;
    for (let ii = 0; ii < nIsl; ii++) {
      const ia = islAngles[ii], ir = R - 2.6, ix = Math.cos(ia) * ir, iz = Math.sin(ia) * ir;
      occ.push([ix, iz, 4.2]);
      const islG = new THREE.Group(); islG.position.set(ix, 1.55, iz);
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4, 0), this.std(0x475569)); rock.scale.set(1.2, 0.35, 1.2); rock.position.y = -0.35;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.3, 0.25, 12), this.std(0x10b981));
      const rim = new THREE.Mesh(new THREE.RingGeometry(2.65, 2.8, 24), this.basic(0x38bdf8, { transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
      rim.rotation.x = -Math.PI / 2; rim.position.y = 0.15;
      islG.add(rock, top, rim); dyn.add(islG);
      this.islands.push({ x: ix, z: iz, r: 2.8 });
      // Chặn đi bộ bình thường vào đảo nổi
      this.obs.push([ix, iz, 3.1, 0]);
      add({ id: `${place.id}_isl_chest_${ii}`, name: 'Rương Đảo Nổi', hint: 'Mở Rương Hiếm', shape: 'chest', poi: 'chest', x: ix, y: 1.7, z: iz, color: 0xfde047, cd: 1200, islandOnly: true,
        effect: { type: 'loot', stones: [110, 220], items: ['ngoc_tuy', 'linh_tinh', 'ngoc_kim', 'ngoc_moc', 'ngoc_thuy'], count: [2, 3], amount: [1, 2] } }, 110 + ii);
      for (let h = 0; h < 3; h++) {
        const ha = (h / 3) * 6.283;
        add({ id: `${place.id}_isl_h_${ii}_${h}`, name: 'Linh Thảo Đảo Tiên', hint: 'Hái Thảo Quý', shape: 'bush', item: 'huyet_sam', min: 2 + idx, max: 4 + idx, cd: 90, x: ix + Math.cos(ha) * 1.4, y: 1.7, z: iz + Math.sin(ha) * 1.4, color: 0xf472b6, islandOnly: true,
          bonus: [{ item: 'ngoc_tuy', rate: 0.45, minRealm: 0 }] }, 120 + ii * 3 + h);
      }
    }

    // 1-2 Linh Huyệt (vòng sáng vàng, đứng vào tu luyện x2/x3)
    for (let vi = 0; vi < (idx >= 2 ? 2 : 1); vi++) {
      const vp = put(10, R - 5, 2.8);
      if (vp) {
        const vr = 2.3;
        const disc = new THREE.Mesh(new THREE.CircleGeometry(vr, 28), this.basic(0xfde047, { transparent: true, opacity: 0.2, depthWrite: false }));
        disc.rotation.x = -Math.PI / 2; disc.position.set(vp.x, 0.025, vp.z);
        const ring = new THREE.Mesh(new THREE.RingGeometry(vr - 0.14, vr, 6), this.basic(0xfacc15, { transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
        ring.rotation.x = -Math.PI / 2; ring.position.set(vp.x, 0.035, vp.z);
        const lb = this.label(`Linh Huyệt (×${idx >= 2 ? 3 : 2} Tu Vi)`); lb.position.set(vp.x, 1.3, vp.z);
        dyn.add(disc, ring, lb);
        this.veins.push({ x: vp.x, z: vp.z, r: vr, ring });
      }
    }

    // Địa danh lớn ở rìa khu (thấy xuyên sương làm mốc định hướng)
    this.buildLandmark(place.id, R, dyn);

    // Vùng nguy hiểm
    (Array.isArray(D.HAZARDS) ? D.HAZARDS : []).forEach(h => {
      const n = Math.min(16, Math.round(Math.floor(+(h && h.places && h.places[place.id]) || 0) * LK)), lo = +(h && h.r && h.r[0]) || 2, hi = Math.max(lo, +(h && h.r && h.r[1]) || lo);
      for (let i = 0; i < n; i++) {
        const r = lo + rnd() * (hi - lo); if (R - 3 - r < 9 + r) continue;
        const p = put(9 + r, R - 3 - r, r + 0.8); if (!p) continue;
        const col = h.color != null ? h.color : 0xef4444;
        const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.42, depthWrite: false }));
        disc.rotation.x = -Math.PI / 2; disc.position.set(p.x, 0.03, p.z);
        const rim = new THREE.Mesh(new THREE.RingGeometry(r - 0.12, r, 36), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }));
        rim.rotation.x = -Math.PI / 2; rim.position.set(p.x, 0.035, p.z);
        dyn.add(disc, rim);
        this.haz.push({ h, x: p.x, z: p.z, r, disc, ph: rnd() * 6, css: '#' + (col >>> 0).toString(16).padStart(6, '0') });
      }
    });

    // Điểm bất ngờ
    const pois = (Array.isArray(D.WORLD_POIS) ? D.WORLD_POIS : []).filter(q => q && q.id && +(q.weight && q.weight[place.id]) > 0), wsum = pois.reduce((a, q) => a + +q.weight[place.id], 0);
    for (let i = 0, n = wsum ? Math.round((4 + Math.floor(rnd() * 3)) * LK) : 0; i < n; i++) {
      let r = rnd() * wsum, q = pois[0]; for (const c of pois) { r -= +c.weight[place.id]; if (r <= 0) { q = c; break; } }
      const p = put(9.5, R - 3, 1.6); if (!p) continue;
      add(Object.assign({}, q, { id: `${place.id}_p${i}`, poi: q.id, x: p.x, z: p.z, cd: Math.max(30, +q.cd || 1200) }), 40 + i);
    }

    // Điểm hái thuốc, đào quặng
    const sps = this.spots(), ex = this.EXTRA[place.id] || [], tier = Math.floor(idx / 2);
    const gat = (t, k, n, ext) => {
      if (!t || !t.item) return;
      for (let i = 0; i < n; i++) {
        const p = put(9.5, R - 3, 1.6); if (!p) continue;
        add(Object.assign({}, t, { id: `${place.id}_${k}${i}`, x: p.x, z: p.z, cd: k === 'h' ? 75 : 110, min: (+t.min || 1) + tier, max: (+t.max || 2) + tier,
          bonus: (Array.isArray(t.bonus) ? t.bonus : []).concat(ext ? [{ item: ext[0], rate: ext[1], minRealm: place.minRealm }] : []) }), 20 + i);
      }
    };
    gat(sps.find(x => x.id === 'herb'), 'h', Math.round(9 * LK), ex[0]); gat(sps.find(x => x.id === 'ore'), 'o', Math.round(6 * LK), ex[1]);

    // Quái lang thang & Thủ lĩnh
    const dgs = D.DUNGEONS.filter(d => (d.recRealm || 0) <= place.minRealm + 3).slice(-2);
    for (let i = 0; i < Math.round(7 * LK) && dgs.length; i++) { const p = put(10, R - 4, 0.5); if (p) this.spawn(dgs[i % dgs.length], p, dyn); }
    this.dgs = dgs; this.zone = this.bs[place.id] = this.bs[place.id] || { kills: 0, up: false }; this.bossHome = put(12, R - 5, 2.2);
    if (this.zone.up) this.spawnBoss(true);

    // Cây, đá, cỏ
    const sc = this.sc, f = this._q, dm = new THREE.Object3D(), T = Object.assign({}, this.FALLBACK, this.themeOf(s.placeId));
    const set = (m, i, x, z, k, h, ry) => { dm.position.set(x, 0, z); dm.rotation.set(0, ry, 0); dm.scale.set(k, h, k); dm.updateMatrix(); m.setMatrixAt(i, dm.matrix); };
    const NT = Math.min(400, Math.round(140 * f * AK)), NR = Math.min(250, Math.round(80 * f * AK)), NG = Math.min(420, Math.round(160 * f * AK));
    let nt = 0, nr = 0, ng = 0;
    for (let i = 0; i < 8; i++) { const k = 1.8 + rnd() * 0.8, p = put(10, R - 4, 0.6 * k); if (!p) continue; set(sc.rock, nr++, p.x, p.z, k, k * (0.7 + rnd() * 0.4), rnd() * 6.283); this.obs.push([p.x, p.z, 0.55 * k, 1]); }
    for (let i = 0; i < 6; i++) { const k = 1.7 + rnd() * 0.5, p = put(10, R - 4, 0.7 * k); if (!p) continue; const ry = rnd() * 6.283; set(sc.leaf, nt, p.x, p.z, k, k, ry); set(sc.trunk, nt, p.x, p.z, k, k, ry); nt++; this.obs.push([p.x, p.z, 0.5 * k, 1]); }
    for (let i = 0; i < NT; i++) {
      const edge = i < NT * (R > 120 ? 0.1 : 0.5), a = rnd() * 6.283, d = edge ? R - 0.6 + rnd() * 4 : bz(9.5, R - 1.5), x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (edge ? Math.abs(z) < 3.4 && Math.abs(x) > R - 5 : !free(x, z, 0.9)) continue;
      const k = 0.7 + rnd() * 0.8, h = k * (0.85 + rnd() * 0.5), ry = rnd() * 6.283;
      set(sc.leaf, nt, x, z, k, h, ry); set(sc.trunk, nt, x, z, k, h, ry); nt++;
      if (d < R + 1) this.obs.push([x, z, 0.3 * k]);
    }
    for (let i = 0; i < NR; i++) {
      const a = rnd() * 6.283, d = bz(9, R + 3), x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z, 0.8)) continue;
      const k = 0.5 + rnd() * 1.1; set(sc.rock, nr++, x, z, k, k * (0.6 + rnd() * 0.7), rnd() * 6.283); if (d < R + 1) this.obs.push([x, z, 0.5 * k]);
    }
    for (let i = 0; i < NG; i++) { const a = rnd() * 6.283, d = bz(8.8, R + 1.8), k = 0.7 + rnd(); set(sc.tuft, ng++, Math.cos(a) * d, Math.sin(a) * d, k, k, rnd() * 6.283); }
    sc.leaf.count = sc.trunk.count = nt; sc.rock.count = nr; sc.tuft.count = ng;
    Object.keys(sc).forEach(k => { sc[k].instanceMatrix.needsUpdate = true; });
    const C = h => new THREE.Color(h);
    sc.leaf.material.color.copy(C(T.leaf));
    sc.tuft.material.color.copy(C(T.moss != null ? T.moss : T.leaf));
    sc.rock.material.color.copy(C(T.moss != null ? T.moss : 0x64748b));
    this.gnd.material.color.copy(C(T.floor)); this.gnd.scale.set(R + 10, R + 10, 1);

    if (this._arrive != null) { S.pos.x = this._arrive * (R - 4.6); S.pos.z = 0; this._lock = 1.5; this._arrive = null; }
    else { S.pos.x = S.pos.z = 0; }
    S.target = null; this._tick = 9;
  },

  buildLandmark(placeId, R, dyn) {
    const g = new THREE.Group();
    const a = -Math.PI * 0.5; // hướng Bắc
    g.position.set(Math.cos(a) * (R - 1), 0, Math.sin(a) * (R - 1));
    const M = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c, fog: false }, o));
    if (placeId === 'thon') { // Làng nhỏ
      for (let i = -1; i <= 1; i++) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 2.2), M(0xfef3c7)); w.position.set(i * 2.8, 0.9, Math.abs(i) * 0.8);
        const r = new THREE.Mesh(new THREE.ConeGeometry(2.0, 1.4, 4), M(0x92400e)); r.position.set(i * 2.8, 2.5, Math.abs(i) * 0.8); r.rotation.y = Math.PI / 4;
        g.add(w, r);
      }
    } else if (placeId === 'tongmon') { // Đại điện ánh vàng
      const base = new THREE.Mesh(new THREE.BoxGeometry(7.5, 1.2, 4.5), M(0x1e293b)); base.position.y = 0.6;
      const hall = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.0, 3.6), M(0x991b1b)); hall.position.y = 2.7;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.2, 4), M(0xfde047)); roof.position.y = 5.3; roof.rotation.y = Math.PI / 4;
      g.add(base, hall, roof);
    } else if (placeId === 'linhson') { // Thác nước xanh ngọc
      const cliff = new THREE.Mesh(new THREE.BoxGeometry(5.5, 8.0, 3.0), M(0x475569)); cliff.position.y = 4.0;
      const fall = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 7.6), M(0x2dd4bf, { transparent: true, opacity: 0.85, side: THREE.DoubleSide })); fall.position.set(0, 3.8, 1.55);
      const pool = new THREE.Mesh(new THREE.CircleGeometry(3.2, 20), M(0x2dd4bf, { transparent: true, opacity: 0.75 })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.08, 2.6);
      g.add(cliff, fall, pool);
    } else if (placeId === 'tientri') { // Hồ sen khổng lồ
      const lake = new THREE.Mesh(new THREE.CircleGeometry(4.5, 24), M(0x38bdf8, { transparent: true, opacity: 0.6 })); lake.rotation.x = -Math.PI / 2; lake.position.y = 0.08;
      const lotus = new THREE.Mesh(new THREE.ConeGeometry(2.2, 2.5, 8), M(0xf472b6)); lotus.position.y = 1.4; lotus.rotation.x = Math.PI;
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 12), M(0xfde047)); core.position.y = 2.4;
      g.add(lake, lotus, core);
    } else { // Đảo vỡ hư không
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2, 0), M(0x312e81)); rock.position.y = 5.5;
      const cry = new THREE.Mesh(new THREE.OctahedronGeometry(1.4, 0), M(0xc4b5fd)); cry.position.y = 9.0; cry.scale.y = 2.0;
      g.add(rock, cry);
    }
    dyn.add(g);
  },

  // ---------- 3. Bí cảnh thành khu riêng (R=14, 3 đợt quái, boss, rương, thoát) ----------
  enterDungeonZone(dgId) {
    const D = TuTien.DATA, s = TuTien.State.data, U = TuTien.UI;
    const dg = D.DUNGEONS.find(x => x.id === dgId);
    if (!dg) return;
    const today = TuTien.Time ? TuTien.Time.todayKey() : 'today';
    if (!s.dungeonDaily || s.dungeonDaily.date !== today) s.dungeonDaily = { date: today, counts: {} };
    const used = s.dungeonDaily.counts[dgId] || 0;
    if (used >= 3 && !(s.custom && s.custom.godMode)) {
      U.toast(`Hôm nay đã vào ${dg.name} đủ 3/3 lần! Hãy quay lại vào ngày mai.`, 'rose');
      return;
    }
    s.dungeonDaily.counts[dgId] = used + 1;
    TuTien.State.save();
    this.instance = { type: 'dungeon', dg, wave: 1, maxWaves: 3, bossSpawned: false, cleared: false, returnPlace: s.placeId };
    this.populate();
    U.toast(`Bước vào Bí Cảnh ${dg.name} (lần ${used + 1}/3 hôm nay)! Đợt 1/3.`, 'amber');
    U.renderCurrentTab();
  },

  // ---------- 7. Hang động (R=12, đường hẹp, 5 mạch quặng, vài quái, rương cuối hang) ----------
  enterCave() {
    const s = TuTien.State.data;
    this.instance = { type: 'cave', returnPlace: s.placeId };
    this.populate();
    TuTien.UI.toast('Bước vào Hang Động Tối! Sương dày hơn, có 5 mạch quặng dày.', 'sky');
  },

  exitInstance() {
    if (!this.instance) return;
    const ret = this.instance.returnPlace || 'thon';
    this.instance = null;
    TuTien.State.data.placeId = ret;
    if (this.S && this.S.playerLight) this.S.playerLight.intensity = 1.0;
    this.applyPlace();
    TuTien.UI.toast('Đã rời khỏi khu vực đặc biệt.');
    TuTien.UI.renderAll();
  },

  populateInstance() {
    const S = this.S, s = TuTien.State.data, D = TuTien.DATA, inst = this.instance;
    if (!S || !s || !inst || !this.dyn) return;
    const isCave = inst.type === 'cave';
    const R = isCave ? 12 : 14;
    this.R = R; S.MOVE_R = R;
    this.grp.remove(this.dyn); S.disposeObject3D(this.dyn);
    this.items = this.items.filter(it => !it.dyn); this.mon = []; this.haz = []; this.obs = []; this.veins = []; this.islands = []; this.near = null;
    const dyn = (this.dyn = new THREE.Group()); dyn.userData.noShadow = true; this.grp.add(dyn);
    const add = (sp, i) => { const it = this.addSpot(sp, i, dyn); it.dyn = true; return it; };

    this.gnd.material.color.setHex(isCave ? 0x0f172a : 0x1e1b4b);
    this.gnd.scale.set(R + 6, R + 6, 1);
    if (S.playerLight) S.playerLight.intensity = isCave ? 2.6 : 1.2;
    if (S.scene && S.scene.fog) S.scene.fog.density = isCave ? 0.085 : 0.032;

    this.sc.leaf.count = this.sc.trunk.count = this.sc.tuft.count = 0;
    let nr = 0; const dm = new THREE.Object3D();
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * 6.283;
      dm.position.set(Math.cos(a) * (R - 0.5), 0, Math.sin(a) * (R - 0.5)); dm.scale.set(2.2, 2.8, 2.2); dm.updateMatrix();
      this.sc.rock.setMatrixAt(nr++, dm.matrix);
    }
    this.sc.rock.count = nr;
    Object.keys(this.sc).forEach(k => { this.sc[k].instanceMatrix.needsUpdate = true; });

    if (isCave) {
      // Đường hẹp hang động: tạo vách đá 2 bên tạo hành lang từ z = R-2 đến z = -(R-3)
      for (let z = -6; z <= 6; z += 2.6) {
        this.obs.push([-4.2, z, 1.5, 1]); this.obs.push([4.2, z, 1.5, 1]);
      }
      add({ id: 'cave_exit', name: 'Cổng Thoát Hang', shape: 'gate', x: 0, z: R - 2.2, color: 0x38bdf8, gate: { exitInstance: true } }, 1);
      const oreTpl = this.spots().find(x => x.id === 'ore') || { item: 'tinh_thiet', shape: 'rock', color: 0x7dd3fc };
      for (let i = 0; i < 5; i++) {
        add(Object.assign({}, oreTpl, { id: `cave_ore_${s.placeId}_${i}`, name: 'Mạch Quặng Dày', hint: 'Đào Quặng Dày', x: (i % 2 === 0 ? -2.1 : 2.1), z: 5 - i * 2.5, min: 3, max: 5, cd: 120 }), 10 + i);
      }
      const dgs = D.DUNGEONS.filter(d => (d.recRealm || 0) <= (D.PLACES.find(p => p.id === s.placeId) || {}).minRealm + 3).slice(-1);
      if (dgs.length) {
        [-1.8, 0, 1.8].forEach((mx, i) => this.spawn(dgs[0], { x: mx, z: -2 - i * 2 }, dyn, { inst: true }));
      }
      add({ id: `cave_chest_${s.placeId}`, name: 'Rương Cuối Hang', hint: 'Mở Rương Kho Báu', shape: 'chest', poi: 'chest', x: 0, z: -(R - 2.5), color: 0xfde047, cd: 600,
        effect: { type: 'loot', stones: [90, 180], items: ['tinh_thiet', 'linh_tinh', 'ngoc_kim', 'ngoc_tho'], count: [2, 3], amount: [2, 4] } }, 30);
      S.pos.set(0, 0, R - 4.2);
    } else {
      // Bí cảnh 3 đợt quái
      this.spawnDungeonWave();
      S.pos.set(0, 0, R - 4.0);
    }
    S.target = null; this._lock = 1.5;
  },

  spawnDungeonWave() {
    const inst = this.instance;
    if (!inst || inst.type !== 'dungeon' || !this.dyn) return;
    const n = 4 + Math.floor(Math.random() * 3); // 4-6 con mỗi đợt
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283;
      this.spawn(inst.dg, { x: Math.cos(a) * 6.5, z: Math.sin(a) * 6.5 }, this.dyn, { inst: true });
    }
    TuTien.UI.toast(`Bí Cảnh ${inst.dg.name} · Đợt ${inst.wave}/${inst.maxWaves} (${n} yêu thú)!`, 'amber');
  },
  spawn(dg, p, parent, o) {
    o = o || {};
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 0), new THREE.MeshLambertMaterial({ color: 0xef4444, emissiveIntensity: o.tide ? 0.6 : 0.3 }));
    b.position.y = 0.5; b.scale.set(1, 0.85, 1.15);
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.05), new THREE.MeshBasicMaterial({ color: o.boss ? 0xfacc15 : 0xffffff })); e.position.set(0, 0.62, 0.5);
    g.add(b, e); g.position.set(p.x, 0, p.z);
    if (o.boss) {
      g.scale.setScalar(1.8);
      const r = new THREE.Mesh(new THREE.RingGeometry(0.85, 0.95, 32), new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
      r.rotation.x = -Math.PI / 2; r.position.y = 0.05; g.add(r);
    }
    parent.add(g);
    const m = { g, b, dg, boss: !!o.boss, tide: !!o.tide, inst: !!o.inst, dead: false, tpl: null, hx: p.x, hz: p.z, x: p.x, z: p.z, h: Math.random() * 6.283, t: 0, mv: false, off: 0, stun: 0, lb: null, ph: Math.random() * 6 };
    this.respawn(m); this.mon.push(m);
    return m;
  },

  bossTpl(dg) {
    const b = dg.boss, ex = (this.EXTRA[TuTien.State.data.placeId] || [])[0];
    return Object.assign({}, b, { dropRate: Math.min(1, (+b.dropRate || 0.3) * 1.5), drop2: b.drop2 || (ex && ex[0]) || 'linh_tinh', dropRate2: Math.max(+b.dropRate2 || 0, 0.6) });
  },

  respawn(m) {
    const D = TuTien.DATA, tpl = m.boss ? this.bossTpl(m.dg) : m.dg.enemies[Math.floor(Math.random() * m.dg.enemies.length)], hx = (D.ELEMENTS[tpl.element] || {}).hex || 0xef4444;
    m.tpl = tpl; m.off = 0; m.x = m.hx; m.z = m.hz; m.g.visible = true;
    m.b.material.color.setHex(hx); m.b.material.emissive.setHex(hx);
    if (m.lb) { m.g.remove(m.lb); m.lb.material.dispose(); m.lb = null; }
  },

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
    const U = TuTien.UI, S = this.S, src = m.inst ? 'inst' : m.boss ? 'boss' : m.tide ? 'tide' : 'wander';
    TuTien.Combat.startDungeon(m.dg.id, m.boss, m.tpl, { src });
    if (!TuTien.State.activeBattle) {
      const a = Math.atan2(m.x - S.pos.x, m.z - S.pos.z); m.stun = 4; m.x += Math.sin(a) * 1.5; m.z += Math.cos(a) * 1.5; return;
    }
    m.off = (m.tide || m.inst) ? 1e9 : 45; m.dead = (m.tide || m.inst); m.g.visible = false;
    if (TuTien.Audio && TuTien.Audio.playTone) TuTien.Audio.playTone(m.boss ? 140 : 170, 0.25, 'square', 0.08);
    U.toast(m.boss ? `Thủ lĩnh ${m.tpl.name} chặn đường!` : `Chạm trán ${m.tpl.name}!`, 'rose'); U.openTab('world');
  },

  spawnBoss(quiet) {
    const dg = this.dgs[this.dgs.length - 1], h = this.bossHome;
    if (!dg || !dg.boss || !h || !this.dyn || this.mon.some(m => m.boss)) return;
    this.spawn(dg, h, this.dyn, { boss: true });
    if (!quiet) { TuTien.UI.toast(`Thủ lĩnh ${dg.boss.name} xuất hiện! Tìm chấm vàng trên bản đồ nhỏ.`, 'amber'); if (TuTien.Audio && TuTien.Audio.playTone) TuTien.Audio.playTone(220, 0.4, 'triangle', 0.09); }
  },

  onWin(b) {
    const s = TuTien.State.data, z = this.zone, st = s.stats;
    if (!b) return;
    if (b.src === 'inst' && this.instance && this.instance.type === 'dungeon') {
      const inst = this.instance;
      const alive = this.mon.filter(m => !m.dead && m.off <= 0).length;
      if (alive === 0) {
        if (!inst.bossSpawned) {
          if (inst.wave < inst.maxWaves) {
            inst.wave++;
            this.spawnDungeonWave();
          } else {
            inst.bossSpawned = true;
            this.spawn(inst.dg, { x: 0, z: -6 }, this.dyn, { boss: true, inst: true });
            TuTien.UI.toast(`Thủ lĩnh ${inst.dg.boss.name} xuất hiện!`, 'rose');
          }
        } else if (!inst.cleared) {
          inst.cleared = true;
          const add = (sp, i) => { const it = this.addSpot(sp, i, this.dyn); it.dyn = true; };
          add({ id: `inst_chest_${Date.now()}`, name: 'Rương Bí Cảnh', hint: 'Mở Rương Thưởng', shape: 'chest', poi: 'chest', x: 0, z: -2, color: 0xfde047, cd: 600,
            effect: { type: 'loot', stones: [140, 260], items: ['ngoc_tuy', 'linh_tinh', 'ngoc_kim', 'ngoc_hoa'], count: [2, 3], amount: [1, 3] } }, 91);
          add({ id: 'inst_exit', name: 'Cổng Thoát Bí Cảnh', shape: 'gate', x: 0, z: -8, color: 0xc084fc, gate: { exitInstance: true } }, 92);
          TuTien.UI.toast('Đã dọn sạch Bí Cảnh! Mở rương thưởng và bước qua cổng thoát.', 'emerald');
        }
      }
      return;
    }
    if (!z) return;
    if (b.src === 'boss') { st.bossKills = (st.bossKills || 0) + 1; z.up = false; z.kills = 0; this.mon.forEach(m => { if (m.boss) { m.off = 1e9; m.dead = true; } }); return; }
    if (b.src !== 'wander' && b.src !== 'tide') return;
    st.wanderKills = (st.wanderKills || 0) + 1;
    if (b.src === 'tide') {
      st.tideKills = (st.tideKills || 0) + 1;
      if (this.tide && ++this.tide.wins >= 12) { st.tideClears = (st.tideClears || 0) + 1; this.endTide(); }
    }
    if (!z.up && ++z.kills >= 10) { z.up = true; z.kills = 0; this.spawnBoss(); }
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

  follow(S) {
    const p = S.pos, F = TuTien.Fx4D;
    if (!this._pl) this._pl = S.scene.children.filter(o => o.isPointLight).map(o => ({ o, x: o.position.x, z: o.position.z }));
    this._pl.forEach(l => l.o.position.set(l.x + p.x, l.o.position.y, l.z + p.z));
    if (!F) return;
    if (F.root) F.root.position.set(p.x, 0, p.z);
    if (F.ground) F.ground.position.set(p.x, 0.04, p.z);
    if (F.key) { F.key.position.set(p.x + 5, 9, p.z + 6); F.key.target.position.set(p.x, 0, p.z); F.key.target.updateMatrixWorld(); }
  },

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

  collide(p) {
    for (const o of this.obs) {
      const dx = p.x - o[0], dz = p.z - o[1], rr = o[2] + 0.3;
      if (dx > rr || dx < -rr || dz > rr || dz < -rr) continue;
      const d2 = dx * dx + dz * dz;
      if (d2 < rr * rr) { const d = Math.sqrt(d2) || 0.001; p.x = o[0] + (dx / d) * rr; p.z = o[1] + (dz / d) * rr; }
    }
  },

  flyRealm() { const i = TuTien.DATA.REALMS.findIndex(r => /Trúc Cơ/.test(r.name)); return i < 0 ? 9 : i; },

  toggleFly() {
    const s = TuTien.State.data, U = TuTien.UI, god = s.custom && s.custom.godMode;
    if (!this.grp) return;
    if (this.fly) { this.land(); return; }
    if (s.realmIdx < this.flyRealm()) { U.toast(`Đạt ${TuTien.DATA.REALMS[this.flyRealm()].name} mới ngự kiếm được.`, 'rose'); return; }
    if (TuTien.State.activeBattle) return;
    if (!god && s.mp < this.FLY.minMp) { U.toast(`Cần ít nhất ${this.FLY.minMp} linh lực để ngự kiếm.`, 'rose'); return; }
    this.fly = true; this._mp = 0; this.paintFly();
    U.toast('Ngự kiếm phi hành: bay qua vật cản, lên được đảo nổi!');
  },

  land() {
    if (!this.fly) return;
    this.fly = false; this._lock = Math.max(this._lock, 1.2);
    if (this.S) this.collide(this.S.pos);
    this.paintFly();
  },

  drain(dt) {
    const s = TuTien.State.data;
    if (s.custom && s.custom.godMode) return;
    this._mp += (this.FLY.costs[this.FLY.tier] || this.FLY.cost) * dt;
    const n = Math.floor(this._mp);
    if (n >= 1) { this._mp -= n; s.mp = Math.max(0, s.mp - n); TuTien.UI.updateHUD(); }
    if (s.mp <= 0) { this.land(); TuTien.UI.toast('Hết linh lực, ngự kiếm hạ xuống.', 'rose'); }
  },

  flight(S, dt, t, inB) {
    if (this.fly && (inB || TuTien.State.data.realmIdx < this.flyRealm())) this.land();
    if (this.fly) { this.drain(dt); this._ft += dt; if (this._ft >= 1) { const n = Math.floor(this._ft), st = TuTien.State.data.stats; this._ft -= n; st.flyTime = (st.flyTime || 0) + n; } }
    this.lift += ((this.fly ? 1.55 : 0) - this.lift) * Math.min(1, dt * 6);
    const sw = this.sword; if (!sw) return;
    sw.visible = this.lift > 0.05;
    if (sw.visible) { sw.position.set(S.pos.x, this.lift + 0.2 + Math.sin(t * 3) * 0.02, S.pos.z); sw.rotation.y = S.facing; }
  },

  flySpeed() { return this.FLY.tiers[this.FLY.tier] || this.FLY.speed; },
  cycleFlyTier() {
    const F = this.FLY; F.tier = (F.tier + 1) % F.tiers.length; this.paintFly();
    TuTien.UI.toast(`Ngự kiếm tầng ${F.tier + 1}/${F.tiers.length}: ${Math.round((this.S ? this.S.SPEED : 2.4) * F.tiers[F.tier])} đơn vị/giây, tốn ${F.costs[F.tier]} linh lực/giây`);
  },

  makeFly() {
    const wrap = document.getElementById('stage-wrap');
    if (!wrap) return;
    const old = document.getElementById('fly-btn'); if (old) old.remove();
    const b = document.createElement('button');
    b.id = 'fly-btn'; b.className = 'han fly-btn'; b.textContent = '飛'; b.title = 'Ngự kiếm phi hành (phím F)'; b.setAttribute('aria-label', 'Ngự kiếm phi hành');
    b.addEventListener('click', () => this.toggleFly());
    const oq = document.getElementById('fly-spd'); if (oq) oq.remove();
    const q = document.createElement('button'); q.id = 'fly-spd'; q.className = 'han fly-btn fly-spd'; q.setAttribute('aria-label', 'Đổi tốc độ ngự kiếm');
    q.addEventListener('click', () => this.cycleFlyTier());
    wrap.appendChild(b); wrap.appendChild(q); this.flyBtn = b; this.spdBtn = q; this.paintFly();
  },

  paintFly() {
    const b = this.flyBtn, s = TuTien.State.data;
    if (!b || !s) return;
    b.style.display = s.realmIdx >= this.flyRealm() ? '' : 'none';
    b.classList.toggle('on', this.fly);
    b.classList.toggle('dim', !this.fly && s.mp < this.FLY.minMp && !(s.custom && s.custom.godMode));
    const q = this.spdBtn;
    if (q) { q.style.display = b.style.display; q.textContent = ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ'][this.FLY.tier] || '?'; q.title = 'Tốc độ ngự kiếm (phím G)'; q.classList.toggle('on', this.fly); }
  },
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
    this.theme = {
      preset: T.preset || 'green_day',
      fog: C(T.fog),
      fogD: T.fogD || 0.024,
      hemi: T.hemi || [0xe0f2fe, 0x10b981, 1.15],
      sun: T.sun || [0xfffbeb, 1.55],
      mtn: [C(mtn[0]), C(mtn[1] != null ? mtn[1] : mtn[0])]
    };

    const first = !this._themeInit; this._themeInit = true;
    if (first && S.hemiLight) { S.hemiLight.color.setHex(this.theme.hemi[0]); S.hemiLight.groundColor.setHex(this.theme.hemi[1]); S.hemiLight.intensity = this.theme.hemi[2]; }
    if (first && S.keyLight) { S.keyLight.color.setHex(this.theme.sun[0]); S.keyLight.intensity = this.theme.sun[1]; }
    if (first && S.scene && S.scene.fog) { S.scene.fog.color.copy(this.theme.fog); S.scene.fog.density = this.theme.fogD; }
    if (this._mistLayer) this._mistLayer.mat.color.setHex(0x9fd3e6);
    if (this._petals) this._petals.mat.color.setHex(T.petal || T.leaf);

    if (d) {
      const rings = Array.isArray(T.rings) ? T.rings : this.FALLBACK.rings;
      d.floor.color.setHex(T.floor);
      d.rings.forEach((m, i) => m.color.setHex(rings[i] != null ? rings[i] : rings[0]));
      if (d.leaf) d.leaf.color.setHex(T.leaf);
      d.lamps.concat(d.glows).forEach(m => m.color.setHex(T.glow));
    }
    const sky = Array.isArray(T.sky) ? T.sky : this.FALLBACK.sky;
    this._skyFrom = this._skyCur || sky; this._skyTo = sky; this._skyT = first ? 1 : 0; if (first) this._setSky(sky);
    this.showDecor(T.decor || s.placeId);
    this.populate();
  },

  _setSky(c) { const S = this.S; this._skyCur = c; if (S && S.container) S.container.style.background = `linear-gradient(180deg, ${c[0]} 0%, ${c[1] || c[0]} 90%)`; },
  _skyStep(dt) {
    if (this._skyT == null || this._skyT >= 1 || !this._skyTo) return;
    this._skyT = Math.min(1, this._skyT + dt / 1.1);
    const f = this._skyFrom, t = this._skyTo, u = this._skyT, k = u * u * (3 - 2 * u);
    const mix = (a, b) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
    this._setSky([mix(f[0], t[0]), mix(f[1] || f[0], t[1] || t[0])]);
  },
  _fadeLights(S, k) {
    const T = this.theme; if (!T || !S) return;
    const cave = this.instance && this.instance.type === 'cave', c = this._tmpC || (this._tmpC = new THREE.Color());
    if (S.scene && S.scene.fog) { S.scene.fog.color.lerp(T.fog, k); S.scene.fog.density += ((cave ? 0.085 : (T.fogD || 0.024)) - S.scene.fog.density) * k; }
    if (S.hemiLight) { S.hemiLight.color.lerp(c.setHex(T.hemi[0]), k); S.hemiLight.groundColor.lerp(c.setHex(T.hemi[1]), k); S.hemiLight.intensity += (T.hemi[2] - S.hemiLight.intensity) * k; }
    if (S.keyLight) { S.keyLight.color.lerp(c.setHex(T.sun[0]), k); S.keyLight.intensity += (T.sun[1] - S.keyLight.intensity) * k; }
  },
  islandHint(S) {
    if (this.fly || !this.islands.length) return;
    const now = Date.now(); if (now < (this._isleT || 0)) return;
    for (const isl of this.islands) {
      if (Math.hypot(S.pos.x - isl.x, S.pos.z - isl.z) < isl.r + 1.6) { this._isleT = now + 7000; TuTien.UI.toast('Cần Ngự Kiếm (phím F / nút 飛) để bay lên đảo nổi', 'amber'); return; }
    }
  },
  dgTick() {
    const b = this.dgBanner, i = this.instance; if (!b) return;
    if (!i || i.type !== 'dungeon' || i.cleared) { if (!b.hidden) b.hidden = true; return; }
    const n = this.mon.filter(m => !m.dead && m.off <= 0).length;
    const txt = i.bossSpawned ? `Bí Cảnh · Thủ Lĩnh · Còn ${n} quái` : `Bí Cảnh · Đợt ${i.wave}/${i.maxWaves} · Còn ${n} quái`;
    if (b.textContent !== txt) b.textContent = txt;
    b.hidden = false;
  },

  tint(S) {
    const T = this.theme, F = TuTien.Fx4D;
    if (!T || !S || !S.scene || !S.scene.fog) return;
    this._fadeLights(S, this._k || 0.08);
    if (F && F.mtn) F.mtn.forEach((m, i) => m.color.lerp(T.mtn[i % 2], 0.8));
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

  std(c, o) { return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75, flatShading: true }, o)); },
  basic(c, o) { return new THREE.MeshBasicMaterial(Object.assign({ color: c }, o)); },
  rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; },

  // Helper dựng cây cổ thụ tán hoa lớn (hồng đào cho Thanh Sơn Ban Ngày, đỏ rực cho Hoàng Hôn Cổ Tự)
  makeAncientBlossomTree(trunkCol, blossomCol, scale = 1) {
    const g = new THREE.Group();
    const bark = this.std(trunkCol), fl = this.std(blossomCol, { emissive: blossomCol, emissiveIntensity: 0.18 });
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.36 * scale, 2.2 * scale, 7), bark); tr.position.y = 1.1 * scale;
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * scale, 0.18 * scale, 1.4 * scale, 6), bark); br.position.set(0.55 * scale, 1.9 * scale, 0.2 * scale); br.rotation.z = -0.6;
    g.add(tr, br);
    [[0, 2.6, 0, 1.15], [0.95, 2.35, 0.25, 0.85], [-0.85, 2.25, -0.2, 0.82], [0.2, 2.95, -0.5, 0.75]].forEach(([x, y, z, r]) => {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(r * scale, 10, 8), fl); sp.position.set(x * scale, y * scale, z * scale); g.add(sp);
    });
    return g;
  },

  BUILDERS: {
    // Theme Thanh Sơn Ban Ngày: suối nước #2dd4bf, cầu gỗ #92400e, đá rêu #84cc16, hoa đào #f472b6
    village() {
      const g = new THREE.Group(), PI = Math.PI;
      const wood = this.std(0x92400e), moss = this.std(0x84cc16), stream = this.basic(0x2dd4bf, { transparent: true, opacity: 0.78 });
      const st = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.6), stream); st.rotation.x = -PI / 2; st.rotation.z = 0.25; st.position.set(-4.8, 0.03, 1.5); g.add(st);
      // Cầu gỗ nâu ấm bắc qua suối
      const br = new THREE.Group(); br.position.set(-4.8, 0.08, 1.5); br.rotation.y = 0.25;
      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 1.1), wood); deck.position.y = 0.22;
      const railL = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.08), wood); railL.position.set(0, 0.55, 0.5);
      const railR = railL.clone(); railR.position.z = -0.5;
      br.add(deck, railL, railR); g.add(br);
      // Đá rêu vàng-lục ven suối
      [[-5.8, 0.2], [-3.8, 2.5], [-5.2, 3.0], [-4.2, -0.1]].forEach(([x, z]) => {
        const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), moss); rk.position.set(x, 0.16, z); g.add(rk);
      });
      // Cây hoa đào cổ thụ lớn
      const tree = this.makeAncientBlossomTree(0x78350f, 0xf472b6, 1.15);
      tree.position.set(4.8, 0, -4.4); g.add(tree);
      return { group: g, anim: null };
    },

    // Theme Hoàng Hôn Cổ Tự: cổ thụ hoa đỏ rực #e11d48, mái điện ánh vàng #fde047, bậc đá tối #1e293b
    sect() {
      const g = new THREE.Group(), PI = Math.PI;
      const stone = this.std(0x1e293b), wall = this.std(0x991b1b), roof = this.std(0xfde047, { emissive: 0xca8a04, emissiveIntensity: 0.3 });
      // Bậc đá tiền cảnh tối màu
      for (let i = 0; i < 3; i++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(3.2 - i * 0.4, 0.14, 1.2 - i * 0.2), stone);
        step.position.set(0, 0.07 + i * 0.14, -5.0 - i * 0.35); g.add(step);
      }
      // Bảo tháp mái vàng
      const tw = new THREE.Group(); tw.position.set(-5.2, 0, -4.6);
      for (let i = 0; i < 3; i++) {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.55 - i * 0.1, 0.62 - i * 0.1, 0.75, 8), wall); b.position.y = 0.4 + i * 0.95;
        const c = new THREE.Mesh(new THREE.ConeGeometry(0.95 - i * 0.2, 0.45, 8), roof); c.position.y = 0.95 + i * 0.95;
        tw.add(b, c);
      }
      g.add(tw);
      // Cây cổ thụ tán hoa đỏ rực ở trung tâm-cạnh
      const tree = this.makeAncientBlossomTree(0x1e293b, 0xe11d48, 1.25);
      tree.position.set(4.8, 0, -4.4); g.add(tree);
      return { group: g, anim: null };
    },

    spirit() {
      const g = new THREE.Group(), PI = Math.PI;
      const wood = this.std(0x92400e), stream = this.basic(0x2dd4bf, { transparent: true, opacity: 0.78 }), moss = this.std(0x84cc16);
      const st = new THREE.Mesh(new THREE.PlaneGeometry(15, 1.8), stream); st.rotation.x = -PI / 2; st.position.set(0, 0.03, -5.2); g.add(st);
      const br = new THREE.Group(); br.position.set(0, 0.1, -5.2); br.rotation.y = PI / 2;
      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.16, 1.2), wood); deck.position.y = 0.25; br.add(deck); g.add(br);
      [[-2.2, -4.3], [2.4, -4.5], [-1.8, -6.1]].forEach(([x, z]) => { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35, 0), moss); r.position.set(x, 0.2, z); g.add(r); });
      const tree = this.makeAncientBlossomTree(0x78350f, 0xf472b6, 1.2); tree.position.set(-5.0, 0, -3.5); g.add(tree);
      return { group: g, anim: null };
    },

    immortal() {
      const g = new THREE.Group(), PI = Math.PI;
      const stone = this.std(0x1e293b), gold = this.std(0xfde047, { emissive: 0xca8a04, emissiveIntensity: 0.35 });
      const bridge = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.12, 6, 16, PI), stone); bridge.position.set(-4.8, 0.05, -4.2); bridge.rotation.y = 0.7; g.add(bridge);
      const pav = new THREE.Group(); pav.position.set(-5.5, 0, 4.2);
      const pBase = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.2, 6), stone); pBase.position.y = 0.1;
      const pRoof = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.65, 6), gold); pRoof.position.y = 1.6;
      pav.add(pBase, pRoof); g.add(pav);
      const tree = this.makeAncientBlossomTree(0x1e293b, 0xe11d48, 1.3); tree.position.set(4.9, 0, -4.5); g.add(tree);
      return { group: g, anim: null };
    },

    void() {
      const g = new THREE.Group(), PI = Math.PI;
      const mono = this.std(0x1e1b4b, { emissive: 0x4c1d95, emissiveIntensity: 0.55 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.07, 8, 40), this.basic(0xa855f7)); ring.position.set(0, 3.4, -9.5);
      const monos = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * PI * 2 + 0.3, m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.3, 0.3), mono);
        m.position.set(Math.cos(a) * 5.0, 1.1, Math.sin(a) * 5.0); g.add(m); monos.push({ m, y: 1.1, ph: i });
      }
      g.add(ring);
      return { group: g, anim: t => { ring.rotation.z = t * 0.25; monos.forEach(o => { o.m.position.y = o.y + Math.sin(t + o.ph) * 0.12; }); } };
    }
  },

  dispose() {
    if (this._kd) { window.removeEventListener('keydown', this._kd); this._kd = null; }
    ['act-btn', 'minimap', 'fly-btn', 'tide-banner', 'dg-banner', 'btn-3d-photo', 'photo-bar'].forEach(id => { const b = document.getElementById(id); if (b) b.remove(); });
    Object.keys(this._lc || {}).forEach(k => this._lc[k].map.dispose());
    if (this.sc) Object.keys(this.sc).forEach(k => this.sc[k].dispose && this.sc[k].dispose());
    if (this.S && this.S.container) this.S.container.style.background = '';
    this.grp = null; this.items = []; this.near = null; this.btn = null; this.map = null; this.S = null; this._place = null;
    this.theme = null; this.decorGrp = {}; this._anim = null; this.mon = []; this.dyn = null; this._lc = {}; this._pl = null; this.sc = null; this.gnd = null;
    this.haz = []; this.obs = []; this.veins = []; this.islands = []; this.fly = false; this.lift = 0; this.sword = null; this.flyBtn = null; this.spdBtn = null;
    this.tide = null; this.zone = null; this.bs = {}; this.banner = null; this.dgs = []; this.instance = null; this.randEvt = null; this.trib = null;
  }
};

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
