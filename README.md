# Vạn Cổ Tu Tiên Lộ 3D

Game nhập vai tu tiên 3D (Three.js), chạy trên trình duyệt, cài như PWA hoặc đóng gói APK bằng Capacitor.

## Cấu trúc phẳng (không có thư mục con)
Tất cả file nằm chung một cấp, `index.html` mở thẳng được từ thư mục đã giải nén:
- `index.html`, `style.css`: khung giao diện. `manifest.json`, `sw.js`, `icon-*.png`: PWA chạy offline.
- `data.js`: toàn bộ dữ liệu game (cảnh giới, công pháp, kỹ năng, trang bị, vật phẩm, bí cảnh, tông môn, nhiệm vụ...).
- `state.js` (lưu/tải), `stats.js` (tính chỉ số), `mods.js` (ghi đè dữ liệu game).
- `scene3d.js`: nhân vật 3D, xoay 360°, phóng to/thu nhỏ, hào quang, hiệu ứng kỹ năng và Thiên Lôi.
- `cultivation.js` (tu luyện, Tâm Ma Kiếp, Độ Kiếp), `combat.js`, `crafting.js`, `audio.js`.
- `world.js` (điểm tương tác, bầu trời và trang trí theo địa điểm trong cảnh 3D).
- `render.js` (các tab), `studio.js` (Thiên Đạo Xưởng), `main.js` (khởi động, vòng lặp).
- `tu-tien-3d.html`: bản MỘT FILE (đã nhúng sẵn CSS và JS), mở ở đâu cũng chạy được.
- `package.json`, `tailwind.config.js`, `tailwind-input.css`, `capacitor.config.json`, `bundle-single.js`, `copy-libs.js`, `make-www.js`: công cụ build.

## Chạy thử
Cách nhanh nhất: giải nén zip rồi mở `index.html` (hoặc `tu-tien-3d.html`). Cần mạng ở lần đầu để tải Three.js và Tailwind từ CDN.

Chạy offline hoàn toàn:
```bash
npm install
npm run build     # chép three.min.js và biên dịch tailwind.css ngay cạnh index.html
npm run serve     # mở http://localhost:8080
npm run bundle    # tạo lại tu-tien-3d.html sau khi sửa code
```
Nếu file bị tách lẻ khi tải lên (GitHub, Netlify...), cứ tải lên TẤT CẢ file cùng một cấp là game chạy được.

## Đóng gói APK
```bash
npm run android:add     # chỉ làm một lần (tự tạo thư mục www/ tạm từ các file phẳng)
npm run android:sync    # build + tạo www/ + đồng bộ vào dự án Android
npm run android:open    # mở Android Studio, rồi Build > Build APK(s)
```

## Tùy chỉnh
Tab **Tùy Chỉnh** (chữ 道): ngoại hình 3D, chỉnh tay mọi số, God Mode, sửa JSON nhân vật và sửa dữ liệu game (Mod) cho các bảng `ARTS`, `ITEMS`, `EQUIP_TEMPLATES`, `DUNGEONS`, `REALMS`... Dữ liệu sai sẽ bị từ chối và hoàn tác. Muốn sửa lâu dài, chỉnh trực tiếp `data.js`. Nếu mod làm game không khởi động được, màn hình lỗi có nút **Khôi phục dữ liệu game gốc**.

Dữ liệu người chơi lưu trong `localStorage` khóa `vanco_tutien_3d_v1`; mod lưu ở `vanco_tutien_3d_mods_v1`.

## Bản 1.2.0
- Cấu trúc phẳng, không còn thư mục trong thư mục; `sw.js`, bản một file và script build đã chỉnh theo.
- Three.js có CDN dự phòng thứ hai (jsDelivr) và tự chờ tải tối đa ~12 giây thay vì báo lỗi ngay.
- Yêu Đan Thượng Cổ (rơi từ Boss) nay dùng được: +900 Tu vi. Tông Môn Lệnh Bài được nộp khi gia nhập để khởi đầu 50 cống hiến.
- Chuyển sinh do hết thọ nguyên nay xóa Tâm ma, đan hỗ trợ đột phá và trận đấu đang dở.
- Nút Sao Chép mã save không còn báo thành công giả khi trình duyệt chặn clipboard; sửa mô tả Hộ Thể Linh Quang cho đúng hiệu ứng; chống lỗi khi vật phẩm rơi bị xóa khỏi bảng mod.

