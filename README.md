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

## Bản mở rộng v3
- Cảnh giới tới Độ Kiếp Phi Thăng; từ Kim Đan trở lên mỗi lần vào đại cảnh giới phải vượt Thiên Kiếp (sinh mệnh phải lớn hơn tổng sát thương lôi, phù Kháng Lôi giảm sát thương).
- Công pháp có hệ ngũ hành: cùng hệ linh căn +25%, tương sinh +10%, xung khắc −25%; có điều kiện tiên quyết và thần thông tốn linh lực trong chiến đấu.
- Pháp bảo 3 ô (binh khí, hộ giáp, phù bội), tế luyện tối đa +9. Tẩy Tủy Đan nâng phẩm linh căn.
- Tông môn (5 hệ, 5 cấp bậc, Tàng Bảo Các) và đệ tử tu luyện hộ; bái sư tại Sơn Môn Các Tông.
- Bản đồ thế giới, du ngoạn có cơ duyên, boss bí cảnh (cuồng nộ, tuyệt chiêu), nhiệm vụ lặp bậc.
- Mã mở rộng nằm ở khối `<script>` cuối `index.html` (mục `MỞ RỘNG v3`); dữ liệu mới nằm trong `TRE`, `BOSS`, `N`, `SC`, `QS`.
