# Vạn Cổ Tu Tiên Lộ 3D

## v37 – Bảng ngang
- hud7.js: bảng toàn màn hình, cột mục bên trái, nội dung chia cột, chỉ mở một bảng, nút Quay lại đóng bảng.

## v29 – Thủy Mặc
- thuymac.js: 4 tông màu (nút ✦), dải lụa, sương mực, linh quang, bướm, chữ cổ, hiệu ứng đột phá và chiêu thức, camera mượt.

Game nhập vai tu tiên 3D (Three.js), chạy trên trình duyệt, cài như PWA hoặc đóng gói APK bằng Capacitor.

## Cấu trúc phẳng (không có thư mục con)
Tất cả file nằm chung một cấp, `index.html` mở thẳng được từ thư mục đã giải nén:
- `index.html`, `style.css`: khung giao diện. `manifest.json`, `sw.js`, `icon-*.png`: PWA chạy offline.
- `data.js`: toàn bộ dữ liệu game (cảnh giới, công pháp, kỹ năng, trang bị, vật phẩm, bí cảnh, tông môn, nhiệm vụ...).
- `state.js` (lưu/tải), `stats.js` (tính chỉ số), `mods.js` (ghi đè dữ liệu game).
- `scene3d.js`: nhân vật 3D, xoay 360°, phóng to/thu nhỏ, hào quang, hiệu ứng kỹ năng và Thiên Lôi.
- `cultivation.js` (tu luyện, Tâm Ma Kiếp, Độ Kiếp), `combat.js`, `crafting.js`, `audio.js`.
- `world.js` (điểm tương tác, bầu trời và trang trí theo địa điểm trong cảnh 3D), cùng các phần mở rộng của World:
  `planet.js` (toán hành tinh và sinh cảnh, không phụ thuộc Three.js), `world_planet.js` (luồng cảnh theo ô, gốc toạ độ nổi, Sân Giữa di động, kết giới),
  `world_fly.js` (ngự kiếm 6 tầng, tự bay, HUD), `world_map.js` (bản đồ nhỏ, Bản Đồ Tinh Cầu), `world_events.js`, `world_npc.js`.
- `render.js` (các tab), `studio.js` (Thiên Đạo Xưởng), `main.js` (khởi động, vòng lặp).
- Đời sống và bách khoa (v20 đến v24): `life20.js` (lịch, khí hậu, đói khát mệt), `life24.js` (cơ thể chân thực: y phục, ướt khô, bệnh, UV, lửa, giấc ngủ, NPC ngủ, động vật), `book21.js` (giao diện sách), `bookx22.js` và `bookx24.js` (nội dung, chứng minh, nguồn, thẻ ôn), `bookx24b.js` (nối hành động, chứng minh tự sinh, kiểm toán), `lab23.js`, `lab24.js`, `lab24b.js` (Phòng Thực Hành 23 bài).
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

## Bản v8: hành tinh thật và ngự kiếm 6 tầng

**Thế giới cỡ Trái Đất** (1 đơn vị = 1 mét): bán kính 6.371 km, chu vi 40.030 km. Bản v7 chỉ nhân bán kính mỗi khu lên (vẫn chỉ cỡ 1 đến 2 km), nay thế giới là một hành tinh liền mạch:
- Chiều Đông-Tây cuốn vòng: bay hết 40.030 km thì về đúng chỗ cũ. Chiều Bắc-Nam đi từ cực Bắc tới cực Nam (mỗi nửa 10.007 km), hai cực có Cực Quang Kết Giới chặn.
- Địa điểm là các dải vĩ độ: Phàm Trần ở xích đạo (±1.451 km), rồi Tông Môn, Thái Cổ Linh Sơn, Dao Trì Tiên Mạch, Hư Không Đạo Tràng ra tới hai cực. Bay ngang ranh giới mà chưa đủ cảnh giới thì kết giới đẩy lại (thấy bức tường sáng ở ranh giới); đủ cảnh giới thì tự đổi địa điểm, trời và sương đổi theo.
- Mỗi địa điểm có Sân Giữa (Đan Lô, Lò Rèn, Linh Điền, Động Phủ, thương nhân, trưởng lão, Cổng Bí Cảnh, cửa hang). Cổng tím đưa sang Sân Giữa của địa điểm trước/sau, nút 歸 về Sân Giữa gần nhất, chọn địa điểm ở tab cũng dịch chuyển tới Sân Giữa.
- Cảnh vật không lưu trong bộ nhớ mà sinh từ hàm băm theo ô 128 m (`planet.js`): cùng một chỗ luôn ra cùng một cảnh, đi đâu cũng có rừng, đá, cỏ, hồ, điểm hái thuốc, quặng, điểm bất ngờ, vùng nguy hiểm, quái, Linh Huyệt, hang động, đảo nổi. Chỉ 5x5 ô quanh người chơi được dựng (4 InstancedMesh), 3x3 ô có vật tương tác.
- Gốc toạ độ nổi: vị trí toàn cầu là số thực 64 bit, còn cảnh luôn dựng quanh gốc nhỏ (dưới ~640 m) nên không bị rung hình dù ở xa gốc tới hàng chục nghìn km.
- Thủ lĩnh xuất hiện quanh người chơi khi hạ đủ 10 quái; Thú Triều ập tới từ bốn phía; sự kiện ngẫu nhiên quanh người chơi.