## Bản 1.3.0 (4D)
- Giữ nguyên cấu trúc phẳng; phần 4D nằm trong `scene3d.js` (module `TuTien.Fx4D`), `audio.js` (âm lệch trái/phải theo góc xoay), `style.css`.
- Đồ họa: tone mapping ACES, bóng đổ mềm, núi xa, trăng/mặt trời, tia sáng, sương mù, đom đóm linh khí.
- "4D" = 3D + thời gian thực (ngày/hoàng hôn/đêm theo đồng hồ máy) + giác quan: thời tiết (Hoa/Mưa/Tuyết), nghiêng máy bằng con quay, rung màn hình + rung điện thoại khi Thiên Lôi, kỹ năng, đột phá.
- Thanh nút 4D ở góc trên trái sân khấu: bật/tắt 4D, đổi thời tiết, Nghiêng, Rung (lưu ở `vanco_tutien_3d_fx4d_v1`). Đặt `TuTien.Fx4D.forceHour = 21` trong console để thử giờ khác.

## Bản 1.4.0
- Giữ nguyên cấu trúc phẳng và danh sách file; chỉ sửa `scene3d.js`, `data.js`, `state.js`, `cultivation.js`, `main.js`, `render.js`, `style.css` (và `tu-tien-3d.html` được tạo lại).
- Nhân vật đi lại được: cần điều khiển ở góc dưới trái sân khấu, phím W A S D / mũi tên, hoặc chạm một điểm trên nền để đi tới. Camera đi theo, hào quang, trận pháp, linh thú và hiệu ứng kỹ năng bám theo nhân vật; đứng yên ~2,5 giây thì camera tự xoay lại. Nhân vật đi trong bán kính 3,3.
- Khung nhân vật lớn hơn (mặc định cao hơn, camera lùi xa hơn, zoom tới 11). Nút ⤢ đổi vòng: Lớn, Toàn khung, Thu gọn.
- Thọ nguyên theo cảnh giới: mỗi cảnh giới có `lifespan` (năm) riêng trong `REALMS` (data.js), từ 120 (Luyện Khí 1) đến 30.000 (Độ Kiếp Phi Thăng); mỗi lần đột phá cộng phần chênh lệch. Bản save cũ tự nâng thọ nguyên lên mức tối thiểu của cảnh giới; sắp hết thọ (dưới 12%) thanh trên cùng đổi đỏ và hiện số năm còn lại.
- Chi tiết: nhân vật có tay áo vung được khi đi, đôi hài, lông mày, miệng, ấn đường, dải đai; sân khấu có nền đá, vòng trận, đá lát, rặng trúc, đá núi và đèn đá.

## Bản 1.5.0
- Thêm file phẳng `world.js` (đã đăng ký trong `index.html`, `sw.js`; bản một file tự nhúng): 5 điểm tương tác trong cảnh 3D. Bụi Linh Thảo và Mỏ Huyền Thiết cho vật phẩm (hồi lại sau 40 và 60 giây, số lượng tăng theo cảnh giới và hệ số rơi đồ); Đan Lô, Lò Rèn, Cổng Bí Cảnh mở thẳng tab Túi & Đan, Trang Bị, Bí Cảnh.
- Đi tới gần thì hiện nút hành động ở góc dưới phải sân khấu, hoặc bấm phím E. Thời gian hồi không được lưu khi tải lại trang.
- Màu nền đá, vòng trận, trúc và đèn đổi theo địa điểm đang đứng (bảng `THEMES` trong `world.js`, khớp id của `PLACES`).

## Bản 1.6.0
Giữ nguyên cấu trúc phẳng, không thêm file mới. File sửa: `data.js`, `world.js`, `render.js`, `main.js`, `state.js`, `stats.js`, `crafting.js`, `combat.js`, `mods.js`, `sw.js`, `package.json` (và `tu-tien-3d.html` được tạo lại).

