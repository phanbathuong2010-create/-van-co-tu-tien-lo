# Vạn Cổ Tu Tiên Lộ 3D

Game nhập vai tu tiên 3D (Three.js), chạy trên trình duyệt, cài như PWA hoặc đóng gói APK bằng Capacitor.

## Cấu trúc phẳng (không có thư mục con)
Tất cả file nằm chung một cấp, `index.html` mở thẳng được từ thư mục đã giải nén:
- `index.html`, `style.css`: khung giao diện. `manifest.json`, `sw.js`, `icon-*.png`: PWA chạy offline.
- `data.js`: toàn bộ dữ liệu game (cảnh giới, công pháp, kỹ năng, trang bị, vật phẩm, bí cảnh, tông môn, nhiệm vụ...).
- `state.js` (lưu/tải), `stats.js` (tính chỉ số), `mods.js` (ghi đè dữ liệu game).
- `scene3d.js`: nhân vật 3D, xoay 360°, phóng to/thu nhỏ, hào quang, hiệu ứng kỹ năng và Thiên Lôi.
- `cultivation.js` (tu luyện, Tâm Ma Kiếp, Độ Kiếp), `combat.js`, `crafting.js`, `audio.js`.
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
