window.TuTien = window.TuTien || {};
TuTien.World = TuTien.World || {};

/* Bản v8: NGỰ KIẾM 6 TẦNG cho thế giới cỡ hành tinh.
   Tầng và tốc độ nằm trong TuTien.Planet.TIERS (30 m/s tới 600 km/s). Càng lên tầng cao thì kiếm bay càng cao,
   tầm nhìn xa hơn, cảnh chuyển sang lớp núi/đồi/rừng cỡ lớn. Tầng cao mở theo cảnh giới. "Tự bay" (nút 導) đưa người
   chơi tới điểm đến chọn trên Bản Đồ Tinh Cầu (nút 圖). */
Object.assign(TuTien.World, {
  FLY: { minMp: 10, tier: 1 }, // tier: chỉ số 0..5 trong TuTien.Planet.TIERS
  ROMAN: ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ', 'Ⅵ'],
  wp: null, autoOn: false, auto: null, gliding: false, hud: null, autoBtn: null, swordMats: null, _hudTxt: '', _hudU: 0,

  isGod() { const s = TuTien.State.data; return !!(s && s.custom && s.custom.godMode); },
  flyRealm() { return TuTien.Planet.tierRealm(0, TuTien.DATA.REALMS); },
  tierMax() { const s = TuTien.State.data; return TuTien.Planet.tierMax(s.realmIdx, TuTien.DATA.REALMS, this.isGod()); },
  tierOf() { const T = TuTien.Planet.TIERS; return T[this.FLY.tier] || T[0]; },

  // Tốc độ tối đa hiện tại (m/s). Mới cất cánh thì bị kìm theo độ cao để cảnh kịp nạp.
  flyMps() { const T = this.tierOf(); return T.v * Math.max(0.04, Math.min(1, this.lift / Math.max(1, T.alt * 0.85))); },
  flySpeed() { return this.flyMps() / (this.S ? this.S.SPEED : 2.4); }, // giữ cho mã cũ gọi tới

  toggleFly() {
    const s = TuTien.State.data, U = TuTien.UI, P = TuTien.Planet, god = this.isGod();
    if (!this.grp) return;
    if (this.instance) { U.toast('Trong hang động và bí cảnh không ngự kiếm được.', 'amber'); return; }
    if (this.fly) { this.land(); return; }
    if (s.realmIdx < this.flyRealm()) { U.toast(`Đạt ${TuTien.DATA.REALMS[this.flyRealm()].name} mới ngự kiếm được.`, 'rose'); return; }
    if (TuTien.State.activeBattle) return;
    if (!god && s.mp < this.FLY.minMp) { U.toast(`Cần ít nhất ${this.FLY.minMp} linh lực để ngự kiếm.`, 'rose'); return; }
    // Tầng đang chọn quá tốn so với linh lực hiện có: tự hạ về tầng vừa sức
    let tr = Math.max(0, Math.min(this.FLY.tier, this.tierMax())), moved = tr !== this.FLY.tier;
    if (!god) while (tr > 0 && P.TIERS[tr].mp * 4 > s.mp) { tr--; moved = true; }
    this.FLY.tier = tr; this.fly = true; this._mp = 0; this.paintFly(); this.paintSword();
    const T = P.TIERS[tr];
    U.toast(moved ? `Linh lực thấp, tự chọn tầng ${this.ROMAN[tr]} ${T.name} (${P.fmtSpeed(T.v)}).` : `Ngự kiếm tầng ${this.ROMAN[tr]} ${T.name} (${P.fmtSpeed(T.v)}): bay qua vật cản, lên được đảo nổi!`);
  },

  land() {
    if (!this.fly) return;
    this.fly = false; this.gliding = true; this._lock = Math.max(this._lock, 1.2); this.cancelAuto(); // hạ kiếm: còn đà, giảm tốc êm
    if (this.S) this.collide(this.S.pos);
    this.paintFly();
  },

  drain(dt) {
    const s = TuTien.State.data; if (this.isGod()) return;
    const T = this.tierOf(), S = this.S, f = Math.min(1, Math.hypot(S.vx || 0, S.vz || 0) / Math.max(1, T.v));
    this._mp += T.mp * (0.25 + 0.75 * f) * dt; // đứng yên chỉ tốn 25%
    const n = Math.floor(this._mp);
    if (n >= 1) { this._mp -= n; s.mp = Math.max(0, s.mp - n); }
    this._hudU -= dt; if (this._hudU <= 0) { this._hudU = 0.25; TuTien.UI.updateHUD(); }
    if (s.mp <= 0) { this.land(); TuTien.UI.updateHUD(); TuTien.UI.toast('Hết linh lực, ngự kiếm hạ xuống.', 'rose'); }
  },

  flight(S, dt, t, inB) {
    const s = TuTien.State.data;
    if (this.fly && (inB || s.realmIdx < this.flyRealm() || this.instance)) this.land();
    const tm = this.tierMax(); if (tm >= 0 && this.FLY.tier > tm) { this.FLY.tier = tm; this.paintFly(); this.paintSword(); }
    this.autoTick(S, dt);
    if (this.gliding && Math.hypot(S.vx || 0, S.vz || 0) < 8) this.gliding = false;
    if (this.fly) { this.drain(dt); this._ft += dt; if (this._ft >= 1) { const n = Math.floor(this._ft), st = s.stats; this._ft -= n; st.flyTime = (st.flyTime || 0) + n; } }
    const T = this.tierOf(), target = this.fly ? (this.altSet == null ? T.alt : Math.max(1.5, Math.min(this.altSet, T.alt * 4, 60000))) : 0, rate = Math.abs(target - this.lift) > 120 ? 1.7 : 6;
    this.lift += (target - this.lift) * Math.min(1, dt * rate);
    if (!this.fly && this.lift < 0.03) this.lift = 0;
    const sw = this.sword; if (!sw) return;
    sw.visible = this.lift > 0.05;
    if (sw.visible) { sw.position.set(S.pos.x, this.lift + 0.2 + Math.sin(t * 3) * 0.02, S.pos.z); sw.rotation.y = S.facing; }
  },

  cycleFlyTier() {
    const P = TuTien.Planet, D = TuTien.DATA, U = TuTien.UI, F = this.FLY, tm = this.tierMax();
    if (tm < 0) { U.toast(`Đạt ${D.REALMS[this.flyRealm()].name} mới ngự kiếm được.`, 'rose'); return; }
    let next = (F.tier + 1) % P.TIERS.length, hint = '';
    if (next > tm) { hint = `Tầng ${this.ROMAN[next]} ${P.TIERS[next].name} mở ở ${D.REALMS[P.tierRealm(next, D.REALMS)].name}. `; next = 0; }
    F.tier = next; this.paintFly(); this.paintSword();
    const T = P.TIERS[next];
    U.toast(`${hint}Ngự kiếm tầng ${this.ROMAN[next]} ${T.name}: ${P.fmtSpeed(T.v)} (gấp ${P.fmtN(Math.round(T.v / (this.S ? this.S.SPEED : 2.4)))} lần đi bộ), tốn ${T.mp} linh lực/giây.`);
  },

  // ---------- Tự bay tới điểm đến ----------
  setWaypoint(gx, gz, name) {
    const P = TuTien.Planet; this.wp = { gx: P.normX(gx), gz: P.clampZ(gz), name: name || 'Điểm đã chọn' };
    this.paintFly(); this._hudU = 0;
  },
  clearWaypoint() { this.wp = null; this.cancelAuto(); this.paintFly(); },
  wpVec() { return TuTien.Planet.vec(this.gx(), this.gz(), this.wp.gx, this.wp.gz); },

  toggleAuto() {
    const U = TuTien.UI, P = TuTien.Planet;
    if (this.autoOn) { this.cancelAuto(); U.toast('Đã tắt tự bay.'); return; }
    if (!this.wp) { U.toast('Chưa có điểm đến, hãy chọn trên Bản Đồ Tinh Cầu.', 'amber'); if (this.openPlanetMap) this.openPlanetMap(); return; }
    if (!this.fly) { this.toggleFly(); if (!this.fly) return; }
    this.autoOn = true; this.paintFly();
    const v = this.wpVec(), T = this.tierOf(), need = v.d / T.v * T.mp * 0.95, s = TuTien.State.data;
    U.toast(`Tự bay tới ${this.wp.name}: còn ${P.fmtDist(v.d)}, khoảng ${P.fmtTime(v.d / T.v)}.${!this.isGod() && need > s.mp ? ` Linh lực cần ~${P.fmtN(Math.round(need))}, đang có ${P.fmtN(s.mp)}: hãy đổi tầng hoặc dùng đan hồi linh.` : ''}`, need > s.mp && !this.isGod() ? 'amber' : undefined);
  },

  cancelAuto() { this.autoOn = false; if (this.S) this.S.auto = null; if (this.paintFly) this.paintFly(); },

  autoTick(S, dt) {
    if (!this.autoOn || !this.wp || !this.fly) { if (S.auto) S.auto = null; if (this.autoOn && !this.fly) this.cancelAuto(); return; }
    const v = this.wpVec();
    if (v.d < 12) { const name = this.wp.name; this.cancelAuto(); TuTien.UI.toast(`Đã tới ${name}.`, 'emerald'); return; }
    const T = this.tierOf(), k = Math.min(1, v.d / Math.max(30, T.v * 2.5)); // giảm tốc êm khi gần tới
    S.auto = { x: v.dx / v.d * k, z: v.dz / v.d * k };
  },

  // ---------- Nút bấm, HUD ----------
  makeFly() {
    const wrap = document.getElementById('stage-wrap');
    if (!wrap) return;
    ['fly-btn', 'fly-spd', 'fly-auto', 'fly-hud'].forEach(id => { const o = document.getElementById(id); if (o) o.remove(); });
    const mk = (id, cls, txt, title, fn) => {
      const b = document.createElement('button'); b.id = id; b.className = cls; b.textContent = txt; b.title = title; b.setAttribute('aria-label', title);
      b.addEventListener('click', fn); wrap.appendChild(b); return b;
    };
    this.flyBtn = mk('fly-btn', 'han fly-btn', '飛', 'Ngự kiếm phi hành (phím F)', () => this.toggleFly());
    this.spdBtn = mk('fly-spd', 'han fly-btn fly-spd', '', 'Tầng ngự kiếm (phím G)', () => this.cycleFlyTier());
    this.autoBtn = mk('fly-auto', 'han fly-btn fly-auto', '導', 'Tự bay tới điểm đến (phím H)', () => this.toggleAuto());
    const h = document.createElement('div'); h.id = 'fly-hud'; h.className = 'fly-hud'; h.hidden = true; wrap.appendChild(h); this.hud = h;
    this.paintFly();
  },

  paintFly() {
    const b = this.flyBtn, s = TuTien.State.data;
    if (!b || !s) return;
    const can = s.realmIdx >= this.flyRealm();
    b.style.display = can ? '' : 'none';
    b.classList.toggle('on', this.fly);
    b.classList.toggle('dim', !this.fly && s.mp < this.FLY.minMp && !this.isGod());
    const q = this.spdBtn;
    if (q) { q.style.display = b.style.display; q.textContent = this.ROMAN[this.FLY.tier] || '?'; q.classList.toggle('on', this.fly); }
    const a = this.autoBtn;
    if (a) { a.style.display = can ? '' : 'none'; a.classList.toggle('on', this.autoOn); a.classList.toggle('dim', !this.wp); }
  },

  // Màu và cỡ kiếm theo tầng
  paintSword() {
    const m = this.swordMats, T = this.tierOf(); if (!m || !this.sword) return;
    m.glow.color.setHex(T.col); m.hilt.color.setHex(T.col);
    this.sword.scale.setScalar(1 + this.FLY.tier * 0.12);
  },

  paintHud() {
    const h = this.hud, S = this.S, P = TuTien.Planet, D = TuTien.DATA; if (!h || !S) return;
    if (this.instance || (!this.fly && !this.wp)) { if (!h.hidden) h.hidden = true; return; }
    const T = this.tierOf(), spd = Math.hypot(S.vx || 0, S.vz || 0), place = D.PLACES[this.reg];
    let html = '';
    if (this.fly) html += `<div><b>${this.ROMAN[this.FLY.tier]} ${T.name}</b> · ${P.fmtSpeed(spd)} · cao ${P.fmtDist(this.lift)}</div>`;
    html += `<div class="fh-dim">${place ? place.name : ''} · ${P.fmtCoord(this.gx(), this.gz())}</div>`;
    if (this.wp) {
      const v = this.wpVec(), eta = v.d / Math.max(spd > 1 ? spd : 0, this.fly ? T.v : 0, 1);
      html += `<div class="fh-wp">→ ${this.escapeName(this.wp.name)} · ${P.fmtDist(v.d)}${this.fly ? ' · ' + P.fmtTime(eta) : ''}${this.autoOn ? ' · tự bay' : ''}</div>`;
    }
    if (html !== this._hudTxt) { this._hudTxt = html; h.innerHTML = html; }
    h.hidden = false;
  },
  escapeName(t) { return String(t).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c])); }
});