**Ngự kiếm 6 tầng** (`Planet.TIERS` trong planet.js; tốc độ, linh lực/giây, độ cao, cảnh giới mở khoá):

| Tầng | Tên | Tốc độ | Linh lực/giây | Độ cao | Mở khoá | Một vòng xích đạo |
|---|---|---|---|---|---|---|
| Ⅰ | Đạp Kiếm | 30 m/s | 2 | 3 m | Trúc Cơ | 15 ngày |
| Ⅱ | Ngự Phong | 150 m/s | 4 | 14 m | Trúc Cơ | 3 ngày |
| Ⅲ | Lăng Vân | 1,2 km/s | 9 | 90 m | Kim Đan | 9 giờ |
| Ⅳ | Phá Không | 10 km/s | 22 | 700 m | Nguyên Anh | 1 giờ 6 phút |
| Ⅴ | Tinh Hà | 80 km/s | 55 | 5 km | Hóa Thần | 8 phút |
| Ⅵ | Thuấn Di Vạn Lý | 600 km/s | 140 | 40 km | Luyện Hư | 67 giây |

- Tầng càng cao thì kiếm bay càng cao, tầm nhìn xa tới 480 km, trời tối dần về phía vũ trụ có sao, góc nhìn mở rộng khi bay nhanh. Cảnh tự chuyển sang lớp thô theo độ cao (đồi, núi, rừng, hồ cỡ lớn, `Planet.LODS`) nên bay nhanh vẫn thấy hành tinh trượt qua.
- Đứng yên trên kiếm chỉ tốn 25% linh lực; mới cất cánh tốc độ bị kìm theo độ cao để cảnh kịp nạp; tăng và giảm tốc êm. Linh lực thấp thì tự hạ về tầng vừa sức.
- Nút 圖 (phím M): Bản Đồ Tinh Cầu, cả hành tinh với vùng đã đi qua (sương mù khám phá toàn cầu 96x48 ô, lưu trong `planetFog`). Chạm để chọn điểm đến hoặc bấm tên Sân Giữa, xem quãng đường, thời gian, linh lực cần, và kết giới chặn đường.
- Nút 導 (phím H): tự bay tới điểm đến, giảm tốc êm khi gần tới, chạm cần điều khiển để dừng. HUD hiện tốc độ, độ cao, toạ độ, còn bao xa và bao lâu.
- Vị trí trên hành tinh và tầng ngự kiếm được lưu (`planet`); Luân Hồi đưa về Sân Giữa Phàm Trần.

**Sửa lỗi**: vào hang động và Bí Cảnh dùng `S.pos.set(...)` nhưng `S.pos` là đối tượng thường nên báo lỗi; nay đã sửa. Hang động và Bí Cảnh cất cảnh hành tinh rồi trả người chơi về đúng chỗ cũ khi thoát.

**Chỉnh số liệu**: `Planet.TIERS` (tầng ngự kiếm), `Planet.EDGE_POW` (độ rộng các dải vùng), `Planet.LODS` (lớp cảnh theo độ cao), hệ số mật độ trong `Planet.chunk`. Kích thước hành tinh cố định `Planet.C` (chia hết cho các cỡ ô nên cuốn vòng liền mạch; nếu đổi phải giữ tính chia hết).


