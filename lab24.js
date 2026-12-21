/* v24: Phòng Thực Hành mở rộng (phần 1: trời, đất, quần áo). Mỗi bài dùng công thức thật và số liệu đang chạy trong game:
   khí tượng kế, đo khoảng cách sét, chỉ số UV, y phục và thân nhiệt, chạng vạng - trăng - thủy triều, tìm hướng bằng bóng gậy, đường đi trên mặt cầu. */
(function () {
  'use strict';
  const T = window.TuTien; if (!T || !T.Lab || !T.Lab.reg || !T.Body || !T.Life || !T.Sky) return;
  const { P, B, IN, SEL, f1, esc, $, num, S, stats, xpUp, wk, lab, DI, clamp, pad, fmtH } = T.Lab.util;
  const Lf = T.Life, Sky = T.Sky, Bd = T.Body, UI = T.UI, reg = T.Lab.reg, D2R = Math.PI / 180, R_EARTH = 6371;
  const INW = w => IN.replace('64px', w), inp = (id, v, w) => `<input id="${id}" ${INW(w || '64px')} value="${v}">`;
  const fmtN = (x, d = 0) => Number(x).toLocaleString('vi-VN', { maximumFractionDigits: d, minimumFractionDigits: d });
  const rday = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  const reward = (key, mins, msg) => { const l = lab(); l.rwr = l.rwr || {}; if (l.rwr[key] === rday()) return false; l.rwr[key] = rday(); xpUp(stats().xpPerSec * 60 * mins); T.State.markDirty(); if (UI.updateHUD) UI.updateHUD(); UI.toast(msg || 'Học được điều mới, tu vi tăng nhẹ.', 'emerald'); return true; };
  const row = (a, b) => `<div style="display:flex;gap:8px;padding:3px 0;border-bottom:1px solid #1e293b"><span style="width:118px;color:#fbbf24">${a}</span><span style="flex:1">${b}</span></div>`;
  const H = t => `<div class="text-amber-300" style="margin:10px 0 3px;font-weight:700;font-size:12px">${t}</div>`;
  const refresh = id => T.Lab.open(id);

  // ---------- công thức dùng chung ----------
  const SATP = t => 6.112 * Math.exp(17.62 * t / (243.12 + t));
  const dewPoint = (t, rh) => { const g = Math.log(rh / 100) + 17.62 * t / (243.12 + t); return 243.12 * g / (17.62 - g); };
  const windChill = (t, v) => 13.12 + .6215 * t - 11.37 * Math.pow(v, .16) + .3965 * t * Math.pow(v, .16);
  const heatIndex = (t, rh) => { const F = t * 1.8 + 32; return ((-42.379 + 2.04901523 * F + 10.14333127 * rh - .22475541 * F * rh - 6.83783e-3 * F * F - 5.481717e-2 * rh * rh + 1.22874e-3 * F * F * rh + 8.5282e-4 * F * rh * rh - 1.99e-6 * F * F * rh * rh) - 32) / 1.8; };
  const pressAt = h => h <= 11000 ? 101.325 * Math.pow(1 - 2.25577e-5 * h, 5.25588) : 22.632 * Math.exp(-(h - 11000) / 6341.6);
  const boilAt = p => 1 / (1 / 373.15 - 8.314 * Math.log(p / 101.325) / 40660) - 273.15;
  const uvName = u => u < 3 ? 'thấp' : u < 6 ? 'trung bình' : u < 8 ? 'cao' : u < 11 ? 'rất cao' : 'cực cao';
  const decl = () => 23.44 * Math.sin(2 * Math.PI * ((Sky.doy || 1) - 80) / 365.25);

  // ---------- 1. Khí tượng kế ----------
  let kh = { a: null, b: null };
  reg('khi', 'Khí tượng kế (nhiệt, ẩm, gió, áp)', 'Trời và đất', () => {
    const C = Lf.clim(), km = C.km || 0, h = km * 1000;
    const t = [['Nhiệt độ không khí', f1(C.T) + '°C'], ['Cảm giác như', f1(C.AT ?? C.T) + '°C' + (C.T <= 10 ? ' (gió lạnh)' : C.T >= 26.7 ? ' (chỉ số nóng)' : '')], ['Độ ẩm tương đối', Math.round(C.RH ?? 0) + '%'], ['Điểm sương', f1(C.Td ?? 0) + '°C'], ['Gió', Math.round(C.wind ?? 0) + ' km/h'], ['Độ cao', fmtN(h) + ' m'], ['Khí áp', f1(C.P ?? 101.3) + ' kPa (' + f1((C.P ?? 101.3) / 101.325 * 100, 0) + '% mực biển)'], ['Oxy hít vào', f1((C.P ?? 101.3) / 101.325 * 100, 0) + '% so với mực biển'], ['Nước sôi ở', f1(boilAt(C.P ?? 101.3)) + '°C'], ['Chỉ số UV', f1(C.uvi ?? 0) + ' (' + uvName(C.uvi ?? 0) + ')']];
    const a = kh.a, b = kh.b;
    return P('Mọi số đo lấy từ mô hình thời tiết đang chạy trong game: điểm sương theo công thức Magnus, gió lạnh theo NWS/Canada 2001, chỉ số nóng theo Rothfusz, khí áp theo khí quyển chuẩn ISA. Hãy so với đời thật.') + t.map(r => row(...r)).join('') +
      H('Tự đo tốc độ giảm nhiệt theo độ cao') + P('Đo ở thấp, ngự kiếm lên cao (nút ▲), đo lần hai. Nên đặt Ngày đêm là Dừng để nhiệt độ ngày đêm không làm lệch số. Giảm nhiệt = (T₁ − T₂) / (h₂ − h₁).') +
      `<div style="font-size:12px;color:#cbd5e1">A: ${a ? f1(a.km, 2) + ' km, ' + f1(a.T) + '°C' : 'chưa đo'} · B: ${b ? f1(b.km, 2) + ' km, ' + f1(b.T) + '°C' : 'chưa đo'}</div>` + B('khi_a', 'Đo A') + B('khi_b', 'Đo B') + B('khi_clr', 'Xóa') + '<div id="khi-r"></div>' +
      H('Máy tính: gió lạnh, chỉ số nóng, điểm sương') + `<div style="font-size:12px">Nhiệt độ °C ${inp('kc-t', f1(C.T, 1), '56px')} Gió km/h ${inp('kc-v', Math.round(C.wind ?? 10), '56px')} Độ ẩm % ${inp('kc-h', Math.round(C.RH ?? 60), '56px')}</div>` + B('khi_calc', 'Tính') + '<div id="kc-r"></div>' +
      H('Độ cao → khí áp, oxy, điểm sôi') + `<div style="font-size:12px">Độ cao (m) ${inp('kp-h', 3000, '72px')}</div>` + B('khi_alt', 'Tính') + '<div id="kp-r"></div>';
  }, {
    khi_a: () => { const C = Lf.clim(); kh.a = { km: C.km || 0, T: C.T, u: Sky.st.utc }; refresh('khi'); },
    khi_b: () => {
      const C = Lf.clim(); kh.b = { km: C.km || 0, T: C.T, u: Sky.st.utc }; refresh('khi'); const a = kh.a, b = kh.b; if (!a) return UI.toast('Hãy đo A trước.', 'amber');
      const dk = b.km - a.km; if (Math.abs(dk) < .3) return $('khi-r').innerHTML = P('Hai lần đo cách nhau dưới 300 m độ cao nên sai số quá lớn. Hãy bay cao hơn (cần Trúc Cơ trở lên).');
      const rate = (a.T - b.T) / dk, dh = Math.abs(b.u - a.u);
      $('khi-r').innerHTML = P(`Giảm nhiệt = (${f1(a.T)} − ${f1(b.T)}) / ${f1(dk, 2)} = <b class="text-amber-300">${f1(rate)} °C/km</b>. Khí quyển chuẩn: 6,5 °C/km (không khí khô lý thuyết 9,8 °C/km). ${dh > 1 ? 'Hai lần đo cách nhau ' + f1(dh) + ' giờ game nên nhiệt độ ngày đêm làm lệch kết quả.' : ''}`);
      if (Math.abs(rate - 6.5) < 1.2 && dh < 2 && dk > 0) reward('khi', 3, 'Đo được tốc độ giảm nhiệt gần 6,5 °C/km, thu hoạch nhỏ về tu vi.');
    },
    khi_clr: () => { kh = { a: null, b: null }; refresh('khi'); },
    khi_calc: () => {
      const t = num('kc-t'), v = num('kc-v'), rh = num('kc-h'); if (isNaN(t) || isNaN(v) || isNaN(rh) || rh <= 0 || rh > 100) return UI.toast('Nhập nhiệt độ, gió, độ ẩm (1 đến 100).', 'amber');
      const td = dewPoint(t, rh), parts = [`Điểm sương ${f1(td)}°C (chênh ${f1(t - td)}°C so với nhiệt độ${t - td < 2.5 ? ', gần bão hòa nên dễ có sương mù, đọng sương' : ''}).`];
      if (t <= 10 && v >= 4.8) { const w = windChill(t, v); parts.push(`Gió lạnh ${f1(w)}°C${w <= -28 ? ', mức có nguy cơ tê cóng da trong vài chục phút' : ''}.`); } else parts.push('Gió lạnh chỉ áp dụng khi nhiệt độ ≤ 10°C và gió ≥ 4,8 km/h.');
      if (t >= 26.7 && rh >= 40) { const hi = heatIndex(t, rh); parts.push(`Chỉ số nóng ${f1(hi)}°C: ${hi < 32 ? 'cần thận trọng' : hi < 39 ? 'rất thận trọng, dễ kiệt sức nếu hoạt động lâu' : hi < 51 ? 'nguy hiểm, có thể say nóng' : 'cực kỳ nguy hiểm'}.`); } else parts.push('Chỉ số nóng chỉ áp dụng khi từ 26,7°C và độ ẩm từ 40%.');
      $('kc-r').innerHTML = P(parts.join('<br>'));
    },
    khi_alt: () => { const h = num('kp-h'); if (isNaN(h) || h < 0) return UI.toast('Nhập độ cao từ 0 mét.', 'amber'); const p = pressAt(h); $('kp-r').innerHTML = P(`Ở ${fmtN(h)} m: khí áp <b class="text-amber-300">${f1(p)} kPa</b> (${f1(p / 101.325 * 100, 0)}% mực biển), oxy hít vào bằng ${f1(p / 101.325 * 100, 0)}% so với mực biển, nước sôi ở <b class="text-amber-300">${f1(boilAt(p))}°C</b>, nhiệt độ chuẩn ${f1(15 - 6.5 * Math.min(h, 11000) / 1000)}°C. ${h > 2500 ? 'Trên 2.500 m có thể say độ cao, cần leo từ từ.' : ''}`); }
  });

  // ---------- 2. Sấm sét ----------
  let sm = { t0: 0, d: 0, hear: true };
  const hookSam = () => {
    Lf.onFlash = () => { const b = $('sam-box'); if (!b) return; sm.t0 = performance.now(); sm.hear = false; b.style.background = '#fff'; b.style.color = '#111'; b.textContent = 'CHỚP!'; setTimeout(() => { const x = $('sam-box'); if (x) { x.style.background = '#0b1220'; x.style.color = '#94a3b8'; x.textContent = 'Đếm giây... bấm "Nghe sấm" khi thấy chữ SẤM'; } }, 200); };
    Lf.onThunder = () => { const b = $('sam-box'); if (b) { b.style.color = '#fbbf24'; b.textContent = 'SẤM!'; } };
  };
  reg('sam', 'Sấm sét và tiếng ồn', 'Trời và đất', () => {
    hookSam(); const C = Lf.clim(), c = 331.3 + .606 * C.T;
    return P(`Ánh sáng tới gần như tức thì, âm thanh đi ${f1(c, 0)} m/s ở ${f1(C.T, 0)}°C (v = 331,3 + 0,606·T), nên mỗi 3 giây giữa chớp và sấm ứng với khoảng 1 km. Bấm "Phóng sét" (hoặc chờ trời giông), thấy chớp thì đếm, nghe sấm thì bấm "Nghe sấm".`) +
      '<div id="sam-box" style="height:84px;border-radius:10px;background:#0b1220;display:flex;align-items:center;justify-content:center;font-size:18px;color:#94a3b8;text-align:center;margin:6px 0">Chờ sét...</div>' + B('sam_go', 'Phóng sét giả lập') + B('sam_hear', 'Nghe sấm!') + '<div id="sam-r"></div>' +
      P('An toàn: chớp và sấm cách nhau dưới 30 giây (khoảng 10 km) là đã trong tầm sét, hãy vào nhà hoặc xe, chờ 30 phút sau tiếng sấm cuối mới ra ngoài. Không trú dưới cây cao đơn độc.') +
      H('Tiếng ồn và thính lực') + P('Giới hạn NIOSH: 85 dBA trong 8 giờ, cứ tăng 3 dB thì thời gian cho phép giảm một nửa: t = 8 / 2^((L − 85)/3) giờ.') +
      `<div style="font-size:12px">Mức ồn dB ${inp('no-l', 95)} Số giờ mỗi ngày ${inp('no-h', 2)}</div>` + B('sam_noise', 'Tính liều ồn') + '<div id="no-r"></div>';
  }, {
    sam_go: () => { hookSam(); sm.d = .3 + Math.random() * 2.7; Lf.strike(sm.d); },
    sam_hear: () => {
      if (!sm.t0 || sm.hear) return UI.toast('Hãy phóng sét trước, rồi bấm khi nghe sấm.', 'amber'); sm.hear = true; const dt = (performance.now() - sm.t0) / 1000, c = 331.3 + .606 * Lf.clim().T, est = dt * c, tr = sm.d * 1000;
      $('sam-r').innerHTML = P(`Bạn đếm ${f1(dt, 2)} giây → khoảng cách ≈ ${f1(dt, 2)} × ${f1(c, 0)} = <b class="text-amber-300">${fmtN(est)} m</b> (${f1(dt / 3, 1)} km theo quy tắc 3 giây mỗi km). Khoảng cách thật: ${fmtN(tr)} m, sai lệch ${f1(Math.abs(est - tr) / tr * 100, 0)}%. Phản xạ người khoảng 0,25 giây tương ứng ±85 m.`);
      if (Math.abs(est - tr) / tr < .25) reward('sam', 2, 'Đo khoảng cách sét khá chính xác, tu vi tăng nhẹ.');
    },
    sam_noise: () => { const L = num('no-l'), h = num('no-h'); if (isNaN(L) || isNaN(h) || h <= 0) return UI.toast('Nhập mức ồn và số giờ.', 'amber'); const ok = 8 / Math.pow(2, (L - 85) / 3), dose = h / ok * 100; $('no-r').innerHTML = P(`Ở ${L} dB, thời gian cho phép ${ok >= 1 ? f1(ok) + ' giờ' : f1(ok * 60, 0) + ' phút'}. Bạn ở ${h} giờ: liều ${f1(dose, 0)}% giới hạn ${dose > 100 ? '<b class="text-rose-300">(vượt, nên giảm âm lượng hoặc đeo nút tai)</b>' : '(an toàn)'}.`); }
  });

  // ---------- 3. Chỉ số UV ----------
  reg('uv', 'Chỉ số UV và nắng', 'Trời và đất', () => {
    const C = Lf.clim(), u = C.uvi ?? 0, eff = Bd.uvE ?? u, MED = [['I (rất sáng)', 200], ['II (sáng)', 300], ['III', 400], ['IV (nâu nhạt)', 500], ['V (nâu)', 700], ['VI (sẫm)', 1000]];
    const sun = ['Thoải mái, không cần che chắn.', 'Đội mũ, kính, bôi kem SPF 30+ nếu ở ngoài lâu.', 'Che chắn kỹ, tìm bóng râm giữa trưa, kem SPF 30+.', 'Hạn chế ra nắng giữa trưa, che chắn tối đa.', 'Tránh ra nắng, da bỏng rất nhanh.'][u < 3 ? 0 : u < 6 ? 1 : u < 8 ? 2 : u < 11 ? 3 : 4];
    return P('Chỉ số UV (UVI) = 40 m²/W × bức xạ tia cực tím có hiệu quả gây đỏ da (WHO/WMO/UNEP, 2002). Mô hình game: UVI ≈ 12,5 × (sin độ cao mặt trời)^2,42, tăng khoảng 10% mỗi km độ cao, giảm theo mây.') +
      row('UVI hiện tại', `<b class="text-amber-300">${f1(u)}</b> (${uvName(u)}); sau che chắn: ${f1(eff)}`) + row('Độ cao mặt trời', f1(Math.asin(clamp(Sky.sun.y, -1, 1)) / D2R) + '°') + row('Khuyến nghị WHO', sun) +
      H('Thời gian đến khi da bắt đầu đỏ (ước tính)') + (u >= 1 ? MED.map(m => row('Da loại ' + m[0], `${f1(m[1] / (1.5 * u), 0)} phút`)).join('') + P('Công thức: t = MED / (1,5 × UVI), MED (J/m²) là liều gây đỏ da tối thiểu của từng loại da (thang Fitzpatrick). Số ước lượng thô, không thay lời bác sĩ da liễu. Trong game ngưỡng cháy nắng nới rộng gấp 3 lần để dễ chơi.') : P('Mặt trời thấp hoặc đã lặn nên gần như không có UV.')) +
      P('Nón Lá giảm 70% UV trong game. Vitamin D: vài chục phút nắng mỗi tuần thường đủ với da sáng ở vĩ độ thấp; da sẫm, vĩ độ cao hoặc mùa đông cần nhiều hơn.') + B('uv_life', 'Mở Y phục (đội nón)');
  }, { uv_life: () => { UI.closeModal(); setTimeout(Lf.open, 80); } });

  // ---------- 4. Y phục và thân nhiệt ----------
  const ao = { b: null, c: null, h: null, met: 1.1, wet: 0, src: 'now' };
  const MET = [['Ngồi nghỉ', 1.1], ['Tọa thiền', .9], ['Đi bộ', 2.3], ['Chiến đấu', 3]];
  const selOf = (id, arr, cur) => `<select id="${id}" ${SEL}>${arr.map(x => `<option value="${x.id}"${x.id === cur ? ' selected' : ''}>${esc(x.name)}${x.clo ? ' (' + f1(x.clo, 2) + ' clo)' : ''}</option>`).join('')}</select>`;
  reg('ao', 'Y phục và thân nhiệt', 'Đời sống', () => {
    const L = Bd.lf(), w = L.wear, C = Lf.clim(); if (!ao.b) { ao.b = w.body; ao.c = w.cape; ao.h = w.hat; }
    return P('Ấm hay lạnh phụ thuộc cân bằng giữa nhiệt cơ thể sinh ra (vận động) và nhiệt mất đi (dẫn, đối lưu, bức xạ, bay hơi). Lớp quần áo giữ không khí tĩnh nên cách nhiệt; đơn vị clo: 1 clo = 0,155 m²·K/W. Quần áo ướt dẫn nhiệt nhanh nên mất khoảng một nửa khả năng giữ ấm. Mô hình game: nhiệt độ thoải mái ≈ 29 − 8·clo − 2,2·(MET − 1)·(1 + clo/2).') +
      `<div style="font-size:12px">Áo ${selOf('ao-b', Bd.BODY, ao.b)} Áo mưa ${selOf('ao-c', Bd.CAPE, ao.c)} Nón ${selOf('ao-h', Bd.HAT, ao.h)}</div><div style="font-size:12px;margin-top:4px">Hoạt động <select id="ao-m" ${SEL}>${MET.map(m => `<option value="${m[1]}"${m[1] === ao.met ? ' selected' : ''}>${m[0]} (${m[1]} MET)</option>`).join('')}</select> Độ ướt % ${inp('ao-w', Math.round(L.wet), '52px')}</div>` +
      `<div style="font-size:12px;margin-top:4px">Thời tiết <select id="ao-s" ${SEL}><option value="now"${ao.src === 'now' ? ' selected' : ''}>Hiện tại (${f1(C.AT ?? C.T)}°C cảm giác)</option><option value="man"${ao.src === 'man' ? ' selected' : ''}>Tự nhập</option></select> °C cảm giác ${inp('ao-t', f1(C.AT ?? C.T, 1), '56px')}</div>` +
      B('ao_calc', 'Tính') + B('ao_wear', 'Mặc bộ này') + B('ao_best', 'Gợi ý bộ tốt nhất tôi có') + '<div id="ao-r"></div>';
  }, {
    ao_calc: () => {
      const pick = (id, arr) => arr.find(x => x.id === $(id).value) || arr[0], b = pick('ao-b', Bd.BODY), c = pick('ao-c', Bd.CAPE), h = pick('ao-h', Bd.HAT), met = +$('ao-m').value, wet = clamp(num('ao-w') || 0, 0, 100), man = $('ao-s').value === 'man';
      Object.assign(ao, { b: b.id, c: c.id, h: h.id, met, wet, src: man ? 'man' : 'now' }); const AT = man ? num('ao-t') : (Lf.clim().AT ?? Lf.clim().T); if (isNaN(AT)) return UI.toast('Nhập nhiệt độ cảm giác.', 'amber');
      const clo = (b.clo + c.clo + h.clo) * Bd.dryLoss(wet), comf = Bd.comfort(clo, met), dev = AT - comf, need = (29 - AT - 2.2 * (met - 1)) / (8 + 1.1 * (met - 1));
      $('ao-r').innerHTML = P(`Độ ấm hiệu dụng ${f1(clo, 2)} clo${wet > 0 ? ` (đã trừ do ướt ${Math.round(wet)}%)` : ''}. Nhiệt độ thoải mái ${f1(comf)}°C, ngoài trời cảm giác ${f1(AT)}°C nên chênh <b class="text-amber-300">${f1(dev)}°C</b>: ${dev < -10 ? 'lạnh, dễ cảm và tốn sức' : dev < -4 ? 'hơi lạnh' : dev <= 5 ? 'dễ chịu' : dev <= 10 ? 'nóng' : 'nóng bức, mất nước nhanh'}. Để thoải mái cần khoảng <b>${f1(Math.max(0, need), 1)} clo</b>.`);
    },
    ao_wear: () => { Bd.setWear('body', ao.b); Bd.setWear('cape', ao.c); Bd.setWear('hat', ao.h); refresh('ao'); },
    ao_best: () => {
      const L = Bd.lf(), C = Lf.clim(), AT = C.AT ?? C.T, met = +$('ao-m').value, wet = clamp(num('ao-w') || 0, 0, 100), rain = C.kind === 'rain' || C.kind === 'storm' || C.kind === 'snow'; let best = null;
      Bd.BODY.filter(x => L.own[x.id]).forEach(b => Bd.CAPE.filter(x => L.own[x.id]).forEach(c => Bd.HAT.filter(x => L.own[x.id]).forEach(h => {
        const dev = AT - Bd.comfort((b.clo + c.clo + h.clo) * Bd.dryLoss(wet), met), sc = Math.abs(dev) + (rain ? (1 - (1 - (1 - c.rain) * (1 - h.rain))) * 12 : 0) + ((C.uvi ?? 0) >= 6 ? (1 - h.uv) * 3 : 0); if (!best || sc < best.sc) best = { b, c, h, sc, dev };
      })));
      ao.b = best.b.id; ao.c = best.c.id; ao.h = best.h.id; refresh('ao'); $('ao-r').innerHTML = P(`Gợi ý: ${esc(best.b.name)}${best.c.id !== 'none' ? ', ' + esc(best.c.name) : ''}${best.h.id !== 'none' ? ', ' + esc(best.h.name) : ''}. Chênh nhiệt còn ${f1(best.dev)}°C. Bấm "Mặc bộ này" để thay.`);
    }
  });

  // ---------- 5. Chạng vạng, trăng, thủy triều, nhật nguyệt thực ----------
  const twi = (h0, la, dc) => { const c = (Math.sin(h0 * D2R) - Math.sin(la) * Math.sin(dc)) / (Math.cos(la) * Math.cos(dc)); if (c >= 1) return null; if (c <= -1) return 'cả ngày'; const H = Math.acos(c) / D2R / 15; return [12 - H, 12 + H]; };
  reg('tinh', 'Thiên văn: chạng vạng, trăng, triều', 'Trời và đất', () => {
    const la = (Sky.lat || 0) * D2R, dc = decl() * D2R, age = Sky.age || 0, SYN = 29.530588, ill = Math.round((1 - Math.cos(age / SYN * 2 * Math.PI)) / 2 * 100);
    const T3 = [['Mặt trời mọc, lặn (−0,83°)', -.833], ['Chạng vạng dân dụng (−6°)', -6], ['Chạng vạng hàng hải (−12°)', -12], ['Chạng vạng thiên văn (−18°)', -18]].map(([n, h0]) => { const r = twi(h0, la, dc); return row(n, r === 'cả ngày' ? 'Mặt trời không xuống tới mức này' : r ? `${fmtH(r[0])} đến ${fmtH(r[1])} (giờ mặt trời)` : 'Không xảy ra ở vĩ độ này, hôm nay'); }).join('');
    const dTide = Math.min(Math.abs(((age % 14.765) + 14.765) % 14.765), 14.765 - Math.abs(((age % 14.765) + 14.765) % 14.765)), spring = dTide < 1.8, neap = Math.abs(((age % 14.765) + 14.765) % 14.765 - 7.38) < 1.8;
    const Bq = 2 * Math.PI * ((Sky.doy || 1) - 81) / 364, eot = 9.87 * Math.sin(2 * Bq) - 7.53 * Math.cos(Bq) - 1.5 * Math.sin(Bq), el = Math.asin(clamp(Sky.sun.y, -1, 1)) / D2R;
    return P('Số liệu tính từ vị trí và ngày hiện tại trong game. Giờ ghi theo giờ mặt trời địa phương.') + H('Chạng vạng') + T3 + P('Chạng vạng tối: dân dụng còn đọc được, hàng hải thấy đường chân trời mờ, thiên văn trời mới thật tối. Ở vĩ độ cao mùa hè có thể không bao giờ tối hẳn.') +
      H('Mặt trăng và thủy triều') + row('Tuổi trăng', `${f1(age)} ngày, sáng ${ill}%`) + row('Triều hôm nay', spring ? '<b class="text-amber-300">Triều cường</b> (gần trăng non hoặc tròn: Mặt Trời, Mặt Trăng, Trái Đất thẳng hàng, lực triều cộng lại)' : neap ? 'Triều kém (gần trăng bán nguyệt: hai lực triều lệch pha)' : 'Triều trung bình') +
      P('Một ngày trăng dài khoảng 24 giờ 50 phút nên mỗi ngày trăng mọc trễ khoảng 50 phút; mỗi nơi có hai lần triều lên mỗi 12 giờ 25 phút. Triều cường xảy ra hai lần mỗi tháng.') +
      H('Nhật thực, nguyệt thực') + P(`Nhật thực chỉ xảy ra lúc trăng non, nguyệt thực lúc trăng tròn. Hôm nay: ${age < 1.2 || age > SYN - 1.2 ? 'trăng non (nhật thực chỉ khi trăng nằm đúng ở nút quỹ đạo)' : Math.abs(age - SYN / 2) < 1.2 ? 'trăng tròn (nguyệt thực chỉ khi trăng đi vào bóng Trái Đất)' : 'không phải trăng non hay tròn nên không có thực'}. Quỹ đạo trăng nghiêng 5,1° so với hoàng đạo nên đa số tháng không có thực. Chu kỳ Saros dài 6.585,32 ngày (18 năm 11 ngày 8 giờ) thì các lần thực lặp lại.`) +
      H('Cầu vồng và giờ mặt trời') + row('Độ cao mặt trời', f1(el) + '°') + row('Cầu vồng', el > 0 && el < 42 ? `Có thể thấy khi vừa có nắng vừa có mưa ở phía đối diện mặt trời; đỉnh cung chính cao khoảng ${f1(42 - el)}° (góc 42° quanh điểm đối nhật)` : el >= 42 ? 'Mặt trời cao hơn 42° nên cung cầu vồng nằm dưới đường chân trời' : 'Cần mặt trời trên đường chân trời') +
      row('Phương trình thời gian', `${eot >= 0 ? '+' : '−'}${f1(Math.abs(eot))} phút: giờ mặt trời thật so với giờ trung bình (mặt trời lên đỉnh ${eot >= 0 ? 'sớm' : 'muộn'} hơn 12:00 trung bình)`) + row('Ngày sao, ngày mặt trời', 'Trái Đất quay 360° mất 23 giờ 56 phút 4 giây; thêm khoảng 3 phút 56 giây để mặt trời trở lại cùng vị trí vì Trái Đất đã đi 0,9856° quanh mặt trời');
  });

  // ---------- 6. Tìm hướng bằng bóng gậy ----------
  let hg = []; const shTip = () => { const s = Sky.sun, y = Math.max(s.y, .05); return [-s.x / y, -s.z / y]; }; // (đông, nam) của đầu bóng gậy 1 m
  reg('huong', 'Tìm hướng bằng bóng gậy', 'Trời và đất', () => {
    const up = Sky.sun.y > .08, W2 = 280, sc = 40, pts = hg.map(m => [150 + m.e * sc, 140 - -m.s * sc]), cx = 150, cy = 140;
    // trục: đông sang phải, bắc lên trên; m.s là nam (dương xuống dưới)
    const mk = hg.map(m => `<circle cx="${150 + m.e * sc}" cy="${140 + m.s * sc}" r="4" fill="#fbbf24"/>`).join(''); let ln = '', info = '';
    if (hg.length >= 2) { const a = hg[0], b = hg[hg.length - 1], dx = b.e - a.e, dz = b.s - a.s, ang = Math.atan2(dz, dx) / D2R, err = Math.abs(((ang % 180) + 180) % 180); const e2 = Math.min(err, 180 - err);
      ln = `<line x1="${150 + a.e * sc - dx * sc * 2}" y1="${140 + a.s * sc - dz * sc * 2}" x2="${150 + b.e * sc + dx * sc * 2}" y2="${140 + b.s * sc + dz * sc * 2}" stroke="#34d399" stroke-width="1.5" stroke-dasharray="4 3"/>`;
      info = P(`Đường nối hai đầu bóng lệch ${f1(e2)}° so với hướng Đông–Tây thật. Điểm đầu là phía <b>Tây</b>, điểm sau là phía <b>Đông</b> (bóng chạy ngược chiều mặt trời); vuông góc với đường này là Bắc–Nam. Sai số nhỏ nhất ở xuân phân, thu phân; xa hai ngày đó, đầu bóng vạch một đường cong (hypebol) nên nối hai điểm cách xa nhau sẽ lệch.`); }
    return P('Cách của người đi biển và người cắm trại: cắm gậy thẳng đứng, đánh dấu đầu bóng, chờ 15 đến 20 phút rồi đánh dấu lần nữa. Mặt trời đi từ Đông sang Tây nên đầu bóng đi từ Tây sang Đông; đường nối hai dấu chỉ hướng Đông–Tây.') +
      `<svg viewBox="0 0 300 200" width="100%" style="max-width:360px;background:#0b1220;border-radius:10px"><line x1="150" y1="10" x2="150" y2="190" stroke="#334155"/><line x1="10" y1="140" x2="290" y2="140" stroke="#334155"/><text x="154" y="22" fill="#94a3b8" font-size="11">Bắc</text><text x="262" y="136" fill="#94a3b8" font-size="11">Đông</text><circle cx="150" cy="140" r="5" fill="#a16207"/>${ln}${mk}</svg>` +
      P(`Giờ mặt trời ${fmtH(Sky.loc)}, mặt trời cao ${f1(Math.asin(clamp(Sky.sun.y, -1, 1)) / D2R)}°. ${up ? '' : 'Mặt trời quá thấp hoặc chưa mọc, hãy tua đến ban ngày.'}`) + B('hg_mark', 'Đánh dấu đầu bóng', up ? '' : 'disabled') + B('hg_skip', 'Tua 20 phút') + B('hg_clr', 'Xóa') + info +
      H('Sao Bắc Cực và vĩ độ') + P(`Ở vĩ độ ${f1(Math.abs(Sky.lat || 0))}°${(Sky.lat || 0) >= 0 ? 'B' : 'N'}, cực thiên cầu cao ${f1(Math.abs(Sky.lat || 0))}° so với chân trời (độ cao cực = vĩ độ). Sao Bắc Cực (Polaris) cách cực thật khoảng 0,7° nên đo độ cao của nó cho vĩ độ với sai số dưới 1°. Ban đêm trong game, các sao quay quanh đúng điểm đó.`) +
      P('La bàn từ chỉ Bắc từ, lệch Bắc thật một góc gọi là độ lệch từ (từ −20° đến +20° tùy nơi và năm). Bóng gậy cho Bắc thật nên dùng để hiệu chỉnh.');
  }, {
    hg_mark: () => { if (Sky.sun.y <= .08) return UI.toast('Mặt trời quá thấp.', 'amber'); const [e, s] = shTip(); if (Math.hypot(e, s) > 6) return UI.toast('Bóng quá dài, đợi mặt trời lên cao.', 'amber'); hg.push({ e, s, h: Sky.loc }); if (hg.length > 4) hg.shift(); refresh('huong'); if (hg.length >= 2) reward('huong', 2, 'Tìm được hướng Đông–Tây bằng bóng gậy.'); },
    hg_skip: () => { if (Sky.st.mode === 2) return UI.toast('Đang ở giờ Thực: không tua được.', 'amber'); Sky.st.utc += 1 / 3; setTimeout(() => refresh('huong'), 500); },
    hg_clr: () => { hg = []; refresh('huong'); }
  });

  // ---------- 7. Đường đi trên mặt cầu ----------
  const CITY = [['Hà Nội', 21.03, 105.85], ['TP. Hồ Chí Minh', 10.78, 106.7], ['Tokyo', 35.68, 139.69], ['Paris', 48.86, 2.35], ['New York', 40.71, -74.01], ['Sydney', -33.87, 151.21], ['Cape Town', -33.92, 18.42], ['Quito', -.18, -78.47], ['Reykjavik', 64.15, -21.94]];
  const hav = (a, o, c, d) => { const p1 = a * D2R, p2 = c * D2R, dp = p2 - p1, dl = (d - o) * D2R, h = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2; return 2 * R_EARTH * Math.asin(Math.sqrt(h)); };
  const bearing = (a, o, c, d) => { const p1 = a * D2R, p2 = c * D2R, dl = (d - o) * D2R, y = Math.sin(dl) * Math.cos(p2), x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl); return ((Math.atan2(y, x) / D2R) + 360) % 360; };
  const hubs = () => { try { const Pl = T.Planet, W = T.World, n = W.n(), D = T.DATA; return Pl.hubs(n).map(h => [(D.PLACES[h.k] || {}).name + (h.gz < 0 ? ' (Bắc)' : h.gz > 0 ? ' (Nam)' : ''), -h.gz / Pl.ZMAX * 90, ((h.gx / Pl.C * 360 + 540) % 360 + 360) % 360 - 180]).filter(x => isFinite(x[1])); } catch (e) { return []; } };
  reg('dia', 'Bản đồ: khoảng cách trên mặt cầu', 'Trời và đất', () => {
    const pre = [['Vị trí của bạn trong game', Sky.lat || 0, Sky.lon || 0]].concat(hubs(), CITY), opt = pre.map((p, i) => `<option value="${i}">${esc(p[0])}</option>`).join('');
    return P('Khoảng cách ngắn nhất giữa hai điểm trên mặt cầu (đường tròn lớn) tính bằng công thức haversine: a = sin²(Δφ/2) + cosφ₁·cosφ₂·sin²(Δλ/2), d = 2R·arcsin(√a), với R = 6.371 km. Bản đồ phẳng làm méo khoảng cách nên đường bay thật trông như đường cong.') +
      `<div style="font-size:12px">Từ <select id="d-a" ${SEL}>${opt}</select> đến <select id="d-b" ${SEL}>${opt}</select></div><div style="font-size:12px;margin-top:4px">Hoặc nhập vĩ độ, kinh độ: ${inp('d-la1', f1(Sky.lat || 0, 2), '56px')} ${inp('d-lo1', f1(Sky.lon || 0, 2), '56px')} → ${inp('d-la2', 21.03, '56px')} ${inp('d-lo2', 105.85, '56px')}</div>` + B('dia_pre', 'Dùng hai điểm đã chọn') + B('dia_calc', 'Tính') + '<div id="d-r"></div>' +
      H('Chân trời và độ cong Trái Đất') + `<div style="font-size:12px">Độ cao mắt (m) ${inp('h-h', 1.7, '60px')}</div>` + B('dia_hor', 'Tính') + '<div id="h-r"></div>' +
      H('Thời gian đi bộ đường núi (quy tắc Naismith)') + `<div style="font-size:12px">Quãng đường km ${inp('n-d', 10, '52px')} Leo cao m ${inp('n-a', 600, '56px')}</div>` + B('dia_nai', 'Tính') + '<div id="n-r"></div>';
  }, {
    dia_pre: () => { const pre = [['', Sky.lat || 0, Sky.lon || 0]].concat(hubs(), CITY), a = pre[+$('d-a').value], b = pre[+$('d-b').value]; $('d-la1').value = f1(a[1], 2); $('d-lo1').value = f1(a[2], 2); $('d-la2').value = f1(b[1], 2); $('d-lo2').value = f1(b[2], 2); T.Lab.DO.dia_calc(); },
    dia_calc: () => {
      const a = num('d-la1'), o = num('d-lo1'), c = num('d-la2'), d = num('d-lo2'); if ([a, o, c, d].some(isNaN) || Math.abs(a) > 90 || Math.abs(c) > 90) return UI.toast('Vĩ độ từ −90 đến 90, kinh độ từ −180 đến 180.', 'amber');
      const km = hav(a, o, c, d), br = bearing(a, o, c, d), eq = R_EARTH * D2R * Math.hypot(c - a, (d - o) * Math.cos((a + c) / 2 * D2R)), tz = (d - o) / 15, Pl = T.Planet, tiers = Pl && Pl.TIERS ? Pl.TIERS.map(t => `${t.name}: ${km * 1000 / t.v < 3600 ? f1(km * 1000 / t.v / 60, 1) + ' phút' : f1(km * 1000 / t.v / 3600, 1) + ' giờ'}`).join(' · ') : '';
      $('d-r').innerHTML = P(`Khoảng cách <b class="text-amber-300">${fmtN(km)} km</b> (bằng ${f1(km / 40030 * 100, 1)}% chu vi Trái Đất), hướng đi ban đầu ${f1(br, 0)}° (0° là Bắc, 90° là Đông). Công thức phẳng (xấp xỉ) cho ${fmtN(eq)} km, lệch ${f1(Math.abs(eq - km) / Math.max(km, 1) * 100, 1)}%. Lệch giờ mặt trời khoảng ${f1(Math.abs(tz), 1)} giờ.<br>Đi bộ 5 km/h: ${fmtN(km / 5)} giờ (${f1(km / 5 / 24, 1)} ngày không nghỉ); máy bay 900 km/h: ${f1(km / 900, 1)} giờ.<br>Ngự kiếm trong game: ${tiers}`);
    },
    dia_hor: () => { const h = num('h-h'); if (isNaN(h) || h < 0) return UI.toast('Nhập độ cao từ 0 m.', 'amber'); const d = Math.sqrt(2 * R_EARTH * 1000 * h) / 1000, drop = d * d * 1000 / (2 * R_EARTH); $('h-r').innerHTML = P(`d ≈ √(2·R·h) = √(2 × 6.371.000 × ${h}) ≈ <b class="text-amber-300">${f1(d, 1)} km</b> (đã bỏ qua khúc xạ khí quyển, thực tế thấy xa thêm khoảng 8%). Một vật cách ${f1(d, 1)} km bị mặt cong che khoảng ${f1(drop, 1)} m phần chân.`); },
    dia_nai: () => { const d = num('n-d'), a = num('n-a'); if (isNaN(d) || isNaN(a) || d < 0 || a < 0) return UI.toast('Nhập quãng đường và độ cao leo.', 'amber'); const hrs = d / 5 + a / 600; $('n-r').innerHTML = P(`Naismith (1892): 1 giờ mỗi 5 km đi ngang và thêm 1 giờ mỗi 600 m leo lên: ${d} / 5 + ${a} / 600 = <b class="text-amber-300">${f1(hrs, 1)} giờ</b> (${Math.floor(hrs)} giờ ${Math.round(hrs % 1 * 60)} phút), chưa tính nghỉ. Đi bộ 5 km/h tiêu hao khoảng 3,5 MET, tức ≈ 3,5 kcal mỗi kg mỗi giờ.`); }
  });
})();
