// v25: nhân vật tự tay làm thí nghiệm + chương bách khoa tương ứng
(() => {
  const T = window.TuTien, S3 = T && T.Scene3D; if (!S3) return;
  const $ = id => document.getElementById(id), f = (x, d = 2) => x.toFixed(d).replace('.', ','), jit = (v, p = .01) => v * (1 + (Math.random() * 2 - 1) * p);
  // [tên, biến, các mức, giả thuyết, cách làm, chứng minh, an toàn, kết quả(mức)]
  const E = {
    conlac: ['Con lắc đơn đo g', 'Dây dài (m)', [.25, .5, 1], 'Dây càng dài, chu kỳ càng lớn.', ['Treo vật nặng, đo L tới tâm vật.', 'Kéo lệch dưới 10° rồi thả, không đẩy.', 'Bấm giờ 10 chu kỳ rồi chia 10.'], 'Góc nhỏ: θ″ = −(g/L)θ, nên T = 2π√(L/g), suy ra g = 4π²L/T².', 'Buộc chặt vật nặng.',
      L => { const P = jit(2 * Math.PI * Math.sqrt(L / 9.81)); return `10T = ${f(10 * P)} s; g = ${f(4 * Math.PI ** 2 * L / P ** 2)} m/s²`; }],
    trung: ['Trứng nổi trong nước muối', 'Muối trong 200 ml (g)', [0, 10, 20, 30, 40], 'Đủ muối thì trứng tươi sẽ nổi.', ['Đong 200 ml nước vào cốc.', 'Cân muối, khuấy tan hết.', 'Thả nhẹ trứng bằng thìa.'], 'Lực đẩy F = ρVg. Vật nổi khi ρ nước lớn hơn ρ vật (trứng tươi khoảng 1,08 g/cm³).', 'Rửa tay sau khi cầm trứng sống.',
      m => { const r = .998 + .73 * m / (200 + m); return `ρ nước ≈ ${f(r, 3)} g/cm³: trứng ${r > 1.08 ? 'NỔI' : 'CHÌM'}`; }],
    khi: ['Giấm và muối nở thổi bóng', 'Muối nở (g)', [1, 2, 4], 'Nhiều muối nở hơn thì bóng to hơn khi giấm còn dư.', ['Rót 100 ml giấm 5% vào chai.', 'Cho muối nở vào bóng bay.', 'Chụp bóng lên miệng chai rồi dốc muối xuống.'], 'NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂. 1 mol NaHCO₃ (84 g) cho 1 mol CO₂ ≈ 24,5 L ở 25°C.', 'Đeo kính; không dùng chai thủy tinh đậy nút kín.',
      m => `Lý thuyết ${f(m / 84 * 24500, 0)} ml CO₂; thu được ≈ ${f(jit(m / 84 * 24500 * .9, .04), 0)} ml`],
    mau: ['Bắp cải tím chỉ thị pH', 'Chất thử (1 giấm, 2 nước, 3 muối nở, 4 xà phòng)', [1, 2, 3, 4], 'Màu nước bắp cải đổi theo độ axit, bazơ.', ['Ngâm bắp cải tím thái nhỏ trong nước nóng, lọc lấy nước.', 'Chia vào các cốc sạch.', 'Nhỏ từng chất thử, so màu.'], 'Anthocyanin đổi cấu trúc theo nồng độ H⁺ nên hấp thụ ánh sáng khác nhau.', 'Cẩn thận nước nóng; không nếm.',
      k => ['Giấm: đỏ hồng, pH khoảng 2 đến 3', 'Nước: tím, pH gần 7', 'Muối nở: xanh lam, pH khoảng 8', 'Xà phòng: xanh lục, pH khoảng 9 đến 10'][k - 1]],
    khucxa: ['Khúc xạ ánh sáng trong nước', 'Góc tới (độ)', [30, 45, 60], 'Tia sáng vào nước bị bẻ gần pháp tuyến.', ['Đặt bể nước trên giấy kẻ góc.', 'Rọi đèn hẹp vào mặt nước theo góc i.', 'Đánh dấu tia trong nước, đo r.'], 'Định luật Snell: sin i = n·sin r (nguyên lý Fermat: đường đi mất ít thời gian nhất).', 'Không chiếu laser vào mắt.',
      i => { const r = jit(Math.asin(Math.sin(i * Math.PI / 180) / 1.333) * 180 / Math.PI); return `r = ${f(r, 1)}°; n = ${f(Math.sin(i * Math.PI / 180) / Math.sin(r * Math.PI / 180), 3)}`; }],
    soi: ['Đun nước đến sôi', 'Lượng nước (g)', [100, 200, 400], 'Nước nhiều hơn cần lâu hơn, nhiệt độ sôi không đổi.', ['Cân nước, đo nhiệt độ đầu.', 'Đun bằng bếp 500 W, ghi nhiệt độ mỗi 30 giây.', 'Ghi đoạn nhiệt độ đứng yên khi sôi.'], 'Q = mcΔT với c = 4,186 J/(g·K). Khi sôi, nhiệt dùng để hóa hơi nên nhiệt độ không tăng.', 'Có người lớn nếu cần; quay quai nồi vào trong.',
      m => `25→100°C mất ≈ ${f(jit(m * 4.186 * 75 / (500 * .7), .04), 0)} s (bếp 500 W, hiệu suất 70%, mực nước biển)`]
  };
  const lab = () => { const d = T.State.data; return d.thinghiem || (d.thinghiem = {}); };
  const btn = (on, t) => `<button onclick="${on}" class="px-2 py-1 rounded-lg border border-amber-500/60 text-amber-200 text-xs" style="margin:3px">${t}</button>`;
  const info = k => { const e = E[k]; return `<p><b>Giả thuyết:</b> ${e[3]}</p><ol style="list-style:decimal;margin-left:18px">${e[4].map(x => `<li>${x}</li>`).join('')}</ol><p><b>Chứng minh:</b> ${e[5]}</p><p><b>An toàn:</b> ${e[6]}</p>`; };
  const picks = k => `<div><i>${E[k][1]}</i><br>${E[k][2].map(v => btn(`TuTien.TN.run('${k}',${v})`, 'Làm: ' + String(v).replace('.', ','))).join('')}</div>`;
  let cur = null, hud = null;

  function props(k, v) {
    const G = new THREE.Group();
    const M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .6 }, o));
    const add = (geo, mat, x = 0, y = 0, z = 0, p = G) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };
    const box = (w, h, d, c, x, y, z) => add(new THREE.BoxGeometry(w, h, d), M(c), x, y, z);
    const cyl = (r, h, mat, x, y, z) => add(new THREE.CylinderGeometry(r, r, h, 20), mat, x, y, z);
    const ball = (r, c, x, y, z, p) => add(new THREE.SphereGeometry(r, 16, 12), M(c), x, y, z, p);
    const glass = () => M(0xbfe8ff, { transparent: true, opacity: .28, depthWrite: false });
    box(1.1, .07, .6, 0x7c4a21, 0, .78, 0); [-.48, .48].forEach(x => box(.07, .76, .5, 0x5b3417, x, .39, 0));
    let step = () => {};
    if (k === 'conlac') {
      box(.04, .9, .04, 0x94a3b8, -.4, 1.26, 0); box(.45, .04, .04, 0x94a3b8, -.2, 1.71, 0);
      const p = new THREE.Group(), L = .22 + v * .55, P = 2 * Math.PI * Math.sqrt(v / 9.81); p.position.set(0, 1.7, 0); G.add(p);
      add(new THREE.CylinderGeometry(.006, .006, L, 6), M(0xffffff), 0, -L / 2, 0, p); ball(.06, 0xfacc15, 0, -L, 0, p);
      step = t => { p.rotation.z = .25 * Math.cos(2 * Math.PI * t / P); };
    } else if (k === 'trung') {
      cyl(.17, .4, glass(), 0, 1.02, 0); cyl(.16, .3, M(0x60a5fa, { transparent: true, opacity: .4, depthWrite: false }), 0, .97, 0);
      const egg = ball(.065, 0xfff1d6, 0, 1.3, 0); egg.scale.y = 1.3; const to = .998 + .73 * v / (200 + v) > 1.08 ? 1.11 : .9;
      step = (t, q) => { egg.position.y = q < .5 ? 1.35 : egg.position.y + (to - egg.position.y) * .04; };
    } else if (k === 'khi') {
      cyl(.11, .34, glass(), 0, .99, 0); cyl(.035, .1, glass(), 0, 1.21, 0); cyl(.1, .1, M(0xfde68a, { transparent: true, opacity: .7 }), 0, .87, 0);
      const b = ball(.1, 0xef4444, 0, 1.3, 0);
      step = (t, q) => { const s = .3 + Math.max(0, q - .35) * 1.55 * Math.cbrt(v); b.scale.setScalar(Math.min(s, .3 + Math.cbrt(v))); b.position.y = 1.26 + .1 * b.scale.y; };
    } else if (k === 'mau') {
      const liq = M(0x7c3aed), to = new THREE.Color([0xe11d74, 0x7c3aed, 0x2563eb, 0x16a34a][v - 1]);
      cyl(.14, .2, liq, 0, .92, 0); cyl(.15, .3, glass(), 0, .97, 0); const d = ball(.025, to.getHex(), 0, 1.3, 0);
      step = (t, q) => { d.visible = q > .3 && q < .7; d.position.y = 1.35 - (t * 1.6 % 1) * .3; if (q > .4) liq.color.lerp(to, .03); };
    } else if (k === 'khucxa') {
      box(.6, .3, .3, 0x38bdf8, 0, .96, 0).material = glass();
      const i = v * Math.PI / 180, r = Math.asin(Math.sin(i) / 1.333), c = new THREE.LineBasicMaterial({ color: 0xff2d2d });
      const pt = (x, y) => new THREE.Vector3(x, y, .16);
      const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([pt(-.4 * Math.sin(i), 1.11 + .4 * Math.cos(i)), pt(0, 1.11), pt(.3 * Math.tan(r), .81)]), c); G.add(ln);
      step = (t, q) => { ln.visible = q > .3; };
    } else {
      cyl(.13, .05, M(0x334155), 0, .84, 0); const fire = add(new THREE.ConeGeometry(.08, .14, 10), new THREE.MeshBasicMaterial({ color: 0xff8a1f }), 0, .93, 0);
      cyl(.17, .2, M(0x94a3b8, { metalness: .5, transparent: true, opacity: .75 }), 0, 1.11, 0);
      const bs = Array.from({ length: 10 }, (_, i) => ball(.022, 0xe0f2fe, Math.sin(i * 2.4) * .11, 1.2, Math.cos(i * 2.4) * .11));
      step = (t, q) => { fire.scale.y = 1 + Math.sin(t * 25) * .2; bs.forEach((b, i) => { b.visible = q > .55; b.position.y = 1.18 + ((t * .8 + i / 10) % 1) * .35; }); };
    }
    return { G, step };
  }

  function stop() {
    if (!cur) return;
    if (S3.parts) S3.parts.armR.rotation.z = .2;
    S3.scene.remove(cur.G); S3.disposeObject3D(cur.G); S3.theta = cur.th; S3.radius = cur.rad; S3.updateCameraPos(); cur = null;
    if (hud) { hud.remove(); hud = null; }
  }
  function say(html) {
    if (!hud) { hud = document.createElement('div'); hud.style.cssText = 'position:absolute;left:18px;right:60px;bottom:8px;z-index:15;background:rgba(5,8,25,.88);border:1px solid #b45309;border-radius:10px;padding:6px 8px;font-size:11px;color:#f1f5f9'; $('stage-wrap').appendChild(hud); }
    hud.innerHTML = html;
  }
  function run(k, v) {
    stop(); T.UI.closeModal();
    if (!S3.scene || !S3.charGroup) return T.UI.toast('Cảnh 3D chưa sẵn sàng.', 'amber');
    if (T.World && T.World.fly) return T.UI.toast('Hãy hạ kiếm xuống đất trước khi làm thí nghiệm.', 'amber');
    S3.target = null; S3.vx = S3.vz = 0;
    const a = S3.facing || 0, p = props(k, v);
    p.G.position.set(S3.pos.x + Math.sin(a) * .85, (T.World && T.World.lift) || 0, S3.pos.z + Math.cos(a) * .85); p.G.rotation.y = a; S3.scene.add(p.G);
    cur = { k, v, t: 0, i: -1, G: p.G, step: p.step, th: S3.theta, rad: S3.radius };
    S3.theta = a + .9; S3.radius = Math.min(S3.radius, 4.6); S3.updateCameraPos();
  }
  function done() {
    const c = cur, e = E[c.k], res = e[7](c.v), log = lab()[c.k] || (lab()[c.k] = []);
    log.push([c.v, res]); if (log.length > 8) log.shift(); T.State.markDirty(); c.done = true;
    say(`<b>${e[0]}</b>: ${res}<br>${btn('TuTien.TN.pick(\'' + c.k + '\')', 'Đổi biến, làm lại')}${btn('TuTien.TN.stop()', 'Dọn bàn')}`);
  }
  function tick(dt, t, P, g, moving) {
    if (!cur) return;
    if (moving || (T.World && T.World.fly)) return stop();
    cur.t += dt; const q = Math.min(1, cur.t / 9), n = Math.min(2, Math.floor(q * 3));
    cur.step(cur.t, q);
    if (!cur.done && n !== cur.i) { cur.i = n; say(`<b>${E[cur.k][0]}</b>, bước ${n + 1}/3: ${E[cur.k][4][n]}`); }
    if (P) {
      const busy = q < 1, w = Math.min(1, cur.t * 2);
      g.rotation.x = .16 * w; g.position.y -= .1 * w;
      P.armL.rotation.x = -(busy ? 1.15 + Math.sin(cur.t * 3) * .12 : .5) * w;
      P.armR.rotation.x = -(busy ? 1.2 + Math.cos(cur.t * 6) * .22 : 1.7 + Math.sin(cur.t * 2) * .1) * w;
      P.armR.rotation.z = .2 - (busy ? .25 + Math.sin(cur.t * 6) * .12 : 0) * w;
    }
    if (q >= 1 && !cur.done) done();
    if (!cur) return; if (cur.done && P) P.armR.rotation.z = .2;
  }
  const pick = k => { const l = lab()[k] || []; T.UI.openModal(E[k][0], info(k) + picks(k) + (l.length ? '<p><b>Sổ số liệu</b></p>' + l.map(x => `<div>${String(x[0]).replace('.', ',')}: ${x[1]}</div>`).join('') : ''), []); };
  const list = () => Object.keys(E).map(k => btn(`TuTien.TN.pick('${k}')`, E[k][0])).join('');
  T.TN = { run, stop, pick, tick, open: () => T.UI.openModal('Thí nghiệm tự tay làm', list(), []) };

  if (T.Lab && T.Lab.reg) T.Lab.reg('tn25', 'Nhân vật làm thí nghiệm', 'Thí Nghiệm Tự Tay', () => `<div>${list()}</div>`, {});
  if (T.Book && T.Book.live) {
    const old = T.Book.live;
    T.Book.live = () => old().concat([['Thí Nghiệm Tự Tay Làm', Object.keys(E).map(k => [E[k][0], info(k) + picks(k)])]]);
  }
  const bar = $('stage-controls');
  if (bar) { const b = document.createElement('button'); b.textContent = '試'; b.title = 'Làm thí nghiệm'; b.setAttribute('aria-label', 'Làm thí nghiệm'); b.className = 'han w-8 h-8 rounded-lg bg-black/60 border border-cyan-500/60 text-cyan-200 text-xs font-bold'; b.onclick = T.TN.open; bar.appendChild(b); }
})();