## v9 — Thế giới chân thực (file mới: `realism.js`)
Giữ nguyên cấu trúc phẳng. File mới: `realism.js` (bọc lên World và Scene3D, không sửa code cũ). File sửa: `index.html`, `sw.js`.
- Cây: thân thon có rễ nổi và cành, tán lùm nhiều tầng tô sáng tối; số mặt giảm theo mức chất lượng để chạy mượt trên Android.
- Quái ngoài thế giới: 5 dáng (thú bốn chân, rắn, chim, khôi lỗi đá, nhện) chọn theo tên, màu theo hệ, có hoạt ảnh đi và đứng.
- Nhân vật: tóc bạc dựng, hai cọng dài, mái bù xù, mắt đỏ xếch phát sáng, khăn cổ đen, áo đen, đai tím, hào quang tím.
- Nút chiêu: dãy nút tròn ở góc phải màn hình thế giới (góc trái nếu bật tay trái), có vòng hồi chiêu; bấm để tung chiêu mở màn vào yêu thú gần nhất trong 9 bước.

### v13
- Treo máy: tu vi tự chảy và ngoại tuyến chỉ còn 1/5 (`IDLE_DIV` trong `stats.js`); Vận Công và phần thưởng sự kiện vẫn dùng tốc độ chủ động `xpActive`.
- Thanh dưới sửa lưới 7 cột thành 6 cột (hết ô trống); thanh Pháp Quyết nhỏ gọn, Vận Công/Đột Phá/Bế Quan to hơn; nút 傳 sáng lên khi bật Dịch Chuyển Tự Do.
Giữ nguyên cấu trúc phẳng, không thêm file mới. File sửa: `stats.js`, `cultivation.js`, `world_events.js`, `render_tabs.js`, `index.html`, `ui2.js`, `sw.js`, `package.json`.

### v14
- Sửa thanh dưới bị xếp dọc (lỗi do v13 dùng `grid-cols-6` không có trong `tailwind.css` build sẵn; nay dùng CSS riêng `#bottom-nav`).
- Tuổi thọ quá lớn hiện dạng a×10ⁿ, tiêu đề không còn xuống dòng. Nhãn 3D đồng cỡ hơn, mờ khi xa, bị nhân vật che. Nút Chụp gọn trong lưới.
Giữ nguyên cấu trúc phẳng. File sửa: `index.html`, `style.css`, `render.js`, `world.js`, `ui2.js`, `sw.js`.

## Bản 1.15.0
- `upgrade15.js`: trận đồ Bát Quái, phi kiếm và linh khí theo cảnh giới, bảng đột phá, giao diện nổi khối hơn.


## Bản v16: lên xuống tự do và Trái Đất hình cầu

- **Lên xuống**: khi đang ngự kiếm, giữ nút ▲ ▼ cạnh nút 導 (hoặc phím R / PageUp để lên, V / PageDown để xuống). Thả tay thì giữ nguyên độ cao. Hạ hết cỡ rồi giữ thêm sẽ hạ cánh. Đổi tầng ngự kiếm (phím G) thì độ cao về mặc định của tầng đó. Trần bay bằng 4 lần độ cao mặc định của tầng (tối đa 60 km). Bay càng thấp càng chậm, bay cao mới nhanh.
- **Mặt cầu**: mặt đất cong theo bán kính thật 6.371 km (đỉnh điểm hạ d²/2R). Ở độ cao lớn thấy đường chân trời cong xuống. Thêm `?flat=1` vào địa chỉ để tắt nếu máy yếu.
- **Bảng bay**: hiện vĩ độ, kinh độ, khoảng cách tới chân trời √(2Rh) và chu vi vòng vĩ tuyến (C × cos vĩ độ).
- Chưa làm: kinh tuyến hội tụ về hai cực trong chuyển động (hiện chỉ hiển thị chu vi vĩ tuyến).
- File mới: `upgrade16.js` (giữ cấu trúc phẳng).

## v17
- photo.js: nền ảnh thật theo từng vùng, nút "Đổi cảnh", sương mỏng và hình nét hơn.