**1. Điểm tương tác trong cảnh 3D**
- Bảng điểm `WORLD_SPOTS` và bảng cảnh `PLACE_THEMES` nay nằm trong `data.js` (sửa được bằng Mod, bảng `THEMES` cũ trong `world.js` đã bỏ). Mỗi địa điểm có màu trời, sương, núi xa và bộ trang trí riêng: làng quê (hàng rào, giếng, đèn lồng), tông môn (bảo tháp, cờ hiệu, bia đá), linh sơn (nấm phát sáng, tinh thể, cổ tùng), tiên trì (ao sen, cầu ngọc, đào hoa, đảo tiên lơ lửng), hư không (bia lơ lửng, tinh thạch xoay, cổng hư không, trận đồ).
- Hái thuốc, đào quặng có xác suất rơi thêm Huyết Sâm, Ngọc Tủy, Linh Tinh (mở dần theo cảnh giới). Thời gian hồi nay được lưu theo save nên tải lại trang không hái lại được. Đan Lô, Lò Rèn, Cổng Bí Cảnh mở tab qua `TuTien.UI.openTab` (Đan Lô cuộn tới mục Luyện Đan Sư). Thêm nhiệm vụ Hái Thuốc Đào Khoáng và thành tựu Thám Hiểm Linh Mạch.

**2. Nội dung cảnh giới cao**
- 5 bí cảnh mới ở cảnh giới 12, 15, 17, 19, 21 (cách nhau 2-3 cảnh giới): Huyền Băng Hàn Uyên, Thiên Mộc Cổ Lâm, Thần Ma Cổ Chiến Trường, Cửu U Hoàng Tuyền, Cửu Thiên Lôi Trì. Mỗi nơi có 2 quái và 1 thủ lĩnh; thủ lĩnh rơi thêm nguyên liệu bậc đó (trường `drop2`/`dropRate2`).
- 8 công pháp, 5 kỹ năng, 10 trang bị, 5 nguyên liệu bậc cao, 11 công thức đan: mỗi đan đột phá lớn từ Kim Đan trở đi (Ngưng Kim, Phá Anh, Hóa Thần, Phá Hư, Hợp Thể, Đại Thừa, Độ Kiếp) đều có công thức, dùng nguyên liệu của bí cảnh bậc trước. Thêm 2 danh hiệu (Hợp Thể, Phi Thăng) và 3 thành tựu cảnh giới.
- Tab Túi hiện số nguyên liệu đang có / cần ở từng công thức; tab Bí Cảnh hiện nguyên liệu rơi.

**3. Luân Hồi có thưởng**
- Hết thọ nguyên: nhận Đạo Vận = (cảnh giới đạt được + 1) mũ 1,35 (làm tròn xuống, tối thiểu 1), về Luyện Khí Tầng 1 và chỉ giữ lại 1 công pháp do người chơi chọn (các công pháp khác phải tu lại, công pháp khởi đầu luôn có). Đá, túi đồ, trang bị, trận pháp, linh thú, tông môn giữ nguyên. Về lại làng Phàm Trần (trước đây có thể kẹt ở địa điểm cấp cao).
- `state.js` thêm `daoVan`, `daoVanTotal`, `daoVanLv`, `bestRealm`, `spotReady`, `stats.rebirths`, `stats.gathers`; bản save cũ tự lấy giá trị mặc định, giá trị hỏng được sửa lại.
- Luân Hồi Các (cuối tab Tông & Thú, có nút tắt ở tab Tu Luyện): 11 bonus vĩnh viễn mua bằng Đạo Vận (tu luyện, đột phá, sinh lực, linh lực, công, thủ, tốc độ, tâm ma, hồi phục, thọ nguyên khởi đầu, số công pháp giữ lại). Bảng `REBIRTH_BONUSES` và luật `REBIRTH_RULES` nằm trong `data.js`.
- Diên Thọ Đan: +8% thọ nguyên của cảnh giới (tối thiểu 30 năm), tối đa gấp đôi thọ nguyên cảnh giới; có công thức từ Luyện Khí Tầng 7.
- Nút Chuyển Sinh thủ công ở tab Tùy Chỉnh vẫn xóa tiến trình nhưng giữ Đạo Vận và bonus; chỉ hết thọ nguyên mới nhận thêm Đạo Vận.
- Mod: bảng `WORLD_SPOTS`, `PLACE_THEMES`, `REBIRTH_BONUSES` có thể sửa trong Thiên Đạo Xưởng. Nếu trước đây đã lưu mod cho `ARTS`, `DUNGEONS`... thì bảng mod đó ghi đè nội dung mới; bấm đặt lại bảng để dùng bản gốc.

