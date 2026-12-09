window.TuTien = window.TuTien || {};
TuTien.World = TuTien.World || {};

Object.assign(TuTien.World, {
  // ---------- 11. Sự kiện ngẫu nhiên ----------
  eventTick(S, dt, inB) {
    if (inB || !this.dyn) return;
    if (this.randEvt) {
      this.randEvt.t -= dt;
      if (this.randEvt.t <= 0) this.clearRandEvent();
      return;
    }
    this._evtIn -= dt;
    if (this._evtIn <= 0) {
      this._evtIn = 240 + Math.random() * 120; // 4-6 phút
      this.spawnRandEvent();
    }
  },

  spawnRandEvent() {
    if (!this.dyn) return;
    const R = this.R || 22, a = Math.random() * 6.283, big = R > 120, d = 9.5 + Math.random() * (big ? 60 : R - 12), P = big && this.S && this.S.pos ? this.S.pos : { x: 0, z: 0 };
    let x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d; const rr = Math.hypot(x, z); if (rr > R - 4) { x *= (R - 4) / rr; z *= (R - 4) / rr; } // khu rộng: sự kiện xuất hiện quanh người chơi
    const kinds = [
      { kind: 'meteor', name: 'Sao Băng Rơi', hint: 'Nhặt Linh Thạch Sao Băng', color: 0x38bdf8 },
      { kind: 'lost_merchant', name: 'Thương Nhân Lạc Đường', hint: 'Mua Giảm 30%', color: 0xfbbf24 },
      { kind: 'injured', name: 'Tu Sĩ Bị Thương', hint: 'Cứu Tu Sĩ', color: 0x34d399 }
    ];
    const pick = kinds[Math.floor(Math.random() * kinds.length)];
    const sp = { id: 'rand_evt_' + Date.now(), name: pick.name, hint: pick.hint, shape: 'event', randEvt: pick.kind, x, z, color: pick.color };
    const it = this.addSpot(sp, 99, this.dyn); it.dyn = true;
    this.randEvt = { sp, it, t: 60 };
    TuTien.UI.toast(`Sự kiện ngẫu nhiên: ${pick.name}! Tìm chấm nhấp nháy trên bản đồ nhỏ.`, 'sky');
  },

  clearRandEvent() {
    if (!this.randEvt) return;
    const it = this.randEvt.it;
    if (it && it.root && this.dyn) { this.dyn.remove(it.root); this.S.disposeObject3D(it.root); }
    this.items = this.items.filter(x => x !== it);
    this.randEvt = null;
  },

  useRandEvent(sp) {
    const s = TuTien.State.data, U = TuTien.UI, D = TuTien.DATA;
    const kind = sp.randEvt;
    this.clearRandEvent();
    if (kind === 'meteor') {
      const st = 120 + s.realmIdx * 35;
      s.stones += st;
      U.toast(`Nhặt được Tinh Thạch Sao Băng: +${st} Linh thạch!`, 'amber');
    } else if (kind === 'lost_merchant') {
      const id = 'truc_co_dan', p = Math.round(D.ITEMS[id].price * 0.7);
      U.openModal('Thương Nhân Lạc Đường (Giảm 30%)', `<p class="text-xs">Bán 1 <b>${D.ITEMS[id].name}</b> với giá ưu đãi <b>${p}</b> Linh thạch!</p>`, [
        { label: `Mua (${p} Đá)`, cls: 'bg-amber-500 text-slate-950', onClick: () => {
          if (s.stones < p && !s.custom.godMode) { U.toast('Không đủ Linh thạch!', 'rose'); return; }
          if (!s.custom.godMode) s.stones -= p;
          s.bag[id] = (s.bag[id] || 0) + 1;
          TuTien.State.save(); U.closeModal(); U.toast(`Đã mua 1 ${D.ITEMS[id].name}!`, 'emerald'); U.updateHUD();
        } },
        { label: 'Bỏ qua', cls: 'bg-slate-700 text-white', onClick: () => U.closeModal() }
      ]);
      return;
    } else if (kind === 'injured') {
      const rew = 160 + s.realmIdx * 30;
      s.stones += rew;
      s.bag.linh_tinh = (s.bag.linh_tinh || 0) + 1;
      U.toast(`Cứu giúp tu sĩ thành công! Nhận +${rew} Đá & 1 Ngũ Hành Linh Tinh.`, 'emerald');
    }
    TuTien.State.save(); U.updateHUD();
  },

  // ---------- 15. Thiên Kiếp 9 đợt sét né vòng đỏ (15 giây) ----------
  startTribulation(next, onDone) {
    if (this.trib || !this.grp) { onDone(0); return; }
    TuTien.UI.toast('Thiên Kiếp giáng lâm! Né ra ngoài vòng đỏ trong 15 giây (9 đợt sét)!', 'rose');
    this.trib = { next, onDone, wave: 0, max: 9, timer: 1.5, ring: null, hits: 0 };
    this.spawnTribRing();
  },

  spawnTribRing() {
    const tb = this.trib; if (!tb || !this.S || !this.grp) return;
    if (tb.ring) { this.grp.remove(tb.ring); this.S.disposeObject3D(tb.ring); tb.ring = null; }
    const px = this.S.pos.x + (Math.random() - 0.5) * 2.0;
    const pz = this.S.pos.z + (Math.random() - 0.5) * 2.0;
    const r = 1.65;
    const g = new THREE.Group(); g.position.set(px, 0.05, pz);
    const fill = new THREE.Mesh(new THREE.CircleGeometry(r, 28), this.basic(0xef4444, { transparent: true, opacity: 0.35, depthWrite: false }));
    fill.rotation.x = -Math.PI / 2;
    const rim = new THREE.Mesh(new THREE.RingGeometry(r - 0.14, r, 32), this.basic(0xfca5a5, { transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
    rim.rotation.x = -Math.PI / 2;
    g.add(fill, rim);
    this.grp.add(g);
    tb.ring = g; tb.rx = px; tb.rz = pz; tb.rr = r; tb.timer = 1.55;
  },

  tribulationTick(S, dt) {
    const tb = this.trib; if (!tb) return;
    tb.timer -= dt;
    if (tb.timer > 0) return;
    // Đánh sét vào vòng đỏ
    if (TuTien.Audio) TuTien.Audio.playThunder();
    if (TuTien.Scene3D) TuTien.Scene3D.lightning(1, 0xa855f7);
    const dist = Math.hypot(S.pos.x - tb.rx, S.pos.z - tb.rz);
    if (dist <= tb.rr) {
      const s = TuTien.State.data, st = TuTien.Stats.getDerived();
      const dmg = Math.max(10, Math.round(st.maxHp * 0.10));
      if (!s.custom.godMode) s.hp = Math.max(1, s.hp - dmg);
      tb.hits++;
      TuTien.UI.toast(`Trúng Thiên Kiếp! Mất ${dmg} Sinh lực!`, 'rose');
      TuTien.UI.updateHUD();
    }
    tb.wave++;
    if (tb.wave >= tb.max) {
      if (tb.ring) { this.grp.remove(tb.ring); S.disposeObject3D(tb.ring); tb.ring = null; }
      const done = tb.onDone, hits = tb.hits;
      this.trib = null;
      const bonus = Math.max(0, 18 - hits * 2);
      TuTien.UI.toast(
        bonus > 0
          ? `Vượt qua 9 đợt Thiên Kiếp (trúng ${hits} đợt)! +${bonus}% tỷ lệ đột phá!`
          : 'Vượt qua 9 đợt Thiên Kiếp (trúng cả 9 đợt)! Không nhận thêm thưởng đột phá.',
        bonus > 0 ? (hits <= 3 ? 'emerald' : 'amber') : 'amber'
      );
      done(bonus);
    } else {
      this.spawnTribRing();
    }
  },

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
    const old2 = document.getElementById('dg-banner'); if (old2) old2.remove();
    const g = document.createElement('div'); g.id = 'dg-banner'; g.className = 'tide-banner'; g.hidden = true;
    g.style.cssText = 'top:2.2rem;background:rgba(30,58,138,.88);border-color:rgba(125,211,252,.85);color:#e0f2fe;box-shadow:0 0 12px rgba(56,189,248,.5)';
    wrap.appendChild(g); this.dgBanner = g;
  }
});