## v18: đồ hoạ chân thực hơn (file mới: `photo2.js`, `hd18.js`)
Giữ nguyên cấu trúc phẳng. File mới: `photo2.js` (11 cảnh ảnh thật đã làm nét, kèm toạ độ mặt trời, thác, mặt nước), `hd18.js` (bọc lên `World._applySky`, không sửa code cũ). File sửa: `index.html`, `sw.js`, `package.json`, `README.md`.
- Ảnh nền có chiều sâu: xoay camera thì ảnh trượt theo (parallax), chuyển cảnh mờ dần; ảnh cũ của v17 vẫn nằm trong vòng "Đổi cảnh".
- Tia sáng từ mặt trời, sương trôi, hạt phấn, đom đóm (Tiên Trì, Hư Không), cánh hoa vàng (Thôn), lấp lánh mặt nước, hơi nước thác, lá mờ tiền cảnh.
- Đèn 3D (đèn chính, đèn nền), màu sương và màu nền đất ngả theo màu ảnh để nhân vật và cảnh ăn khớp.
- Nút "Hiệu ứng: Tắt / Vừa / Cao" cạnh "Đổi cảnh" cho máy yếu (lưu lại lựa chọn). Pin dưới 20% tự giảm hạt.
- Lỗi ở lớp hiệu ứng sẽ tự tắt và trả về nền ảnh v17, không làm hỏng game.
- Chưa làm: nước chảy và cỏ hoa 3D thật trong cảnh (hiện là hiệu ứng lớp ảnh).

## v19: bầu trời mô phỏng Trái Đất, có ngày và đêm (file mới: `sky19.js`)
Giữ nguyên cấu trúc phẳng. File mới: `sky19.js`. File sửa: `photo.js` (1 dòng, giữ lại hàm trời gốc), `index.html`, `sw.js`, `package.json`, `README.md`.
- Bầu trời dựng thật trong cảnh 3D (không còn ảnh phẳng): mặt trời, mặt trăng có pha (theo ngày thật), sao và dải ngân hà quay quanh cực theo vĩ độ, mây có sáng tối, núi xa nhiều lớp, bình minh và hoàng hôn.
- Ngày đêm tự chuyển, không cố định: giờ mặt trời tính theo kinh độ và vĩ độ người chơi trên hành tinh (bay về phía đông thì trời tối sớm hơn). Mùa theo ngày trong năm.
- Nút "Ngày đêm": Nhanh (1 ngày = 24 phút), Rất nhanh (6 phút), Thực (đúng giờ mặt trời thật), Dừng. Nút "Trời: Mô phỏng / Ảnh"; bấm "Đổi cảnh" thì xem ảnh (ảnh cũng tối dần về đêm). Trạng thái được lưu.
- Sương, đèn chính (bóng đổ theo mặt trời, ban đêm theo mặt trăng), đèn nền và độ sáng màn hình đổi theo giờ, sương cùng màu chân trời nên hết đường nối giữa đất và trời.
- Bay cao: chân trời hạ xuống theo độ cao, trời tối dần về màu không gian, sao hiện cả ban ngày, viền khí quyển xanh.
- Thời tiết (hoa, mưa, tuyết) đổi lượng mây. Hang và bí cảnh giữ nguyên ánh sáng riêng.
- Lỗi ở lớp này sẽ tự tắt và trả về nền ảnh v18.

## v20: đời sống thật (file mới: `life20.js`)
Giữ nguyên cấu trúc phẳng. File mới: `life20.js`. File sửa: `sky19.js` (mở thêm vĩ độ, kinh độ, ngày trong năm, tuổi trăng, độ mây), `index.html`, `sw.js`, `package.json`, `README.md`. Bấm nút "Sinh hoạt" cạnh "Đổi cảnh" để mở bảng.
- Lịch: thứ, ngày dương tại đúng kinh độ người chơi, mùa theo bán cầu (vùng nhiệt đới là mùa mưa, mùa khô), âm lịch ước tính, ngày lễ (Tết, Rằm, Trung Thu, Vu Lan, Đông Chí...) có thông báo và lì xì nhỏ, giờ mặt trời mọc lặn, pha trăng.
- Khí hậu thật: nhiệt độ theo vĩ độ, mùa, giờ trong ngày, độ cao (giảm 6,5°C mỗi km). Thời tiết tự nhiên theo vùng và mùa: quang, mây, hoa bay, mưa, giông có chớp và sấm, tuyết khi dưới 1,5°C. Chỉnh tay nút thời tiết thì tạm tắt chế độ tự nhiên (bật lại trong bảng).
- Cơ thể: đói, khát, mệt, nóng lạnh. Thiếu thì giảm hiệu suất tu luyện, kiệt quá thì hao máu (không xuống dưới 10%). Ăn (2 linh thạch), uống, ngủ 8 giờ (tua nhanh thời gian, hồi máu), tự ăn uống. Tọa thiền hồi sức dần. Từ Trúc Cơ tịch cốc (nhu cầu còn 25%), từ Kim Đan còn 5%. Chế độ godMode không bị đói khát.
- Chi tiết nhỏ: đom đóm bay ban đêm khi trời ấm và khô; tiếng mưa, gió, dế ban đêm, sấm (theo nút tắt tiếng sẵn có và công tắc riêng trong bảng).
- Chưa làm: NPC đi ngủ và đóng cửa hàng ban đêm, quần áo giữ ấm, động vật ban ngày.