## Bản 1.7.0
Giữ nguyên cấu trúc phẳng, không thêm file mới. File sửa: `world.js` (phần chính), `combat.js`, `style.css`, `sw.js` (cache v9), `package.json` (và `tu-tien-3d.html` được tạo lại).
- **Khu rộng**: mỗi địa điểm là một khu tròn bán kính 22 (Phàm Trần) đến 30 (Hư Không), trước đây chỉ 3,3. Sân giữa vẫn là nơi có Đan Lô, Lò Rèn, Cổng Bí Cảnh và trang trí cũ; xung quanh rải cây, đá, cỏ theo màu của địa điểm (dùng InstancedMesh nên chỉ vài lệnh vẽ, nhẹ cho Android). Nền, bóng đổ, đèn và núi xa bám theo nhân vật.
- **Cổng nối địa điểm**: cổng bên trái về địa điểm trước, cổng bên phải sang địa điểm sau (theo thứ tự `PLACES`). Bước vào cổng là qua khu mới; chưa đủ cảnh giới thì bị đẩy lùi và báo cảnh giới cần đạt. Nút chọn địa điểm cũ trong game vẫn dùng được (về sân giữa).
- **Bản đồ nhỏ**: góc trên bên phải sân khấu, chạm để phóng to. Xanh lá = hái thuốc, xanh nhạt = quặng, vàng = tiện ích, tím = cổng, đỏ = quái, xám = đang hồi.
- **Quái lang thang**: 7 con mỗi khu, lấy từ 2 bí cảnh hợp địa điểm. Thấy người trong 5,5 thì đuổi chậm hơn người chơi; chạm vào là vào trận và mở tab Bí Cảnh (nếu sinh lực dưới 15 thì quái lùi lại). Thắng hay thua đều 45 giây sau quái xuất hiện lại với loại mới. `Combat.startDungeon` có thêm tham số thứ ba để truyền sẵn quái.
- **Hái thuốc, đào quặng**: mỗi khu 9 điểm hái và 6 điểm đào rải khắp nơi (mẫu lấy từ `WORLD_SPOTS` id `herb`, `ore`), hồi 75 và 110 giây, số lượng tăng theo bậc địa điểm. Từ Thái Cổ Linh Sơn trở lên có thêm xác suất ra nguyên liệu bậc cao (bảng `EXTRA` đầu `world.js`). Thời gian hồi vẫn lưu theo save, mục đã hết hạn được dọn khỏi save.
- Chỉnh nhanh: `AREA` (cỡ khu), `EXTRA` (nguyên liệu thêm), số lượng điểm và quái nằm trong `populate()` của `world.js`.

## Bản 1.8.0
Giữ nguyên cấu trúc phẳng, không thêm file mới. File sửa: `style.css` (phần chính), `index.html`, `render.js`, `combat.js`, `sw.js` (cache v10), `package.json` (và `tu-tien-3d.html` được tạo lại).

**Màu sắc: bảng "Mực · Ngọc · Kim · Chu Sa"** (thay cho bảng Tailwind mặc định, vốn chói và ít hợp truyện tiên hiệp). Nền mực đêm `#070c10` giữ nguyên; chữ chuyển sang màu giấy dó ấm; điểm nhấn là vàng cổ thay cho cam chói; xanh lục thành ngọc bích; đỏ thành chu sa.

| Tên | Class Tailwind cũ được đổi | Dùng cho | Màu chính |
|---|---|---|---|
| Kim (vàng cổ) | `amber` | nút chính, đột phá, tiêu đề, khung quan trọng | `#cf9c34` |
| Ngọc (ngọc bích) | `emerald`, `teal` | tu luyện, hồi phục, thành công, hệ Mộc | `#2eaf86` |
| Chu sa | `rose` | sinh lực, chiến đấu, Tâm ma, hệ Hỏa | `#d4503f` |
| Thanh lam | `sky`, `cyan` | linh lực, hệ Thủy, mua bằng linh thạch | `#3b92d4` |
| Tử khí | `purple`, `indigo` | ngộ đạo, thần thông | `#8a63e0` |
| Thổ (đất) | `yellow` | hệ Thổ | `#dba05a` |
| Mực / giấy | `slate` | nền, viền, chữ phụ | `#1b2d36` / `#efe8d4` |

