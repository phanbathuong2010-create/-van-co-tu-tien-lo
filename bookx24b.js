/* v24: phần máy của Bách Khoa. (1) nối MỌI mục với ít nhất một hành động thực hành trong game;
   (2) tự sinh chứng minh và cách kiểm cho các mục dữ liệu (công pháp, nơi tu luyện, vật phẩm...) từ số liệu thật của game;
   (3) thêm vào chương Kiểm Chứng: kiểm công thức tốc độ tu luyện bằng số và báo cáo độ phủ chứng minh, thực hành. */
(function () {
  'use strict';
  const T = window.TuTien; if (!T || !T.Book || !T.Lab || !T.Body || !T.DATA) return;
  const UI = T.UI, Lf = T.Life, Bd = T.Body, D = T.DATA, f = (x, n = 2) => Number(x).toFixed(n).replace('.', ','), arr = o => Array.isArray(o) ? o : Object.values(o || {});
  const A = (label, run) => ({ label, run }), L = id => A('Thực hành: ' + T.Lab.NAME[id], () => T.Lab.go(id));
  const LIFE = A('Mở bảng Sinh hoạt', () => { UI.closeModal(); setTimeout(Lf.open, 80); });
  const TAB = (id, name) => A('Mở tab ' + name, () => { UI.closeModal(); const b = document.querySelector('[data-tab="' + id + '"]'); if (b) b.click(); });
  const MED = A('Nhập định bế quan', () => T.Cultivation.toggleMeditate()), BREAK = A('Đột phá', () => { UI.closeModal(); T.Cultivation.breakthrough(); });
  const ENL = A('Ngộ đạo ngay', () => T.Cultivation.enlighten()), SUP = A('Tịnh hóa Tâm ma', () => T.Cultivation.suppressDemon());
  const SLEEP = A('Ngủ 8 giờ', () => { UI.closeModal(); setTimeout(() => Bd.sleep(8), 80); });
  const SKIP = (h, lb) => A(lb || ('Tua đến ' + String(Math.floor(h)).padStart(2, '0') + ':' + (h % 1 ? '30' : '00')), () => Bd.skipTo(h));
  const FARM = A('Mở Linh Điền', () => { UI.closeModal(); setTimeout(() => T.World.openFarmModal(), 80); });
  const FIRE = A('Nhóm lửa (-1 đá)', () => Bd.fire()), TEA = A('Uống trà gừng (-1 đá)', () => Bd.do('tea')), DRINK = A('Uống nước bầu (đã đun)', () => Lf.act('drink'));
  const UNTIL = A('Ngủ đến sáng (06:00)', () => { UI.closeModal(); setTimeout(() => Bd.sleepUntil(6), 80); });
  const BOOK = id => A('Mở phòng thực hành', () => T.Lab.go(id));

  // ---------- 1. Hành động cho mọi mục kiến thức ----------
  const M = {
    'Tu tiên là gì': [L('tuan'), L('n1')], 'Tam bảo: Tinh, Khí, Thần': [L('ngu'), L('mach'), L('phan')], 'Linh khí, kinh mạch, đan điền': [L('tho'), MED], 'Tọa thiền và hơi thở': [L('tho'), MED],
    'Linh căn và ngộ tính': [ENL, L('thoiquen')], 'Lộ trình cảnh giới': [TAB('cultivate', 'Tu Luyện'), BREAK], 'Tâm ma và đột phá': [SUP, L('duc')], 'Thiên kiếp': [L('sam'), BREAK],
    'Âm dương': [L('ngu'), L('lich')], 'Ngũ hành': [L('hanh')], 'Bát quái': [L('hanh')], 'Thiên can, địa chi': [L('lich')], 'Mười hai canh giờ': [L('lich'), SKIP(23)], 'Hai mươi bốn tiết khí': [L('lich'), L('gay')],
    'Trái Đất': [L('era'), L('gay'), L('dia')], 'Mặt trăng': [L('tinh'), L('lich')], 'Mùa và khí hậu': [L('khi'), L('gay')], 'Thời tiết và cơ thể': [L('ao'), LIFE, L('khi')], 'Bầu trời trong game': [L('tinh'), L('huong')],
    'Ăn uống': [L('an'), LIFE], 'Giấc ngủ': [L('ngu'), SLEEP], 'Vận động và khí công': [L('tho'), L('dia')], 'Tịch cốc': [LIFE, L('an')], 'Sinh hoạt trong game': [LIFE],
    'Sinh, lão, bệnh, tử': [L('tuan'), L('mach')], 'Vô thường': [L('thoiquen'), L('lich')], 'Nhân quả': [L('duc'), L('thoiquen')], 'Ngũ thường': [L('duc')], 'Tri túc, tâm bình': [L('duc')], 'Gia đình và sư môn': [L('duc')], 'Thời gian và thọ nguyên': [L('tuan')],
    'Vòng lặp khoa học': [L('n1'), L('doc')], 'Các bậc chứng cứ': [L('doc')], 'Nhãn trong sách này': [L('doc')], 'Thí nghiệm trên chính mình (N=1)': [L('n1')], 'Giới hạn và an toàn': [L('doc'), L('mach')],
    'Nhịp sinh học': [L('ngu'), SKIP(6)], 'Chu kỳ giấc ngủ': [L('ngu')], 'Caffeine và giấc ngủ': [L('ngu')], 'Nhịp tim nghỉ': [L('mach')], 'Thở bụng và thở chậm': [L('tho'), L('mach')], 'Nước và hydrat hóa': [L('an'), DRINK],
    'Đạm, béo, tinh bột, chất xơ': [L('an')], 'Ánh nắng và vitamin D': [L('uv')], 'Ngồi lâu và quy tắc 20-20-20': [L('tho')], 'Tiếng ồn và thính lực': [L('sam')], 'Rửa tay và vệ sinh': [L('nuoc')], 'Cảm lạnh thông thường': [LIFE, L('ngu')], 'Say nóng và hạ thân nhiệt': [L('ao'), L('khi')],
    'Sao Bắc Cực và vĩ độ': [L('huong')], 'Chạng vạng: dân dụng, hàng hải, thiên văn': [L('tinh')], 'Mặt trăng và thủy triều': [L('tinh')], 'Nhật thực, nguyệt thực, chu kỳ Saros': [L('tinh')], 'Khí quyển, áp suất và độ cao': [L('khi')], 'Điểm sôi theo độ cao': [L('khi')],
    'Gió lạnh và chỉ số nóng': [L('khi')], 'Chỉ số UV': [L('uv')], 'Sấm sét: tính khoảng cách': [L('sam')], 'Cầu vồng': [L('tinh')], 'Điểm sương và sương mù': [L('khi')], 'Ngày sao, ngày mặt trời, phương trình thời gian': [L('tinh'), L('gay')],
    'Kinh độ, vĩ độ và múi giờ': [L('dia'), L('gay')], 'Khoảng cách trên mặt cầu': [L('dia')], 'Độ cong Trái Đất và chân trời': [L('dia')], 'Đi bộ đường dài và quy tắc Naismith': [L('dia')], 'La bàn và độ lệch từ': [L('huong')],
    'Ánh sáng và âm thanh: tốc độ': [L('sam')], 'Lửa: tam giác lửa và an toàn': [L('nuoc'), FIRE], 'Giữ ấm: clo và các lớp áo': [L('ao')], 'Vòng tuần hoàn nước': [L('khi')], 'Quang hợp và cây trồng': [FARM],
    'Hình thành thói quen': [L('thoiquen')], 'Ý định thực hiện: nếu thì': [L('thoiquen')], 'Ôn tập ngắt quãng': [L('on')], 'Truy hồi chủ động': [L('on')], 'Giấc ngủ và trí nhớ': [L('ngu'), L('on')], 'Căng thẳng và cách giảm': [L('tho')], 'Kỹ thuật Pomodoro': [L('thoiquen')], 'Thiên kiến xác nhận và ngụy biện': [L('doc')],
    'Châm cứu: bằng chứng nói gì': [L('doc')], 'Gừng, mật ong, trà': [TEA], 'Thảo dược và tương tác thuốc': [L('doc')], 'Thái cực quyền, khí công và thăng bằng': [L('tho')],
    'Mô hình khí hậu của game': [L('khi')], 'Mô hình đói, khát, mệt': [LIFE], 'Mô hình thân nhiệt và y phục': [L('ao')], 'Công thức tốc độ tu luyện': [TAB('cultivate', 'Tu Luyện'), MED], 'Giờ giấc của NPC': [SKIP(23), SKIP(7), UNTIL],
    'Bệnh vặt, vệ sinh, nắng': [LIFE, L('nuoc')], 'Động vật và âm thanh theo giờ': [SKIP(6.5), LIFE], 'Mức độ chân thực': [LIFE],
    'Ngũ hành trong game': [L('hanh')], 'Cảnh giới tăng dần': [TAB('cultivate', 'Tu Luyện')], 'Công thức chân trời': [L('dia')], 'Công thức tốc độ tu luyện (kiểm tra bằng số)': [TAB('cultivate', 'Tu Luyện'), MED], 'Độ phủ chứng minh và thực hành': [A('Mở Phòng Thực Hành', () => T.Lab.go('tho'))]
  };
  const orig = T.Book.acts, el = n => Object.values(D.ELEMENTS).find(e => e.name === n);
  T.Book.acts = (title, ch) => {
    try {
      if (M[title]) return M[title];
      if (/Cảnh Giới/.test(ch)) return [TAB('cultivate', 'Tu Luyện'), BREAK];
      if (/Ngũ Hành Và Linh Căn/.test(ch)) return el(title) ? [L('hanh')] : [TAB('cultivate', 'Tu Luyện')];
      if (/Bí Cảnh/.test(ch) && arr(D.DEMONS).some(d => d.name === title)) return [SUP, L('duc')];
      if (/Công Pháp/.test(ch)) return (orig ? orig(title, ch) : []).concat([TAB('arts', 'Công Pháp')]);
      return orig ? orig(title, ch) : [];
    } catch (e) { return []; }
  };

  // ---------- 2. Chứng minh tự sinh cho mục dữ liệu ----------
  const rn = i => (D.REALMS[i] || {}).name || '?', elN = k => (D.ELEMENTS[k] || {}).name || k || '?', pc = x => f((x || 0) * 100, 0) + '%';
  const fam = () => { const o = {}; D.REALMS.forEach(r => { const k = r.name.replace(/\s*(Tầng \d+|Sơ Kỳ|Trung Kỳ|Hậu Kỳ|Chi Cảnh)$/, ''); (o[k] = o[k] || []).push(r); }); return o; };
  const SRC = ['Dữ liệu của chính game (data.js, stats.js)'], ORDER = ['moc', 'hoa', 'tho', 'kim', 'thuy'];
  T.Book.dynExt = (title, ch) => {
    const mk = (p, h, r) => ({ k: 'HC', p, h, s: SRC, r: r || [] });
    if (/^Kiểm Chứng/.test(ch)) return { k: 'KH', p: 'Số liệu được tính bằng mã ngay khi mở sách, từ dữ liệu đang chạy trong game, nên đối chiếu được trực tiếp.', h: 'Mở tab hoặc bài thực hành tương ứng rồi so số trong mục với số trong game; nếu lệch thì có lỗi cần sửa.', s: ['Mã nguồn và dữ liệu của game'], r: ['Công thức tốc độ tu luyện'] };
    if (/Cảnh Giới/.test(ch)) { const a = fam()[title]; if (!a) return null; const n = a.length, g = n > 1 ? Math.pow(a[n - 1].reqXp / a[0].reqXp, 1 / (n - 1)) : 1; return mk(`${title} gồm ${n} bậc. Tu vi cần tăng từ ${a[0].reqXp} lên ${a[n - 1].reqXp}${n > 1 ? `, trung bình ×${f(g)} mỗi bậc` : ''}; thọ nguyên ${a[0].lifespan} đến ${a[n - 1].lifespan} năm. Mọi con số do game đặt (hư cấu); chương Kiểm Chứng tính độ tăng giữa các cảnh giới lớn.`, `Mở tab Tu Luyện, ghi tu vi cần của bậc đầu và bậc cuối cảnh giới này, tự tính (bậc cuối / bậc đầu)^(1/(n−1)) rồi so với số trên.`, ['Lộ trình cảnh giới']); }
    const e = Object.entries(D.ELEMENTS).find(([, v]) => v.name === title);
    if (e) { const [k, v] = e, i = ORDER.indexOf(k), ok = i >= 0 && ORDER[(i + 1) % 5] === v.gen && ORDER[(i + 2) % 5] === v.beats && ORDER[(i + 3) % 5] === v.weakTo; return mk(`Trong game ${title} sinh ${elN(v.gen)}, khắc ${elN(v.beats)}, bị ${elN(v.weakTo)} khắc. Kiểm tính nhất quán với vòng Mộc, Hỏa, Thổ, Kim, Thủy: sinh là bước +1, khắc là bước +2, bị khắc là bước +3 (mod 5); bảng dữ liệu ${ok ? 'khớp đúng quy tắc này' : 'có chỗ lệch so với quy tắc này'}.`, 'Dùng bài Ngũ hành, bát quái: chọn hai hành, tự đoán sinh hay khắc rồi so với kết quả.', ['Ngũ hành']); }
    const q = arr(D.ROOT_QUALITIES).find(x => x.name === title); if (q) { const mn = Math.min(...arr(D.ROOT_QUALITIES).map(x => x.mult)); return mk(`Hệ số ×${q.mult} nhân thẳng vào tốc độ tu luyện và cộng ${q.rateBonus}% tỉ lệ đột phá. So với phẩm thấp nhất (×${mn}), phẩm này nhanh gấp ${f(q.mult / mn)} lần khi mọi điều kiện khác bằng nhau.`, 'Tốc độ tu luyện tỉ lệ thuận với hệ số này; xem mục Công thức tốc độ tu luyện (kiểm tra bằng số) trong chương Kiểm Chứng.', ['Công thức tốc độ tu luyện']); }
    const a = arr(D.ARTS).find(x => x.name === title); if (a) return mk(`Công pháp ${a.grade}, hệ ${elN(a.el)}: mỗi cấp cộng ${a.xpMult} vào hệ số tu vi (nhân 1,2 nếu cùng hệ với bạn); tối đa ${a.maxLv} cấp nên cộng tối đa ${f(a.xpMult * a.maxLv)} (${f(a.xpMult * a.maxLv * 1.2)} khi cùng hệ). Mỗi cấp thêm khí huyết ${a.hp}, linh lực ${a.mp}, công ${a.atk}, thủ ${a.def}, tốc ${a.spd}; giá khởi điểm ${a.baseCost} linh thạch. Số liệu hư cấu của game, công thức nằm trong stats.js.`, 'Nâng công pháp thêm 1 cấp rồi đọc Tu vi/giây trước và sau (cùng trạng thái thiền): mức tăng tương đối xấp xỉ xpMult chia hệ số hiện có.', ['Công thức tốc độ tu luyện']);
    const p = arr(D.PLACES).find(x => x.name === title); if (p) return mk(`Hệ số nơi ×${p.mult} nhân thẳng vào tốc độ tu luyện; cần ${rn(p.minRealm)}. Hai nơi có tỉ số hệ số bao nhiêu thì tốc độ tu luyện có tỉ số ấy (nếu mọi thứ khác bằng nhau).`, 'Đổi nơi tu luyện, ghi Tu vi/giây trước và sau (cùng trạng thái thiền): tỉ số phải bằng tỉ số hệ số nơi.', ['Công thức tốc độ tu luyện']);
    const i = arr(D.ITEMS).find(x => x.name === title); if (i) return mk(`Loại ${i.cat}; hiệu ứng ${i.effect} (giá trị ${i.val}); giá gốc ${i.price} linh thạch và giá chợ lên xuống theo ngày. Số liệu do game đặt.`, 'Mua 1 và dùng 1 rồi so thanh trạng thái với mô tả. Ghi giá chợ qua vài ngày để thấy mức dao động.');
    const fo = arr(D.FORMATIONS).find(x => x.name === title); if (fo) return mk(`Khi đang bày trận: tu vi ${pc(fo.xpPct)}, công ${pc(fo.atkPct)}, thủ ${pc(fo.defPct)}; hệ ${elN(fo.el)}; tốn ${fo.cost} linh thạch.`, 'Bày trận rồi so Tu vi/giây trước và sau: phải tăng đúng phần trăm nêu trên.', ['Công thức tốc độ tu luyện']);
    const pe = arr(D.PETS).find(x => x.name === title); if (pe) return mk(`Linh thú hệ ${elN(pe.el)}: công +${pe.atk}, thủ +${pe.def}, tu vi ${pc(pe.xpPct)}; giá ${pe.cost} linh thạch.`, 'Nhận linh thú rồi so chỉ số công, thủ và Tu vi/giây trước và sau.', ['Công thức tốc độ tu luyện']);
    const se = arr(D.SECTS).find(x => x.name === title); if (se) return mk(`Tông môn có thưởng kiểu "${se.bonusType}", công pháp riêng ${se.sectArt}. Mức thưởng tăng theo cống hiến.`, 'Gia nhập tông môn rồi xem chỉ số tương ứng (tu vi, linh lực...) thay đổi ra sao.');
    const du = arr(D.DUNGEONS).find(x => x.name === title); if (du) return mk(`Khuyến nghị ${rn(du.recRealm)}; ${du.enemies.length} loại quái và một chủ nhân bí cảnh. Quái yếu hệ nào thì dùng hệ khắc nó để thắng nhanh (ngũ hành).`, 'Vào bí cảnh ở cảnh giới khuyến nghị, thử công pháp khắc hệ quái rồi so sát thương.', ['Ngũ hành']);
    const de = arr(D.DEMONS).find(x => x.name === title); if (de) return mk('Tâm ma trong game là thử thách hư cấu. Ngoài đời, đối diện nỗi sợ từng bước (liệu pháp tiếp xúc, Foa & Kozak 1986) làm giảm lo âu vì ta học được rằng điều sợ không xảy ra như tưởng.', 'Tịnh hóa Tâm ma trong game, rồi làm một bài tập nỗi sợ nhỏ ngoài đời: chấm mức sợ 0 đến 10 trước và sau mỗi lần.', ['Tâm ma và đột phá']);
    return null;
  };

  // ---------- 3. Chương Kiểm Chứng: công thức tốc độ tu luyện và độ phủ ----------
  const speedCheck = () => {
    try {
      const s = T.State.data, st = T.Stats.getDerived(), base = 2.5 * (1 + s.realmIdx * .5) / 5, comp = 1 + s.comprehension * .015, med = s.isMeditating ? 1.5 : .7, vein = st.veinMult, cus = (s.custom && s.custom.xpMult) || 1;
      const rest = base * st.root.mult * st.place.mult * comp * med * vein * cus, tot = st.xpPerSec / rest;
      let arts = 0; for (const a of arr(D.ARTS)) { const lv = (s.arts || {})[a.id] || 0; if (lv > 0) arts += a.xpMult * lv * (a.el === s.element ? 1.2 : 1); }
      const tm = T.Time.getCanhGio().xpMult + T.Time.getMoonPhase().xpMult, other = tot - 1 - arts - tm;
      // kiểm phép nhân: đổi tạm trạng thái thiền, tỉ số phải đúng 1,5 / 0,7
      const keep = s.isMeditating; s.isMeditating = true; const a1 = T.Stats.getDerived().xpPerSec; s.isMeditating = false; const a0 = T.Stats.getDerived().xpPerSec; s.isMeditating = keep; T.Stats.getDerived();
      const r = a1 / a0, okm = Math.abs(r - 1.5 / .7) < 1e-9;
      return ['Công thức tốc độ tu luyện (kiểm tra bằng số)', `Tu vi mỗi giây = cơ sở ${f(base, 3)} × linh căn ${st.root.mult} × nơi ${st.place.mult} × ngộ tính ${f(comp, 3)} × thiền ${med} × mạch linh ${vein} × tùy chỉnh ${cus} × hệ số cộng gộp ${f(tot, 3)} = ${f(st.xpPerSec, 3)}. Hệ số cộng gộp gồm: 1 gốc, công pháp ${f(arts, 3)}, canh giờ và trăng ${f(tm, 3)}, phần còn lại (danh hiệu, đạo vận, trang bị, linh thú, trận pháp, tông môn...) ${f(other, 3)}. Kiểm phép nhân: đổi tạm trạng thái thiền thì tỉ số tu vi là ${f(r, 6)}, đúng ${f(1.5 / .7, 6)} (= 1,5 / 0,7) ${okm ? '(khớp)' : '(lệch, cần xem lại)'}.`];
    } catch (e) { return ['Công thức tốc độ tu luyện (kiểm tra bằng số)', 'Không tính được ở thời điểm này: ' + e.message]; }
  };
  const coverage = () => {
    const r = T.Book.audit();
    return ['Độ phủ chứng minh và thực hành', `Sách có ${r.total} mục (chưa tính chương này). Có chứng minh và cách làm khoa học: ${r.proof}/${r.total}. Có nguồn tham khảo: ${r.src}/${r.total}. Có hành động thực hành trong game: ${r.act}/${r.total}. ${r.noAct.length ? 'Chưa có thực hành: ' + r.noAct.slice(0, 8).join(', ') + '.' : 'Không còn mục nào thiếu thực hành.'} ${r.noProof.length ? 'Chưa có chứng minh: ' + r.noProof.slice(0, 8).join(', ') + '.' : 'Không còn mục nào thiếu chứng minh.'}`];
  };
  const l0 = T.Book.live;
  T.Book.live = () => {
    const base = l0 ? l0() : []; let c = base.find(x => /^Kiểm Chứng/.test(x[0])); if (!c) { c = ['Kiểm Chứng Dữ Liệu Game', []]; base.push(c); }
    c[1].push(speedCheck(), coverage()); return base;
  };
})();