## v21: cảnh 3D thật và Bách Khoa Toàn Thư (file mới: `scenery21.js`, `book21.js`)
Giữ nguyên cấu trúc phẳng. File mới: `scenery21.js`, `book21.js`. File sửa: `sky19.js` (1 dòng mở dữ liệu màu trời), `index.html`, `sw.js`, `package.json`, `README.md`.
- Cảnh 3D thật ở xa, có khối và chiều sâu: ba lớp núi đá tiên cảnh kiểu Trương Gia Giới (chân loe, vách đá, đỉnh phủ rừng thông), năm đảo bay có thác nước và đung đưa nhẹ, bảy tiên hạc bay lượn vỗ cánh. Shader riêng: sáng tối theo mặt trời và mặt trăng, sương theo khoảng cách và theo màu chân trời nên khớp bầu trời ngày đêm. Chỉ hiện ở chế độ "Trời: Mô phỏng", ẩn trong hang và khi bay quá cao.
- Nút "Bách khoa" mở Vạn Cổ Bách Khoa Toàn Thư: 5 chương kiến thức (nhập môn tu tiên, vũ trụ quan phương Đông, Trái Đất và thiên nhiên, dưỡng sinh, nhân sinh) và 7 chương dữ liệu tự lấy từ game (cảnh giới, ngũ hành, công pháp, nơi tu luyện, vật phẩm, trận pháp linh thú tông môn, bí cảnh ma vật). Có ô tìm kiếm và nút lưu cả cuốn thành file .txt.
- Chưa làm: mặt nước 3D phản chiếu và tường thành, nhà cửa 3D gần người chơi (cần sửa code dựng địa hình).

## v22: bách khoa có chứng minh và cách làm khoa học (file mới: `bookx22.js`)
Giữ nguyên cấu trúc phẳng. File mới: `bookx22.js`. File sửa: `book21.js` (nhãn chứng cứ, khung chứng minh, nối chương mới), `index.html`, `sw.js`, `package.json`, `README.md`.
- Mỗi mục có nhãn mức chứng cứ: Khoa học, Truyền thống, Triết lý, Hư cấu (game). Phần "Chứng minh, cơ sở" và "Cách làm khoa học" mở ngay trong mục.
- 19 mục có công thức, ví dụ tính và nguồn: bán kính Trái Đất theo Eratosthenes, mùa và độ dài ngày theo vĩ độ, chu kỳ trăng 29,53 ngày từ 27,32 và 365,26, can chi và canh giờ bằng phép chia dư, tiết khí theo kinh độ hoàng đạo, cấu trúc toán của ngũ hành, giấc ngủ, ăn uống (Mifflin–St Jeor), vận động (WHO), thiền và thở chậm, tịch cốc, nhân quả bằng hàm mũ, tri túc, thọ nguyên.
- Chương VI: phương pháp khoa học, bậc chứng cứ, cách phân loại nhãn, thí nghiệm N=1 trên chính mình, giới hạn và an toàn.
- Chương Kiểm Chứng Dữ Liệu Game: mã tự tính từ dữ liệu game xem bảng ngũ hành có đúng quy tắc, cảnh giới có tăng đều, công thức chân trời.
- Tìm kiếm quét cả phần chứng minh. File .txt xuất cả phần chứng minh. Nguồn nên được đối chiếu lại khi dùng cho mục đích y tế.