- Mọi màu nằm ở `:root` đầu `style.css`. Khối "BẢNG MÀU TAILWIND" cuối `style.css` đổi các class màu của Tailwind sang bảng trên, nên code cũ như `bg-amber-500`, `text-emerald-300` vẫn ra đúng tông, code mới cứ viết như cũ. Muốn đổi tông cả game, sửa mã hex trong khối đó (tìm theo tên class, ví dụ `bg-amber-500`).
- Quy ước nút: vàng kim = hành động chính (mua, tu, nhận, Boss) · ngọc = dùng, mặc, xác nhận · chu sa = chiến đấu · lam = mua bằng linh thạch · tử = ngộ đạo · xám = tắt hoặc phụ. Nút `<button>` dùng các class cũ tự có ánh nổi; nút lớn dùng `btn-gold-lg`, `btn-jade-lg`, `btn-violet-lg`.
- Thanh Tu Vi chuyển từ ngọc sang vàng khi đã viên mãn (đột phá được). Tiêu đề mục có viên ngọc thoi nhỏ đứng trước. Tab đang chọn có viền vàng.

**Nút mới**
- **Thanh Pháp Quyết Nhanh** (ngay dưới khung nhân vật, tab nào cũng thấy): 坐 Bế Quan (bật/tắt, bế quan nhanh hơn tản tu), 氣 Vận Công (viền theo màu hệ của nhân vật), 悟 Ngộ Đạo, 破 Đột Phá (sáng vàng khi viên mãn, huy hiệu là tỷ lệ thành công), 鎮 Trấn Ma (chỉ hiện khi có Tâm ma, huy hiệu là % Tâm ma), 血 Hồi Huyết và 靈 Hồi Linh (tự dùng viên đan hồi phục yếu nhất đang có, huy hiệu là số đan còn; sinh lực hoặc linh lực đầy thì không tốn đan). Trong trận có thể bấm hồi huyết ngay mà không phải chuyển tab.
- **歸 Về sân giữa**: trong cột nút bên phải sân khấu. Khu rộng từ bản 1.7.0 nên đi xa dễ lạc.
- **Tự Động Chiến**: trong trận ở tab Bí Cảnh. Mỗi 0,9 giây dùng kỹ năng mạnh nhất còn đủ Linh lực, hết thì đánh thường. Tự dừng khi thắng, thua, thoát trận hoặc Sinh lực dưới 25%. Mã nằm ở `Combat.toggleAuto/autoStep` (không lưu vào save).
- **Chấm đỏ trên thanh tab**: tab Tu Luyện khi tu vi đã viên mãn; tab Bí Cảnh khi có nhiệm vụ hoặc thành tựu chờ nhận.

**Sửa lỗi nhỏ**: nhãn cảnh giới trên sân khấu không còn chồng lên thanh nút 4D (chế độ thu gọn thì ẩn nhãn, thông tin vẫn có ở đầu trang); ô chọn Danh hiệu ở tab Tùy Chỉnh không còn tràn ra mép phải; chiều cao khung nhân vật mặc định giảm nhẹ (42% màn hình thay vì 46%) để nhường chỗ cho thanh nút nhanh.


## Bản 1.9.0
Giữ nguyên cấu trúc phẳng, không thêm file mới. File sửa: `world.js` (phần chính), `scene3d.js` (hàm `stepMove`), `data.js` (bảng `HAZARDS`), `mods.js`, `sw.js` (cache v11), `package.json` (và `tu-tien-3d.html` được tạo lại).
- **Vật cản hình tròn**: cây và đá rải trong khu nay chặn đường (đẩy ra theo mép, đi vòng được); thêm 8 đá lớn và 6 cổ thụ làm tường chắn, hiện thành chấm xám trên bản đồ nhỏ. Cổng, điểm hái/đào và sân giữa luôn có lối vào.
- **Vùng nguy hiểm** (bảng `HAZARDS` trong `data.js`, sửa được bằng Mod): đĩa màu trên nền và vòng sáng nhấp nháy, vẽ thành vòng mờ cùng màu trên bản đồ nhỏ. Đầm Độc trừ 2% sinh lực tối đa mỗi giây, Nham Nóng trừ 3%, Băng Trơn làm nhân vật trượt (không đổi hướng và dừng ngay được). Sinh lực không xuống dưới 1; không bị trừ khi đang đánh hoặc bật God Mode. Mỗi địa điểm có số vùng riêng (`places`); đứng vào thì báo một lần mỗi 4 giây.
- Nhẹ cho máy: sát thương tính mỗi 0,25 giây, vật cản chỉ là danh sách vòng tròn kiểm tra rẻ, đĩa màu mỗi vùng 2 mesh đơn giản.

