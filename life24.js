/* v24: cơ thể và đời sống chân thực hơn (bổ sung cho life20.js).
   - Y phục có độ ấm theo đơn vị clo, quần áo ướt mất khoảng nửa khả năng giữ ấm, mưa làm ướt, nắng và lửa làm khô.
   - Nhiệt độ cảm giác (gió lạnh, chỉ số nóng), chỉ số UV và cháy nắng, vệ sinh, cảm lạnh, đau bụng do nước bẩn.
   - Giấc ngủ có chất lượng theo giờ, nhiệt độ và mức mệt; chợp mắt 10, 20, 60 phút (quán tính giấc ngủ).
   - Lửa trại, trà gừng, nước bù điện giải. NPC đi ngủ và tiệm đóng cửa ban đêm. Bướm, chim, dơi theo giờ.
   - Canh giờ và pha trăng của game nay theo bầu trời trong game (có nút đổi về đồng hồ máy).
   Lỗi ở lớp này tự tắt phần hiệu ứng, không làm hỏng game. Độ chân thực chỉnh được: Chỉ xem, Nhẹ, Chuẩn. */
(function () {
  'use strict';
  const T = window.TuTien, V = window.THREE;
  if (!T || !T.Life || !T.Main || !T.State || !T.Sky || !T.UI) return;
  const Lf = T.Life, Sky = T.Sky, W = T.World, F = T.Fx4D, UI = T.UI, R = Math.random;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), pad = n => String(Math.floor(n)).padStart(2, '0');
  const fmt = h => { h = (h % 24 + 24) % 24; return pad(h) + ':' + pad(h % 1 * 60); };
  const esc = s => UI.escapeHtml ? UI.escapeHtml(String(s ?? '')) : String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const S = () => T.State.data, $ = id => document.getElementById(id), f1 = (x, n = 1) => Number(x).toFixed(n).replace('.', ',');
  let dead = false;

  // ---------- Dữ liệu y phục (clo: 1 clo = 0,155 m²·K/W; ISO 9920) ----------
  const BODY = [
    { id: 'dao', name: 'Đạo Bào', clo: .9, price: 0, d: 'Mặc thường ngày, hợp khí hậu mát.' }, { id: 'gai', name: 'Áo Vải Gai', clo: .5, price: 0, d: 'Thoáng, hợp trời nóng.' },
    { id: 'lua', name: 'Áo Lụa Mỏng', clo: .3, price: 20, d: 'Rất mát, dễ lạnh khi có gió.' }, { id: 'bong', name: 'Áo Bông Chần', clo: 1.6, price: 45, d: 'Ấm vừa, hợp trời se lạnh.' },
    { id: 'long', name: 'Áo Lông Cừu Dày', clo: 2.4, price: 130, d: 'Ấm, hợp núi cao và mùa đông.' }, { id: 'ho', name: 'Áo Choàng Lông Hồ', clo: 3.3, price: 320, d: 'Cực ấm, chịu được giá rét vùng cực.' }];
  const CAPE = [{ id: 'none', name: 'Không', clo: 0, rain: 0, price: 0 }, { id: 'toi', name: 'Áo Tơi Lá Cọ', clo: .2, rain: .85, price: 25, d: 'Chắn mưa, thoáng khí.' }];
  const HAT = [{ id: 'none', name: 'Không', clo: 0, uv: 0, rain: 0, price: 0 }, { id: 'non', name: 'Nón Lá', clo: 0, uv: .7, rain: .3, price: 8, d: 'Che nắng, chắn mưa nhẹ.' }, { id: 'len', name: 'Mũ Len', clo: .12, uv: 0, rain: 0, price: 12, d: 'Giữ ấm đầu và tai.' }];
  const SLOT = { body: BODY, cape: CAPE, hat: HAT }, SLN = { body: 'Áo', cape: 'Áo mưa', hat: 'Nón, mũ' };
  const OPEN = { merchant: [6, 21, 'Thương Nhân Du Hành'], elder: [5, 22, 'Trưởng Lão Thủ Hộ'] };
  const find = (a, id) => a.find(x => x.id === id) || a[0];

  const Body = T.Body = { Tf: null, xpMul: 1, actMul: 1, foodMul: 1, waterMul: 1, restMul: 1, dev: 0, broken: false, BODY, CAPE, HAT, OPEN, SLOT };
  const lf2 = () => {
    const L = Lf.lf(); if (!L) return null;
    L.own = L.own || { dao: 1, gai: 1 }; L.own.none = 1; L.wear = L.wear || { body: 'dao', cape: 'none', hat: 'none' };
    L.wet = L.wet ?? 0; L.clean = L.clean ?? 85; L.risk = L.risk ?? 0; if (L.ill === undefined) L.ill = null; L.real = L.real ?? 2; L.clock = L.clock || 'sky';
    L.fireUntil = L.fireUntil || 0; L.teaUntil = L.teaUntil || 0; L.sun = L.sun ?? 0; L.burn = L.burn || 0; L.knock = L.knock || 0; L.groggy = L.groggy || 0; L.slog = L.slog || [];
    return L;
  };
  Body.lf = lf2;
  Body.wear = w => { const L = lf2(); w = w || L.wear; const b = find(BODY, w.body), c = find(CAPE, w.cape), h = find(HAT, w.hat); return { clo: b.clo + c.clo + h.clo, rain: 1 - (1 - c.rain) * (1 - h.rain), uv: h.uv, b, c, h }; };
  // nhiệt độ môi trường thoải mái (°C) khi ngồi nghỉ ở clo và mức vận động (MET) cho trước; xấp xỉ tuyến tính theo thực nghiệm Fanger/ISO 7730
  Body.comfort = (clo, met) => 29 - 8 * clo - 2.2 * (met - 1) * (1 + clo / 2);
  Body.dryLoss = w => 1 - .55 * w / 100;

  // ---------- Mô hình mỗi giây ----------
  const MODES = [1, 4, 1 / 60, 0]; // phút game trôi mỗi giây thực theo chế độ Ngày đêm
  const activity = (fight, moving, s) => fight ? 3 : s.isMeditating ? .9 : (W && W.fly) ? 1.3 : moving ? 2.3 : 1.1;
  let fireG = null;
  function endFire(msg) { const L = lf2(); L.fireUntil = 0; L.fm = 0; killFire(); if (msg) UI.toast(msg, 'amber'); }
  function killFire() { if (!fireG) return; try { if (fireG.g.parent) fireG.g.parent.remove(fireG.g); } catch (_) {} fireG = null; }
  function mkFire() {
    const S3 = T.Scene3D; if (!V || !S3 || !S3.scene || !S3.pos) return; killFire();
    const g = new V.Group(), M = (c, o) => new V.MeshBasicMaterial(Object.assign({ color: c, transparent: true, opacity: .88 }, o));
    const c1 = new V.Mesh(new V.ConeGeometry(.22, .7, 7), M(0xf97316)), c2 = new V.Mesh(new V.ConeGeometry(.14, .5, 7), M(0xfbbf24)), c3 = new V.Mesh(new V.ConeGeometry(.08, .32, 6), M(0xfef08a));
    c1.position.y = .38; c2.position.y = .3; c3.position.y = .22; g.add(c1, c2, c3);
    const ring = new V.Mesh(new V.TorusGeometry(.34, .08, 5, 9), new V.MeshLambertMaterial({ color: 0x57534e })); ring.rotation.x = Math.PI / 2; ring.position.y = .06; g.add(ring);
    // vòng sáng phẳng thay cho đèn điểm: thêm đèn mới làm Three.js biên dịch lại mọi vật liệu, gây giật trên máy yếu
    const light = new V.Mesh(new V.CircleGeometry(2.4, 20), new V.MeshBasicMaterial({ color: 0xff8a3c, transparent: true, opacity: .2, blending: V.AdditiveBlending, depthWrite: false })); light.rotation.x = -Math.PI / 2; light.position.y = .04; g.add(light);
    g.position.set(S3.pos.x + 1.1, .02, S3.pos.z + .4); g.userData.noShadow = true; S3.scene.add(g); fireG = { g, c: [c1, c2, c3], light };
  }
  function chirp() { // vài tiếng chim ngắn (WebAudio, rất nhỏ)
    const ctx = T.Audio && T.Audio.ensure && T.Audio.ensure(); if (!ctx || T.State.muted) return;
    const n = 2 + (R() * 3 | 0), f0 = 2200 + R() * 2200;
    for (let i = 0; i < n; i++) { const t0 = ctx.currentTime + i * .13, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f0 * (1.25 + R() * .4), t0 + .07); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.012, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + .09); o.connect(g); g.connect(ctx.destination); o.start(t0); o.stop(t0 + .1); }
  }
  const log = (m, t) => T.State.addLog(m, t || 'good');

  Body.step = function (L0, s, C) {
    const L = lf2(), lvl = L.real, god = !!(s.custom && s.custom.godMode), tc = Lf.tcOf(s), now = Date.now(), k = god ? 0 : [0, .5, 1][lvl];
    const bt = T.State.activeBattle, fight = !!(bt && !bt.finished), S3 = T.Scene3D, moving = !!S3 && S3.idle < .25 && !(W && W.fly), sh = !!(W && W.instance), out = Body.wear();
    const RH = C.RH ?? 60, AT0 = C.AT ?? C.T, uv0 = C.uvi ?? 0;
    // lửa trại: chỉ sưởi khi ngồi lại; đi xa quá vài giây thì bỏ lại đống lửa
    if (L.fireUntil && L.fireUntil <= now) endFire('Đống lửa đã tàn.');
    if (L.fireUntil > now) { if (moving) { L.fm = (L.fm || 0) + 1; if (L.fm >= 3) endFire('Bạn rời đi, đống lửa được bỏ lại phía sau.'); } else { L.fm = 0; if (!fireG && !sh) mkFire(); } }
    const warm = L.fireUntil > now && !!S3 && S3.idle > .8;
    // ướt và khô: mưa làm ướt (áo tơi, nón lá chắn bớt), nắng, gió khô và lửa làm khô
    const rainy = !sh && (C.kind === 'rain' || C.kind === 'storm' || C.kind === 'snow');
    if (rainy) L.wet = clamp(L.wet + ({ rain: 1.1, storm: 1.8, snow: .5 }[C.kind]) * (1 - out.rain), 0, 100);
    else L.wet = clamp(L.wet - (.45 + .6 * clamp(Sky.e / .4, 0, 1) + (sh ? .25 : 0) + (warm ? 2.5 : 0)) * (1.25 - RH / 200), 0, 100);
    // nhiệt độ cảm giác sau khi mặc áo, vận động, sưởi
    const AT = sh ? 14 + .3 * (AT0 - 14) : AT0, clo = out.clo * Body.dryLoss(L.wet), met = activity(fight, moving, s);
    const bonus = (warm ? 8 : 0) + (L.teaUntil > now ? 2 : 0) + (!sh && Sky.e > .3 && (C.kind === 'clear' || C.kind === 'petal') ? 1.5 : 0);
    const hoThe = tc === 1 ? 1 : tc <= .05 ? .15 : .5; // từ Trúc Cơ có hộ thể khí tự điều hòa thân nhiệt
    const dev = (AT + bonus - Body.comfort(clo, met)) * hoThe; Body.dev = dev;
    Body.Tf = k === 0 ? null : 22 + k * (dev >= 0 ? dev : dev * .75);
    // tia UV và cháy nắng (da sáng đời thật bỏng sau khoảng 200/UVI phút; game nới ngưỡng ×3 để không gây khó chịu)
    const uvE = sh ? 0 : uv0 * (1 - out.uv), gmin = MODES[Sky.st.mode] || 0; Body.uvE = uvE;
    if (uvE >= 3) L.sun += uvE * gmin; else L.sun = Math.max(0, L.sun - (Sky.e < 0 ? 5 : .3));
    if (k > 0 && L.sun >= 600 && L.burn < now) { L.burn = now + 300000; L.sun = 0; UI.toast('Nắng gắt làm da bị cháy nắng. Hãy đội nón, tránh nắng giữa trưa.', 'amber'); log('Bị cháy nắng vì ở ngoài nắng gắt không che chắn.', 'bad'); }
    // vệ sinh
    if (!god) L.clean = clamp(L.clean - (.025 + (moving ? .02 : 0) + (fight ? .08 : 0) + (L.wet > 50 ? .01 : 0)), 0, 100);
    // bệnh vặt: chỉ người phàm (trước Trúc Cơ) và chế độ Chuẩn
    if (lvl >= 2 && !god && tc === 1) {
      let r = 0; if (dev < -8 && L.wet > 30) r += .9; else if (dev < -12) r += .35;
      if (L.rest < 25) r += .2; if (L.food < 20) r += .08; if (L.clean < 25) r += .15;
      L.risk = clamp(L.risk + r - .12 - (s.isMeditating ? .1 : 0), 0, 100);
      if (!L.ill && L.risk >= 100) { L.ill = { k: 'cam', left: 150 }; L.risk = 35; UI.toast('Hắt hơi, sổ mũi: bạn bị cảm lạnh. Nghỉ ngơi, giữ ấm, uống nước ấm.', 'amber'); log('Bị cảm lạnh sau khi chịu lạnh, ẩm, thiếu nghỉ.', 'bad'); }
    } else if (tc < 1) { L.risk = 0; if (L.ill) { L.ill = null; log('Thân thể thoát phàm, bệnh vặt tan hết.'); } }
    if (L.ill) { L.ill.left -= 1 + (s.isMeditating ? 1 : 0) + (warm ? .5 : 0) + (L.rest > 70 ? .3 : 0); if (L.ill.left <= 0) { UI.toast(L.ill.k === 'cam' ? 'Cảm lạnh đã khỏi.' : 'Bụng đã êm trở lại.', 'emerald'); log('Khỏi bệnh.'); L.ill = null; } }
    // hệ số tác động (nhân với mức chân thực: Nhẹ giảm một nửa, Chỉ xem bằng 0)
    const sc = m => 1 + (m - 1) * k, ill = L.ill;
    Body.waterMul = sc((uvE >= 8 ? 1.2 : 1) * (ill && ill.k === 'bung' ? 1.8 : 1) * (L.burn > now ? 1.1 : 1)); Body.foodMul = sc(ill ? 1.05 : 1);
    Body.restMul = sc((ill ? 1.25 : 1) * (1 + .3 * clamp((Math.abs(dev) - 10) / 15, 0, 1))); Body.actMul = (moving ? 1.3 : 1) * (W && W.fly ? 1.1 : 1);
    let xm = 1; if (ill) xm *= ill.k === 'cam' ? .85 : .9; if (L.clean < 25) xm *= .97; if (L.burn > now) xm *= .95; if (L.groggy > now) xm *= .9; if (L.wet > 70 && dev < -6) xm *= .95;
    Body.xpMul = k === 0 ? 1 : clamp(1 - (1 - xm) * k, .6, 1);
    if (k === 0) Body.actMul = 1;
    if (moving) { L.walkS = (L.walkS || 0) + 1; if (L.walkS >= 60) { L.walkS -= 60; if (T.Lab && T.Lab.ev) T.Lab.ev('walk', 1); } }
    // tiếng chim ban ngày, nhiều nhất lúc bình minh
    if (L.snd && !sh && !(W && W._alt > .005) && C.kind !== 'rain' && C.kind !== 'storm' && C.kind !== 'snow') { const dawn = Sky.loc >= 4.5 && Sky.loc < 8.5, p = dawn ? .26 : Sky.e > .1 ? .06 : Sky.e > -.05 ? .1 : 0; if (R() < p) chirp(); }
    // NPC ngủ hoặc thức
    if ((Body._n = (Body._n || 0) + 1) % 2 === 0) { try { npcPose(); } catch (e) { console.warn('v24 npc', e); } }
  };
  Body.endFire = endFire; Body.debug = () => ({ animals: !!an, fire: !!fireG, butterflies: an ? an.pts.visible : null, birds: an ? an.mesh.visible : null });
  Body.status = L => {
    const now = Date.now(); if (L.ill) return L.ill.k === 'cam' ? 'cảm lạnh' : 'đau bụng'; if (L.burn > now) return 'cháy nắng';
    if (Body.xpMul === 1 && Body.Tf == null) return ''; const d = Body.dev; return d < -18 ? 'rét buốt' : d < -10 ? 'lạnh' : d > 12 ? 'nóng bức' : d > 8 ? 'nóng' : L.wet > 60 ? 'ướt' : '';
  };

  // ---------- Hành động ----------
  const pay = n => { const s = S(); if (s.custom && s.custom.godMode) return true; if ((s.stones || 0) < n) { UI.toast('Không đủ linh thạch (cần ' + n + ').', 'amber'); return false; } s.stones -= n; return true; };
  const done = () => { T.State.markDirty(); if (UI.updateHUD) UI.updateHUD(); Body.refresh(); };
  const fightNow = () => { const bt = T.State.activeBattle; return !!(bt && !bt.finished); };
  Body.snapshot = () => { const C = Lf.clim(), L = lf2(); return { C, L, dev: Body.dev, Tf: Body.Tf, out: Body.wear(), uvE: Body.uvE ?? C.uvi, fire: L.fireUntil > Date.now() }; };
  Body.setWear = (slot, id) => {
    const L = lf2(), it = find(SLOT[slot], id); if (!it || !SLOT[slot].includes(it)) return;
    if (!L.own[id]) { if (!pay(it.price)) return; L.own[id] = 1; UI.toast('Đã mua ' + it.name + '.', 'emerald'); }
    L.wear[slot] = id; T.State.markDirty(); done();
  };
  const ACT = {
    fruit: () => { if (!pay(1)) return; const L = Lf.lf(); L.food = clamp(L.food + 25, 0, 100); L.water = clamp(L.water + 10, 0, 100); done(); },
    wild: () => { const L = lf2(), s = S(); L.water = clamp(L.water + 70, 0, 100); const bad = R() < .12 && Lf.tcOf(s) === 1 && L.real >= 2 && !(s.custom && s.custom.godMode); if (bad) { L.ill = { k: 'bung', left: 120 }; UI.toast('Nước suối chưa đun có mầm bệnh: bạn bị đau bụng.', 'rose'); log('Uống nước suối chưa đun, bị đau bụng.', 'bad'); } else UI.toast('Nước suối trong và mát (lần này may mắn).', 'sky'); done(); },
    tea: () => { if (!pay(1)) return; const L = lf2(); L.water = clamp(L.water + 20, 0, 100); L.teaUntil = Date.now() + 90000; if (L.ill) { if (L.ill.k === 'cam') L.ill.left -= 30; else L.ill.left *= .5; } UI.toast('Trà gừng nóng: ấm bụng, dễ chịu.', 'emerald'); done(); },
    ors: () => { if (!pay(1)) return; const L = lf2(); L.water = clamp(L.water + 40, 0, 100); if (L.ill && L.ill.k === 'bung') { L.ill = null; UI.toast('Nước bù điện giải: bụng êm lại.', 'emerald'); } else UI.toast('Đã uống nước muối đường (1 lít nước, 6 thìa cà phê đường, nửa thìa muối).', 'sky'); done(); },
    bath: () => { if (fightNow()) return UI.toast('Đang chiến đấu.', 'amber'); const L = lf2(), C = Lf.clim(); L.clean = 100; L.wet = Math.max(L.wet, 40); if ((C.AT ?? C.T) < 15 && L.fireUntil < Date.now()) { L.risk = clamp(L.risk + 15, 0, 100); UI.toast('Tắm xong, người sạch sẽ nhưng hơi lạnh. Nên sưởi ấm.', 'amber'); } else UI.toast('Tắm xong, người nhẹ nhõm.', 'emerald'); done(); },
    fire: () => Body.fire(),
    nap10: () => Body.nap(10), nap20: () => Body.nap(20), nap60: () => Body.nap(60), sleep: () => Body.sleep(8),
    real: () => { const L = lf2(); L.real = (L.real + 1) % 3; done(); }, clock: () => { const L = lf2(); L.clock = L.clock === 'sky' ? 'device' : 'sky'; done(); }
  };
  Body.do = a => { if (ACT[a]) ACT[a](); };
  Body.fire = () => {
    const L = lf2(), C = Lf.clim(), S3 = T.Scene3D, sh = !!(W && W.instance);
    if (L.fireUntil > Date.now()) return UI.toast('Lửa đang cháy. Ngồi lại gần để sưởi.', 'amber');
    if (fightNow()) return UI.toast('Đang chiến đấu.', 'amber'); if (W && W.fly) return UI.toast('Hạ xuống đất mới nhóm lửa được.', 'amber');
    if (!sh && (C.kind === 'rain' || C.kind === 'storm' || C.kind === 'snow')) return UI.toast('Củi ướt, không nhóm được lửa ngoài mưa. Vào hang hoặc chờ tạnh.', 'amber');
    if (!pay(1)) return; L.fireUntil = Date.now() + 180000; L.fm = 0; if (S3 && S3.idle < .25) UI.toast('Đã nhóm lửa. Hãy đứng yên ngồi sưởi, đi xa là lửa bị bỏ lại.', 'amber'); else UI.toast('Đã nhóm lửa trại (3 phút). Ngồi sưởi để ấm và hong khô áo.', 'emerald'); mkFire(); done();
  };
  const fadeEl = () => { let f = $('v24-fade'); if (!f) { f = document.createElement('div'); f.id = 'v24-fade'; f.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;background:#000;opacity:0;transition:opacity .8s;pointer-events:none;z-index:99999'; document.body.appendChild(f); } return f; };
  // chất lượng giấc ngủ: lệch nhịp sinh học (ban ngày) nông hơn, quá lạnh hoặc nóng khó ngủ, giông ồn; càng mệt càng ngủ sâu
  Body.sleepQ = (startH, dev, kind) => { const circ = (startH >= 20 || startH < 3) ? 1 : (startH < 6 || startH >= 18) ? .85 : .65, therm = dev < -12 ? .45 : dev < -7 ? .7 : dev > 10 ? .6 : dev > 6 ? .8 : 1; return clamp(circ * therm * (kind === 'storm' ? .85 : 1), .25, 1); };
  Body.sleep = (hours, quiet) => {
    hours = clamp(+hours || 8, .25, 12); const s = S(), L = lf2(), C = Lf.clim();
    if (Sky.st.mode === 2) return UI.toast('Đang ở giờ Thực. Đổi nút Ngày đêm sang Nhanh để ngủ qua đêm.', 'amber');
    if (fightNow()) return UI.toast('Đang chiến đấu, không ngủ được.', 'amber');
    const startH = Sky.loc, q = Body.sleepQ(startH, Body.dev, C.kind), need = (100 - L.rest) / 100, f = fadeEl(); f.style.opacity = 1;
    setTimeout(() => {
      Sky.st.utc += hours; const st = T.Stats.getDerived(), r = hours / 8, gain = clamp(85 * r * q * (.45 + .55 * need), 0, 100 - L.rest);
      L.rest = clamp(L.rest + gain, 0, 100); L.food = clamp(L.food - 14 * r, 0, 100); L.water = clamp(L.water - 18 * r, 0, 100); L.clean = clamp(L.clean - 3 * r, 0, 100); L.wet = clamp(L.wet - 60 * r, 0, 100);
      s.hp = Math.min(st.maxHp, s.hp + st.maxHp * .3 * r * q); if (L.ill) L.ill.left -= 50 * r; if (Body.dev < -8 && L.fireUntil < Date.now() && L.real >= 2) L.risk = clamp(L.risk + 10 * r, 0, 100);
      const d = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5); L.slog.push([d, +hours.toFixed(2), Math.round(q * 100), +startH.toFixed(2)]); if (L.slog.length > 30) L.slog.shift();
      if (T.Lab && T.Lab.ev) { if (hours >= 6) T.Lab.ev('sleep', 1); T.Lab.ev('sleeph', hours); }
      log('Ngủ ' + f1(hours, 0) + ' giờ, chất lượng ' + Math.round(q * 100) + '%' + (q < .7 ? ' (giấc nông vì ' + (startH > 6 && startH < 18 ? 'ngủ ban ngày' : 'khó ngủ') + ')' : '') + '.');
      if (!quiet) UI.toast('Ngủ ' + f1(hours, 0) + ' giờ, chất lượng ' + Math.round(q * 100) + '%.', q < .7 ? 'amber' : 'emerald'); T.State.markDirty(); done();
    }, 900);
    setTimeout(() => { f.style.opacity = 0; }, 1500);
  };
  Body.sleepUntil = h => { const d = ((h - Sky.loc) % 24 + 24) % 24; Body.sleep(clamp(d < .25 ? d + 24 : d, .25, 12)); };
  Body.skipTo = h => { if (Sky.st.mode === 2) return UI.toast('Đang ở giờ Thực: không tua được.', 'amber'); const d = ((h - Sky.loc) % 24 + 24) % 24; Sky.st.utc += d; UI.toast('Đã tua đến ' + fmt(h) + ' giờ mặt trời.', 'emerald'); };
  Body.nap = min => {
    const s = S(), L = lf2(); if (Sky.st.mode === 2) return UI.toast('Đang ở giờ Thực: không tua được.', 'amber'); if (fightNow()) return UI.toast('Đang chiến đấu.', 'amber');
    const sleepy = L.rest < 85, base = { 10: 10, 20: 18, 60: 35 }[min] || 18, gain = sleepy ? base : base * .3;
    Sky.st.utc += min / 60; L.rest = clamp(L.rest + gain, 0, 100); if (min >= 60) L.groggy = Date.now() + 45000; if (L.ill) L.ill.left -= min / 2;
    if (T.Lab && T.Lab.ev) T.Lab.ev('nap', 1); log('Chợp mắt ' + min + ' phút.');
    UI.toast(sleepy ? (min >= 60 ? 'Ngủ trưa một giờ, tỉnh dậy hơi choáng (quán tính giấc ngủ).' : 'Chợp mắt ' + min + ' phút, tỉnh táo hơn.') : 'Chưa buồn ngủ, chỉ nhắm mắt nghỉ chút.', 'emerald'); done();
  };

  // ---------- Bảng Sinh Hoạt ----------
  const bar = (n, v, c, extra) => `<div class="text-[11px] text-slate-300" style="display:flex;align-items:center;gap:8px;margin:3px 0"><span style="width:42px">${n}</span><div style="flex:1;height:7px;background:#1e293b;border-radius:4px;overflow:hidden"><div style="width:${clamp(v, 0, 100)}%;height:100%;background:${c}"></div></div><b style="width:${extra ? 64 : 26}px;text-align:right">${extra || Math.round(v)}</b></div>`;
  const btn = (a, t, x) => `<button data-bd="${a}" ${x || ''} style="padding:5px 9px;border:1px solid #475569;border-radius:7px;font-size:12px;margin:2px">${t}</button>`;
  const LBL = { clear: 'Quang đãng', cloud: 'Có mây', petal: 'Gió nhẹ, hoa bay', rain: 'Mưa', storm: 'Mưa giông', snow: 'Tuyết' }, WD = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const uvName = u => u < 3 ? 'thấp' : u < 6 ? 'trung bình' : u < 8 ? 'cao' : u < 11 ? 'rất cao' : 'cực cao';
  const feel = d => d < -18 ? ['Rét buốt', '#93c5fd'] : d < -10 ? ['Lạnh', '#7dd3fc'] : d < -4 ? ['Hơi lạnh', '#a5f3fc'] : d <= 5 ? ['Dễ chịu', '#6ee7b7'] : d <= 10 ? ['Nóng', '#fcd34d'] : ['Nóng bức', '#fca5a5'];
  const LV = ['Chỉ xem (không ảnh hưởng)', 'Nhẹ (một nửa)', 'Chuẩn'];
  function html() {
    const L = lf2(), s = S(), C = Lf.clim(), d = Lf.today(), [ld, lm] = Lf.lunar(d), fs = Lf.fest(d), { m, tc } = Lf.mulOf(L, s), age = Sky.age || 0, ph = ['Trăng non', 'Trăng lưỡi liềm đầu tháng', 'Trăng bán nguyệt đầu tháng', 'Trăng khuyết đầu tháng', 'Trăng tròn', 'Trăng khuyết cuối tháng', 'Trăng bán nguyệt cuối tháng', 'Trăng lưỡi liềm cuối tháng'][Math.round(age / 29.530588 * 8) % 8];
    const lat = Sky.lat || 0, lon = Sky.lon || 0, on = v => v ? 'bật' : 'tắt', now = Date.now(), fe = feel(Body.dev), out = Body.wear(), ill = L.ill;
    const wearRow = slot => SLOT[slot].map(it => { const own = L.own[it.id], cur = L.wear[slot] === it.id; return `<button data-bd="wear" data-slot="${slot}" data-id="${it.id}" title="${esc(it.d || '')}" style="padding:4px 7px;margin:2px;border-radius:7px;font-size:11px;border:1px solid ${cur ? '#f59e0b' : '#475569'};${cur ? 'color:#fcd34d' : ''}">${esc(it.name)}${slot === 'body' || it.clo ? ' · ' + f1(it.clo, it.clo * 10 % 1 ? 2 : 1) + ' clo' : ''}${own || !it.price ? '' : ' · ' + it.price + ' đá'}</button>`; }).join('');
    return `<div id="lf-root" class="text-xs text-slate-300 space-y-2">
      <div><b class="text-amber-300">${WD[d.getUTCDay()]} ${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}</b> · ${fmt(Sky.loc)} giờ mặt trời tại chỗ · ${Lf.season()}<br>Âm lịch (ước tính): ngày ${ld} tháng ${lm}${fs ? ' · <b class="text-emerald-300">' + fs[1] + '</b>' : ''} · Giờ ${esc(T.Time.getCanhGio().name.replace('Giờ ', ''))}</div>
      <div>Mặt trời mọc / lặn: ${Lf.sunTimes()}<br>${ph}, sáng ${Math.round((1 - Math.cos(age / 29.530588 * 2 * Math.PI)) / 2 * 100)}% · Vĩ ${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'B' : 'N'}, kinh ${Math.abs(lon).toFixed(1)}°${lon >= 0 ? 'Đ' : 'T'}</div>
      <div style="border:1px solid #1e293b;border-radius:8px;padding:6px"><b>${LBL[C.kind]}</b>, <b>${f1(C.T)}°C</b>${C.AT != null && Math.abs(C.AT - C.T) >= 1 ? `, cảm giác như <b class="text-amber-300">${f1(C.AT)}°C</b> (${C.T <= 10 ? 'gió lạnh' : 'chỉ số nóng'})` : ''}<br>Ẩm ${Math.round(C.RH ?? 0)}% · Điểm sương ${f1(C.Td ?? 0)}°C · Gió ${Math.round(C.wind ?? 0)} km/h · Khí áp ${f1(C.P ?? 101.3)} kPa<br>Chỉ số UV <b>${f1(C.uvi ?? 0)}</b> (${uvName(C.uvi ?? 0)})${Body.uvE != null && out.uv ? ', sau khi che nắng ' + f1(Body.uvE) : ''}</div>
      <div>${bar('Đói', L.food, '#f59e0b')}${bar('Khát', L.water, '#38bdf8')}${bar('Mệt', L.rest, '#a78bfa')}${bar('Sạch', L.clean, '#34d399')}${bar('Ướt', L.wet, '#60a5fa')}${bar('Thân nhiệt', clamp(50 + Body.dev * 2.2, 0, 100), fe[1], fe[0])}</div>
      <div class="text-[11px]">${ill ? `<span class="text-rose-300">Đang ${ill.k === 'cam' ? 'cảm lạnh' : 'đau bụng'} (còn khoảng ${Math.ceil(ill.left)} giây, nghỉ ngơi hoặc ngủ giúp khỏi nhanh hơn).</span> ` : ''}${L.burn > now ? '<span class="text-amber-300">Da cháy nắng. </span>' : ''}${L.wet > 60 ? 'Quần áo ướt mất khoảng một nửa khả năng giữ ấm. ' : ''}Hiệu suất tu luyện <b class="text-amber-300">×${m.toFixed(2)}</b>${tc < 1 ? '. Đã tịch cốc và có hộ thể khí: ăn uống và thân nhiệt ít ảnh hưởng, không còn bệnh vặt.' : '.'}</div>
      <div><b class="text-amber-300">Ăn, uống, nghỉ</b><br>${btn('eat', 'Ăn cơm (-2 đá)')}${btn('fruit', 'Trái cây (-1)')}${btn('drink', 'Uống nước bầu (đã đun)')}${btn('wild', 'Uống nước suối')}${btn('tea', 'Trà gừng (-1)')}${btn('ors', 'Nước bù điện giải (-1)')}${btn('bath', 'Tắm rửa')}${btn('fire', L.fireUntil > now ? 'Lửa đang cháy' : 'Nhóm lửa (-1)')}<br>${btn('sleep', 'Ngủ 8 giờ')}${btn('nap10', 'Chợp mắt 10 phút')}${btn('nap20', '20 phút')}${btn('nap60', '1 giờ')}</div>
      <div><b class="text-amber-300">Y phục</b> (độ ấm ${f1(out.clo, 2)} clo; ấm vừa đủ khi nhiệt độ cảm giác quanh ${f1(Body.comfort(out.clo * Body.dryLoss(L.wet), 1.1), 0)}°C lúc ngồi nghỉ)<br>${['body', 'cape', 'hat'].map(sl => `<div class="text-[10px] text-slate-500">${SLN[sl]}</div>${wearRow(sl)}`).join('')}</div>
      <div><b class="text-amber-300">Cài đặt</b><br>${btn('auto', 'Tự ăn uống: ' + on(L.auto))}${btn('wx', 'Thời tiết tự nhiên: ' + on(L.wx))}${btn('snd', 'Âm thanh môi trường: ' + on(L.snd))}<br>${btn('real', 'Độ chân thực: ' + LV[L.real])}${btn('clock', 'Canh giờ, trăng theo: ' + (L.clock === 'sky' ? 'bầu trời game' : 'đồng hồ máy'))}</div>
      <div>${btn('lab', 'Phòng Thực Hành')}${btn('book', 'Bách Khoa')}</div></div>`;
  }
  function bind() {
    document.querySelectorAll('#lf-root [data-bd]').forEach(b => {
      b.onclick = () => {
        const a = b.dataset.bd;
        try {
          if (a === 'wear') return Body.setWear(b.dataset.slot, b.dataset.id);
          if (a === 'lab') { UI.closeModal(); return setTimeout(() => T.Lab && T.Lab.go('khi'), 80); }
          if (a === 'book') { UI.closeModal(); return setTimeout(() => T.Book && T.Book.open(), 80); }
          if (['eat', 'drink', 'auto', 'wx', 'snd'].includes(a)) return Lf.act(a);
          if (ACT[a]) ACT[a]();
        } catch (e) { console.warn('v24', e); }
      };
    });
  }
  Body.refresh = () => { const r = $('lf-root'); if (r) { r.outerHTML = html(); bind(); } };
  Body.open = () => { lf2(); UI._wideNext = true; UI.openModal('Sinh Hoạt · Đời Sống Thật', html(), []); bind(); };

  // ---------- Hộp thoại rộng cho sách và phòng thực hành ----------
  if (!UI._wideWrapped) {
    UI._wideWrapped = true; const oo = UI.openModal, oc = UI.closeModal;
    UI.openModal = function () { const w = UI._wideNext; UI._wideNext = false; document.body.classList.toggle('wide-modal', !!w); return oo.apply(this, arguments); };
    UI.closeModal = function () { document.body.classList.remove('wide-modal'); return oc.apply(this, arguments); };
  }

  // ---------- Canh giờ và pha trăng theo bầu trời trong game ----------
  const Time = T.Time;
  if (Time && !Time._v24) {
    Time._v24 = 1; const og = Time.getCanhGio, om = Time.getMoonPhase;
    Time.getCanhGio = function (d) { const L = lf2(); if (d === undefined && L && L.clock !== 'device' && isFinite(Sky.loc)) { const h = Math.floor(((Sky.loc % 24) + 24) % 24); return this.CANH_GIO[Math.floor(((h + 1) % 24) / 2)]; } return og.call(this, d); };
    Time.getMoonPhase = function (d) {
      const L = lf2(); if (d === undefined && L && L.clock !== 'device' && Sky.age != null && isFinite(Sky.age)) {
        const age = ((Sky.age % 29.53058867) + 29.53058867) % 29.53058867, isFull = age >= 13.5 && age <= 16; let label = 'Trăng Khuyết';
        if (age < 1.8 || age > 27.7) label = 'Trăng Non'; else if (isFull) label = 'Trăng Tròn (+10% Tu vi)'; else if (age < 13.5) label = 'Trăng Lưỡi Liềm Đầu Tháng'; else label = 'Trăng Hạ Huyền';
        return { age, isFull, label, xpMult: isFull ? .1 : 0 };
      } return om.call(this, d);
    };
  }

  // ---------- NPC đi ngủ, tiệm đóng cửa ----------
  const isOpen = role => { const o = OPEN[role]; if (!o) return true; const L = lf2(); if (L.real === 0) return true; if (role === 'merchant' && L.knock > Date.now()) return true; return Sky.loc >= o[0] && Sky.loc < o[1]; };
  Body.isOpen = isOpen;
  function npcPose() {
    if (!W || !W.items || !V) return;
    W.items.forEach(it => {
      const sp = it.sp; if (!sp || sp.shape !== 'npc' || !it.body || !it.root) return;
      const open = isOpen(sp.npc), sleeping = !!it.body.userData.zz;
      if (!open && !sleeping) {
        it.body.userData.zz = 1; it.body.rotation.z = 1.45; it.body.position.y = .14; if (it.spin) it.spin.visible = false;
        const nl = W.label((sp.name || '') + ' (đang ngủ)'); nl.position.copy(it.lb.position); it.root.remove(it.lb); it.root.add(nl); it.body.userData.lb0 = it.lb; it.lb = nl;
        const z = W.label('z z Z'); z.position.set(0, .75, 0); it.root.add(z); it.body.userData.zzl = z;
      } else if (open && sleeping) {
        it.body.userData.zz = 0; it.body.rotation.z = 0; it.body.position.y = 0; if (it.spin) it.spin.visible = true;
        if (it.body.userData.lb0) { it.root.remove(it.lb); it.root.add(it.body.userData.lb0); it.lb = it.body.userData.lb0; it.body.userData.lb0 = null; }
        if (it.body.userData.zzl) { it.root.remove(it.body.userData.zzl); it.body.userData.zzl = null; }
      }
    });
  }
  const on0 = W && W.openNpc;
  if (on0 && !W._v24npc) {
    W._v24npc = 1;
    const surcharge = () => { const t = $('modal-title'); if (t) t.textContent = 'Thương Nhân (giá đêm, +25%)'; document.querySelectorAll('#modal-body [data-npc-buy]').forEach(b => { const p = Math.round(+b.dataset.price * 1.25); b.dataset.price = p; b.textContent = p + ' Đá'; }); };
    W.openNpc = function (role) {
      const o = OPEN[role], L = lf2();
      if (!o || isOpen(role)) { const r = on0.apply(this, arguments); if (role === 'merchant' && L.knock > Date.now() && !(Sky.loc >= o[0] && Sky.loc < o[1])) surcharge(); return r; }
      const acts = [];
      if (role === 'merchant') acts.push({ label: 'Gõ cửa (10 đá)', cls: 'bg-amber-500 text-slate-950', onClick: () => { if (!pay(10)) return; L.knock = Date.now() + 180000; UI.closeModal(); setTimeout(() => W.openNpc('merchant'), 60); } });
      acts.push({ label: 'Ngủ đến sáng', cls: 'bg-sky-600 text-white', onClick: () => { UI.closeModal(); setTimeout(() => Body.sleepUntil(o[0]), 80); } }, { label: 'Đóng', cls: 'bg-slate-700 text-white', onClick: () => UI.closeModal() });
      UI.openModal(o[2] + ' đang nghỉ', `<div class="space-y-2 text-xs"><p class="text-slate-300">Bây giờ là ${fmt(Sky.loc)}. ${role === 'merchant' ? 'Sạp mở cửa từ 06:00 đến 21:00.' : 'Trưởng lão thức dậy từ 05:00 và đi ngủ lúc 22:00.'} Người ta đã đi ngủ, ban đêm gõ cửa làm phiền là bất lịch sự.</p>${role === 'merchant' ? '<p class="text-[11px] text-slate-400">Gõ cửa mất 10 linh thạch, thương nhân dậy bán trong 3 phút với giá đêm cao hơn 25%.</p>' : ''}</div>`, acts);
    };
  }

  // ---------- Động vật theo giờ (bướm, chim ban ngày, dơi lúc chạng vạng) ----------
  let an = null;
  function mkAnimals(S1) {
    const gb = new V.Group(); gb.userData.noShadow = true; const nb = 16, bg = new V.BufferGeometry();
    bg.setAttribute('position', new V.BufferAttribute(new Float32Array(nb * 3), 3)); bg.setAttribute('color', new V.BufferAttribute(new Float32Array(nb * 3), 3));
    const pts = new V.Points(bg, new V.PointsMaterial({ size: .2, vertexColors: true, transparent: true, depthWrite: false })); pts.frustumCulled = false;
    const cols = [[1, .8, .25], [.95, .95, .95], [.9, .5, .15], [.5, .7, 1]], bs = Array.from({ length: nb }, (_, i) => ({ a: R() * 6.283, r: 2 + R() * 11, h: .5 + R() * 1.6, ph: R() * 9, sp: .4 + R() * .6, c: cols[i % 4] }));
    const nbd = 7, geo = new V.BufferGeometry(); geo.setAttribute('position', new V.BufferAttribute(new Float32Array(nbd * 18), 3));
    const mesh = new V.Mesh(geo, new V.MeshBasicMaterial({ color: 0x1f2937, side: V.DoubleSide })); mesh.frustumCulled = false;
    const bd = Array.from({ length: nbd }, () => ({ a: R() * 6.283, r: 18 + R() * 40, h: 10 + R() * 18, sp: (.12 + R() * .1) * (R() < .5 ? 1 : -1), ph: R() * 9, s: .55 + R() * .4 }));
    gb.add(pts, mesh); S1.scene.add(gb); return { g: gb, pts, bs, mesh, bd, geo, bg };
  }
  function animals(S1, t) {
    const C = Lf.clim(), calm = C.kind !== 'rain' && C.kind !== 'storm' && C.kind !== 'snow', outside = !(W.instance) && !(W._alt > .005);
    if (!an || an.g.parent !== S1.scene) an = mkAnimals(S1);
    const butter = outside && calm && Sky.e > .08 && C.T > 14 && C.T < 36 && Math.abs(Sky.lat || 0) < 60 && !W.fly, bats = Sky.e < .08, birds = outside && calm && Sky.e > -.14 && lf2().real >= 0;
    an.pts.visible = butter; an.mesh.visible = birds; if (!butter && !birds) return;
    const p = S1.pos || { x: 0, y: 0, z: 0 }, py = p.y || 0;
    if (butter) {
      const P = an.bg.attributes.position.array, Cc = an.bg.attributes.color.array;
      an.bs.forEach((b, i) => { const a = b.a + t * .05 * b.sp, k = .75 + .25 * Math.sin(t * 14 + b.ph);
        P[i * 3] = p.x + Math.cos(a) * b.r + Math.sin(t * 1.7 * b.sp + b.ph) * .9; P[i * 3 + 1] = py + b.h + Math.sin(t * 6 * b.sp + b.ph) * .15 + Math.sin(t * .9 + b.ph) * .4; P[i * 3 + 2] = p.z + Math.sin(a) * b.r + Math.cos(t * 1.3 * b.sp + b.ph) * .9;
        Cc[i * 3] = b.c[0] * k; Cc[i * 3 + 1] = b.c[1] * k; Cc[i * 3 + 2] = b.c[2] * k; });
      an.bg.attributes.position.needsUpdate = true; an.bg.attributes.color.needsUpdate = true;
    }
    if (birds) {
      an.mesh.material.color.setHex(bats ? 0x0b0f14 : 0x1f2937); const A = an.geo.attributes.position.array;
      an.bd.forEach((b, i) => {
        const dir = Math.sign(b.sp), ang = b.a + t * b.sp * (bats ? 2.2 : 1), r = b.r * (bats ? .35 : 1), cx = p.x + Math.cos(ang) * r, cz = p.z + Math.sin(ang) * r, cy = py + (bats ? 3 + b.h * .3 : b.h) + Math.sin(t * .7 + b.ph) * 1.5;
        const fx = -Math.sin(ang) * dir, fz = Math.cos(ang) * dir, rx = fz, rz = -fx, s = b.s * (bats ? .6 : 1), fl = Math.sin(t * (bats ? 16 : 7) + b.ph) * .45 * s;
        const nx = cx + fx * .35 * s, nz = cz + fz * .35 * s, tx = cx - fx * .3 * s, tz = cz - fz * .3 * s, lx = cx - rx * s - fx * .15 * s, lz = cz - rz * s - fz * .15 * s, qx = cx + rx * s - fx * .15 * s, qz = cz + rz * s - fz * .15 * s;
        A.set([nx, cy, nz, lx, cy + fl, lz, tx, cy, tz, nx, cy, nz, qx, cy + fl, qz, tx, cy, tz], i * 18);
      });
      an.geo.attributes.position.needsUpdate = true;
    }
  }
  const pre = F && F.pre;
  if (pre) F.pre = function (S1, dt, t) {
    pre.apply(this, arguments); if (dead || S1 !== W.S) return;
    try {
      animals(S1, t);
      if (fireG) { const f = 1 + .12 * Math.sin(t * 17) + .08 * Math.sin(t * 29 + 1); fireG.c.forEach((m, i) => { m.scale.set(.95 / f, f, .95 / f); m.rotation.y = t * (1 + i); }); fireG.light.material.opacity = .2 + .06 * Math.sin(t * 23) + .04 * Math.sin(t * 37); }
    } catch (e) { dead = true; console.warn('v24 hiệu ứng', e); if (an) { an.pts.visible = false; an.mesh.visible = false; } killFire(); }
  };
  lf2();
})();
