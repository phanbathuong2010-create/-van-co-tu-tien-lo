/* 4 hệ chiêu, thuần thục, Linh Quả, nhiệm vụ đếm quái, bia hồi sinh */
(() => {
  const T = TuTien, W = T.World, Sc = T.Scene3D, A = T.Action, S = () => T.State.data;
  const P = () => S().custom.act || (S().custom.act = { style: 'quyen', mx: {}, fr: {}, eq: null, sp: {}, q: null });
  const toast = (m, c) => T.UI.toast(m, c || 'amber');
  // chiêu: tên, hệ số, % linh lực, hồi (giây), tầm, diện rộng
  const STY = {
    quyen: ['Quyền', 0xffffff, [['Đấm',1,0,.4,2.6,0], ['Liên Quyền',2,.07,3,3,0], ['Chấn Địa',1.6,.11,6,4.5,1], ['Long Quyền',3.2,.15,9,4,0], ['Bá Thiên',3.8,.26,18,6,1]]],
    kiem: ['Kiếm', 0x38bdf8, [['Chém',1.1,0,.5,3.2,0], ['Kiếm Khí',1.8,.08,3,8,0], ['Kiếm Vũ',1.5,.13,6,4.5,1], ['Ngự Kiếm',2.8,.17,9,12,0], ['Vạn Kiếm',3.6,.3,18,8,1]]],
    bao: ['Pháp Bảo', 0xa78bfa, [['Ném',.9,0,.6,8,0], ['Ấn',1.7,.09,4,10,0], ['Chuông',1.3,.14,7,6,1], ['Kính',2.6,.18,10,13,0], ['Tháp',3.2,.3,20,9,1]]],
    qua: ['Linh Quả', 0xf472b6, [['Đánh',1,0,.5,3,0], ['Đạn',1.9,.1,3.5,9,0], ['Bạo',1.6,.14,7,5,1], ['Trụ',2.8,.18,10,11,0], ['Thức Tỉnh',3.8,.32,22,8,1]]] };
  const FR = { moc: ['Mộc', 0x4ade80, 0, 40], hoa: ['Hỏa', 0xf97316, 1, 30], thuy: ['Băng', 0x7dd3fc, 2, 20], kim: ['Lôi', 0xfde047, 3, 10] }; // tên, màu, bậc hiếm, tỉ lệ
  const NEED = [0, 0, 2, 5, 10];
  const level = k => Math.min(100, Math.floor((P().mx[k] || 0) / 15));
  const gainXp = n => { const p = P(); p.mx[p.style] = (p.mx[p.style] || 0) + n; };
  const alive = m => !m.dead && !(m.off > 0) && !m.gone;
  const burns = [];
  let pad, qb, mb, bia, qua, wild = null, timer = 60, tick = 0;

  const apply = () => {
    const p = P(), lv = level(p.style), [, color, moves] = STY[p.style], f = p.style === 'qua' && FR[p.eq];
    moves.forEach((mv, i) => {
      const e = A.SK[i];
      e.splice(1, 7, lv < NEED[i] ? '🔒' + NEED[i] : (f ? f[0] + ' ' : '') + mv[0], ...mv.slice(1), f ? f[1] : color);
    });
  };
  const draw = () => {
    if (!pad) return;
    const p = P(), q = p.q;
    qb.textContent = q ? `📜 Diệt quái ${q.n}/${q.need}${q.n >= q.need ? ' · Nhận thưởng' : ''}` : '📜 Nhận nhiệm vụ';
    mb.textContent = `${STY[p.style][0]}: bậc ${level(p.style)}${p.style === 'qua' && p.eq ? ' (' + FR[p.eq][0] + ' Quả)' : ''}`;
    pad.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', b.dataset.k === p.style));
  };

  A.can = i => {
    const p = P();
    if (level(p.style) < NEED[i]) { toast(`Cần thuần thục bậc ${NEED[i]}`); return false; }
    if (p.style === 'qua' && !p.eq) { toast('Chưa có Linh Quả: quay hoặc nhặt trên bản đồ'); return false; }
    return true;
  };
  A.boost = m => {
    const p = P(), n = S().natalTreasure;
    let k = 1 + Math.min(50, level(p.style)) * .02;
    if (p.style === 'qua' && p.eq) k *= T.Combat.getAdvantage(p.eq, m.tpl.element).mult * (1 + FR[p.eq][2] * .1);
    if (p.style === 'bao' && n) k *= 1 + n.lv * .03;
    return k;
  };
  A.hit = (m, d) => {
    const p = P(), s = S(), st = T.Stats.getDerived();
    const heal = v => s.hp = Math.min(st.maxHp, s.hp + Math.ceil(v));
    gainXp(1);
    if (p.style === 'bao') m.stun = .9;
    if (p.style === 'qua') {
      if (p.eq === 'hoa') burns.push({ m, n: 3, t: 1, d: Math.ceil(d * .15) });
      if (p.eq === 'thuy') m.stun = 2;
      if (p.eq === 'moc') heal(d * .1);
      if (p.eq === 'kim') W.mon.forEach(x => { if (x !== m && alive(x) && Math.hypot(x.x - m.x, x.z - m.z) < 3.5) x.hp = Math.max(1, (x.hp ?? x.tpl.hp) - Math.round(d * .3)); });
    }
    const cp = s.companions && (T.DATA.COMPANIONS || []).find(c => c.id === s.companions.active);
    if (cp && Math.random() < .15) {
      if (cp.skillType === 'atk') m.hp -= Math.round(d * cp.val);
      else if (cp.skillType === 'heal') heal(st.maxHp * cp.val * .3);
      else if (cp.skillType === 'mp') s.mp = Math.min(st.maxMp, s.mp + Math.round(st.maxMp * cp.val * .3));
    }
  };
  A.killed = () => {
    const q = P().q; gainXp(5);
    if (q && q.p === S().placeId && q.n < q.need && ++q.n >= q.need) toast('Đủ quái! Chạm bảng nhiệm vụ để nhận thưởng');
    draw();
  };
  A.died = () => {
    const sp = P().sp[S().placeId];
    if (sp && !W.instance) { Sc.pos.x = sp[0] - W.ox; Sc.pos.z = sp[1] - W.oz; Sc.target = null; }
  };

  const quest = () => {
    const p = P(), s = S();
    if (p.q && p.q.n >= p.q.need) {
      const st = T.Stats.getDerived(), stones = 200 * (1 + (s.realmIdx || 0));
      s.stones += stones; s.xp = Math.min(st.realm.reqXp, s.xp + Math.round(st.realm.reqXp * .05)); p.q = null;
      toast(`Xong nhiệm vụ: +${stones} Linh thạch và Tu vi`, 'emerald'); T.UI.updateHUD();
    } else if (!p.q || p.q.p !== s.placeId) { p.q = { p: s.placeId, n: 0, need: 5 }; toast('Nhận nhiệm vụ: diệt 5 quái khu này', 'emerald'); }
    T.State.save(); draw();
  };
  const openNpc = W.openNpc;
  W.openNpc = function (...a) { quest(); return openNpc.apply(this, a); };

  const gain = () => {
    let r = Math.random() * 100, id = 'moc';
    for (const k in FR) if ((r -= FR[k][3]) < 0) { id = k; break; }
    const p = P();
    if (p.fr[id]) { p.mx.qua = (p.mx.qua || 0) + 20; toast(`Trùng ${FR[id][0]} Quả: +20 thuần thục`); }
    else { p.fr[id] = 1; if (!p.eq || FR[id][2] > FR[p.eq][2]) p.eq = id; toast(`Được ${FR[id][0]} Quả!`, 'emerald'); }
    apply(); draw(); T.State.save();
  };
  const orb = (geo, color) => new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .8 }));

  const update = W.update;
  W.update = function (sc, dt, t) {
    update.call(this, sc, dt, t);
    const p = P(), s = S(), pl = s.placeId, inside = !!this.instance;
    for (let i = burns.length; i--;) {
      const b = burns[i];
      if (alive(b.m) && (b.t -= dt) <= 0) { b.t = 1; b.n--; b.m.hp = (b.m.hp ?? b.m.tpl.hp) - b.d; if (b.m.hp <= 0) A.kill(b.m); }
      if (!alive(b.m) || b.n <= 0) burns.splice(i, 1);
    }
    if (!bia) { bia = orb(new THREE.OctahedronGeometry(.4), 0xfbbf24); qua = orb(new THREE.SphereGeometry(.3, 12, 8), 0xf472b6); }
    if (!bia.parent) sc.scene.add(bia);
    if (!qua.parent) sc.scene.add(qua);
    if (!inside && !p.sp[pl]) p.sp[pl] = [this.gx(), this.gz()];
    const sp = p.sp[pl];
    bia.visible = !inside && !!sp;
    if (bia.visible) { bia.position.set(sp[0] - this.ox, 1.2, sp[1] - this.oz); bia.rotation.y = t * 2; }
    if (wild && wild.p !== pl) { wild = null; timer = 60; }
    timer -= dt;
    if (!wild && timer <= 0 && !inside) { const a = Math.random() * 6.283; wild = { p: pl, x: this.gx() + Math.cos(a) * 9, z: this.gz() + Math.sin(a) * 9 }; toast('Một Linh Quả vừa mọc gần bạn!', 'emerald'); }
    qua.visible = !!wild && !inside;
    if (qua.visible) {
      const x = wild.x - this.ox, z = wild.z - this.oz; qua.position.set(x, .6 + Math.sin(t * 3) * .15, z);
      if (Math.hypot(x - sc.pos.x, z - sc.pos.z) < 1.3) { wild = null; timer = 240; gain(); }
    }
    if ((tick -= dt) <= 0) { // mỗi giây: hồi linh lực, hồi máu khi không có quái gần
      tick = 1;
      const st = T.Stats.getDerived();
      s.mp = Math.min(st.maxMp, s.mp + Math.ceil(st.maxMp * .02));
      if (!this.mon.some(m => alive(m) && Math.hypot(m.x - sc.pos.x, m.z - sc.pos.z) < 8)) s.hp = Math.min(st.maxHp, s.hp + Math.ceil(st.maxHp * .01));
      T.UI.updateHUD(); apply(); draw();
    }
  };

  addEventListener('load', () => {
    const wrap = document.getElementById('stage-wrap');
    pad = wrap && wrap.querySelector('.ac-pad');
    if (!pad) return;
    const css = document.createElement('style');
    css.textContent = `.st-box{position:absolute;left:6px;top:36px;z-index:6;display:flex;flex-direction:column;align-items:flex-start;gap:4px}
.st-box button{padding:4px 8px;border-radius:8px;background:#000a;border:1px solid #fbbf24;color:#fde68a;font-size:11px}
.ac-pad button.on{background:#b45309}`;
    document.head.append(css);
    const button = (parent, text, fn, first) => {
      const b = document.createElement('button'); b.textContent = text;
      b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); fn(); draw(); };
      parent[first ? 'prepend' : 'append'](b); return b;
    };
    Object.keys(STY).reverse().forEach(k => button(pad, STY[k][0], () => { P().style = k; apply(); T.State.save(); }, true).dataset.k = k);
    const box = document.createElement('div'); box.className = 'st-box'; wrap.append(box);
    qb = button(box, '', quest); mb = button(box, '', () => toast('Đánh và hạ quái để tăng thuần thục, mở chiêu mới'));
    button(box, 'Quay quả (500 đá)', () => { const s = S(); if (s.stones < 500) return toast('Không đủ linh thạch', 'rose'); s.stones -= 500; gain(); T.UI.updateHUD(); });
    button(box, 'Đổi quả', () => { const p = P(), own = Object.keys(p.fr); p.eq = own[(own.indexOf(p.eq) + 1) % own.length] || null; apply(); T.State.save(); });
    button(box, 'Lưu hồi sinh', () => { if (W.instance) return toast('Không lưu được trong bí cảnh'); P().sp[S().placeId] = [W.gx(), W.gz()]; T.State.save(); toast('Đã đặt bia hồi sinh tại đây', 'emerald'); });
  });
})();