## Bản 1.10.0
Giữ nguyên cấu trúc phẳng, không thêm file mới. File sửa: `world.js` (phần chính), `scene3d.js` (`stepMove` và độ cao nhân vật), `style.css`, `sw.js` (cache v12), `package.json` (và `tu-tien-3d.html` được tạo lại).
- **Ngự kiếm phi hành**: từ cảnh giới Trúc Cơ hiện nút 飛 cạnh cần điều khiển (phím F trên máy tính). Bay thì nhân vật nâng lên đứng trên thanh kiếm, tốc độ ×1,8, bay xuyên vật cản, không dính Đầm Độc, Nham Nóng và không bị trượt trên Băng Trơn; quái không đuổi và không chạm được. Mỗi giây tốn 2 linh lực, cần tối thiểu 10 linh lực để cất cánh, hết linh lực thì tự hạ xuống. Bắt đầu trận ở tab Bí Cảnh hoặc bấm nút hái/đào/tiện ích cũng tự hạ xuống; vừa hạ xuống có 1,2 giây quái chưa chạm được. Bản đồ nhỏ có vòng xanh quanh mũi tên khi đang bay.
- Chỉnh nhanh: bảng `FLY` đầu `world.js` (hệ số tốc độ, linh lực mỗi giây, linh lực tối thiểu). Cảnh giới mở khoá là cảnh giới đầu tiên có tên chứa "Trúc Cơ" (hàm `flyRealm`).

## Bản 1.11.0
Giữ nguyên cấu trúc phẳng, không thêm file mới. File sửa: `world.js`, `combat.js`, `main.js`, `render.js`, `sw.js`, `package.json` (và `tu-tien-3d.html` được tạo lại).
- **Sửa lỗi Luân Hồi trong khu rộng**: trong lúc hộp thoại chọn công pháp giữ lại đang mở, quái, cổng và vùng nguy hiểm đứng yên (trước đây quái vẫn lôi được nhân vật vào trận phía sau hộp thoại). Sau Luân Hồi, nếu đang ngự kiếm mà cảnh giới tụt dưới mức mở khoá thì tự hạ xuống.
- **Hồi phục sau trận**: trận đã kết thúc (đang xem kết quả) vẫn hồi sinh lực và linh lực tự nhiên như khi ở ngoài đời, không phải rời bí cảnh mới hồi.
- **Tự Cày**: nút mới cạnh Tự Động Chiến (và "Tự Cày Từ Đây" sau khi thắng). Thắng xong tự nghỉ cho sinh lực hồi tới 70%, rồi vào trận kế ở cùng bí cảnh và tự chiến, lặp lại. Tự dừng khi thua, rút lui, sinh lực dưới 25% giữa trận, hết thọ nguyên (Luân Hồi) hoặc chờ hồi sức quá 90 giây. Không tốn đan; God Mode không phải chờ. Trạng thái này không lưu vào save.
- **Gợi ý nguyên liệu**: công thức đan còn thiếu nguyên liệu thì hiện dòng "Còn thiếu" kèm nơi kiếm (bí cảnh rơi, hái/đào trong cảnh 3D, hoặc giá mua).
- **Cẩm Nang Chơi Game**: nút ở đầu tab Tùy Chỉnh, tóm tắt điều khiển, khu rộng và cổng, điểm tương tác, quái, ngự kiếm, Tự Cày, Luân Hồi.

