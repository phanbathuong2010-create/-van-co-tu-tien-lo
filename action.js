/* Đánh trực tiếp trên bản đồ. PC: J đánh, Z X C V chiêu, Q lướt, Space nhảy đôi, Tab khóa */
(() => {
  const T = TuTien, W = T.World, Sc = T.Scene3D, S = () => T.State.data;
  // phím, tên, hệ số, % linh lực, hồi chiêu (giây), tầm, diện rộng, màu
  const SK = [['J','Đánh',1,0,.45,2.6,0,0xffffff], ['Z','Trảm',1.8,.08,3,5,0,0x38bdf8], ['X','Chấn',1.4,.12,6,4,1,0xf59e0b],
    ['C','Lôi',2.8,.16,9,11,0,0xa78bfa], ['V','Vạn Kiếm',3.4,.28,18,7,1,0xfde047]];
  const EXTRA = [['Q','Lướt'], [' ','Nhảy'], ['Tab','Khóa']];
  const cd = [0,0,0,0,0], btn = [], fx = [];
  const A = T.Action = { SK, cd };
  let lock = null, jy = 0, vy = 0, jumps = 0, dash = 0, dashCd = 0, info, mark;

  const alive = m => !m.dead && !(m.off > 0) && !m.gone;
  const dist = m => Math.hypot(m.x - Sc.pos.x, m.z - Sc.pos.z);
  const near = r => (W.mon || []).filter(m => alive(m) && dist(m) <= r).sort((a, b) => dist(a) - dist(b));
  const hp = m => m.hp ?? m.tpl.hp;

  const pop = (obj, text, color) => {
    const wrap = document.getElementById('stage-wrap');
    if (!wrap || !obj) return;
    const v = new THREE.Vector3(); obj.getWorldPosition(v); v.y += 1.4; v.project(Sc.camera);
    if (v.z > 1) return;
    const c = Sc.renderer.domElement.getBoundingClientRect(), w = wrap.getBoundingClientRect(), e = document.createElement('div');
    e.className = 'ac-dmg'; e.textContent = text; e.style.color = color;
    e.style.left = c.left - w.left + (v.x + 1) / 2 * c.width + Math.random() * 24 - 12 + 'px';
    e.style.top = c.top - w.top + (1 - v.y) / 2 * c.height + 'px';
    wrap.append(e); setTimeout(() => e.remove(), 800);
  };
  const burst = (x, z, r, color) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(.7, 1, 32), new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, .2, z); Sc.scene.add(m); fx.push({ m, r, a: 0 });
  };

  const kill = m => {
    const src = m.inst ? 'inst' : m.boss ? 'boss' : m.tide ? 'tide' : 'wander';
    m.off = m.tide || m.inst ? 1e9 : 45; m.dead = m.tide || m.inst; m.g.visible = false; m.hp = null;
    if (lock === m) lock = null;
    if (A.killed) A.killed(m);
    T.Combat.handleVictory({ enemy: { ...m.tpl, maxHp: m.tpl.hp }, isBoss: m.boss, src, dungeonId: m.dg.id, logs: [] }, S(), T.Stats.getDerived(), T.DATA);
    T.UI.toast(`Hạ ${m.tpl.name}!`, 'emerald');
  };

  A.kill = kill;
  const cast = i => {
    const [, , mult, cost, wait, range, area, color] = SK[i], s = S(), st = T.Stats.getDerived();
    if (cd[i] > 0 || W.fly || (A.can && !A.can(i))) return;
    const list = near(range), tg = lock && alive(lock) && dist(lock) <= range ? lock : list[0];
    const need = Math.round(st.maxMp * cost), god = s.custom.godMode;
    if (!tg) { if (i) T.UI.toast('Chưa có quái trong tầm', 'amber'); return; }
    if (!god && s.mp < need) return T.UI.toast('Không đủ linh lực', 'rose');
    cd[i] = wait; if (!god) s.mp -= need;
    Sc.facing = Math.atan2(tg.x - Sc.pos.x, tg.z - Sc.pos.z);
    if (i) burst(area ? Sc.pos.x : tg.x, area ? Sc.pos.z : tg.z, area ? range : 1.6, color);
    for (const m of area ? list : [tg]) { if (!alive(m)) continue;
      const crit = Math.random() < .12;
      const d = Math.max(1, Math.round(Math.max(st.atk * .2, st.atk - (m.tpl.def || 0) * .6) * mult * (A.boost ? A.boost(m) : 1) * T.Combat.bestiaryMult(m.tpl.name) * (crit ? 1.6 : 1) * (.9 + Math.random() * .2)));
      m.hp = hp(m) - d; m.stun = .25; if (A.hit) A.hit(m, d);
      pop(m.g, (crit ? 'Bạo ' : '') + d, crit ? '#fb923c' : '#fde047');
      if (m.hp <= 0) kill(m);
    }
    T.UI.updateHUD();
  };

  // Quái chạm người: cắn trên bản đồ thay vì mở màn đấu riêng
  W.encounter = function (m) {
    const p = Sc.pos, dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz) || .001, r = m.boss ? 1.4 : .85;
    m.x = p.x + dx / d * r; m.z = p.z + dz / d * r; m.g.position.set(m.x, 0, m.z); m.g.rotation.y = Math.atan2(-dx, -dz);
    const s = S();
    if (m.atkCd > 0 || s.custom.godMode) return;
    m.atkCd = m.boss ? 1.4 : 1.8;
    if (dash > 0 || jy > .6) return pop(Sc.charGroup, 'Né!', '#7dd3fc');
    const st = T.Stats.getDerived(), hit = Math.max(1, Math.round(Math.max(m.tpl.atk * .15, m.tpl.atk - st.def * .6)));
    s.hp -= hit; pop(Sc.charGroup, '-' + hit, '#f87171');
    if (s.hp <= 0) {
      s.hp = Math.max(16, Math.round(st.maxHp * .15)); W.mon.forEach(x => x.stun = 6); lock = null; if (A.died) A.died();
      T.UI.toast('Trọng thương! Mau rút lui.', 'rose'); T.State.save();
    }
    T.UI.updateHUD();
  };

  const press = k => {
    const i = SK.findIndex(x => x[0] === k);
    if (i >= 0) cast(i);
    else if (k === 'Q' && dashCd <= 0) { dash = .18; dashCd = 1; }
    else if (k === ' ' && jumps < 2 && !W.fly) { vy = 6; jumps++; }
    else if (k === 'Tab') { const l = near(14); lock = l[(l.indexOf(lock) + 1) % l.length] || null; }
  };

  const step = Sc.stepMove;
  Sc.stepMove = function (dt, t) {
    if (dash > 0) {
      dash -= dt; this.pos.x += Math.sin(this.facing || 0) * 16 * dt; this.pos.z += Math.cos(this.facing || 0) * 16 * dt;
      if (!W.fly) W.collide(this.pos);
    }
    const out = step.call(this, dt, t);
    if (jy > 0 || vy > 0) { vy -= 18 * dt; jy += vy * dt; if (jy <= 0) jy = vy = jumps = 0; }
    if (this.charGroup) this.charGroup.position.y += jy;
    return out;
  };

  const update = W.update;
  W.update = function (sc, dt, t) {
    update.call(this, sc, dt, t);
    dashCd -= dt;
    cd.forEach((v, i) => {
      cd[i] = Math.max(0, v - dt);
      if (btn[i]) { const txt = cd[i] > .5 ? Math.ceil(cd[i]) + 's' : SK[i][1]; if (btn[i].textContent !== txt) btn[i].textContent = txt; btn[i].style.opacity = cd[i] ? .5 : 1; }
    });
    for (const m of this.mon) if (m.atkCd > 0) m.atkCd -= dt;
    for (let i = fx.length; i--;) {
      const f = fx[i]; f.a += dt / .35; f.m.scale.setScalar(.3 + f.r * f.a); f.m.material.opacity = Math.max(0, 1 - f.a);
      if (f.a >= 1) { Sc.scene.remove(f.m); f.m.geometry.dispose(); f.m.material.dispose(); fx.splice(i, 1); }
    }
    if (lock && (!alive(lock) || dist(lock) > 16 || !this.mon.includes(lock))) lock = null;
    if (!mark) { mark = new THREE.Mesh(new THREE.RingGeometry(.6, .72, 24), new THREE.MeshBasicMaterial({ color: 0xff3355, side: THREE.DoubleSide })); mark.rotation.x = -Math.PI / 2; }
    mark.visible = !!lock; if (lock) { sc.scene.add(mark); mark.position.set(lock.x, .12, lock.z); }
    const tg = lock || near(11)[0];
    if (info) { info.hidden = !tg; if (tg) info.textContent = `${lock ? '◎ ' : ''}${tg.tpl.name}: ${Math.max(0, Math.round(hp(tg)))}/${tg.tpl.hp}`; }
  };

  addEventListener('load', () => {
    const wrap = document.getElementById('stage-wrap');
    if (!wrap) return;
    const css = document.createElement('style');
    css.textContent = `.ac-pad{position:absolute;right:6px;bottom:64px;z-index:7;display:grid;grid-template-columns:repeat(4,44px);gap:5px;touch-action:none}
.ac-pad button{height:44px;border-radius:50%;background:#0b1030cc;border:1px solid #fbbf24;color:#fde68a;font-size:10px;user-select:none}
.ac-info{position:absolute;left:50%;top:8px;transform:translateX(-50%);z-index:6;padding:3px 10px;border-radius:8px;background:#000a;color:#fecaca;font-size:12px;white-space:nowrap;pointer-events:none}
.ac-info[hidden]{display:none}
.ac-dmg{position:absolute;z-index:8;pointer-events:none;font:bold 16px sans-serif;text-shadow:0 1px 3px #000;animation:acUp .8s forwards}
@keyframes acUp{to{transform:translateY(-36px);opacity:0}}`;
    document.head.append(css);
    const pad = document.createElement('div'); pad.className = 'ac-pad';
    info = document.createElement('div'); info.className = 'ac-info'; info.hidden = true;
    [...EXTRA, ['',''], ...SK.slice(1), SK[0]].forEach(([k, name]) => {
      const b = document.createElement('button'); b.textContent = name; pad.append(b);
      if (!k) { b.style.visibility = 'hidden'; return; }
      const i = SK.findIndex(x => x[0] === k); if (i >= 0) btn[i] = b;
      b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); press(k); };
    });
    wrap.append(pad, info);
    addEventListener('keydown', e => {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.repeat) return;
      const k = e.key.length === 1 ? e.key.toUpperCase() : e.key;
      if (SK.some(x => x[0] === k) || EXTRA.some(x => x[0] === k)) { e.preventDefault(); press(k); }
    });
  });
})();