## v23: thực hành ngay trong game (file mới: `lab23.js`) và sửa thứ tự nạp
Giữ nguyên cấu trúc phẳng. File mới: `lab23.js`. File sửa: `life20.js` (mở hàm `TuTien.Life`, ghi nhận giấc ngủ), `book21.js` (nút Thực hành trong từng mục, nút Phòng Thực Hành, sửa mô tả Tâm ma), `index.html`, `sw.js`, `package.json`, `README.md`.
- SỬA LỖI: `life20.js` (v20) nạp trước `main.js` nên không thấy `TuTien.Main` và tự tắt. Nay `life20.js` và `lab23.js` nạp ngay sau `main.js`, hệ đời sống (lịch, khí hậu, thời tiết tự nhiên, đói khát mệt, đom đóm, âm thanh, nút Sinh hoạt) chạy được từ bản này.
- Mỗi mục bách khoa có nút hành động làm ngay: Tọa thiền (nhập định), Ngộ đạo, Đột phá, Tịnh hóa Tâm ma, Ngủ 8 giờ, mở bảng Sinh hoạt, hoặc vào bài thực hành tương ứng.
- Phòng Thực Hành (nút "Thực hành" và nút trong sách), 9 bài: luyện thở cộng hưởng và Bát Đoạn Cẩm có hướng dẫn và đếm giờ; gậy bóng đo vĩ độ (tua đến giữa trưa, đo, so với vĩ độ thật); đo chu vi Trái Đất theo Eratosthenes; lịch và thiên văn (can chi năm và ngày, canh giờ, tiết khí, âm lịch, pha trăng, độ dài ngày); dinh dưỡng và nước (BMR, BMI); thí nghiệm N=1 (nền, can thiệp, hiệu ứng Cohen d); nhân quả và biết ơn (bố thí giảm Tâm ma 1%, nhật ký biết ơn +1 may mắn, máy tính 1%); mục tiêu tuần có thưởng mỗi 7 ngày; ngũ hành, bát quái và câu đố.
- Mục dữ liệu nối với hành động thật của game: Công pháp (nâng cấp), Nơi tu luyện (đến), Vật phẩm (mua, dùng), Trận pháp (bày), Linh thú (nhận), Tông môn (gia nhập), Bí cảnh (vào).
- Thưởng nhỏ và có giới hạn (may mắn tối đa 40, mỗi việc một lần mỗi ngày game). Dữ liệu lưu trong save (`life.lab`); số cân nặng, chiều cao nhập ở bài dinh dưỡng không được lưu.
- Chưa làm: NPC ngủ và đóng cửa hàng ban đêm, quần áo giữ ấm, động vật ban ngày.

