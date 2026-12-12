window.TuTien = window.TuTien || {};
TuTien.World = TuTien.World || {};

Object.assign(TuTien.World, {
  // Toạ độ toàn cầu -> toạ độ địa phương gần người chơi nhất (có xét cuốn vòng)
  loc(gx, gz) { const P = TuTien.Planet; return { x: this.S.pos.x + P.wrapDX(gx - this.gx()), z: this.S.pos.z + (gz - this.gz()) }; },

  // ---------- Sương mù khám phá quanh Sân Giữa (lưới 24x24, mỗi ô 128 m, giữ nguyên dữ liệu cũ) ----------
  updateFogExplore() {
    const s = TuTien.State.data, h = this._hubNear, S = this.S;
    if (!s || !s.placeId || !h || !S || this.instance || h.k !== this.reg) return;
    const R = 1536, px = S.pos.x - h.x, pz = S.pos.z - h.z;
    if (Math.abs(px) > R || Math.abs(pz) > R) return;
    const pid = s.placeId;
    if (!s.fogMap) s.fogMap = {};
    let grid = s.fogMap[pid];
    if (typeof grid !== 'string' || grid.length !== 576) grid = '0'.repeat(576);
    const gx = Math.floor(((px + R) / (2 * R)) * 24), gz = Math.floor(((pz + R) / (2 * R)) * 24), arr = grid.split('');
    let changed = false;
    for (let dz = -2; dz <= 2; dz++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dz * dz > 5) continue;
        const cx = gx + dx, cz = gz + dz;
        if (cx >= 0 && cx < 24 && cz >= 0 && cz < 24) { const idx = cz * 24 + cx; if (arr[idx] === '0') { arr[idx] = '1'; changed = true; } }
      }
    }
    if (!changed) return;
    const next = arr.join('');
    s.fogMap[pid] = next;
    let seen = 0;
    for (let i = 0; i < 576; i++) if (next[i] === '1') seen++;
    if (seen / 576 >= 0.90 && !(s.fogRewarded && s.fogRewarded[pid])) {
      if (!s.fogRewarded) s.fogRewarded = {};
      s.fogRewarded[pid] = true;
      const tier = 1 + Math.max(0, TuTien.DATA.PLACES.findIndex(p => p.id === pid));
      const reward = 250 * tier;
      s.stones += reward;
      TuTien.State.addLog(`Khám phá 90% quanh Sân Giữa ${pid}: nhận +${reward} Linh thạch!`, 'good');
      TuTien.UI.toast(`Khám phá 90% quanh Sân Giữa! +${reward} Linh thạch!`, 'emerald');
      TuTien.State.save(); TuTien.UI.updateHUD();
    }
  },

  makeMap() {
    const wrap = document.getElementById('stage-wrap');
    if (!wrap) return;
    ['minimap', 'planet-btn'].forEach(id => { const o = document.getElementById(id); if (o) o.remove(); });
    const c = document.createElement('canvas'); c.id = 'minimap'; c.className = 'minimap'; c.width = c.height = 144;
    c.addEventListener('click', () => c.classList.toggle('big'));
    wrap.appendChild(c); this.map = c;
    const b = document.createElement('button'); b.id = 'planet-btn'; b.className = 'han planet-btn'; b.textContent = '圖';
    b.title = 'Bản đồ tinh cầu (phím M)'; b.setAttribute('aria-label', 'Bản đồ tinh cầu');
    b.addEventListener('click', () => this.openPlanetMap());
    wrap.appendChild(b);
  },

  drawMap() {
    const c = this.map, S = this.S;
    if (!c || !S) return;
    const P = TuTien.Planet, D = TuTien.DATA, s = TuTien.State.data, now = Date.now(), inst = !!this.instance, n = this.n();
    const x = c.getContext('2d'), W = c.width, h = W / 2;
    const view = inst ? Math.min(this.R || 14, 150) : 150 * Math.max(1, P.visFor(this.lift) / 110);
    const k = (h - 8) / view, cx = inst ? 0 : S.pos.x, cz = inst ? 0 : S.pos.z;
    x.clearRect(0, 0, W, W);
    x.fillStyle = 'rgba(6,12,16,.82)'; x.beginPath(); x.arc(h, h, h - 1, 0, 6.283); x.fill();
    x.save(); x.beginPath(); x.arc(h, h, h - 2, 0, 6.283); x.clip(); x.translate(-cx * k, -cz * k);

    if (!inst) {
      // Dải vùng theo vĩ độ, ranh giới và Sân Giữa (thấy rõ khi bản đồ thu rộng lúc bay cao)
      const e = P.edges(n), oz = this.oz, left = h + (cx - view * 2) * k, wid = view * 4 * k;
      for (let q = 0; q < n; q++) {
        const T = this.themeOf(D.PLACES[q].id), col = T.moss != null ? T.moss : T.leaf, r = (col >> 16) & 255, g = (col >> 8) & 255, b = col & 255;
        x.fillStyle = `rgba(${r},${g},${b},0.16)`;
        const y1 = h + (-e[q + 1] - oz) * k, y2 = h + (-e[q] - oz) * k, y3 = h + (e[q] - oz) * k, y4 = h + (e[q + 1] - oz) * k;
        if (y2 > 0 && y1 < W * 2) x.fillRect(left, y1, wid, y2 - y1);
        if (y4 > 0 && y3 < W * 2) x.fillRect(left, y3, wid, y4 - y3);
      }
      x.lineWidth = 1; x.font = 'bold 9px sans-serif'; x.textAlign = 'left';
      for (let q = 1; q <= n; q++) for (const sg of [-1, 1]) {
        const yy = h + (sg * e[q] - oz) * k; if (yy < -4 || yy > W + 4) continue;
        const pole = q === n; x.strokeStyle = pole ? 'rgba(191,233,255,.8)' : 'rgba(94,234,212,.5)'; x.setLineDash(pole ? [] : [5, 4]);
        x.beginPath(); x.moveTo(left, yy); x.lineTo(left + wid, yy); x.stroke(); x.setLineDash([]);
        x.fillStyle = pole ? '#bfe9ff' : '#99f6e4'; x.fillText(pole ? 'Cực' : D.PLACES[q].name, h + (cx - view) * k + 6, yy - 3);
      }
      for (const hb of P.hubs(n)) {
        const l = this.loc(hb.gx, hb.gz); if (Math.abs(l.x - cx) > view * 1.2 || Math.abs(l.z - cz) > view * 1.2) continue;
        const hx = h + l.x * k, hz = h + l.z * k;
        x.fillStyle = '#fde047'; x.beginPath(); x.moveTo(hx, hz - 6); x.lineTo(hx + 5, hz); x.lineTo(hx, hz + 6); x.lineTo(hx - 5, hz); x.closePath(); x.fill();
        if (view > 400) { x.fillStyle = '#fef3c7'; x.textAlign = 'center'; x.fillText(D.PLACES[hb.k].name, hx, hz + 17); x.textAlign = 'left'; }
      }
      // Khám phá quanh Sân Giữa (24x24)
      const hn = this._hubNear;
      if (hn && hn.k === this.reg && view <= 400 && s && s.fogMap && s.fogMap[s.placeId]) {
        const grid = s.fogMap[s.placeId], R = 1536, cw = (2 * R * k) / 24, ox = h + (hn.x - R) * k, oy = h + (hn.z - R) * k;
        x.fillStyle = 'rgba(2, 6, 12, 0.72)';
        for (let gz = 0; gz < 24; gz++) for (let gx = 0; gx < 24; gx++) {
          if (grid[gz * 24 + gx] !== '0') continue;
          const fx = ox + gx * cw, fz = oy + gz * cw;
          if (fx + cw < cx * k || fx > cx * k + W || fz + cw < cz * k || fz > cz * k + W) continue;
          x.fillRect(fx, fz, cw + 0.5, cw + 0.5);
        }
      }
      if (hn && view <= 400) { x.fillStyle = 'rgba(250,204,21,.12)'; x.beginPath(); x.arc(h + hn.x * k, h + hn.z * k, 8.5 * k, 0, 6.283); x.fill(); }
    }

    const dot = (px, pz, r, col) => { x.fillStyle = col; x.beginPath(); x.arc(h + px * k, h + pz * k, r, 0, 6.283); x.fill(); };
    this.haz.forEach(z => { x.globalAlpha = 0.5; x.fillStyle = z.css; x.beginPath(); x.arc(h + z.x * k, h + z.z * k, Math.max(1.5, z.r * k), 0, 6.283); x.fill(); });
    x.globalAlpha = 1;
    this.veins.forEach(v => dot(v.x, v.z, 4.5, '#fde047'));
    this.islands.forEach(isl => { x.fillStyle = '#38bdf8'; x.font = 'bold 12px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('★', h + isl.x * k, h + isl.z * k); });
    this.obs.forEach(o => { if (o[3]) dot(o[0], o[1], 2.5, '#64748b'); });
    for (const it of this.items) {
      const sp = it.sp, cool = (sp.item || sp.poi) && this.readyAt(sp.id) > now;
      if (it.hub && (inst || !(this.hub && this.hub.visible))) continue;
      if (sp.randEvt && Math.floor(now / 300) % 2 === 0) continue; // sự kiện ngẫu nhiên nhấp nháy
      dot(sp.x, sp.z, sp.gate || sp.cavePortal ? 6 : 3.8,
        sp.gate ? (s && sp.gate.min && s.realmIdx < sp.gate.min ? '#64748b' : '#c084fc') :
        sp.cavePortal ? '#38bdf8' :
        sp.randEvt ? '#22d3ee' :
        sp.npc ? '#fde047' :
        cool ? '#475569' : sp.poi ? '#f0abfc' : sp.shape === 'bush' ? '#4ade80' : sp.shape === 'rock' ? '#93c5fd' : '#fbbf24');
    }
    for (const m of this.mon) if (m.off <= 0) dot(m.x, m.z, m.boss ? 6 : m.tide ? 4 : 3.5, m.boss ? '#fde047' : m.tide ? '#fb923c' : '#f87171');
    x.save(); x.translate(h + S.pos.x * k, h + S.pos.z * k); x.rotate(Math.PI - S.facing);
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, -7); x.lineTo(5, 5); x.lineTo(0, 2); x.lineTo(-5, 5); x.closePath(); x.fill();
    if (this.fly) { x.strokeStyle = '#38bdf8'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 10, 0, 6.283); x.stroke(); }
    x.restore();
    x.restore();

    // Điểm đến: vòng tròn nếu trong tầm, mũi tên ở mép nếu ngoài tầm
    if (!inst && this.wp) {
      const l = this.loc(this.wp.gx, this.wp.gz), px = h + (l.x - cx) * k, py = h + (l.z - cz) * k, dd = Math.hypot(px - h, py - h);
      x.strokeStyle = '#22d3ee'; x.fillStyle = '#22d3ee'; x.lineWidth = 2;
      if (dd < h - 10) { x.beginPath(); x.arc(px, py, 6, 0, 6.283); x.stroke(); x.beginPath(); x.arc(px, py, 2, 0, 6.283); x.fill(); }
      else {
        const a = Math.atan2(py - h, px - h), ex = h + Math.cos(a) * (h - 9), ey = h + Math.sin(a) * (h - 9);
        x.save(); x.translate(ex, ey); x.rotate(a + Math.PI / 2); x.beginPath(); x.moveTo(0, -7); x.lineTo(6, 6); x.lineTo(-6, 6); x.closePath(); x.fill(); x.restore();
      }
    }

    x.strokeStyle = 'rgba(250,204,21,.65)'; x.lineWidth = 2; x.beginPath(); x.arc(h, h, h - 1, 0, 6.283); x.stroke();
    const pl = inst ? { name: this.instance.type === 'cave' ? 'Hang Động' : this.instance.dg.name } : D.PLACES.find(p => p.id === (s && s.placeId));
    x.font = 'bold 10px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#fde68a'; x.fillText(pl ? pl.name : '', h, 20);
    if (!inst) {
      const hn = this._hubNear, g = s && s.fogMap && s.fogMap[s.placeId];
      x.font = 'bold 9px sans-serif'; x.fillStyle = '#a7f3d0';
      if (hn && hn.k === this.reg && g && view <= 400) { let seenN = 0; for (let i = 0; i < 576; i++) if (g[i] === '1') seenN++; x.fillText('Khám phá: ' + Math.round(seenN / 576 * 100) + '%', h, W - 10); }
      else x.fillText('Tầm nhìn ' + P.fmtDist(view) + ' · ' + Math.round(this.planetSeen() * 100) + '% tinh cầu', h, W - 10);
    }
    const zn = this.zone;
    if (!inst && zn && this.lod === 0) { x.font = '9px sans-serif'; x.fillStyle = '#fca5a5'; x.fillText(zn.up ? 'Thủ lĩnh đã ra' : `Thủ lĩnh: ${zn.kills}/10`, h, 32); }
  },

  // ---------- Bản Đồ Tinh Cầu ----------
  pmHubPick(k) { // Sân Giữa của địa điểm k, cùng bán cầu với người chơi
    const P = TuTien.Planet; return { gx: 0, gz: P.hubZ(k, this.n(), this.gz() < 0 ? -1 : 1) };
  },

  // Thông tin về điểm đã chọn trên bản đồ
  pmInfo(sel) {
    const P = TuTien.Planet, D = TuTien.DATA, s = TuTien.State.data, n = this.n();
    if (!sel) return 'Chạm vào bản đồ để chọn điểm đến, hoặc bấm tên địa điểm bên dưới.';
    const r = P.region(sel.gz, n), place = D.PLACES[r], v = P.vec(this.gx(), this.gz(), sel.gx, sel.gz);
    const tm = this.tierMax(), ti = tm >= 0 ? Math.min(this.FLY.tier, tm) : -1, T = ti >= 0 ? P.TIERS[ti] : null;
    let lock = '';
    if (!this.isGod()) for (let q = this.reg + 1; q <= r; q++) if (s.realmIdx < D.PLACES[q].minRealm) { lock = `<div class="pm-warn">Kết giới ${this.escapeName(D.PLACES[q].name)} chặn đường: cần đạt ${this.escapeName(D.REALMS[D.PLACES[q].minRealm].name)}.</div>`; break; }
    const eta = T ? `${P.fmtTime(v.d / T.v)} ở tầng ${this.ROMAN[ti]} (${P.fmtSpeed(T.v)}), tốn ~${P.fmtN(Math.round(v.d / T.v * T.mp * 0.95))} linh lực` : 'Chưa ngự kiếm được';
    return `<div><b>${this.escapeName(place.name)}</b> · ${P.fmtCoord(sel.gx, sel.gz)}</div><div>Cách bạn ${P.fmtDist(v.d)} · ${eta}</div>${lock}`;
  },

  drawPlanetMap(cv, sel) {
    const P = TuTien.Planet, D = TuTien.DATA, s = TuTien.State.data, W = cv.width, H = cv.height, g = cv.getContext('2d'), n = this.n(), e = P.edges(n), u = this._fogU;
    const Y = z => (z + P.ZMAX) / (2 * P.ZMAX) * H, X = gx => (P.normX(gx) / P.C + 0.5) * W, rgb = (c, a) => `rgba(${(c >> 16) & 255},${(c >> 8) & 255},${c & 255},${a})`;
    g.clearRect(0, 0, W, H);
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0a1a2e'); bg.addColorStop(0.5, '#0f2f3d'); bg.addColorStop(1, '#0a1a2e');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    for (let q = 0; q < n; q++) {
      const T = this.themeOf(D.PLACES[q].id), col = T.moss != null ? T.moss : T.leaf;
      g.fillStyle = rgb(col, 0.42);
      g.fillRect(0, Y(-e[q + 1]), W, Y(-e[q]) - Y(-e[q + 1])); g.fillRect(0, Y(e[q]), W, Y(e[q + 1]) - Y(e[q]));
    }
    // Sương mù khám phá toàn cầu
    if (u) {
      const cw = W / P.FOG_W, ch = H / P.FOG_H; g.fillStyle = 'rgba(2,6,12,.6)';
      for (let cz = 0; cz < P.FOG_H; cz++) for (let cx = 0; cx < P.FOG_W; cx++) if (!u[cz * P.FOG_W + cx]) g.fillRect(cx * cw, cz * ch, cw + 0.6, ch + 0.6);
    }
    g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.12)';
    for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(W * i / 8, 0); g.lineTo(W * i / 8, H); g.stroke(); }
    g.strokeStyle = 'rgba(253,230,138,.35)'; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(W, Y(0)); g.stroke();
    for (let q = 1; q < n; q++) for (const sg of [-1, 1]) { g.strokeStyle = 'rgba(94,234,212,.55)'; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(0, Y(sg * e[q])); g.lineTo(W, Y(sg * e[q])); g.stroke(); g.setLineDash([]); }
    g.font = 'bold 15px sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,.88)';
    for (let q = 0; q < n; q++) { g.fillText(D.PLACES[q].name, 8, Y(q === 0 ? 0 : -(e[q] + e[q + 1]) / 2)); if (q > 0) g.fillText(D.PLACES[q].name, 8, Y((e[q] + e[q + 1]) / 2)); }
    g.textAlign = 'right'; g.fillStyle = '#bfe9ff'; g.fillText('Cực Bắc', W - 8, 14); g.fillText('Cực Nam', W - 8, H - 14);
    // Sân Giữa
    for (const hb of P.hubs(n)) {
      const hx = X(hb.gx), hy = Y(hb.gz), locked = !this.isGod() && s.realmIdx < D.PLACES[hb.k].minRealm;
      g.fillStyle = locked ? '#94a3b8' : '#fde047'; g.beginPath(); g.moveTo(hx, hy - 9); g.lineTo(hx + 7, hy); g.lineTo(hx, hy + 9); g.lineTo(hx - 7, hy); g.closePath(); g.fill();
    }
    const me = { x: X(this.gx()), y: Y(this.gz()) };
    if (this.wp) { // đường bay ngắn nhất tới điểm đến (có xét cuốn vòng)
      const v = P.vec(this.gx(), this.gz(), this.wp.gx, this.wp.gz), tx = me.x + v.dx / P.C * W, ty = me.y + v.dz / (2 * P.ZMAX) * H;
      g.strokeStyle = '#22d3ee'; g.lineWidth = 2; g.setLineDash([7, 5]); g.beginPath(); g.moveTo(me.x, me.y); g.lineTo(tx, ty); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#22d3ee'; g.beginPath(); g.arc(X(this.wp.gx), Y(this.wp.gz), 6, 0, 6.283); g.fill();
    }
    if (sel) { const sx = X(sel.gx), sy = Y(sel.gz); g.strokeStyle = '#f472b6'; g.lineWidth = 2; g.beginPath(); g.arc(sx, sy, 9, 0, 6.283); g.moveTo(sx - 14, sy); g.lineTo(sx + 14, sy); g.moveTo(sx, sy - 14); g.lineTo(sx, sy + 14); g.stroke(); }
    g.save(); g.translate(me.x, me.y); g.rotate(Math.PI - (this.S.facing || 0)); g.fillStyle = '#fff'; g.strokeStyle = '#0f172a'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, -10); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.closePath(); g.stroke(); g.fill(); g.restore();
    g.strokeStyle = 'rgba(250,204,21,.6)'; g.lineWidth = 2; g.strokeRect(1, 1, W - 2, H - 2);
  },

  openPlanetMap() {
    const U = TuTien.UI, P = TuTien.Planet, D = TuTien.DATA, s = TuTien.State.data;
    if (!this.S || !s) return;
    if (this.instance && !(s.custom && s.custom.freeTeleport)) { U.toast('Trong hang động và bí cảnh không mở được bản đồ tinh cầu.', 'amber'); return; }
    const god = this.isGod();
    const hubs = D.PLACES.map((p, i) => `<button class="pm-hub${!god && s.realmIdx < p.minRealm ? ' lock' : ''}" data-k="${i}">${this.escapeName(p.name)}</button>`).join('');
    const html = `<div class="pm-wrap">
      <div class="pm-head">Hành tinh Vạn Cổ: bán kính ${P.fmtDist(P.RADIUS)}, chu vi ${P.fmtDist(P.C)}. Đã khám phá <b>${P.fmtN(this.planetSeen() * 100, this.planetSeen() < 0.1 ? 2 : 0)}%</b>. Đi hết một vòng ngang thì về chỗ cũ; hai cực có kết giới.</div>
      <canvas id="pm-canvas" class="pm-canvas" width="720" height="360"></canvas>
      <div id="pm-info" class="pm-info"></div>
      <div class="pm-sub">Điểm đến nhanh: Sân Giữa của</div>
      <div class="pm-hubs">${hubs}</div>
      <div class="pm-legend"><span style="color:#fde047">◆ Sân Giữa</span> <span style="color:#fff">▲ Bạn</span> <span style="color:#22d3ee">● Điểm đến</span> <span style="color:#99f6e4">┄ Ranh giới vùng</span> <span style="color:#94a3b8">tối = chưa đi qua</span></div>
      <div class="pm-btns"><button id="pm-set" class="pm-act" disabled>Đặt làm điểm đến</button><button id="pm-go" class="pm-act go" disabled>Bay tới ngay</button></div>
    </div>`;
    U.openModal('Bản Đồ Tinh Cầu', html, [
      { label: 'Xoá điểm đến', cls: 'bg-slate-700 text-white', onClick: () => { this.clearWaypoint(); U.toast('Đã xoá điểm đến.'); U.closeModal(); } },
      { label: 'Đóng', cls: 'bg-amber-600 text-white', onClick: () => U.closeModal() }
    ]);
    const cv = document.getElementById('pm-canvas'), info = document.getElementById('pm-info'), setB = document.getElementById('pm-set'), goB = document.getElementById('pm-go');
    if (!cv) return;
    let sel = this.wp ? { gx: this.wp.gx, gz: this.wp.gz, name: this.wp.name } : null;
    const refresh = () => { this.drawPlanetMap(cv, sel); info.innerHTML = this.pmInfo(sel); setB.disabled = goB.disabled = !sel; };
    const pick = ev => {
      const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * cv.width, y = (ev.clientY - r.top) / r.height * cv.height, q = P.mapInv(x, y, cv.width, cv.height);
      sel = { gx: q.gx, gz: P.clampZ(q.gz), name: null }; refresh();
    };
    cv.addEventListener('pointerdown', ev => { pick(ev); try { cv.setPointerCapture(ev.pointerId); } catch (_) {} });
    cv.addEventListener('pointermove', ev => { if (ev.buttons) pick(ev); });
    document.querySelectorAll('#modal-body .pm-hub').forEach(b => b.addEventListener('click', () => {
      const k = +b.dataset.k, h = this.pmHubPick(k); sel = { gx: h.gx, gz: h.gz, name: 'Sân Giữa ' + D.PLACES[k].name }; refresh();
    }));
    const place = go => {
      if (!sel) return;
      const r = P.region(sel.gz, this.n());
      this.setWaypoint(sel.gx, sel.gz, sel.name || `${D.PLACES[r].name} (${P.fmtCoord(sel.gx, sel.gz)})`);
      U.closeModal();
      if (go) { if (s.realmIdx < this.flyRealm()) U.toast(`Đã đặt điểm đến. Đạt ${D.REALMS[this.flyRealm()].name} để ngự kiếm tới đó.`, 'amber'); else this.toggleAuto(); }
      else U.toast('Đã đặt điểm đến. Bấm nút 導 để tự bay.');
    };
    setB.addEventListener('click', () => place(false)); goB.addEventListener('click', () => place(true));
    refresh();
  }
});
