# Vạn Cổ Tu Tiên Lộ 3D — Mã Nguồn Phân Module

## Cấu trúc thư mục
- `index.html`: Khung giao diện chính & HUD.
- `css/style.css`: Giao diện tiên hiệp tối ưu màn hình điện thoại & sân khấu 3D.
- `js/config/data.js`: Dữ liệu cảnh giới, công pháp (7 loại), kỹ năng, trang bị, vật phẩm, bí cảnh, trận pháp, linh thú, tông môn, nhiệm vụ, thành tựu.
- `js/core/state.js`: Lưu/tải dữ liệu người chơi vào `localStorage`.
- `js/core/stats.js`: Tính toán chỉ số tổng hợp.
- `js/3d/scene3d.js`: Engine Three.js dựng nhân vật 3D thực sự, xoay 360°, phóng to/thu nhỏ, hào quang, linh khí, trang bị 3D, trận pháp 3D, linh thú 3D.
- `js/systems/cultivation.js`: Tu luyện, Ngộ đạo, Tâm ma, Độ kiếp, Đột phá.
- `js/systems/combat.js`: Chiến đấu Bí cảnh, Boss, Ngũ hành tương khắc.
- `js/systems/crafting.js`: Luyện đan, Luyện khí/Cường hóa, Trận pháp, Linh thú, Tông môn, Nhiệm vụ, Thành tựu.
- `js/ui/render.js`: Render 7 tab & **Thiên Đạo Studio** (tùy chỉnh tự do mọi thông số & ngoại hình 3D).
- `js/main.js`: Khởi tạo và vòng lặp thời gian thực.

## Cách đóng gói thành ứng dụng Android (APK)
1. Cài Node.js và Android Studio.
2. Trong thư mục này chạy:
   ```bash
   npm install
   npx cap add android
   npx cap sync android
   npx cap open android
   ```
3. Trong Android Studio chọn **Build > Build Bundle(s) / APK(s) > Build APK(s)** để xuất file `.apk` cài trực tiếp lên điện thoại Android.
4. Hoặc đưa lên GitHub Pages / Netlify (HTTPS) và mở bằng Chrome trên Android → **Cài đặt ứng dụng** (PWA).
