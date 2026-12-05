# Vạn Cổ Tu Tiên Lộ 3D

Game nhập vai tu tiên 3D (Three.js), chạy trên trình duyệt, cài như PWA hoặc đóng gói thành APK bằng Capacitor.

## Cấu trúc
- `www/index.html`, `www/css/style.css`: khung giao diện. Sân khấu 3D nằm cố định dưới thanh trạng thái, các tab cuộn bên dưới.
- `www/js/config/data.js`: toàn bộ dữ liệu game (cảnh giới, công pháp, kỹ năng, trang bị, vật phẩm, bí cảnh, trận pháp, linh thú, tông môn, nhiệm vụ, thành tựu, Tâm ma).
- `www/js/core/`: `state.js` (lưu/tải), `stats.js` (tính chỉ số), `mods.js` (ghi đè dữ liệu game).
- `www/js/3d/scene3d.js`: nhân vật 3D, xoay 360°, phóng to/thu nhỏ, hào quang, đan điền, đạo luân, hiệu ứng kỹ năng và Thiên Lôi.
- `www/js/systems/`: `cultivation.js` (tu luyện, ngộ đạo, Tâm Ma Kiếp, Độ Kiếp, đột phá), `combat.js`, `crafting.js`, `audio.js`.
- `www/js/ui/`: `render.js` (các tab), `studio.js` (Thiên Đạo Xưởng).
- `www/sw.js`, `www/manifest.json`: PWA, chạy offline.

## Chạy thử
```bash
npm install
npm run build     # chép three.min.js và biên dịch Tailwind vào www/ (để chạy offline)
npm run serve     # mở http://localhost:8080
```
Chưa chạy `npm run build` vẫn chơi được nếu có mạng (game tự tải Three.js và Tailwind từ CDN).

## Đóng gói APK
```bash
npm run android:add     # chỉ làm một lần
npm run android:sync    # build + đồng bộ vào dự án Android
npm run android:open    # mở Android Studio
```
Trong Android Studio: **Build > Build Bundle(s) / APK(s) > Build APK(s)**.

## Tùy chỉnh
Tab **Tùy Chỉnh** (chữ 道) có:
- Ngoại hình 3D: tóc, đạo bào, màu áo, hào quang, tỉ lệ.
- Chỉnh tay mọi số: linh thạch, tu vi, ngộ tính, cơ duyên, Tâm ma, tuổi, hệ số tu vi, hệ số rơi đồ, đồ họa, tự động đột phá, God Mode.
- **Sửa JSON nhân vật**: đổi bất kỳ trường nào của dữ liệu lưu.
- **Sửa dữ liệu game (Mod)**: chọn bảng như `ARTS`, `ITEMS`, `EQUIP_TEMPLATES`, `DUNGEONS`, `REALMS`, sửa hoặc thêm phần tử rồi bấm Lưu Bảng. Game áp dụng ngay và nhớ sau khi tắt máy. Dữ liệu sai sẽ bị từ chối và hoàn tác.

Muốn sửa lâu dài, chỉnh trực tiếp `www/js/config/data.js`. Nếu mod làm game không khởi động được, màn hình lỗi có nút **Khôi phục dữ liệu game gốc**.

Dữ liệu người chơi lưu trong `localStorage` với khóa `vanco_tutien_3d_v1`; mod lưu ở `vanco_tutien_3d_mods_v1`.