## v24: bách khoa đầy đủ chứng minh, mọi mục làm được ngay, đời sống chân thực hơn
Giữ nguyên cấu trúc phẳng. File mới: `life24.js`, `lab24.js`, `lab24b.js`, `bookx24.js`, `bookx24b.js`. File sửa: `life20.js` (khí hậu có độ ẩm, gió, nhiệt cảm giác, UV, khí áp; sét có độ trễ thật; ve sầu; các điểm móc cho mô hình cơ thể), `lab23.js` (chọn bài bằng ô chọn nhóm, đăng ký bài mới, thêm thở hộp, thở dài chu kỳ, giãn cơ văn phòng), `book21.js` (viết lại giao diện đọc), `world.js` và `world_planet.js` (sửa lỗi), `style.css`, `index.html`, `sw.js`, `package.json`, `README.md`.
- SỬA LỖI 1: các cờ `_real` và `_v10` do `realism.js`, `realism2.js` đặt chung trong `World.sc` làm vòng cập nhật `instanceMatrix` văng lỗi mỗi lần cảnh trượt ô và bỏ dở bước cập nhật mỏ neo. Nay bỏ qua mục không phải lưới thể hiện.
- SỬA LỖI 2: thanh điều hướng dưới có 7 nút nhưng lưới 6 cột nên nút cuối rơi xuống hàng hai, chữ cũng quá to vì lớp cỡ chữ tùy ý chưa được biên dịch. Nay là 7 cột, chữ nhỏ. Các đoạn chữ cỡ 12 đến 14 px của sách và phòng thực hành dùng kiểu nội tuyến.
- Bách khoa: 21 chương, 195 mục (91 kiến thức, 104 dữ liệu game) và 5 mục kiểm chứng tự tính. MỌI mục đều có nhãn mức chứng cứ, chứng minh có công thức hoặc số liệu, cách làm khoa học, nguồn tham khảo và ít nhất một nút thực hành trong game. Hàm `TuTien.Book.audit()` đếm độ phủ 195/195 và kết quả hiển thị trong chương Kiểm Chứng.
- Bảy chương mới: VII cơ thể và sức khỏe (nhịp sinh học, chu kỳ ngủ, caffeine, nhịp tim, thở, nước, dinh dưỡng, nắng và vitamin D, ngồi lâu, tiếng ồn, rửa tay, cảm lạnh, say nóng và hạ thân nhiệt), VIII thiên văn và khí tượng (sao Bắc Cực, chạng vạng, thủy triều, nhật nguyệt thực và Saros, khí áp, điểm sôi, gió lạnh và chỉ số nóng, UV, sét, cầu vồng, điểm sương, phương trình thời gian), IX địa lý và đo đạc, X vật lý hóa sinh đời thường, XI tâm lý và học tập, XII thảo dược và y học cổ truyền, XIII game và đời thực (các công thức game dùng). Số liệu có ví dụ tính tay kiểm lại được; nguồn nên được đối chiếu lại khi quyết định quan trọng về sức khỏe.
- Mục dữ liệu (công pháp, nơi tu luyện, vật phẩm, trận pháp, linh thú, tông môn, bí cảnh, ma vật, cảnh giới, ngũ hành, linh căn) tự sinh chứng minh và cách kiểm từ số liệu thật của game. Chương Kiểm Chứng thêm: kiểm công thức tốc độ tu luyện bằng số (tách hệ số, đổi tạm trạng thái thiền để thử phép nhân) và báo cáo độ phủ.
- Giao diện sách: hộp thoại rộng, ô chọn chương, lọc theo nhãn, tìm không cần dấu (quét cả chứng minh và nguồn), dấu đã đọc và đã mở thực hành, liên kết Xem thêm giữa các mục, nút Lưu .txt có cả nguồn.
- Phòng Thực Hành 23 bài (9 cũ, 14 mới): khí tượng kế (đo tốc độ giảm nhiệt theo độ cao, máy tính gió lạnh, chỉ số nóng, điểm sương, khí áp và điểm sôi), sấm sét và tiếng ồn (đo khoảng cách sét có độ trễ thật), chỉ số UV, y phục và thân nhiệt, thiên văn (chạng vạng, triều, thực, cầu vồng, phương trình thời gian), tìm hướng bằng bóng gậy, bản đồ (haversine, chân trời, Naismith), đo phản xạ PVT, đo nhịp tim và nhịp thở bằng chạm, giấc ngủ và nhịp sinh học, thói quen 66 ngày và Pomodoro, ôn tập ngắt quãng Leitner (51 thẻ), nước lửa rửa tay, đọc bằng chứng. Phần thói quen và ôn tập đếm theo ngày thật. Mỗi phút đi bộ trên mặt đất trong game cộng vào mục tiêu vận động 150 phút mỗi tuần.
- Đời sống chân thực (`life24.js`): y phục tính theo clo (6 áo, áo tơi, nón lá, mũ len), quần áo ướt mất khoảng 55% độ ấm, mưa làm ướt, nắng và lửa làm khô; nhiệt độ cảm giác theo gió lạnh và chỉ số nóng; chỉ số UV và cháy nắng; vệ sinh; cảm lạnh (chịu lạnh ẩm, thiếu ngủ), đau bụng (nước suối chưa đun), trà gừng, nước bù điện giải; lửa trại (phải ngồi sưởi, mưa thì củi ướt); giấc ngủ có chất lượng theo giờ, nhiệt độ, độ mệt và chợp mắt 10, 20, 60 phút (quán tính giấc ngủ); canh giờ và pha trăng nay theo bầu trời trong game (có nút đổi về đồng hồ máy). Từ Trúc Cơ không còn bệnh vặt và ít chịu nhiệt. Ba mức chân thực: Chỉ xem, Nhẹ, Chuẩn (mặc định). Hình phạt chỉ làm chậm, không bao giờ làm chết nhân vật.
- NPC: thương nhân mở cửa 06:00 đến 21:00, trưởng lão thức 05:00 đến 22:00; ngoài giờ họ nằm ngủ, hộp thoại báo đóng cửa. Gõ cửa thương nhân tốn 10 linh thạch, giá đêm +25% trong 3 phút. Có nút Ngủ đến sáng.
- Động vật và âm thanh: bướm ban ngày ấm, chim bay ban ngày, dơi lúc chạng vạng, chim hót nhiều lúc bình minh, ve kêu trưa nóng ở vĩ độ thấp.
- Kiểm thử: chạy game thật trong Chromium không đầu với bản giả lập Three.js (không vẽ), bấm mọi nút của mọi bài, kiểm toán sách, kiểm các tình huống ngày đêm, mưa, lạnh, ướt, bệnh, lửa, NPC. Chưa thử trên thiết bị thật nên hiệu năng của bướm, chim, lửa trại trên máy yếu cần theo dõi.
- Chưa làm: mô hình 3D nhân vật đổi theo y phục (hiện chỉ ảnh hưởng chỉ số), bướm và chim dùng khối đơn giản, tiếng chim dùng âm tổng hợp chứ chưa dùng mẫu thật.

