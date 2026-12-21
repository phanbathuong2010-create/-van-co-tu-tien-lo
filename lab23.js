/* v23: Phòng Thực Hành. Mỗi mục trong Bách Khoa đều có nút "Thực hành" làm được ngay trong game.
   9 bài: luyện thở và khí công, gậy bóng đo vĩ độ, đo chu vi Trái Đất, lịch và thiên văn, dinh dưỡng, thí nghiệm N=1,
   nhân quả và biết ơn, mục tiêu tuần, ngũ hành và bát quái. Các mục dữ liệu (công pháp, vật phẩm, nơi tu luyện...)
   nối thẳng với hành động thật của game: nâng cấp, mua, dùng, đến nơi, chọn trận, nhận linh thú, vào tông môn, vào bí cảnh. */
(function () {
  'use strict';
  const T = window.TuTien; if (!T || !T.Life || !T.Book || !T.Sky || !T.UI || !T.Cultivation || !T.Systems) return;
  const Sky = T.Sky, UI = T.UI, Lf = T.Life, D2R = Math.PI / 180;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), pad = n => String(Math.floor(n)).padStart(2, '0'), f1 = (x, n = 1) => Number(x).toFixed(n).replace('.', ',');
  const fmtH = h => pad((h % 24 + 24) % 24) + ':' + pad(h % 1 * 60);
  const esc = s => UI.escapeHtml ? UI.escapeHtml(String(s ?? '')) : String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const S = () => T.State.data, stats = () => T.Stats.getDerived(), DI = () => Math.round(Lf.today().getTime() / 864e5);
  const lab = () => { const L = Lf.lf(); L.lab = Object.assign({ ev: [], gr: [], claim: -99, n1: null }, L.lab); return L.lab; };
  const ev = (k, v) => { const l = lab(), d = DI(), e = l.ev.find(x => x[0] === d && x[1] === k); if (e) e[2] += v; else l.ev.push([d, k, v]); if (l.ev.length > 300) l.ev.shift(); T.State.markDirty(); };
  const wk = k => lab().ev.filter(e => e[1] === k && e[0] > DI() - 7).reduce((a, e) => a + e[2], 0);
  const xpUp = n => { const s = S(); s.xp = Math.min(stats().realm.reqXp, s.xp + Math.round(n)); };
  const $ = id => document.getElementById(id), num = id => parseFloat(String($(id) && $(id).value).replace(',', '.'));
  const NAME = { tho: 'Luyện thở, khí công', gay: 'Gậy bóng đo vĩ độ', era: 'Đo chu vi Trái Đất', lich: 'Lịch, thiên văn', an: 'Dinh dưỡng, nước', n1: 'Thí nghiệm N=1', duc: 'Nhân quả, biết ơn', tuan: 'Mục tiêu tuần', hanh: 'Ngũ hành, bát quái' };
  const IN = 'style="width:64px;padding:3px 5px;border-radius:6px;background:#070c10;border:1px solid #334155;font-size:12px"', SEL = 'style="padding:3px 5px;border-radius:6px;background:#070c10;border:1px solid #334155;font-size:12px"';
  const B = (d, t, x) => `<button data-do="${d}" ${x || ''} style="padding:5px 9px;margin:2px;border:1px solid #10b981;border-radius:7px;font-size:12px;color:#6ee7b7">${t}</button>`;
  const P = t => `<p style="font-size:12.5px;color:#cbd5e1;margin:5px 0;line-height:1.55">${t}</p>`;
  const VIEW = {}, DO = {}; let cur = 'tho';

  // ---------- 1. Luyện thở và Bát Đoạn Cẩm ----------
  const BDC = [['Hai tay nâng trời', 'Đan tay nâng qua đỉnh đầu, kiễng nhẹ, ngước nhìn tay'], ['Giương cung bắn chim điêu', 'Chân rộng, một tay đẩy một tay kéo như giương cung, đổi bên'], ['Nâng một tay điều tỳ vị', 'Một tay nâng lên, một tay ấn xuống, đổi bên'], ['Ngoái nhìn phía sau', 'Xoay đầu và vai nhìn ra sau chậm rãi, đổi bên'], ['Lắc đầu vẫy đuôi', 'Hạ thấp người, đầu và hông đảo vòng, thả lỏng'], ['Hai tay ôm chân bồi thận', 'Cúi gập về trước, tay vuốt dọc chân rồi ngẩng lên'], ['Nắm tay trợn mắt', 'Bước tấn, đấm chậm về trước, mắt nhìn thẳng'], ['Nhón gót bảy lần', 'Kiễng chân, thả gót nhẹ xuống, lặp lại bảy lần']];
  const VP = [['Xoay cổ chậm', 'Nghiêng đầu sang trái rồi sang phải, vai thả lỏng'], ['Nhún và xoay vai', 'Nhún vai lên gần tai rồi xoay vòng ra sau, thả xuống'], ['Duỗi tay qua đầu', 'Đan tay duỗi lên cao, kéo giãn lưng và hai bên sườn'], ['Xoay thân khi ngồi', 'Ngồi thẳng, xoay thân sang một bên rồi đổi bên'], ['Duỗi cổ tay và ngón', 'Duỗi tay ra trước, kéo ngón tay về phía thân, đổi tay'], ['Nhìn xa 20 giây', 'Nhìn một vật cách 6 mét trở lên, chớp mắt chậm (quy tắc 20-20-20)']];
  const THO_N = { b: 'thở cộng hưởng', x: 'thở hộp', s: 'thở dài chu kỳ', d: 'Bát Đoạn Cẩm', v: 'giãn cơ văn phòng' }, THO_BR = ['b', 'x', 's'];
  const thoSeq = (kind, min) => { // mỗi bước: [giây, tên, gợi ý, tỉ lệ đầu, tỉ lệ cuối]
    const st = [];
    if (kind === 'b') for (let i = 0; i < min * 6; i++) st.push([5, 'Hít vào', '', 1, 1.5], [5, 'Thở ra', '', 1.5, 1]);
    else if (kind === 'x') for (let i = 0; i < Math.round(min * 60 / 16); i++) st.push([4, 'Hít vào', 'Qua mũi, đầy bụng rồi ngực', 1, 1.5], [4, 'Nín thở', '', 1.5, 1.5], [4, 'Thở ra', 'Chậm qua miệng', 1.5, 1], [4, 'Nín thở', '', 1, 1]);
    else if (kind === 's') for (let i = 0; i < Math.round(min * 60 / 13); i++) st.push([4, 'Hít sâu', 'Qua mũi', 1, 1.4], [1.5, 'Hít thêm', 'Một hơi ngắn nữa', 1.4, 1.55], [7.5, 'Thở ra dài', 'Chậm qua miệng như thổi nến', 1.55, 1]);
    else if (kind === 'd') BDC.forEach(m => st.push([30, m[0], m[1], 1.15, 1.15]));
    else VP.forEach(m => st.push([30, m[0], m[1], 1.15, 1.15]));
    return st;
  };
  VIEW.tho = () => P('Thở cộng hưởng: hít 5 giây, thở ra 5 giây (6 nhịp mỗi phút) làm tăng biến thiên nhịp tim (Lehrer và Gevirtz, 2014). Thở hộp 4-4-4-4 giúp nhịp thở đều. Thở dài chu kỳ (hít sâu, hít thêm một hơi ngắn qua mũi, thở ra thật dài) 5 phút mỗi ngày cải thiện tâm trạng và giảm nhịp thở (Balban và cộng sự, 2023). Bát Đoạn Cẩm: 8 thức, mỗi thức 30 giây. Giãn cơ văn phòng: 6 động tác 30 giây, có cả quy tắc 20-20-20 cho mắt. Chỉ nhận thưởng khi hoàn thành và không đóng bảng. Dừng ngay nếu chóng mặt.') +
    `<select id="lb-k" ${SEL}><option value="b">Thở cộng hưởng</option><option value="x">Thở hộp 4-4-4-4</option><option value="s">Thở dài chu kỳ</option><option value="d">Bát Đoạn Cẩm (4 phút)</option><option value="v">Giãn cơ văn phòng (3 phút)</option></select> <select id="lb-m" ${SEL}><option value="1">1 phút</option><option value="3" selected>3 phút</option><option value="5">5 phút</option><option value="10">10 phút</option></select>` + B('start', 'Bắt đầu') +
    '<div id="lb-stage" style="text-align:center;margin:10px 0;min-height:170px"></div>' + P(`Tuần này: thiền thở ${f1(wk('med'), 0)}/70 phút, vận động ${f1(wk('ex') + wk('walk'), 0)}/150 phút.`);
  DO.start = () => {
    const kind = $('lb-k').value, min = +$('lb-m').value, stg = $('lb-stage'); if (stg.dataset.run) return; stg.dataset.run = 1;
    const steps = thoSeq(kind, min), total = steps.reduce((a, s) => a + s[0], 0), t0 = Date.now(); let last = -1;
    const tm = setInterval(() => {
      const box = $('lb-stage'); if (!box) return clearInterval(tm);
      const el = (Date.now() - t0) / 1000; let acc = 0, i = 0; while (i < steps.length && el >= acc + steps[i][0]) acc += steps[i++][0];
      if (i >= steps.length) { clearInterval(tm); return fin(kind, total / 60); }
      const s = steps[i], f = (el - acc) / s[0], sc = s[3] + (s[4] - s[3]) * f;
      if (i !== last) { last = i; if (T.Audio && T.Audio.playTone) T.Audio.playTone(/Thở ra/.test(s[1]) ? 330 : 392, .25, 'sine', .04); }
      box.innerHTML = `<div style="width:110px;height:110px;margin:8px auto;border-radius:50%;background:radial-gradient(circle,#6ee7b7,#0f766e);transform:scale(${sc.toFixed(3)});opacity:.85"></div><div class="text-amber-300" style="font-size:15px">${s[1]}${THO_BR.includes(kind) ? ' ' + Math.ceil(s[0] - (el - acc)) : ''}</div><div class="text-[11px] text-slate-400">${s[2] || ''}</div><div style="height:5px;background:#1e293b;border-radius:3px;margin:8px 20px"><div style="height:100%;width:${(el / total * 100).toFixed(1)}%;background:#10b981;border-radius:3px"></div></div>`;
    }, 100);
  };
  function fin(kind, mins) {
    const s = S(), st = stats(), L = Lf.lf(), br = THO_BR.includes(kind);
    xpUp(st.xpPerSec * mins * 60 * .3); L.rest = clamp(L.rest + (br ? 4 : 3) * mins, 0, 100);
    if (kind === 'd') s.hp = Math.min(st.maxHp, s.hp + st.maxHp * .1);
    ev(br ? 'med' : 'ex', mins); T.State.addLog(`Hoàn thành ${THO_N[kind]} ${f1(mins, 0)} phút.`, 'good');
    UI.toast('Hoàn thành! Tu vi và sức lực hồi phục.', 'emerald'); T.State.save(); UI.renderAll(); open('tho');
  }

  // ---------- 2. Gậy bóng đo vĩ độ ----------
  const alt = () => Math.asin(clamp(Sky.sun.y, -1, 1)) / D2R, decl = () => 23.44 * Math.sin(2 * Math.PI * ((Sky.doy || 1) - 80) / 365.25);
  const dirN = () => { const v = Sky.sun; return Math.abs(v.z) > Math.abs(v.x) ? (v.z > 0 ? 'Nam' : 'Bắc') : (v.x > 0 ? 'Đông' : 'Tây'); };
  VIEW.gay = () => {
    const a = alt(), up = a > 2, L = up ? Math.min(1 / Math.tan(a * D2R), 5) : 0, dir = Sky.sun.x > 0 ? -1 : 1;
    const svg = `<svg viewBox="0 0 300 100" width="100%" style="max-width:340px"><line x1="0" y1="85" x2="300" y2="85" stroke="#475569"/><line x1="150" y1="85" x2="150" y2="25" stroke="#fbbf24" stroke-width="4"/>${up ? `<line x1="150" y1="85" x2="${150 + dir * L * 60}" y2="85" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>` : ''}</svg>`;
    return P('Cắm gậy dài 1 m thẳng đứng. Giữa trưa bóng ngắn nhất. Vĩ độ: φ = 90° − α + δ nếu mặt trời ở phía Nam, φ = δ − 90° + α nếu ở phía Bắc; α = arctan(1 / bóng), δ là xích vĩ mặt trời theo ngày.') + svg +
      P(`Giờ mặt trời ${fmtH(Sky.loc)}. Mặt trời ở hướng ${dirN()}, cao ${f1(a)}°. ${up ? 'Bóng gậy 1 m dài ' + f1(1 / Math.tan(a * D2R), 2) + ' m.' : 'Mặt trời chưa lên, chưa có bóng.'} Xích vĩ hôm nay δ = ${f1(decl())}°.`) +
      B('noon', 'Tua đến giữa trưa') + B('measure', 'Đo vĩ độ ngay') + B('refresh', 'Làm mới') + '<div id="gy-r"></div>';
  };
  DO.refresh = () => open(cur);
  DO.noon = () => { if (Sky.st.mode === 2) return UI.toast('Đang ở giờ Thực: chờ đến trưa thật hoặc đổi nút Ngày đêm.', 'amber'); Sky.st.utc += ((12 - Sky.loc + 36) % 24) - 12; setTimeout(() => open('gay'), 500); };
  DO.measure = () => {
    const a = alt(), dl = decl(), phi = Sky.sun.z >= 0 ? 90 - a + dl : dl - 90 + a, err = phi - Sky.lat, off = Math.abs(Sky.loc - 12) * 60;
    $('gy-r').innerHTML = P(`<b>Kết quả:</b> α = ${f1(a)}°, δ = ${f1(dl)}° nên φ ≈ <b class="text-amber-300">${f1(phi)}°</b>. Vĩ độ thật của bạn: ${f1(Sky.lat)}°, sai lệch ${f1(err)}°. ${off > 30 ? `Bạn đo lệch ${Math.round(off)} phút so với giữa trưa nên sai số lớn hơn; hãy bấm "Tua đến giữa trưa" rồi đo lại.` : 'Đo đúng lúc giữa trưa nên rất gần giá trị thật.'}`);
    const l = lab(); if (Math.abs(err) < 1 && a > 2 && l.gay !== DI()) { l.gay = DI(); xpUp(stats().xpPerSec * 60); UI.toast('Đo vĩ độ thành công, ngộ ra một điều (+tu vi).', 'emerald'); T.State.save(); if (UI.updateHUD) UI.updateHUD(); }
  };

  // ---------- 3. Đo chu vi Trái Đất ----------
  VIEW.era = () => P('Eratosthenes đo chu vi Trái Đất bằng hai gậy ở hai nơi cách nhau theo hướng Bắc Nam. Công thức: C = d × 360° / Δ, Δ là hiệu hai góc lệch thiên đỉnh giữa trưa. Bấm "Lấy mẫu mô phỏng" để game đo giúp (bóng làm tròn 2 chữ số nên có sai số thật), hoặc tự nhập số của bạn.') +
    `<div style="font-size:12px">Bóng A (m) <input id="e-a" ${IN}> Bóng B (m) <input id="e-b" ${IN}> Khoảng cách (km) <input id="e-d" ${IN}></div>` + B('sample', 'Lấy mẫu mô phỏng') + B('calc', 'Tính chu vi') + '<div id="e-r"></div>';
  DO.sample = () => {
    const la = Sky.lat, dl = decl(), lb = clamp(la >= dl ? la + 8 : la - 8, -80, 80), sh = p => 1 / Math.tan((90 - Math.abs(p - dl)) * D2R);
    $('e-a').value = sh(la).toFixed(2); $('e-b').value = sh(lb).toFixed(2); $('e-d').value = Math.round(Math.abs(lb - la) * 111.19);
  };
  DO.calc = () => {
    const sa = num('e-a'), sb = num('e-b'), d = num('e-d'); if (!(sa > 0 && sb > 0 && d > 0)) return UI.toast('Nhập đủ ba số dương.', 'amber');
    const za = 90 - Math.atan(1 / sa) / D2R, zb = 90 - Math.atan(1 / sb) / D2R, dz = Math.abs(za - zb), C = d * 360 / dz;
    $('e-r').innerHTML = P(`Góc lệch thiên đỉnh: A = ${f1(za, 2)}°, B = ${f1(zb, 2)}° nên Δ = ${f1(dz, 2)}°.<br>C = ${d} × 360 / ${f1(dz, 2)} ≈ <b class="text-amber-300">${Math.round(C).toLocaleString('vi-VN')} km</b>, bán kính R = C / 2π ≈ ${Math.round(C / 6.2832).toLocaleString('vi-VN')} km.<br>Giá trị thật 40.075 km, sai lệch ${f1(Math.abs(C - 40075) / 40075 * 100, 1)}%. Làm tròn bóng là nguồn sai số chính.`);
  };

  // ---------- 4. Lịch và thiên văn ----------
  const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'], CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  const TK = ['Lập Xuân', 'Vũ Thủy', 'Kinh Trập', 'Xuân Phân', 'Thanh Minh', 'Cốc Vũ', 'Lập Hạ', 'Tiểu Mãn', 'Mang Chủng', 'Hạ Chí', 'Tiểu Thử', 'Đại Thử', 'Lập Thu', 'Xử Thử', 'Bạch Lộ', 'Thu Phân', 'Hàn Lộ', 'Sương Giáng', 'Lập Đông', 'Tiểu Tuyết', 'Đại Tuyết', 'Đông Chí', 'Tiểu Hàn', 'Đại Hàn'], WD = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const yearCC = y => ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ'][y % 10] + ' ' + ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi'][y % 12];
  const gioCC = h => { const i = Math.floor((h + 1) / 2) % 12, s = (i * 2 + 23) % 24; return `${CHI[i]} (${pad(s)}h-${pad((s + 2) % 24)}h)`; };
  const lam = d => { const n = d.getTime() / 864e5 + 2440588 - 2451545, L = (280.46 + .9856474 * n) % 360, M = (357.528 + .9856003 * n) * D2R; return ((L + 1.915 * Math.sin(M) + .02 * Math.sin(2 * M)) % 360 + 360) % 360; };
  const dayLen = () => { const la = Sky.lat * D2R, dc = decl() * D2R, c = (Math.sin(-.833 * D2R) - Math.sin(la) * Math.sin(dc)) / (Math.cos(la) * Math.cos(dc)); if (c >= 1) return 'đêm địa cực'; if (c <= -1) return 'ngày địa cực'; const h = 2 * Math.acos(c) / D2R / 15; return `${Math.floor(h)} giờ ${Math.round(h % 1 * 60)} phút`; };
  VIEW.lich = () => {
    const d = Lf.today(), jdn = Math.floor(d.getTime() / 864e5 + 2440588), [ld, lm] = Lf.lunar(d), l = lam(d), k = Math.floor(((l - 315 + 360) % 360) / 15), nx = (15 - ((l - 315 + 360) % 360) % 15) / .9856;
    const age = Sky.age || 0, S29 = 29.530588, ill = Math.round((1 - Math.cos(age / S29 * 2 * Math.PI)) / 2 * 100), dt = n => { const x = new Date(d.getTime() + n * 864e5); return pad(x.getUTCDate()) + '/' + pad(x.getUTCMonth() + 1); };
    const fullIn = ((14.765 - age) % S29 + S29) % S29, newIn = ((S29 - age) % S29 + S29) % S29;
    const rows = [['Ngày dương', `${WD[d.getUTCDay()]} ${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}, ${Lf.season()}`], ['Giờ mặt trời, canh giờ', `${fmtH(Sky.loc)}, giờ ${gioCC(Sky.loc)}`], ['Âm dương', Sky.e > 0 ? 'Giờ dương (ban ngày), dương khí thịnh' : 'Giờ âm (ban đêm), âm khí thịnh'],
      ['Can chi', `Năm ${yearCC(d.getUTCFullYear())}, ngày ${CAN[(jdn + 9) % 10]} ${CHI[(jdn + 1) % 12]}`], ['Âm lịch (ước tính)', `ngày ${ld} tháng ${lm}`], ['Tiết khí', `${TK[k]}, tiết kế tiếp sau khoảng ${Math.round(nx)} ngày (${TK[(k + 1) % 24]})`],
      ['Mặt trăng', `tuổi trăng ${f1(age)} ngày, sáng ${ill}%; trăng tròn kế tiếp ${dt(fullIn)}, trăng non kế tiếp ${dt(newIn)}`], ['Mặt trời mọc, lặn', Lf.sunTimes()], ['Độ dài ngày', dayLen()]];
    return P('Mọi số liệu tính từ thiên văn của game (vĩ độ, kinh độ, ngày). Âm lịch bỏ qua tháng nhuận nên có thể lệch 1 ngày.') + '<div style="font-size:12px;color:#cbd5e1">' + rows.map(r => `<div style="display:flex;gap:8px;padding:3px 0;border-bottom:1px solid #1e293b"><span style="width:112px;color:#fbbf24">${r[0]}</span><span style="flex:1">${r[1]}</span></div>`).join('') + '</div>' +
      `<div style="font-size:12px;margin-top:8px">Đổi năm <input id="l-y" ${IN} value="${d.getUTCFullYear()}"> ra can chi, giờ <input id="l-h" ${IN} value="${Math.floor(Sky.loc)}"> ra canh giờ </div>` + B('cc', 'Đổi') + '<div id="l-r"></div>';
  };
  DO.cc = () => { const y = Math.round(num('l-y')), h = num('l-h'); $('l-r').innerHTML = P(`Năm ${y} (dương lịch): <b class="text-amber-300">${isNaN(y) ? '?' : yearCC(y)}</b>. Giờ ${isNaN(h) ? '?' : h}: <b class="text-amber-300">${isNaN(h) ? '?' : gioCC(h)}</b>.`); };

  // ---------- 5. Dinh dưỡng ----------
  VIEW.an = () => P('Ước tính năng lượng nghỉ (BMR) theo Mifflin–St Jeor và nhu cầu nước theo EFSA. Chỉ để tham khảo, không thay lời bác sĩ hay chuyên gia dinh dưỡng, và số bạn nhập không được lưu vào game.') +
    `<div style="font-size:12px">Giới <select id="a-g" ${SEL}><option value="5">Nam</option><option value="-161">Nữ</option></select> Tuổi <input id="a-t" ${IN}> Cân nặng kg <input id="a-w" ${IN}> Chiều cao cm <input id="a-h" ${IN}> Hoạt động <select id="a-f" ${SEL}><option value="1.2">Ít vận động</option><option value="1.375">Nhẹ</option><option value="1.55" selected>Vừa</option><option value="1.725">Nhiều</option></select></div>` + B('bmr', 'Tính') + B('eat', 'Ăn một bữa (−2 linh thạch)') + B('drink', 'Uống nước') + '<div id="a-r"></div>';
  DO.bmr = () => {
    const g = +$('a-g').value, a = num('a-t'), w = num('a-w'), h = num('a-h'), f = +$('a-f').value; if (!(a > 0 && w > 0 && h > 0)) return UI.toast('Nhập đủ tuổi, cân nặng, chiều cao.', 'amber');
    const bmr = 10 * w + 6.25 * h - 5 * a + g, bmi = w / ((h / 100) ** 2), cat = bmi < 18.5 ? 'thiếu cân' : bmi < 25 ? 'bình thường' : bmi < 30 ? 'thừa cân' : 'béo phì';
    $('a-r').innerHTML = P(`BMR = 10 × ${w} + 6,25 × ${h} − 5 × ${a} ${g > 0 ? '+ 5' : '− 161'} = <b class="text-amber-300">${Math.round(bmr).toLocaleString('vi-VN')} kcal</b>/ngày. Nhu cầu cả ngày ≈ BMR × ${f} = <b class="text-amber-300">${Math.round(bmr * f).toLocaleString('vi-VN')} kcal</b>. Nước: khoảng ${g > 0 ? '2,5' : '2,0'} lít mỗi ngày kể cả từ thức ăn. BMI ${f1(bmi)} (${cat}, theo mốc WHO).<br>Gợi ý đa lượng: đạm tối thiểu ${Math.round(.8 * w)} g mỗi ngày (0,8 g/kg), chất béo ${Math.round(bmr * f * .2 / 9)} đến ${Math.round(bmr * f * .35 / 9)} g (20 đến 35% năng lượng), tinh bột ${Math.round(bmr * f * .45 / 4)} đến ${Math.round(bmr * f * .65 / 4)} g (45 đến 65%), chất xơ từ 25 g.`);
  };
  DO.eat = () => Lf.act('eat'); DO.drink = () => Lf.act('drink');

  // ---------- 6. Thí nghiệm N=1 ----------
  const mean = a => a.reduce((x, y) => x + y[1], 0) / a.length, sd = a => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y[1] - m) ** 2, 0) / Math.max(1, a.length - 1)); };
  VIEW.n1 = () => {
    const n = lab().n1;
    if (!n) return P('Tự kiểm chứng một thói quen bằng số liệu của chính bạn. Quy trình: đo nền ít nhất 5 ngày, chỉ đổi đúng một thứ, đo can thiệp ít nhất 10 ngày, rồi so hai giá trị trung bình. Ngày tính theo lịch game; dùng nút tua để đi nhanh.') +
      `<div style="font-size:12px">Chỉ số <select id="n1-m" ${SEL}><option>Giờ ngủ mỗi đêm</option><option>Phút thiền mỗi ngày</option><option>Tâm trạng 1 đến 10</option><option>Nhịp tim nghỉ buổi sáng</option></select></div><div style="font-size:12px">Can thiệp <input id="n1-i" ${IN.replace('64px', '220px')} placeholder="ví dụ: thở 10 phút mỗi tối"></div>` + B('n1set', 'Bắt đầu đo nền');
    const rec = n.ph ? n.act : n.base, done = rec.some(x => x[0] === DI());
    return P(`<b>${esc(n.m)}</b>, can thiệp: ${esc(n.iv)}. Giai đoạn: <b class="text-amber-300">${n.ph ? 'can thiệp' : 'nền'}</b>. Đã ghi nền ${n.base.length}/5, can thiệp ${n.act.length}/10. ${done ? 'Hôm nay đã ghi.' : ''}`) +
      `<input id="n1-v" ${IN} placeholder="giá trị">` + B('n1rec', 'Ghi số hôm nay') + B('n1skip', 'Qua một ngày (tua)') + (n.ph ? '' : B('n1ph', 'Chuyển sang can thiệp', n.base.length >= 5 ? '' : 'disabled')) + B('n1res', 'Xem kết quả') + B('n1reset', 'Làm lại') + '<div id="n1-r"></div>';
  };
  DO.n1set = () => { lab().n1 = { m: $('n1-m').value, iv: $('n1-i').value || 'chưa mô tả', ph: 0, base: [], act: [] }; T.State.markDirty(); open('n1'); };
  DO.n1rec = () => { const n = lab().n1, v = num('n1-v'); if (isNaN(v)) return UI.toast('Nhập một số.', 'amber'); const rec = n.ph ? n.act : n.base; if (rec.some(x => x[0] === DI())) return UI.toast('Hôm nay đã ghi, hãy qua ngày mới.', 'amber'); rec.push([DI(), v]); T.State.markDirty(); open('n1'); };
  DO.n1skip = () => { if (Sky.st.mode === 2) return UI.toast('Đang ở giờ Thực: không tua được.', 'amber'); Sky.st.utc += 24; setTimeout(() => open('n1'), 500); };
  DO.n1ph = () => { lab().n1.ph = 1; T.State.markDirty(); open('n1'); };
  DO.n1reset = () => { lab().n1 = null; T.State.markDirty(); open('n1'); };
  DO.n1res = () => {
    const n = lab().n1, a = n.base, b = n.act; if (a.length < 3 || b.length < 3) return UI.toast('Cần ít nhất 3 số liệu mỗi giai đoạn.', 'amber');
    const m1 = mean(a), m2 = mean(b), sp = Math.sqrt(((a.length - 1) * sd(a) ** 2 + (b.length - 1) * sd(b) ** 2) / (a.length + b.length - 2)), d = sp ? (m2 - m1) / sp : 0, ad = Math.abs(d);
    $('n1-r').innerHTML = P(`Trung bình nền ${f1(m1, 2)} (n=${a.length}), can thiệp ${f1(m2, 2)} (n=${b.length}). Chênh ${f1(m2 - m1, 2)} (${m1 ? f1((m2 - m1) / m1 * 100) : '?'}%). Hệ số hiệu ứng Cohen d ≈ ${f1(d, 2)}: ${ad < .2 ? 'không đáng kể' : ad < .5 ? 'nhỏ' : ad < .8 ? 'vừa' : 'lớn'}. Mẫu nhỏ nên chỉ mang tính tham khảo, hãy lặp lại để chắc hơn.`);
  };

  // ---------- 7. Nhân quả và biết ơn ----------
  VIEW.duc = () => {
    const l = lab(), s = S(), g = l.gr.slice(-3).reverse();
    return P(`Nhân quả đời thường: việc nhỏ lặp lại tích lũy theo hàm mũ. Trong game, Tâm ma hiện ${Math.round(s.karma)}% làm giảm cơ hội đột phá. Tuần này bạn làm ${f1(wk('kd'), 0)} việc thiện.`) + B('kd', 'Bố thí 5 linh thạch (Tâm ma −1%)') + '<hr style="border-color:#1e293b;margin:6px 0">' +
      P('Biết ơn: viết 3 điều đáng biết ơn hôm nay. Các thử nghiệm cho thấy việc này có thể nâng nhẹ cảm giác hạnh phúc (mỗi ngày một lần, +1 may mắn, tối đa 40).') +
      [1, 2, 3].map(i => `<input id="g${i}" ${IN.replace('64px', '95%')} style="width:95%;margin:2px 0;padding:3px 5px;border-radius:6px;background:#070c10;border:1px solid #334155;font-size:12px" placeholder="Điều ${i}">`).join('') + B('gr', 'Lưu') +
      (g.length ? P(g.map(x => '• ' + x.t.map(esc).join('; ')).join('<br>')) : '') + '<hr style="border-color:#1e293b;margin:6px 0">' +
      `<div style="font-size:12px">Tiến bộ 1% mỗi ngày trong <input id="cp-d" ${IN} value="365"> ngày</div>` + B('cp', 'Tính') + '<div id="cp-r"></div>';
  };
  DO.kd = () => { const s = S(); if (s.stones < 5 && !s.custom.godMode) return UI.toast('Cần 5 linh thạch.', 'rose'); if (!s.custom.godMode) s.stones -= 5; s.karma = Math.max(0, s.karma - 1); ev('kd', 1); T.State.addLog('Bố thí giúp người, lòng nhẹ đi (Tâm ma -1%).', 'good'); UI.toast('Tâm ma -1%', 'emerald'); T.State.save(); UI.renderAll(); open('duc'); };
  DO.gr = () => { const l = lab(), t = [1, 2, 3].map(i => ($('g' + i).value || '').trim()).filter(Boolean); if (!t.length) return UI.toast('Viết ít nhất một điều.', 'amber'); if (l.gr.some(x => x.d === DI())) return UI.toast('Hôm nay bạn đã viết rồi.', 'amber'); l.gr.push({ d: DI(), t }); if (l.gr.length > 30) l.gr.shift(); S().luck = Math.min(40, S().luck + 1); ev('gr', 1); UI.toast('Lòng nhẹ hơn, may mắn +1.', 'emerald'); T.State.save(); open('duc'); };
  DO.cp = () => { const n = num('cp-d'); $('cp-r').innerHTML = P(`1,01^${n} ≈ <b class="text-amber-300">${f1(Math.pow(1.01, n), 2)}</b> lần; 0,99^${n} ≈ <b class="text-rose-300">${f1(Math.pow(.99, n), 3)}</b> lần.`); };

  // ---------- 8. Mục tiêu tuần ----------
  VIEW.tuan = () => {
    const s = S(), L = Lf.lf(), l = lab(), g = [['Ngủ đủ giấc (lần)', wk('sleep'), 7], ['Thiền, thở (phút)', wk('med'), 70], ['Vận động: khí công, đi bộ (phút)', wk('ex') + wk('walk'), 150], ['Ngày biết ơn', wk('gr'), 7], ['Việc thiện', wk('kd'), 3]];
    const bar = (n, v, t) => `<div class="text-[11px] text-slate-300" style="display:flex;gap:8px;align-items:center;margin:3px 0"><span style="width:130px">${n}</span><div style="flex:1;height:7px;background:#1e293b;border-radius:4px;overflow:hidden"><div style="width:${Math.min(100, v / t * 100)}%;height:100%;background:${v >= t ? '#10b981' : '#f59e0b'}"></div></div><b style="width:50px;text-align:right">${Math.round(v)}/${t}</b></div>`;
    const ok = g.every(x => x[1] >= x[2]), can = ok && DI() - l.claim >= 7, left = Math.max(0, s.maxAge - s.age);
    return P('Bảy ngày gần nhất theo lịch game. Đạt đủ năm mục thì nhận thưởng tuần, mỗi 7 ngày một lần. Mục tiêu lấy theo khuyến nghị: ngủ đều, thiền, vận động 150 phút (WHO), biết ơn, làm việc thiện.') + g.map(x => bar(...x)).join('') + B('claim', can ? 'Nhận thưởng tuần' : ok ? 'Đã nhận gần đây' : 'Chưa đủ mục tiêu', can ? '' : 'disabled') +
      P(`<b>Tam bảo:</b> Tinh (ăn uống) ${Math.round((L.food + L.water) / 2)}, Khí (sức) ${Math.round(L.rest)}, Thần (thiền tuần này) ${f1(wk('med'), 0)} phút.`) + P(`<b>Dòng đời:</b> ${f1(s.age)} tuổi trên ${s.maxAge} năm thọ nguyên, còn ${f1(left)} năm, tương đương khoảng ${Math.round(left)} phút chơi thực. Sinh, lão, bệnh, tử là quy luật; hãy dùng thời gian cho điều quan trọng.`);
  };
  DO.claim = () => { const l = lab(), s = S(); l.claim = DI(); xpUp(stats().xpPerSec * 900); s.luck = Math.min(40, s.luck + 1); T.State.addLog('Hoàn thành mục tiêu tuần: tu vi tăng, may mắn +1.', 'good'); UI.toast('Thưởng tuần: tu vi và may mắn +1!', 'amber'); T.State.save(); UI.renderAll(); open('tuan'); };

  // ---------- 9. Ngũ hành và bát quái ----------
  const BQ = [['Càn', 'Trời', 'Kim', 'Tây Bắc'], ['Khôn', 'Đất', 'Thổ', 'Tây Nam'], ['Chấn', 'Sấm', 'Mộc', 'Đông'], ['Tốn', 'Gió', 'Mộc', 'Đông Nam'], ['Khảm', 'Nước', 'Thủy', 'Bắc'], ['Ly', 'Lửa', 'Hỏa', 'Nam'], ['Cấn', 'Núi', 'Thổ', 'Đông Bắc'], ['Đoài', 'Hồ', 'Kim', 'Tây']];
  const rel = (a, b) => { const E = T.DATA.ELEMENTS, A = E[a], X = E[b]; if (a === b) return 'Cùng hành, tương hòa.'; if (A.beats === b) return `${A.name} khắc ${X.name}.`; if (X.beats === a) return `${A.name} bị ${X.name} khắc.`; if (A.gen === b) return `${A.name} sinh ${X.name}.`; return `${X.name} sinh ${A.name}.`; };
  VIEW.hanh = () => {
    const E = T.DATA.ELEMENTS, opt = k => Object.keys(E).map(i => `<option value="${i}">${esc(E[i].name)}</option>`).join('');
    return P('Chọn hai hành để xem quan hệ theo bảng của game (kiểm chứng ở chương Kiểm Chứng Dữ Liệu Game). Câu đố nhanh giúp nhớ quy luật.') + `<select id="h-a" ${SEL}>${opt()}</select> với <select id="h-b" ${SEL}>${opt()}</select>` + B('rel', 'Xem quan hệ') + B('quiz', 'Câu đố nhanh') + '<div id="h-r"></div>' +
      '<div class="text-[11px] text-slate-300" style="margin-top:8px">' + BQ.map(q => `<div style="display:flex;gap:8px;padding:2px 0;border-bottom:1px solid #1e293b"><b style="width:44px;color:#fbbf24">${q[0]}</b><span style="width:46px">${q[1]}</span><span style="width:44px">${q[2]}</span><span>${q[3]}</span></div>`).join('') + '</div>';
  };
  DO.rel = () => { $('h-r').innerHTML = P(`<b class="text-amber-300">${rel($('h-a').value, $('h-b').value)}</b>`); };
  DO.quiz = () => {
    const k = Object.keys(T.DATA.ELEMENTS), a = k[Math.random() * 5 | 0], E = T.DATA.ELEMENTS, ask = [['khắc', E[a].beats], ['sinh', E[a].gen]][Math.random() * 2 | 0];
    $('h-r').innerHTML = P(`<b>${esc(E[a].name)} ${ask[0]} hành nào?</b>`) + k.filter(x => x !== a).map(x => B('ans', esc(E[x].name), `data-ok="${x === ask[1] ? 1 : 0}"`)).join('');
    $('h-r').querySelectorAll('[data-do=ans]').forEach(b => { b.onclick = () => { UI.toast(b.dataset.ok === '1' ? 'Đúng rồi!' : 'Chưa đúng, thử lại.', b.dataset.ok === '1' ? 'emerald' : 'rose'); if (b.dataset.ok === '1') DO.quiz(); }; });
  };

  // ---------- Khung giao diện ----------
  const GRP = [['Thân, hơi thở, dinh dưỡng', ['tho', 'an']], ['Trời và đất', ['gay', 'era', 'lich']], ['Tâm, đức, mục tiêu', ['duc', 'tuan']], ['Phương pháp', ['n1', 'hanh']]];
  const reg = (id, name, grp, view, dos) => { NAME[id] = name; VIEW[id] = view; Object.assign(DO, dos || {}); let g = GRP.find(x => x[0] === grp); if (!g) GRP.push(g = [grp, []]); if (!g[1].includes(id)) g[1].push(id); };
  const root = () => `<div id="lab-root"><select id="lab-sel" style="width:100%;padding:6px 8px;border-radius:7px;background:#070c10;border:1px solid #334155;font-size:12px;color:#fcd34d">${GRP.map(g => `<optgroup label="${g[0]}">${g[1].map(k => `<option value="${k}"${k === cur ? ' selected' : ''}>${NAME[k]}</option>`).join('')}</optgroup>`).join('')}</select><div id="lab-body" style="max-height:62vh;overflow:auto;margin-top:6px">${VIEW[cur]()}</div></div>`;
  function bind() {
    const r = $('lab-root'); if (!r) return;
    const sel = $('lab-sel'); if (sel) sel.onchange = () => open(sel.value);
    r.querySelectorAll('[data-do]').forEach(b => { if (b.dataset.do === 'ans') return; b.onclick = () => { try { DO[b.dataset.do](b); } catch (e) { console.warn('v23', e); } }; });
  }
  function open(id) { if (id) cur = id; if (!VIEW[cur]) cur = 'tho'; const r = $('lab-root'); if (r) { r.outerHTML = root(); bind(); } else { UI._wideNext = true; UI.openModal('Phòng Thực Hành', root(), []); bind(); } }
  const go = id => { UI.closeModal(); setTimeout(() => open(id), 80); };

  // ---------- Nối bách khoa với hành động trong game ----------
  const A = (label, run) => ({ label, run }), L = id => A('Thực hành: ' + NAME[id], () => go(id)), LIFE = A('Mở bảng Sinh hoạt', () => { UI.closeModal(); setTimeout(Lf.open, 80); });
  const MAP = {
    'Tu tiên là gì': [L('tuan')], 'Tam bảo: Tinh, Khí, Thần': [L('tuan')], 'Linh khí, kinh mạch, đan điền': [L('tho')], 'Tọa thiền và hơi thở': [L('tho'), A('Nhập định bế quan', () => T.Cultivation.toggleMeditate())],
    'Linh căn và ngộ tính': [A('Ngộ đạo ngay', () => T.Cultivation.enlighten()), L('n1')], 'Lộ trình cảnh giới': [A('Đột phá', () => { UI.closeModal(); T.Cultivation.breakthrough(); })], 'Tâm ma và đột phá': [A('Tịnh hóa Tâm ma', () => T.Cultivation.suppressDemon()), L('duc')],
    'Thiên kiếp': [A('Đột phá, độ kiếp', () => { UI.closeModal(); T.Cultivation.breakthrough(); })], 'Âm dương': [L('lich')], 'Ngũ hành': [L('hanh')], 'Bát quái': [L('hanh')], 'Thiên can, địa chi': [L('lich')], 'Mười hai canh giờ': [L('lich')], 'Hai mươi bốn tiết khí': [L('lich')],
    'Trái Đất': [L('era'), L('gay')], 'Mặt trăng': [L('lich')], 'Mùa và khí hậu': [L('gay')], 'Thời tiết và cơ thể': [LIFE], 'Bầu trời trong game': [L('lich'), L('gay')], 'Ăn uống': [L('an'), LIFE], 'Giấc ngủ': [A('Ngủ 8 giờ', () => { UI.closeModal(); setTimeout(Lf.sleep, 80); }), L('n1')],
    'Vận động và khí công': [L('tho')], 'Tịch cốc': [LIFE], 'Sinh hoạt trong game': [LIFE], 'Sinh, lão, bệnh, tử': [L('tuan')], 'Vô thường': [L('lich')], 'Nhân quả': [L('duc')], 'Ngũ thường': [L('duc')], 'Tri túc, tâm bình': [L('duc')], 'Gia đình và sư môn': [L('duc')],
    'Thời gian và thọ nguyên': [L('tuan')], 'Vòng lặp khoa học': [L('n1')], 'Thí nghiệm trên chính mình (N=1)': [L('n1')], 'Ngũ hành trong game': [L('hanh')]
  };
  function dyn(title, ch) {
    const D = T.DATA, ent = o => Array.isArray(o) ? o.map(x => [x.id, x]) : Object.entries(o || {}), f = o => ent(o).find(([, v]) => v.name === title), s = S(), sy = T.Systems;
    if (/Công Pháp/.test(ch)) { const a = f(D.ARTS); return a ? [A('Nâng cấp công pháp', () => sy.upgradeArt(a[0]))] : []; }
    if (/Nơi Tu Luyện/.test(ch)) { const p = f(D.PLACES); return p ? [A('Đến nơi này', () => { if (s.realmIdx < p[1].minRealm && !s.custom.godMode) return UI.toast('Cần đạt ' + D.REALMS[p[1].minRealm].name + '!', 'rose'); s.placeId = p[0]; T.State.save(); UI.renderAll(); UI.toast('Đã đến ' + p[1].name, 'emerald'); })] : []; }
    if (/Vật Phẩm/.test(ch)) { const i = f(D.ITEMS); return i ? [i[1].price > 0 ? A(`Mua 1 (${sy.getMarketPrice(i[0])} linh thạch)`, () => sy.buyItem(i[0])) : null, A(`Dùng 1 (có ${(s.bag || {})[i[0]] || 0})`, () => sy.useItem(i[0]))].filter(Boolean) : []; }
    if (/Trận Pháp/.test(ch)) { let x; if ((x = f(D.FORMATIONS))) return [A('Bày trận', () => sy.activateFormation(x[0]))]; if ((x = f(D.PETS))) return [A('Nhận linh thú', () => sy.adoptPet(x[0]))]; if ((x = f(D.SECTS))) return [A('Gia nhập tông môn', () => sy.joinSect(x[0]))]; return []; }
    if (/Bí Cảnh/.test(ch)) { const d = f(D.DUNGEONS); return d ? [A('Vào bí cảnh', () => { UI.closeModal(); setTimeout(() => T.Combat.startDungeon(d[0]), 80); })] : []; }
    return [];
  }
  T.Book.acts = (title, ch) => { try { return MAP[title] || dyn(title, ch); } catch (e) { return []; } };
  T.Lab = { open, ev, go, reg, NAME, VIEW, DO, GRP, util: { P, B, IN, SEL, f1, esc, $, num, S, stats, xpUp, wk, lab, DI, clamp, pad, fmtH, mean, sd } };
  const ui = setInterval(() => {
    const wrap = document.querySelector('#stage-wrap .stage-tag'), sw = wrap && [...wrap.querySelectorAll('button')].find(b => b.textContent === 'Đổi cảnh');
    if (!sw) return; clearInterval(ui);
    const b = document.createElement('button'); b.className = sw.className; b.style.cssText = sw.style.cssText; b.style.marginLeft = '4px'; b.textContent = 'Thực hành'; b.onclick = () => open(); sw.parentNode.insertBefore(b, sw.nextSibling);
  }, 700);
})();