## Bản 1.12.0
Giữ nguyên cấu trúc phẳng, không thêm file mới. File sửa: `world.js` (phần chính), `data.js` (bảng `WORLD_POIS`, 15 thành tựu), `combat.js`, `state.js`, `mods.js`, `render.js` (Cẩm Nang), `style.css`, `sw.js` (cache v14), `package.json` (và `tu-tien-3d.html` được tạo lại).
- **Điểm bất ngờ**: mỗi khu rải 4–6 điểm (chấm hồng trên bản đồ nhỏ), hồi sau 20 phút, lưu theo save. Rương Cổ (linh thạch nhân theo bậc địa điểm và 1–2 nguyên liệu, khu cao có thể ra nguyên liệu bậc cao), Linh Tuyền (hồi đầy sinh lực và linh lực), Bia Đá Cổ (cộng tu vi bằng 3 phút tu luyện, không vượt mức viên mãn). Linh Tuyền và Bia Đá không bị tính là đã dùng khi chưa cần. Bảng `WORLD_POIS` trong `data.js` (sửa được bằng Mod): hình dạng, màu, thời gian hồi, trọng số theo địa điểm, hiệu ứng.
- **Thủ lĩnh lang thang**: hạ 10 quái lang thang trong một khu thì thủ lĩnh (boss của bí cảnh mạnh nhất hợp địa điểm) hiện ra, to gấp 1,8 lần, chấm vàng lớn trên bản đồ nhỏ, rơi `drop` x1,5 và `drop2` tối thiểu 60%. Thua hoặc rút lui thì 45 giây sau thủ lĩnh về lại. Tiến độ 10 quái giữ suốt phiên chơi, hiện dưới tên địa điểm trên bản đồ nhỏ.
- **Thú Triều**: mỗi 6–8 phút (chỉ đếm khi đang đi trong khu, dừng khi đang đánh) có Thú Triều 90 giây: 12 quái đổ ra từ cổng và đuổi cả khu (chậm hơn người chơi, ngự kiếm thì không đuổi được), thắng thì linh thạch gấp đôi, biểu ngữ đếm ngược ở giữa sân khấu. Hết giờ hoặc đổi khu thì quái còn lại biến mất; hạ cả 12 thì kết thúc sớm.
- **15 thành tựu cho khu rộng**: hái thuốc 100 và 1.000 lần, đào quặng 100 và 500 lần, hạ 100 và 500 quái lang thang, qua cổng 50 lần, ngự kiếm 10 phút, đứng liền 30 giây trong Đầm Độc, dùng 20 và 100 điểm bất ngờ, hạ 1 và 10 thủ lĩnh, hạ cả 12 quái trong một Thú Triều, hạ 100 quái Thú Triều. Thay cho "khám phá hết 1 khu" (chưa có sương mù khám phá). Bộ đếm mới nằm trong `stats` (`herbs`, `mines`, `wanderKills`, `gates`, `flyTime`, `poisonBest`, `poiUsed`, `bossKills`, `tideClears`, `tideKills`) và đặt lại khi Luân Hồi như các bộ đếm cũ.
- `Combat.startDungeon` có thêm tham số thứ tư `meta` (`{ src }`); trận có `src` là `tide` thì linh thạch x2, thắng thì gọi `World.onWin`.


## Bản 5.0: màu và không gian
- Bảng màu mới theo ảnh minh họa: đêm sao tím lam, ngọc quang, kim bát quái, lửa lò đan; mỗi địa điểm một sắc riêng (bảng PLACE_THEMES trong data.js).
- Khu rộng hơn: bán kính 36 đến 60 (AREA trong world.js), vật thể, quái, điểm hái thuốc, đào quặng, vùng nguy hiểm tăng theo diện tích; sương mỏng hơn, tầm nhìn xa hơn.

## Bản v7: khu cỡ hành tinh và 4 tầng ngự kiếm

- Bán kính mỗi khu nhân với `World.AREA.scale` (đang là 30, trong world.js). Muốn thế giới nhỏ lại thì giảm số này.
- Khu rộng: vật thể dày gần trung tâm, thưa dần ra xa; sự kiện ngẫu nhiên xuất hiện quanh người chơi; bản đồ nhỏ bám theo người chơi (tầm nhìn 150).
- Ngự kiếm có 4 tầng tốc độ (`World.FLY.tiers` và `World.FLY.costs`): nút số La Mã cạnh nút 飛, hoặc phím G. Tầng càng cao càng nhanh và tốn nhiều linh lực mỗi giây hơn.
