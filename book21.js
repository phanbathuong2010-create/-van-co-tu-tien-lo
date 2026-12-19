/* v21: Vạn Cổ Bách Khoa Toàn Thư. 5 chương kiến thức (tu tiên, vũ trụ, thiên nhiên, dưỡng sinh, nhân sinh)
   và 7 chương dữ liệu tự lấy từ game nên luôn khớp phiên bản. Có tìm kiếm và lưu thành file .txt. */
(function () {
  'use strict';
  const T = window.TuTien; if (!T || !T.UI || !T.DATA) return;
  const esc = s => T.UI.escapeHtml ? T.UI.escapeHtml(String(s ?? '')) : String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const S = [
    ['I. Nhập Môn Tu Tiên', [
      ['Tu tiên là gì', 'Là con đường rèn luyện thân, khí, tâm để kéo dài thọ nguyên và sống hợp với đạo trời. Đạo gia gọi mục tiêu cao nhất là thiên nhân hợp nhất: con người sống thuận theo quy luật tự nhiên.'],
      ['Tam bảo: Tinh, Khí, Thần', 'Tinh là nền vật chất của cơ thể, khí là năng lượng vận hành, thần là ý thức và tinh thần. Ba giai đoạn kinh điển: luyện tinh hóa khí, luyện khí hóa thần, luyện thần hoàn hư.'],
      ['Linh khí, kinh mạch, đan điền', 'Linh khí là năng lượng trời đất, người tu hấp thu qua hơi thở, vận chuyển theo kinh mạch và tích ở đan điền. Có ba đan điền: thượng (giữa hai chân mày), trung (giữa ngực), hạ (dưới rốn).'],
      ['Tọa thiền và hơi thở', 'Ngồi lưng thẳng, thả lỏng vai, thở sâu bằng bụng, chậm và đều, tâm theo hơi thở. Thiền định có thể giúp giảm căng thẳng và tăng tập trung, nên luyện đều mỗi ngày hơn là dồn một lần.'],
      ['Linh căn và ngộ tính', 'Linh căn quyết định tốc độ hấp thu linh khí, càng thuần thì tu càng nhanh. Ngộ tính, cơ duyên và sự cần cù cũng quan trọng không kém, vì chăm chỉ có thể bù cho tư chất.'],
      ['Lộ trình cảnh giới', 'Luyện Khí, Trúc Cơ, Kim Đan, Nguyên Anh, Hóa Thần, Luyện Hư, Hợp Thể, Đại Thừa, rồi Độ Kiếp phi thăng. Mỗi đại cảnh giới là một lần lột xác về thọ nguyên và sức mạnh.'],
      ['Tâm ma và đột phá', 'Đột phá cần tu vi đủ và tâm vững. Tâm ma là chấp niệm, sợ hãi, tham dục của chính mình; vượt qua bằng cách nhìn thẳng vào nó thay vì chạy trốn.'],
      ['Thiên kiếp', 'Ở các đại cảnh giới, người tu phải qua lôi kiếp để chứng minh đạo tâm. Chuẩn bị đan dược, pháp bảo, trận pháp và giữ tâm bình thản là chìa khóa.']]],
    ['II. Vũ Trụ Quan Phương Đông', [
      ['Âm dương', 'Âm và dương đối lập mà nương nhau: ngày và đêm, nóng và lạnh, động và tĩnh. Cân bằng là khỏe mạnh, thái quá hay bất cập đều sinh bệnh.'],
      ['Ngũ hành', 'Tương sinh: Kim sinh Thủy, Thủy sinh Mộc, Mộc sinh Hỏa, Hỏa sinh Thổ, Thổ sinh Kim. Tương khắc: Kim khắc Mộc, Mộc khắc Thổ, Thổ khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim.'],
      ['Bát quái', 'Tám quẻ Càn, Khôn, Chấn, Tốn, Khảm, Ly, Cấn, Đoài tượng trưng trời, đất, sấm, gió, nước, lửa, núi, hồ. Đây là nền tảng của phong thủy và trận pháp.'],
      ['Thiên can, địa chi', 'Mười thiên can (Giáp, Ất, Bính, Đinh, Mậu, Kỷ, Canh, Tân, Nhâm, Quý) ghép với mười hai địa chi (Tý, Sửu, Dần, Mão, Thìn, Tỵ, Ngọ, Mùi, Thân, Dậu, Tuất, Hợi) thành chu kỳ sáu mươi năm.'],
      ['Mười hai canh giờ', 'Mỗi canh giờ dài hai giờ hiện đại: Tý 23-1h, Sửu 1-3h, Dần 3-5h, Mão 5-7h, Thìn 7-9h, Tỵ 9-11h, Ngọ 11-13h, Mùi 13-15h, Thân 15-17h, Dậu 17-19h, Tuất 19-21h, Hợi 21-23h.'],
      ['Hai mươi bốn tiết khí', 'Năm chia 24 tiết khí theo vị trí mặt trời, cách nhau khoảng 15 ngày: Lập Xuân, Xuân Phân, Thanh Minh, Lập Hạ, Hạ Chí, Lập Thu, Thu Phân, Lập Đông, Đông Chí và các tiết khác. Nông dân dựa vào đó gieo trồng, người tu dựa vào đó điều chỉnh ăn ngủ và tu luyện.']]],
    ['III. Trái Đất Và Thiên Nhiên', [
      ['Trái Đất', 'Hình cầu, bán kính khoảng 6.371 km, trục nghiêng 23,44° nên có bốn mùa. Quay một vòng mỗi 24 giờ tạo ra ngày đêm. Cứ 15° kinh độ lệch nhau một giờ, đi về phía đông thì mặt trời lên sớm hơn.'],
      ['Mặt trăng', 'Quay quanh Trái Đất mỗi 29,53 ngày. Mùng một là trăng non, rằm là trăng tròn. Âm lịch dựa trên chu kỳ này nên ngày rằm luôn có trăng tròn.'],
      ['Mùa và khí hậu', 'Vùng nhiệt đới có mùa mưa và mùa khô, vùng ôn đới có xuân, hạ, thu, đông. Nhiệt độ giảm khoảng 6,5°C mỗi km độ cao trong tầng đối lưu nên đỉnh núi lạnh hơn chân núi.'],
      ['Thời tiết và cơ thể', 'Trời lạnh làm cơ thể đốt nhiều năng lượng hơn, trời nóng làm mất nước nhanh hơn. Trong game, nhiệt độ ảnh hưởng tốc độ đói và khát của đạo hữu.'],
      ['Bầu trời trong game', 'Mặt trời, mặt trăng và sao chuyển động theo vĩ độ, kinh độ và ngày trong năm. Nút Ngày đêm chọn Nhanh (một ngày 24 phút), Rất nhanh, Thực (đúng giờ thật) hoặc Dừng.']]],
    ['IV. Dưỡng Sinh Đời Sống', [
      ['Ăn uống', 'Ăn đủ chất, vừa no, uống nước đều trong ngày. Người xưa dặn ăn tám phần no, uống trước khi quá khát.'],
      ['Giấc ngủ', 'Người trưởng thành cần khoảng 7 đến 9 giờ ngủ mỗi đêm. Ngủ đúng giờ giúp phục hồi cơ thể, thiếu ngủ làm giảm trí nhớ, tập trung và sức đề kháng.'],
      ['Vận động và khí công', 'Đi bộ, giãn cơ, khí công, thái cực quyền giữ khớp mềm và khí huyết thông. Vận động nhẹ mỗi ngày tốt hơn tập dồn.'],
      ['Tịch cốc', 'Trong truyện, tịch cốc là bỏ ngũ cốc, sống nhờ linh khí. Ngoài đời, nhịn ăn kéo dài gây hại sức khỏe, hãy ăn uống điều độ.'],
      ['Sinh hoạt trong game', 'Đói, khát, mệt làm giảm tốc độ tu luyện. Từ Trúc Cơ, nhu cầu ăn uống còn 25%; từ Kim Đan còn 5%. Ngủ tám giờ hồi sức và máu. Mở bảng Sinh hoạt để ăn, uống, ngủ.']]],
    ['V. Nhân Sinh', [
      ['Sinh, lão, bệnh, tử', 'Là quy luật của mọi người. Chấp nhận điều đó không phải bi quan mà để sống trọn vẹn từng ngày.'],
      ['Vô thường', 'Không gì giữ nguyên mãi. Vui hay buồn đều qua đi; hiểu vô thường giúp bớt kiêu khi thuận lợi và bớt tuyệt vọng khi khó khăn.'],
      ['Nhân quả', 'Gieo nhân nào gặt quả nấy. Việc thiện việc ác đều để lại dấu vết trong lòng người và trong đời sống; trong game, Tâm ma tích lũy từ thất bại làm giảm cơ hội đột phá, còn bố thí và thiền giúp giảm Tâm ma.'],
      ['Ngũ thường', 'Nhân, nghĩa, lễ, trí, tín: thương người, làm điều đúng, biết kính trọng, sáng suốt, giữ lời. Năm đức này là gốc của người quân tử.'],
      ['Tri túc, tâm bình', 'Biết đủ là giàu. Tham muốn vô hạn sinh ra khổ; giữ lòng bình thản trước được mất là gốc của tâm cảnh vững.'],
      ['Gia đình và sư môn', 'Cha mẹ, anh em, thầy trò là những mối quan hệ nuôi dưỡng mình nhất. Tu thân trước, rồi tề gia, rồi mới tính việc lớn.'],
      ['Thời gian và thọ nguyên', 'Thời gian công bằng với mọi người. Thọ nguyên trong game cạn thì Luân Hồi; ngoài đời, hãy dùng thời gian cho điều mình thật sự coi trọng.']]]
  ];
  const dyn = () => {
    const D = T.DATA, A = o => Array.isArray(o) ? o : Object.values(o || {}), rn = i => typeof i === 'number' ? ((D.REALMS[i] || {}).name || '?') : (i || '?'), el = k => (D.ELEMENTS[k] || {}).name || k || '?', fam = {};
    D.REALMS.forEach(r => { const k = r.name.replace(/\s*(Tầng \d+|Sơ Kỳ|Trung Kỳ|Hậu Kỳ|Chi Cảnh)$/, ''); (fam[k] = fam[k] || []).push(r); });
    const L = (a, f) => A(a).map(f);
    return [
      ['Dữ Liệu · Cảnh Giới', Object.entries(fam).map(([k, a]) => [k, `${a.length} bậc. Thọ nguyên ${a[0].lifespan} đến ${a[a.length - 1].lifespan} năm, khí huyết ${a[0].hp} đến ${a[a.length - 1].hp}, linh lực ${a[0].mp} đến ${a[a.length - 1].mp}.`])],
      ['Dữ Liệu · Ngũ Hành Và Linh Căn', L(D.ELEMENTS, e => [e.name, `Khắc ${el(e.beats)}, sợ ${el(e.weakTo)}, sinh ${el(e.gen)}.`]).concat(L(D.ROOT_QUALITIES, q => [q.name, `Hệ số tốc độ tu luyện ×${q.mult}.`]))],
      ['Dữ Liệu · Công Pháp', L(D.ARTS, a => [a.name, `${a.grade}, hệ ${el(a.el)}, cần ${rn(a.minRealm)}. ${a.desc}`])],
      ['Dữ Liệu · Nơi Tu Luyện', L(D.PLACES, p => [p.name, `Cần ${rn(p.minRealm)}, tốc độ ×${p.mult}. ${p.desc}`])],
      ['Dữ Liệu · Vật Phẩm', L(D.ITEMS, i => [i.name, `${i.desc} (giá ${i.price} linh thạch)`])],
      ['Dữ Liệu · Trận Pháp, Linh Thú, Tông Môn', [].concat(L(D.FORMATIONS, f => [f.name, f.desc]), L(D.PETS, p => [p.name, p.desc]), L(D.SECTS, s => [s.name, s.desc]))],
      ['Dữ Liệu · Bí Cảnh Và Ma Vật', [].concat(L(D.DUNGEONS, d => [d.name, `Khuyến nghị ${rn(d.recRealm)}. ${d.desc}`]), L(D.DEMONS, d => [d.name, d.desc]))]
    ];
  };
  let book = S, ch = 0, q = '';
  const open = () => { try { book = S.concat(T.Book.extra, dyn(), T.Book.live ? (() => { try { return T.Book.live(); } catch (e) { console.warn('v22 kiểm chứng', e); return []; } })() : []); } catch (e) { console.warn('v21 sách', e); book = S.concat(T.Book.extra); } ch = 0; q = ''; T.UI.openModal('Vạn Cổ Bách Khoa Toàn Thư', html(), []); bind(); };
  const actBtns = (t, c) => (T.Book.acts ? T.Book.acts(t, c) : []).map((a, i) => `<button data-act="${i}" data-t="${esc(t)}" data-c="${esc(c)}" style="margin:2px 4px 8px 0;padding:4px 9px;border:1px solid #10b981;border-radius:7px;font-size:11px;color:#6ee7b7">${esc(a.label)}</button>`).join('');
  const TAGS = { KH: ['Khoa học', '#34d399'], TT: ['Truyền thống', '#fbbf24'], TL: ['Triết lý', '#a78bfa'], HC: ['Hư cấu, game', '#f472b6'] }, CTAG = ['TT', 'TT', 'KH', 'KH', 'TL'];
  const rows = () => {
    const ql = q.trim().toLowerCase(), X = T.Book.ext, items = [];
    book.forEach((c, i) => { if (ql || i === ch) c[1].forEach(e => { const x = X[e[0]] || {}; if (!ql || (e[0] + ' ' + e[1] + ' ' + (x.p || '') + ' ' + (x.h || '')).toLowerCase().includes(ql)) items.push([e, c[0], x.k || (/^Dữ Liệu/.test(c[0]) ? 'HC' : CTAG[i] || 'KH'), x]); }); });
    return items.map(([e, cn, k, x]) => `<details style="margin:3px 0;border-bottom:1px solid #1e293b"><summary class="text-amber-300" style="cursor:pointer;padding:5px 0">${esc(e[0])} <span style="font-size:10px;color:${TAGS[k][1]}">[${TAGS[k][0]}]</span>${ql ? ' <span class="text-[10px] text-slate-500">· ' + esc(cn) + '</span>' : ''}</summary><p class="text-[12px] text-slate-300" style="padding:2px 0 6px;line-height:1.6">${esc(e[1])}</p>${x.p ? `<p class="text-[12px] text-slate-300" style="padding:0 0 6px;line-height:1.6"><b class="text-emerald-300">Chứng minh, cơ sở:</b> ${esc(x.p)}</p>` : ''}${x.h ? `<p class="text-[12px] text-slate-300" style="padding:0 0 9px;line-height:1.6"><b class="text-sky-300">Cách làm khoa học:</b> ${esc(x.h)}</p>` : ''}${actBtns(e[0], cn)}</details>`).join('') || '<p class="text-xs text-slate-400">Không tìm thấy mục nào.</p>';
  };
  const tabs = () => book.map((c, i) => `<button data-bk="${i}" style="padding:4px 8px;margin:2px;border-radius:6px;font-size:11px;border:1px solid ${i === ch && !q ? '#f59e0b' : '#475569'}">${esc(c[0])}</button>`).join('');
  const html = () => `<div id="bk-root"><input id="bk-q" type="search" placeholder="Tìm: nhân quả, Kim Đan, mùa, ngủ..." value="${esc(q)}" style="width:100%;padding:7px 9px;border-radius:7px;background:#070c10;border:1px solid #334155;font-size:12px;margin-bottom:6px"><div id="bk-tabs">${tabs()}</div><div id="bk-list" style="max-height:48vh;overflow:auto;margin-top:6px">${rows()}</div><button data-bk="txt" style="margin-top:8px;padding:5px 10px;border:1px solid #475569;border-radius:7px;font-size:12px">Lưu cả cuốn thành file .txt</button> <button data-bk="lab" style="margin-top:8px;padding:5px 10px;border:1px solid #10b981;border-radius:7px;font-size:12px;color:#6ee7b7">Phòng Thực Hành</button></div>`;
  function bind() {
    const r = document.getElementById('bk-root'); if (!r) return;
    r.querySelectorAll('[data-bk]').forEach(b => { b.onclick = () => { if (b.dataset.bk === 'txt') return save(); if (b.dataset.bk === 'lab') return T.Lab && T.Lab.go('tho'); ch = +b.dataset.bk; q = ''; document.getElementById('bk-q').value = ''; document.getElementById('bk-tabs').innerHTML = tabs(); document.getElementById('bk-list').innerHTML = rows(); bind(); }; });
    r.querySelectorAll('[data-act]').forEach(b => { b.onclick = () => { const a = ((T.Book.acts && T.Book.acts(b.dataset.t, b.dataset.c)) || [])[+b.dataset.act]; if (a) a.run(); }; });
    document.getElementById('bk-q').oninput = e => { q = e.target.value; document.getElementById('bk-tabs').innerHTML = tabs(); document.getElementById('bk-list').innerHTML = rows(); bind(); };
  }
  function save() {
    const o = ['VẠN CỔ BÁCH KHOA TOÀN THƯ', '']; book.forEach(c => { o.push('== ' + c[0] + ' =='); c[1].forEach(e => { const x = T.Book.ext[e[0]] || {}; o.push('- ' + e[0] + ': ' + e[1]); if (x.p) o.push('  Chứng minh, cơ sở: ' + x.p); if (x.h) o.push('  Cách làm khoa học: ' + x.h); }); o.push(''); });
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([o.join('\n')], { type: 'text/plain;charset=utf-8' })); a.download = 'van-co-bach-khoa-toan-thu.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  const ui = setInterval(() => {
    const wrap = document.querySelector('#stage-wrap .stage-tag'), sw = wrap && [...wrap.querySelectorAll('button')].find(b => b.textContent === 'Đổi cảnh');
    if (!sw) return; clearInterval(ui);
    const b = document.createElement('button'); b.className = sw.className; b.style.cssText = sw.style.cssText; b.style.marginLeft = '4px'; b.textContent = 'Bách khoa'; b.onclick = open; sw.parentNode.insertBefore(b, sw.nextSibling);
  }, 600);
  T.Book = { open, ext: {}, extra: [], live: null, acts: null };
})();
