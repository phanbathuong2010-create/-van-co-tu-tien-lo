window.TuTien = window.TuTien || {};
TuTien.World = TuTien.World || {};

Object.assign(TuTien.World, {
  // ---------- 5. Sương mù khám phá 24x24 ----------
  updateFogExplore(px, pz) {
    const s = TuTien.State.data, R = this.R || 22;
    if (!s || !s.placeId) return;
    const pid = s.placeId;
    if (!s.fogMap) s.fogMap = {};
    let grid = s.fogMap[pid];
    if (typeof grid !== 'string' || grid.length !== 576) grid = '0'.repeat(576);
    const gx = Math.floor(((px + R) / (2 * R)) * 24);
    const gz = Math.floor(((pz + R) / (2 * R)) * 24);
    const arr = grid.split('');
    let changed = false;
    for (let dz = -2; dz <= 2; dz++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dz * dz > 5) continue;
        const cx = gx + dx, cz = gz + dz;
        if (cx >= 0 && cx < 24 && cz >= 0 && cz < 24) {
          const idx = cz * 24 + cx;
          if (arr[idx] === '0') { arr[idx] = '1'; changed = true; }
        }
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
      TuTien.State.addLog(`Khám phá 90% ${pid}: nhận +${reward} Linh thạch!`, 'good');
      TuTien.UI.toast(`Khám phá 90% khu vực! +${reward} Linh thạch!`, 'emerald');
      TuTien.State.save(); TuTien.UI.updateHUD();
    }
  },

  makeMap() {
    const wrap = document.getElementById('stage-wrap');
    if (!wrap) return;
    const old = document.getElementById('minimap'); if (old) old.remove();
    const c = document.createElement('canvas'); c.id = 'minimap'; c.className = 'minimap'; c.width = c.height = 144;
    c.addEventListener('click', () => c.classList.toggle('big'));
    wrap.appendChild(c); this.map = c;
  },

  drawMap() {
    const c = this.map, S = this.S, R = this.R;
    if (!c || !S || !R) return;
    const x = c.getContext('2d'), W = c.width, h = W / 2, k = (h - 8) / R, s = TuTien.State.data, now = Date.now();
    x.clearRect(0, 0, W, W);
    x.fillStyle = 'rgba(6,12,16,.82)'; x.beginPath(); x.arc(h, h, h - 1, 0, 6.283); x.fill();
    x.save(); x.beginPath(); x.arc(h, h, h - 2, 0, 6.283); x.clip();

    // Sương mù khám phá 24x24 (cache ra canvas phụ, chỉ vẽ lại khi có ô mới)
    if (!this.instance && s && s.fogMap && s.fogMap[s.placeId]) {
      const grid = s.fogMap[s.placeId];
      const fKey = `${s.placeId}:${W}:${R}:${grid}`;
      if (!this._fogCanvas || this._fogCanvas.width !== W) {
        this._fogCanvas = document.createElement('canvas');
        this._fogCanvas.width = this._fogCanvas.height = W;
        this._fogKey = '';
      }
      if (this._fogKey !== fKey) {
        this._fogKey = fKey;
        const fx = this._fogCanvas.getContext('2d');
        fx.clearRect(0, 0, W, W);
        const cw = (2 * R * k) / 24;
        fx.fillStyle = 'rgba(2, 6, 12, 0.72)';
        for (let gz = 0; gz < 24; gz++) {
          for (let gx = 0; gx < 24; gx++) {
            if (grid[gz * 24 + gx] === '0') {
              fx.fillRect(h - R * k + gx * cw, h - R * k + gz * cw, cw + 0.5, cw + 0.5);
            }
          }
        }
      }
      x.drawImage(this._fogCanvas, 0, 0);
    }
    x.fillStyle = 'rgba(250,204,21,.12)'; x.beginPath(); x.arc(h, h, 8.5 * k, 0, 6.283); x.fill();
    const dot = (px, pz, r, col) => { x.fillStyle = col; x.beginPath(); x.arc(h + px * k, h + pz * k, r, 0, 6.283); x.fill(); };
    this.haz.forEach(z => { x.globalAlpha = 0.5; x.fillStyle = z.css; x.beginPath(); x.arc(h + z.x * k, h + z.z * k, z.r * k, 0, 6.283); x.fill(); });
    x.globalAlpha = 1;

    // Linh Huyệt (chấm vàng)
    this.veins.forEach(v => dot(v.x, v.z, 4.5, '#fde047'));
    // Đảo nổi (dấu sao)
    this.islands.forEach(isl => {
      x.fillStyle = '#38bdf8'; x.font = 'bold 12px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('★', h + isl.x * k, h + isl.z * k);
    });

    this.obs.forEach(o => { if (o[3]) dot(o[0], o[1], 2.5, '#64748b'); });
    for (const it of this.items) {
      const sp = it.sp, cool = (sp.item || sp.poi) && this.readyAt(sp.id) > now;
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

    x.strokeStyle = 'rgba(250,204,21,.65)'; x.lineWidth = 2; x.beginPath(); x.arc(h, h, h - 1, 0, 6.283); x.stroke();
    const pl = this.instance ? { name: this.instance.type === 'cave' ? 'Hang Động' : this.instance.dg.name } : TuTien.DATA.PLACES.find(p => p.id === (s && s.placeId));
    x.font = 'bold 10px sans-serif'; x.textAlign = 'center'; x.fillStyle = '#fde68a'; x.fillText(pl ? pl.name : '', h, 20);
    if (!this.instance && s && s.fogMap && s.fogMap[s.placeId]) {
      const g = s.fogMap[s.placeId]; let seenN = 0; for (let i = 0; i < 576; i++) if (g[i] === '1') seenN++;
      x.font = 'bold 9px sans-serif'; x.fillStyle = '#a7f3d0'; x.fillText('Khám phá: ' + Math.round(seenN / 576 * 100) + '%', h, W - 10);
    }
    const zn = this.zone;
    if (!this.instance && zn) { x.font = '9px sans-serif'; x.fillStyle = '#fca5a5'; x.fillText(zn.up ? 'Thủ lĩnh đã ra' : `Thủ lĩnh: ${zn.kills}/10`, h, 32); }
  },
});
