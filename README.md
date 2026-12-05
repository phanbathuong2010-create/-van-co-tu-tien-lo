# Vạn Cổ Tu Tiên Lộ — bản PWA có thể chỉnh sửa

## Nội dung
- `index.html`: toàn bộ giao diện, dữ liệu và logic trò chơi.
- `manifest.json`: tên ứng dụng, biểu tượng và chế độ hiển thị.
- `sw.js`: bộ nhớ đệm để hỗ trợ mở lại khi mất mạng.
- `icon-192.png`, `icon-512.png`: biểu tượng ứng dụng.

## Cài lên Android
PWA cần được đưa lên một địa chỉ HTTPS trước khi Chrome cho phép cài như ứng dụng:
1. Giải nén thư mục này.
2. Đưa toàn bộ 5 tệp trong thư mục lên một dịch vụ hosting tĩnh có HTTPS (ví dụ GitHub Pages hoặc Netlify).
3. Mở địa chỉ trang web bằng Chrome trên Android.
4. Chọn menu `⋮` → `Cài đặt ứng dụng` hoặc `Thêm vào màn hình chính`.

Lưu ý: ZIP không tự cài được như APK. Đây là ứng dụng web cài lên màn hình chính (PWA), không phải file APK.

## Cách chỉnh sửa để cải thiện
- Dùng Acode, QuickEdit hoặc VS Code để mở `index.html`.
- Tìm phần `DỮ LIỆU & LOGIC CỐT LÕI TU TIÊN` để chỉnh cảnh giới, ngũ hành, công pháp, vật phẩm, bí cảnh.
- Tìm các hàm `action...` để chỉnh quy tắc hành động.
- Tìm các hàm `render...Tab` để chỉnh giao diện từng mục.
- Khi thay đổi nội dung đã triển khai, tăng `CACHE_NAME` trong `sw.js` (ví dụ v3, v4...) để trình duyệt tải bản mới.
- Dữ liệu nhân vật được lưu trên thiết bị bằng localStorage. Xóa dữ liệu trình duyệt có thể làm mất lượt chơi; hãy dùng chức năng sao lưu trong ứng dụng nếu có.

## Lưu ý ngoại tuyến
Bản hiện tại sử dụng Tailwind, Lucide và phông chữ từ CDN trong `index.html`; vì vậy cần Internet ở lần tải đầu và một số kiểu chữ/biểu tượng có thể không đầy đủ khi ngoại tuyến. Logic và giao diện chính được lưu đệm sau khi tải.