## v25
- `thinghiem25.js`: nhân vật tự làm 6 thí nghiệm (nút 試 cạnh khung 3D), có sổ số liệu và chương bách khoa. Chuyển động được làm mượt trong `scene3d.js`.

## v28: Thủy Mặc Tiên Hiệp Cực Hạn (file mới: `xianxia28.js`)
- Nhân vật 3D được tái thiết kế toàn diện trong `scene3d.js`: khuôn mặt V-line thanh tú, mắt phượng có đồng tử màu linh khí và điểm sáng long lanh, sống mũi, tai, ấn đường phát sáng; tóc dài nhiều tầng bằng đường cong `CatmullRomCurve3` thon nhọn mềm mại (tóc dài, búi ngọc quan, vương miện); Hán phục nhiều lớp cổ giao lĩnh, gấu áo gợn sóng, tay áo rộng loe, đai ngọc + tua vàng, đôi dải lụa tiên bay phấp phới sau vai; Đạo luân tinh tú sau đầu tự tăng theo cảnh giới; đôi bướm linh ngọc Lục Bảo & Hoàng Kim vỗ cánh lượn quanh.
- Chuyển động siêu mượt: nội suy giảm chấn độc lập FPS (`1 - Math.exp(-k * dt)`) cho camera (xoay, nghiêng, phóng to, bám nhân vật), nghiêng người khi rẽ hướng (turn banking), nhịp thở ngực, chuyển động phụ cho tóc, dải lụa, tua ngọc và đạo luân.
- Hào quang nâng cấp: `kiem_tran` dùng 12 thanh phi kiếm thật xoay quanh, `lien_hoa` dùng đài sen 2 tầng cánh, `tinh_hoa` dùng vòng xoáy kép nghiêng.
- `xianxia28.js`: bổ sung Khí Toàn Vàng Kim xoắn ốc trên bầu trời, Lụa Khí Lưu uốn lượn quanh bệ đá và 4 dải Cổ Tự Thủy Mặc trôi nhẹ (tự sáng hơn khi bế quan).
- `color10.js`, `vatlieu27.js`: tinh chỉnh ACES Filmic split-tone (bóng lam ngọc mát, sáng vàng kim ấm), bản đồ phản xạ môi trường kép, làm mịn khối tròn/cong và vân bề mặt lụa/tóc/da/kim loại 128×128.
- `sky19.js`, `scenery21.js`: hào quang chân trời/mặt trăng mềm hơn, tiên hạc vỗ cánh và đảo bay đung đưa uyển chuyển hơn.
- `realism.js`, `realism2.js`: giữ nguyên cây, quái, nút chiêu và 6 kỹ năng bổ sung; tự nhường phần dựng nhân vật khi có cờ `v28Hero`.
- `style.css`: kính mờ ánh kim, hiệu ứng chuyển động `cubic-bezier`, thanh Tu Vi đầy ánh vàng lấp lánh, hộp thoại trượt mượt.
