/* v24: Phòng Thực Hành mở rộng (phần 2: cơ thể, trí nhớ, thói quen, đọc bằng chứng).
   Các bài dùng ngày thật theo đồng hồ máy khi theo dõi thói quen và ôn tập (đời sống thật), còn lại dùng giờ trong game. */
(function () {
  'use strict';
  const T = window.TuTien; if (!T || !T.Lab || !T.Lab.reg || !T.Body || !T.Life || !T.Sky) return;
  const { P, B, IN, SEL, f1, esc, $, num, S, stats, xpUp, wk, lab, DI, clamp, pad, fmtH, mean, sd } = T.Lab.util;
  const Lf = T.Life, Sky = T.Sky, Bd = T.Body, UI = T.UI, reg = T.Lab.reg, INW = w => IN.replace('64px', w), inp = (id, v, w) => `<input id="${id}" ${INW(w || '64px')} value="${v}">`;
  const rday = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), dstr = d => { const x = new Date(d * 864e5 + new Date().getTimezoneOffset() * 6e4); return pad(x.getDate()) + '/' + pad(x.getMonth() + 1); };
  const reward = (key, mins, msg) => { const l = lab(); l.rwr = l.rwr || {}; if (l.rwr[key] === rday()) return false; l.rwr[key] = rday(); xpUp(stats().xpPerSec * 60 * mins); T.State.markDirty(); if (UI.updateHUD) UI.updateHUD(); UI.toast(msg || 'Học được điều mới, tu vi tăng nhẹ.', 'emerald'); return true; };
  const row = (a, b) => `<div style="display:flex;gap:8px;padding:3px 0;border-bottom:1px solid #1e293b"><span style="width:118px;color:#fbbf24">${a}</span><span style="flex:1">${b}</span></div>`;
  const H = t => `<div class="text-amber-300" style="margin:10px 0 3px;font-weight:700;font-size:12px">${t}</div>`;
  const refresh = id => T.Lab.open(id), med = a => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0; };
  const spark = (a, w = 260, h = 46) => { if (a.length < 2) return ''; const lo = Math.min(...a), hi = Math.max(...a), sp = hi - lo || 1; return `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${w}px;background:#0b1220;border-radius:8px"><polyline fill="none" stroke="#34d399" stroke-width="2" points="${a.map((v, i) => (4 + i * (w - 8) / (a.length - 1)).toFixed(1) + ',' + (h - 5 - (v - lo) / sp * (h - 10)).toFixed(1)).join(' ')}"/></svg>`; };

  // ---------- 1. Đo phản xạ (PVT rút gọn) ----------
  let pv = { on: false, n: 0, rt: [], fs: 0, t0: 0, timer: 0, shown: false };
  const pvArea = (txt, bg, col) => { const a = $('pv-area'); if (a) { a.style.background = bg; a.style.color = col || '#e2e8f0'; a.textContent = txt; } };
  const pvNext = () => { if (pv.n >= 10) return pvEnd(); pv.shown = false; pvArea('Chờ... (đừng chạm sớm)', '#0b1220', '#94a3b8'); pv.timer = setTimeout(() => { pv.shown = true; pv.t0 = performance.now(); pvArea('CHẠM!', '#16a34a', '#fff'); }, 2000 + Math.random() * 6000); };
  const pvEnd = () => {
    pv.on = false; clearTimeout(pv.timer); const rt = pv.rt, m = med(rt), lap = rt.filter(x => x > 500).length, l = lab(); l.rt = l.rt || []; const L = Bd.lf();
    l.rt.push([rday(), Math.round(m), lap, Math.round(L.rest)]); if (l.rt.length > 40) l.rt.shift(); T.State.markDirty(); pvArea('Xong', '#0b1220'); if ($('pv-area')) refresh('phan'); reward('phan', 2, 'Đã đo phản xạ hôm nay.');
  };
  reg('phan', 'Đo phản xạ (độ tỉnh táo)', 'Thân, hơi thở, dinh dưỡng', () => {
    const l = lab(), h = l.rt || [];
    return P('Bài đo độ tỉnh táo kiểu PVT (Psychomotor Vigilance Task), thước đo chuẩn của nghiên cứu thiếu ngủ (Dinges, 1985; Basner & Dinges, 2011). Bản rút gọn này gồm 10 lần chạm. Thiếu ngủ làm thời gian phản xạ tăng và xuất hiện "lapse" (chậm hơn 500 ms). Chỉ so sánh với chính bạn ở cùng điều kiện (cùng thiết bị, cùng giờ), vì màn hình và cảm ứng có độ trễ riêng.') +
      '<div id="pv-area" style="height:110px;border-radius:12px;background:#0b1220;display:flex;align-items:center;justify-content:center;font-size:20px;color:#94a3b8;touch-action:manipulation;user-select:none;margin:6px 0">Bấm Bắt đầu</div>' + B('pv_go', pv.on ? 'Đang đo...' : 'Bắt đầu (10 lần)') +
      (h.length ? H('Lịch sử (phản xạ trung vị, ms)') + spark(h.map(x => x[1])) + h.slice(-6).reverse().map(x => row(dstr(x[0]), `${x[1]} ms, lapse ${x[2]}, độ mệt trong game ${x[3]}`)).join('') + P(`Trung bình ${Math.round(mean(h.map(x => x[1])))} ms. Giá trị người khỏe mạnh thường khoảng 200 đến 300 ms; chênh lệch hằng ngày của bạn mới là điều đáng quan sát.`) : P('Chưa có số đo. Hãy đo vào cùng giờ mỗi ngày trong vài ngày, ghi nhận giấc ngủ đêm trước để tự thấy mối liên hệ (thí nghiệm N=1).'));
  }, {
    pv_go: () => {
      clearTimeout(pv.timer); pv = { on: true, n: 0, rt: [], fs: 0, t0: 0, timer: 0, shown: false }; refresh('phan'); const a = $('pv-area'); if (!a) return;
      const tap = () => {
        if (!pv.on) return; if (!pv.shown) { pv.fs++; clearTimeout(pv.timer); pvArea('Chạm sớm! Làm lại lần này', '#b91c1c', '#fff'); return setTimeout(pvNext, 900); }
        const dt = performance.now() - pv.t0; pv.rt.push(dt); pv.n++; pv.shown = false; pvArea(Math.round(dt) + ' ms', '#0b1220', '#fbbf24'); setTimeout(pvNext, 700);
      };
      a.onpointerdown = e => { e.preventDefault(); tap(); }; pvNext();
    }
  });

  // ---------- 2. Đo nhịp tim và nhịp thở bằng chạm ----------
  let mc = { on: false, taps: 0, t0: 0, dur: 30, kind: 'hr', timer: 0 };
  reg('mach', 'Đo nhịp tim, nhịp thở bằng chạm', 'Thân, hơi thở, dinh dưỡng', () => {
    const l = lab(), h = l.hr || [], b = l.br || [];
    return P('Ngồi yên 5 phút, đặt hai ngón tay lên cổ tay (động mạch quay) hoặc cạnh cổ. Bấm "Bắt đầu", rồi chạm vào ô mỗi khi cảm thấy một nhịp mạch trong 30 giây; nhịp tim = số lần × 2. Người lớn nghỉ ngơi thường 60 đến 100 nhịp/phút (AHA), người tập luyện có thể thấp hơn. Đo nhịp thở: chạm mỗi lần thở ra trong 60 giây; bình thường 12 đến 20 lần/phút.') +
      '<div id="mc-area" style="height:110px;border-radius:12px;background:#0b1220;display:flex;align-items:center;justify-content:center;font-size:20px;color:#94a3b8;touch-action:manipulation;user-select:none;margin:6px 0">Chọn loại đo rồi bấm Bắt đầu</div>' + B('mc_hr', 'Đo mạch (30 giây)') + B('mc_br', 'Đo nhịp thở (60 giây)') +
      (h.length ? H('Nhịp tim nghỉ (lần/phút)') + spark(h.map(x => x[1])) + P(`Gần đây: ${h.slice(-7).map(x => x[1]).join(', ')}. Trung bình ${Math.round(mean(h.map(x => x[1])))}. Nhịp tim nghỉ tăng cao hơn thường lệ vài chục phút sau khi thức dậy có thể do thiếu ngủ, căng thẳng, bệnh hoặc caffeine.`) : '') + (b.length ? P(`Nhịp thở gần đây: ${b.slice(-7).map(x => x[1]).join(', ')} lần/phút.`) : '');
  }, {
    mc_hr: () => mcStart('hr', 30), mc_br: () => mcStart('br', 60)
  });
  function mcStart(kind, dur) {
    clearInterval(mc.timer); mc = { on: true, taps: 0, t0: 0, dur, kind, timer: 0 }; const a = $('mc-area'); if (!a) return; a.textContent = 'Chạm mỗi ' + (kind === 'hr' ? 'nhịp mạch' : 'lần thở ra') + ' (đồng hồ chạy từ lần chạm đầu)';
    a.onpointerdown = e => { e.preventDefault(); if (!mc.on) return; if (!mc.t0) { mc.t0 = performance.now(); mc.timer = setInterval(upd, 250); } mc.taps++; upd(); };
    const upd = () => { const t = (performance.now() - mc.t0) / 1000; if (t >= mc.dur) return end(); a.textContent = mc.taps + ' lần · còn ' + Math.ceil(mc.dur - t) + ' giây'; };
    const end = () => {
      clearInterval(mc.timer); mc.on = false; const v = Math.round(mc.taps * 60 / mc.dur), l = lab(), arr = kind === 'hr' ? (l.hr = l.hr || []) : (l.br = l.br || []); arr.push([rday(), v]); if (arr.length > 40) arr.shift(); T.State.markDirty(); if ($('mc-area')) refresh('mach');
      const r = $('mc-area'); if (r) r.textContent = v + (kind === 'hr' ? ' nhịp/phút' : ' lần thở/phút'); UI.toast(kind === 'hr' ? `Nhịp tim nghỉ khoảng ${v}/phút (${v < 60 ? 'chậm, thường gặp ở người luyện tập' : v <= 100 ? 'trong mức bình thường' : 'nhanh hơn mức nghỉ thông thường'}).` : `Nhịp thở ${v} lần/phút (${v >= 12 && v <= 20 ? 'bình thường' : 'ngoài khoảng 12 đến 20'}).`, 'emerald'); reward('mach', 2, 'Đã ghi số đo cơ thể hôm nay.');
    };
  }

  // ---------- 3. Giấc ngủ ----------
  const tmin = s => { const m = /^(\d{1,2})[:h](\d{2})?$/.exec(String(s).trim()); return m ? (+m[1] * 60 + (+m[2] || 0)) % 1440 : NaN; }, hhmm = m => pad(((m % 1440) + 1440) % 1440 / 60) + ':' + pad(((m % 1440) + 1440) % 1440 % 60);
  reg('ngu', 'Giấc ngủ và nhịp sinh học', 'Thân, hơi thở, dinh dưỡng', () => {
    const L = Bd.lf(), log = L.slog || [], last7 = log.slice(-7), tot = last7.reduce((a, x) => a + x[1], 0), avg = last7.length ? tot / last7.length : 0, debt = last7.length ? Math.max(0, last7.length * 7 - tot) : 0;
    return P('Nhịp sinh học (đồng hồ sinh học) chạy gần 24,2 giờ (Czeisler 1999) và được ánh sáng buổi sáng chỉnh về 24 giờ; ánh sáng xanh buổi tối làm trễ giờ ngủ. Một giấc ngủ gồm các chu kỳ khoảng 90 phút (từ 80 đến 110). Người lớn cần từ 7 giờ trở lên mỗi đêm (AASM/SRS 2015); ngủ dưới 6 giờ làm tăng nguy cơ cảm lạnh khoảng 4 lần so với trên 7 giờ (Prather 2015).') +
      H('Tính giờ đi ngủ theo chu kỳ 90 phút') + `<div style="font-size:12px">Giờ muốn thức dậy ${inp('sl-w', '06:30', '60px')}</div>` + B('ngu_calc', 'Tính giờ đi ngủ') + `<div style="font-size:12px;margin-top:6px">Giờ định đi ngủ ${inp('sl-b', '23:00', '60px')}</div>` + B('ngu_calc2', 'Tính giờ thức dậy') + '<div id="sl-r"></div>' +
      H('Cà phê: giờ cuối cùng nên uống') + P('Caffeine có thời gian bán thải trung bình khoảng 5 giờ (từ 1,5 đến 9,5 giờ). Uống 400 mg ngay cả 6 giờ trước khi ngủ vẫn giảm hơn 1 giờ ngủ (Drake 2013).') + `<div style="font-size:12px">Giờ đi ngủ ${inp('sl-c', '23:00', '60px')}</div>` + B('ngu_caf', 'Tính') + '<div id="sc-r"></div>' +
      H('Nhật ký giấc ngủ trong game') + (log.length ? log.slice(-7).reverse().map(x => row(dstr(x[0]) || '', `${f1(x[1], 1)} giờ, chất lượng ${x[2]}%, bắt đầu lúc ${fmtH(x[3])}`)).join('') + P(`Trung bình ${f1(avg)} giờ/đêm, thiếu hụt so với 7 giờ: ${f1(debt)} giờ. Ngủ ban ngày, quá lạnh hoặc quá nóng làm giấc nông hơn (chất lượng thấp).`) : P('Chưa có nhật ký. Bấm "Ngủ 8 giờ" khi trời tối để thấy chất lượng giấc ngủ theo giờ và nhiệt độ.')) +
      B('ngu_sleep', 'Ngủ 8 giờ') + B('ngu_nap', 'Chợp mắt 20 phút') + B('ngu_life', 'Mở Sinh hoạt');
  }, {
    ngu_calc: () => { const w = tmin($('sl-w').value); if (isNaN(w)) return UI.toast('Nhập giờ dạng 06:30.', 'amber'); $('sl-r').innerHTML = P('Đi ngủ lúc (đã tính 15 phút để chìm vào giấc): ' + [6, 5, 4].map(n => `<b class="text-amber-300">${hhmm(w - n * 90 - 15)}</b> (${n} chu kỳ, ${f1(n * 1.5)} giờ)`).join(' · ')); },
    ngu_calc2: () => { const b = tmin($('sl-b').value); if (isNaN(b)) return UI.toast('Nhập giờ dạng 23:00.', 'amber'); $('sl-r').innerHTML = P('Nên thức dậy lúc: ' + [4, 5, 6].map(n => `<b class="text-amber-300">${hhmm(b + 15 + n * 90)}</b> (${n} chu kỳ)`).join(' · ')); },
    ngu_caf: () => { const b = tmin($('sl-c').value); if (isNaN(b)) return UI.toast('Nhập giờ dạng 23:00.', 'amber'); $('sc-r').innerHTML = P(`Nên uống ly cuối trước ${hhmm(b - 480)} (cách 8 giờ). Tối thiểu 6 giờ trước, tức ${hhmm(b - 360)}; sau mốc đó caffeine vẫn còn khoảng một nửa trong máu.`); },
    ngu_sleep: () => { UI.closeModal(); setTimeout(() => Bd.sleep(8), 80); }, ngu_nap: () => Bd.nap(20), ngu_life: () => { UI.closeModal(); setTimeout(Lf.open, 80); }
  });

  // ---------- 4. Thói quen 66 ngày, ý định nếu–thì, Pomodoro ----------
  let pm = { t: 0, left: 0, on: false };
  reg('thoiquen', 'Thói quen 66 ngày, tập trung', 'Tâm, đức, mục tiêu', () => {
    const l = lab(), h = l.habit, today = rday(), done = h && h.days.includes(today); let streak = 0; if (h) { let d = done ? today : today - 1; while (h.days.includes(d)) { streak++; d--; } }
    return P('Nghiên cứu của Lally và cộng sự (2010) theo dõi 96 người tập một thói quen mới: thời gian để thói quen thành tự động có trung vị 66 ngày, khoảng từ 18 đến 254 ngày; bỏ lỡ một ngày không làm hỏng quá trình. Kế hoạch "nếu... thì..." (ý định thực hiện) tăng khả năng đạt mục tiêu (Gollwitzer & Sheeran 2006, hiệu ứng d ≈ 0,65). Bài này đếm theo ngày thật (đồng hồ máy).') +
      (h ? `<div style="font-size:12px;color:#cbd5e1;margin:6px 0">Thói quen: <b class="text-amber-300">${esc(h.name)}</b><br>Kế hoạch: ${esc(h.cue)}<br>Đã làm <b>${h.days.length}</b> ngày (chuỗi hiện tại ${streak}); mục tiêu trung vị 66 ngày: ${Math.min(100, Math.round(h.days.length / 66 * 100))}%.</div>` + B('hb_done', done ? 'Hôm nay đã làm' : 'Hôm nay tôi đã làm', done ? 'disabled' : '') + B('hb_clear', 'Đặt lại') +
        (h.auto && h.auto.length ? P('Mức tự động (1 đến 7) gần đây: ' + h.auto.slice(-6).map(x => x[1]).join(', ')) : '') + `<div style="font-size:12px">Tự đánh giá: "Tôi làm việc này mà không cần nghĩ" (1 đến 7): ${inp('hb-a', 4, '40px')}</div>` + B('hb_auto', 'Ghi mức tự động') :
        `<div style="font-size:12px;margin:6px 0">Thói quen nhỏ muốn tập ${inp('hb-n', 'Uống một cốc nước', '190px')}<br>Nếu ${inp('hb-c', 'tôi vừa thức dậy', '120px')} thì tôi sẽ ${inp('hb-d', 'uống một cốc nước', '120px')}</div>` + B('hb_set', 'Bắt đầu')) +
      H('Tập trung 25 phút (Pomodoro)') + P('Kỹ thuật 25 phút làm, 5 phút nghỉ (Cirillo, thập niên 1980). Bằng chứng khoa học riêng cho con số 25 còn hạn chế, nhưng làm việc theo khối thời gian có nghỉ ngắn là hợp lý vì sự tập trung giảm dần theo thời gian.') +
      `<div id="pm-r" style="font-size:13px;color:#fcd34d;margin:4px 0">${pm.on ? 'Đang tập trung...' : 'Chưa chạy'}</div>` + B('pm_go', pm.on ? 'Dừng' : 'Bắt đầu 25 phút');
  }, {
    hb_set: () => { const n = $('hb-n').value.trim(), c = $('hb-c').value.trim(), d = $('hb-d').value.trim(); if (!n || !c || !d) return UI.toast('Điền đủ ba ô.', 'amber'); lab().habit = { name: n, cue: `Nếu ${c} thì tôi sẽ ${d}.`, start: rday(), days: [], auto: [] }; T.State.markDirty(); refresh('thoiquen'); },
    hb_done: () => { const h = lab().habit; if (!h || h.days.includes(rday())) return; h.days.push(rday()); T.State.markDirty(); const n = h.days.length; if ([7, 21, 66].includes(n)) { xpUp(stats().xpPerSec * 60 * (n === 66 ? 20 : n === 21 ? 8 : 3)); UI.toast(`Đã duy trì ${n} ngày. Tu vi tăng.`, 'emerald'); } else UI.toast(`Ghi nhận ngày thứ ${n}.`, 'emerald'); refresh('thoiquen'); },
    hb_auto: () => { const h = lab().habit, v = clamp(Math.round(num('hb-a')), 1, 7); if (!h || isNaN(v)) return; h.auto = h.auto || []; h.auto.push([rday(), v]); if (h.auto.length > 30) h.auto.shift(); T.State.markDirty(); refresh('thoiquen'); },
    hb_clear: () => { lab().habit = null; T.State.markDirty(); refresh('thoiquen'); },
    pm_go: () => {
      if (pm.on) { clearInterval(pm.t); pm.on = false; return refresh('thoiquen'); } pm = { on: true, left: 1500, t: 0 };
      pm.t = setInterval(() => { pm.left--; const r = $('pm-r'); if (r) r.textContent = 'Còn ' + pad(pm.left / 60) + ':' + pad(pm.left % 60); if (pm.left <= 0) { clearInterval(pm.t); pm.on = false; T.Lab.ev('focus', 25); reward('pm', 5, 'Hoàn thành 25 phút tập trung. Nghỉ 5 phút nhé.'); if ($('pm-r')) refresh('thoiquen'); } }, 1000); refresh('thoiquen');
    }
  });

  // ---------- 5. Ôn tập ngắt quãng (hộp Leitner) với thẻ từ Bách Khoa ----------
  const CARDS = () => (T.Book && T.Book.cards) || [];
  const BOX = [1, 2, 4, 8, 16, 32]; let sr = { cur: null, shown: false };
  const srState = () => { const l = lab(); l.srs = l.srs || {}; l.srd = l.srd || { day: 0, newN: 0, done: 0 }; if (l.srd.day !== rday()) l.srd = { day: rday(), newN: 0, done: 0 }; return l; };
  const srPick = () => {
    const l = srState(), c = CARDS(), today = rday(); let pick = null;
    const due = c.map((x, i) => [i, l.srs[i]]).filter(([i, s]) => s && s.due <= today).sort((a, b) => a[1].due - b[1].due); if (due.length) pick = due[0][0];
    else if (l.srd.newN < 5) { const nw = c.map((x, i) => i).filter(i => !l.srs[i]); if (nw.length) pick = nw[0]; }
    return pick;
  };
  reg('on', 'Ôn tập ngắt quãng (thẻ nhớ)', 'Tâm, đức, mục tiêu', () => {
    const l = srState(), c = CARDS(), today = rday(), due = Object.keys(l.srs).filter(i => l.srs[i].due <= today).length, learned = Object.keys(l.srs).filter(i => l.srs[i].b >= 3).length;
    if (sr.cur == null || !c[sr.cur]) { sr.cur = srPick(); sr.shown = false; } const q = sr.cur != null ? c[sr.cur] : null;
    return P('Hai kỹ thuật học có bằng chứng mạnh: <b>truy hồi chủ động</b> (tự nhớ lại thay vì đọc lại, Roediger & Karpicke 2006) và <b>lặp lại ngắt quãng</b> (Cepeda và cộng sự 2006). Hộp Leitner: nhớ đúng thì thẻ lên hộp sau với khoảng cách 1, 2, 4, 8, 16, 32 ngày; quên thì về hộp 1. Thẻ lấy từ các mục của Bách Khoa. Đếm theo ngày thật.') +
      row('Thẻ có trong bộ', c.length) + row('Đến hạn hôm nay', due) + row('Đã thuộc (từ hộp 4)', learned) + row('Thẻ mới hôm nay', l.srd.newN + '/5') +
      (q ? `<div style="border:1px solid #334155;border-radius:10px;padding:10px;margin:8px 0"><div class="text-[11px] text-slate-500">${esc(q[2] || '')}</div><div style="font-size:14px;color:#f1f5f9;margin:4px 0">${esc(q[0])}</div>${sr.shown ? `<div style="font-size:13px;color:#fcd34d;margin:6px 0">${esc(q[1])}</div>` + B('sr_ok', 'Nhớ đúng') + B('sr_no', 'Quên') : B('sr_show', 'Hiện đáp án')}</div>` : P('Hôm nay không còn thẻ nào đến hạn. Hãy quay lại ngày mai.'));
  }, {
    sr_show: () => { sr.shown = true; refresh('on'); },
    sr_ok: () => srAns(true), sr_no: () => srAns(false)
  });
  function srAns(ok) {
    const l = srState(), i = sr.cur; if (i == null) return; const s = l.srs[i]; if (!s) l.srd.newN++;
    const b = ok ? Math.min(5, (s ? s.b : 0) + 1) : 0; l.srs[i] = { b, due: rday() + (ok ? BOX[b] : 1) }; l.srd.done++; sr.cur = null; sr.shown = false; T.State.markDirty();
    if (ok && l.srd.done === 5) reward('sr', 3, 'Ôn xong 5 thẻ hôm nay, tu vi tăng nhẹ.'); refresh('on');
  }

  // ---------- 6. Nước, lửa, vệ sinh ----------
  let hw = { on: false, t: 0, left: 0 };
  const HW = ['Lòng bàn tay chà vào nhau', 'Mu bàn tay, đan ngón', 'Kẽ ngón tay', 'Mu các ngón (úp vào lòng bàn kia)', 'Ngón cái xoay', 'Đầu ngón tay cào vào lòng bàn tay'];
  reg('nuoc', 'Nước sạch, lửa, rửa tay', 'Đời sống', () => {
    const C = Lf.clim(), L = Bd.lf(), km = C.km || 0, now = Date.now();
    return H('Nước uống an toàn') + P(`Nước trong chưa chắc sạch. Đun sôi sủi bọt mạnh <b>1 phút</b> (<b>3 phút</b> nếu trên 2.000 m, vì nước sôi ở nhiệt độ thấp hơn) diệt vi khuẩn, virus và kén ký sinh (WHO, CDC). Ở độ cao hiện tại (${f1(km * 1000, 0)} m) nên đun <b>${km >= 2 ? 3 : 1} phút</b>. Khi tiêu chảy hãy bù nước và muối: 1 lít nước sạch, 6 thìa cà phê đường, nửa thìa cà phê muối (dung dịch bù điện giải theo WHO).`) +
      B('nu_wild', 'Uống nước suối chưa đun') + B('nu_ors', 'Pha nước bù điện giải (-1 đá)') +
      H('Lửa trại: tam giác lửa và an toàn') + P('Lửa cần đủ ba thứ: nhiên liệu, oxy, nhiệt. Bỏ một thứ là tắt. An toàn: dọn sạch lá khô quanh ít nhất 3 m, xếp đá thành vòng, không bao giờ bỏ lửa không người trông, dập bằng nước rồi khuấy tro cho đến khi nguội hẳn, không nhóm khi gió lớn hay mùa khô hanh.') +
      row('Trạng thái lửa', L.fireUntil > now ? `đang cháy, còn ${Math.ceil((L.fireUntil - now) / 1000)} giây` : 'chưa nhóm') + B('nu_fire', 'Nhóm lửa (-1 đá)') + B('nu_out', 'Dập lửa') +
      H('Rửa tay đúng cách (20 giây)') + P('Rửa tay với xà phòng ít nhất 20 giây giúp loại phần lớn vi sinh vật (CDC); quy trình đầy đủ của WHO là 40 đến 60 giây. Xà phòng làm vỡ lớp màng lipid của một số virus và nhũ hóa chất bẩn nên khi chà xát, vi sinh vật bị trôi đi.') +
      `<div id="hw-r" style="font-size:13px;color:#fcd34d;margin:4px 0">${hw.on ? HW[Math.min(5, Math.floor((20 - hw.left) / 3.4))] + ' · còn ' + hw.left + ' giây' : 'Chưa chạy'}</div>` + B('nu_wash', hw.on ? 'Dừng' : 'Bắt đầu rửa tay') + row('Độ sạch trong game', Math.round(L.clean) + '/100');
  }, {
    nu_wild: () => { Bd.do('wild'); refresh('nuoc'); },
    nu_ors: () => { Bd.do('ors'); refresh('nuoc'); },
    nu_fire: () => { Bd.fire(); setTimeout(() => refresh('nuoc'), 200); },
    nu_out: () => { Bd.endFire('Đã dập lửa, khuấy tro cho nguội.'); refresh('nuoc'); },
    nu_wash: () => {
      if (hw.on) { clearInterval(hw.t); hw.on = false; return refresh('nuoc'); } hw = { on: true, left: 20, t: 0 };
      hw.t = setInterval(() => { hw.left--; const r = $('hw-r'); if (r) r.textContent = HW[Math.min(5, Math.floor((20 - hw.left) / 3.4))] + ' · còn ' + hw.left + ' giây'; if (hw.left <= 0) { clearInterval(hw.t); hw.on = false; const L = Bd.lf(); L.clean = clamp(L.clean + 20, 0, 100); T.Lab.ev('wash', 1); T.State.markDirty(); UI.toast('Rửa tay đủ 20 giây, tay sạch hơn.', 'emerald'); reward('nuoc', 1, 'Rửa tay đúng cách: tu vi tăng nhẹ.'); if ($('hw-r')) refresh('nuoc'); } }, 1000); refresh('nuoc');
    }
  });

  // ---------- 7. Đọc bằng chứng ----------
  const EV = [
    ['"Tôi uống trà X ba hôm là hết cảm." Đây là loại bằng chứng nào?', ['Giai thoại (ca đơn lẻ)', 'Thử nghiệm ngẫu nhiên có đối chứng', 'Tổng quan hệ thống'], 0, 'Một người kể lại chưa có nhóm đối chứng; cảm lạnh vốn tự khỏi sau 7 đến 10 ngày nên không thể quy cho trà.'],
    ['"Phân tích gộp 40 thử nghiệm ngẫu nhiên cho thấy tập thể dục giảm trầm cảm mức nhẹ đến vừa."', ['Giai thoại', 'Tổng quan hệ thống, phân tích gộp', 'Ý kiến chuyên gia'], 1, 'Gộp nhiều thử nghiệm tốt cho độ tin cậy cao nhất trong thang bằng chứng, miễn là các nghiên cứu gộp có chất lượng tốt.'],
    ['Theo dõi 10.000 người suốt 20 năm thấy người ăn nhiều rau ít bệnh tim. Kết luận hợp lý?', ['Rau chắc chắn chữa bệnh tim', 'Có liên quan, nhưng chưa chứng minh nhân quả vì còn yếu tố gây nhiễu', 'Không có ý nghĩa gì'], 1, 'Nghiên cứu quan sát. Người ăn nhiều rau thường cũng ít hút thuốc, vận động nhiều hơn (yếu tố gây nhiễu).'],
    ['200 người được chia ngẫu nhiên: nhóm A uống thuốc, nhóm B uống giả dược, cả người uống lẫn người đánh giá không biết ai ở nhóm nào. Tên thiết kế?', ['Nghiên cứu ca bệnh', 'Thử nghiệm ngẫu nhiên đối chứng mù đôi', 'Khảo sát cắt ngang'], 1, 'Ngẫu nhiên hóa cân bằng các yếu tố ẩn; mù đôi loại bỏ thiên kiến kỳ vọng.'],
    ['"Đạo không thể sai; điều gì xảy ra cũng là do đạo." Mệnh đề này có kiểm chứng khoa học được không?', ['Được, bằng cách quan sát nhiều hơn', 'Không, vì không có kết quả nào có thể bác bỏ nó (tiêu chí khả bác bỏ của Popper)', 'Được, nếu hỏi các thiền sư'], 1, 'Một giả thuyết giải thích mọi kết quả thì không dự đoán gì cả. Điều này không có nghĩa nó vô nghĩa với đời sống, chỉ là nó nằm ngoài khoa học thực nghiệm.'],
    ['Doanh số kem và số ca đuối nước cùng tăng vào mùa hè. Điều gì xảy ra?', ['Kem gây đuối nước', 'Đuối nước làm người ta mua kem', 'Cả hai cùng bị yếu tố thứ ba (nắng nóng) thúc đẩy'], 2, 'Tương quan không phải nhân quả; cần tìm biến gây nhiễu chung.'],
    ['Một giáo sư nổi tiếng khẳng định điều gì đó nhưng không đưa số liệu. Độ tin cậy?', ['Cao vì ông là giáo sư', 'Thấp hơn nhiều so với dữ liệu: ý kiến chuyên gia là bậc thấp nhất trong thang chứng cứ', 'Bằng với thử nghiệm lâm sàng'], 1, 'Chuyên gia vẫn có thể sai; hãy hỏi số liệu và nguồn.'],
    ['Quảng cáo: "Thải độc cơ thể trong 7 ngày". Câu hỏi hợp lý nhất?', ['Mua ngay kẻo hết', 'Độc nào, đo bằng xét nghiệm gì, trước và sau ra sao?', 'Nếu nhiều người dùng thì chắc đúng'], 1, 'Gan và thận đã thải độc liên tục. Một tuyên bố cần định nghĩa đo lường được.'],
    ['Bạn dùng thuốc chống đông và định uống thảo dược từ cỏ St John (ban ngày). Việc nên làm?', ['Cứ uống, vì thảo dược tự nhiên nên lành', 'Hỏi dược sĩ hoặc bác sĩ trước: cỏ St John làm giảm hiệu lực của nhiều thuốc (kích hoạt enzym CYP3A4)', 'Uống gấp đôi cho nhanh'], 1, '"Tự nhiên" không có nghĩa là an toàn; nhiều thảo dược tương tác thuốc hoặc gây tổn thương gan.'],
    ['Thử nghiệm chỉ 12 người, không nhóm đối chứng, kết quả "rất khả quan". Đánh giá?', ['Rất đáng tin', 'Cỡ mẫu nhỏ, không đối chứng: chỉ gợi ý để nghiên cứu tiếp', 'Đã chứng minh'], 1, 'Mẫu nhỏ dễ dao động ngẫu nhiên và hiệu ứng giả dược.'],
    ['Bạn tự theo dõi 7 ngày giấc ngủ nền rồi 14 ngày đi ngủ sớm và ghi năng lượng buổi sáng. Đây là gì?', ['Thí nghiệm N=1 (đo nền rồi can thiệp)', 'Thử nghiệm mù đôi', 'Phân tích gộp'], 0, 'Thiết kế A–B đơn giản; hữu ích cho cá nhân nhưng có thiên kiến vì bạn biết mình đang thử.'],
    ['"Đã được chứng minh lâm sàng" nhưng không nêu nghiên cứu nào. Việc nên làm?', ['Tin vì có chữ lâm sàng', 'Hỏi tên nghiên cứu, cỡ mẫu, có đối chứng không, ai tài trợ', 'Bỏ qua mọi quảng cáo'], 1, 'Cụm từ quảng cáo không phải bằng chứng; hãy tìm nguồn có thể kiểm tra.'],
    ['Thấy một bài báo nói "nghiên cứu mới chứng minh X". Vì sao nên thận trọng?', ['Một nghiên cứu đơn lẻ hiếm khi "chứng minh"; cần được lặp lại bởi nhóm khác', 'Vì mọi bài báo đều sai', 'Vì nghiên cứu mới luôn tệ hơn'], 0, 'Khoa học tích lũy; khủng hoảng tái lặp cho thấy nhiều kết quả đơn lẻ không lặp lại được.']
  ];
  let ev = { i: -1, score: 0, n: 0, shown: false };
  reg('doc', 'Đọc bằng chứng (luyện tư duy)', 'Phương pháp', () => {
    if (ev.i < 0) ev.i = Math.floor(Math.random() * EV.length); const q = EV[ev.i];
    return P('Luyện phân loại bằng chứng và nhận ra ngụy biện: bậc chứng cứ (giai thoại, quan sát, thử nghiệm ngẫu nhiên, tổng quan hệ thống), tương quan khác nhân quả, tiêu chí khả bác bỏ, và an toàn khi dùng thảo dược.') + row('Điểm', `${ev.score}/${ev.n}`) +
      `<div style="border:1px solid #334155;border-radius:10px;padding:10px;margin:8px 0"><div style="font-size:13px;color:#f1f5f9">${esc(q[0])}</div>${q[1].map((o, k) => `<button data-do="doc_ans" data-k="${k}" style="display:block;width:100%;text-align:left;margin:5px 0;padding:6px 8px;border:1px solid #475569;border-radius:8px;font-size:12px">${esc(o)}</button>`).join('')}<div id="doc-r"></div></div>`;
  }, {
    doc_ans: b => {
      const k = +b.dataset.k, q = EV[ev.i]; if (ev.shown) return; ev.shown = true; ev.n++; const ok = k === q[2]; if (ok) ev.score++;
      $('doc-r').innerHTML = P(`<b class="${ok ? 'text-emerald-300' : 'text-rose-300'}">${ok ? 'Đúng.' : 'Chưa đúng.'}</b> ${esc(q[3])}`) + B('doc_next', 'Câu tiếp'); const nx = document.querySelector('#doc-r [data-do="doc_next"]'); if (nx) nx.onclick = () => T.Lab.DO.doc_next();
      if (ev.n === 5 && ev.score >= 4) reward('doc', 3, 'Đọc bằng chứng tốt: tu vi tăng nhẹ.');
    },
    doc_next: () => { let n = ev.i; while (n === ev.i && EV.length > 1) n = Math.floor(Math.random() * EV.length); ev.i = n; ev.shown = false; refresh('doc'); }
  });
  // bấm nút đáp án: lab23 bỏ qua nút có data-do="ans", nên bài này tự gắn sự kiện qua bind chung (data-do khác "ans")
})();
