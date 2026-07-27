# Anime Shop

> **Ghi nhận nguồn:** bài gốc trong kho tư liệu mang tác giả `tungdlm99`. Bản tiếng Việt này là phần biên tập tóm lược để lưu trữ kiến thức của đội, không thay đổi quyền tác giả.

## Phạm vi và mục tiêu

Challenge triển khai PrestaShop 9.1.4 trực tiếp từ cây mã nguồn GitHub thay vì gói release đã được harden. Sai lệch vận hành này khiến development mode vẫn bật và mở ra các bề mặt debug không nên xuất hiện trên production.

## Tóm tắt chuỗi khai thác

```text
Source-tree deployment
  → Symfony Web Profiler không cần xác thực
  → arbitrary file read
  → lộ APP_SECRET
  → ký request /_fragment hợp lệ
  → SSRF tới dịch vụ Docker nội bộ
  → exception page phản hồi dữ liệu nội bộ
```

## Phân tích kỹ thuật

Tín hiệu quan trọng nhất nằm ngay trong hint về **VCS**. Thay vì fuzz endpoint ngẫu nhiên, hướng điều tra hợp lý là so sánh cấu hình giữa source tree và release package. Khi `_PS_MODE_DEV_` bật, Symfony profiler cung cấp đủ thông tin để đọc file cấu hình và lấy `APP_SECRET`.

Có secret chưa đồng nghĩa đã có flag. Bước quyết định là hiểu cơ chế `UriSigner`: request tới `/_fragment` cần HMAC đúng, sau đó dữ liệu `_path` có thể điều khiển controller và tham số được gọi. Server công khai trở thành một SSRF proxy tới `http://internal:5000/admin`; giá trị trả về được phản chiếu qua trang lỗi dev.

## Tác động

- Lộ secret dùng để bảo vệ request nội bộ.
- Vượt qua trust boundary giữa frontend công khai và Docker network.
- Đọc dữ liệu chỉ dành cho service nội bộ.

## Khuyến nghị phòng thủ

- Deploy từ artifact release đã được kiểm soát, không từ working tree.
- Tắt debug/profiler trên production và chặn route nội bộ ở reverse proxy.
- Tách secret theo mục đích, xoay vòng khi có dấu hiệu lộ.
- Không cho controller nhận target URL hoặc request attributes từ input không tin cậy.

## Bài học

Một chi tiết vận hành nhỏ có thể thay đổi toàn bộ threat model. Recon tốt bắt đầu bằng giả thuyết có thể kiểm chứng, sau đó mới ghép primitive thành attack chain.
