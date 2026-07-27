# Duck Smuzzle

> **Ghi nhận nguồn:** bài gốc trong kho tư liệu mang tác giả `tungdlm99`. Bản tiếng Việt này là phần biên tập tóm lược cho kho kiến thức của đội.

## Phạm vi và mục tiêu

Mục tiêu là đi qua nhiều lớp proxy và service để truy cập route `/duck` bị chặn. Bài kiểm tra khả năng đọc trust boundary giữa client, reverse proxy, API và giao thức upstream.

## Tóm tắt chuỗi khai thác

```text
X-Forwarded-For spoofing
  → truy cập OpenAPI nội bộ
  → operationId làm lộ handler password
  → X-Accel-Redirect arbitrary file read
  → lấy JWT secret và forge token
  → h2c request smuggling
  → truy cập /duck
```

## Phân tích kỹ thuật

Allowlist tin trực tiếp `X-Forwarded-For`, vì vậy client có thể tự nhận mình là nguồn nội bộ. OpenAPI schema sau lớp kiểm soát này không chỉ mô tả endpoint mà còn làm lộ thông tin triển khai qua `operationId`.

Credential thu được kích hoạt một response có `X-Accel-Redirect`. Khi đường dẫn nội bộ không được chuẩn hóa, Nginx trở thành primitive đọc file và làm lộ secret ký JWT. Tuy vậy, JWT admin vẫn chưa đủ vì Caddy chặn route mục tiêu. Lớp cuối cùng khai thác sự khác biệt xử lý HTTP/1.1 và h2c giữa proxy với upstream để đưa request bị cấm tới backend.

## Tác động

- Bypass allowlist dựa trên header do client kiểm soát.
- Đọc file nội bộ và giả mạo danh tính.
- Vượt qua route policy tại reverse proxy.

## Khuyến nghị phòng thủ

- Chỉ tin proxy header từ reverse proxy đã định danh.
- Không đưa secret hoặc tên handler nhạy cảm vào schema công khai.
- Dùng mapping file ID phía server thay vì nhận đường dẫn.
- Tắt h2c upgrade không cần thiết và đồng nhất parsing giữa các lớp proxy.

## Bài học

Không đánh giá từng lỗi riêng lẻ. Một lỗi “chỉ lộ schema” có thể cung cấp dữ liệu cần cho lớp tiếp theo và trở thành mắt xích quyết định.
