# Duck Wiki

> **Ghi nhận nguồn:** bài gốc trong kho tư liệu mang tác giả `tungdlm99`. Bản tiếng Việt này là phần biên tập tóm lược cho kho kiến thức của đội.

## Phạm vi và mục tiêu

Challenge yêu cầu tạo nội dung wiki được bot đặc quyền truy cập và lấy dữ liệu lưu trong `localStorage`. Bề mặt chính là pipeline Markdown → HTML sanitizer → Vue runtime template.

## Tóm tắt chuỗi khai thác

```text
Nội dung wiki do người dùng kiểm soát
  → DOMPurify giữ lại cấu trúc Vue nguy hiểm
  → scoped-slot destructuring default tạo expression primitive
  → incremental ModSecurity CRS bypass
  → JavaScript chạy trong origin của bot
  → exfiltrate localStorage flag
```

## Phân tích kỹ thuật

DOMPurify xử lý HTML nhưng không hiểu toàn bộ ngữ nghĩa của Vue template. Một cấu trúc vô hại ở tầng HTML có thể trở thành biểu thức thực thi khi Vue compile lại. Primitive quan trọng nằm ở giá trị mặc định trong destructuring của scoped slot.

Payload cuối phải vượt qua thêm ModSecurity CRS. Thay vì tìm một chuỗi “ma thuật”, quá trình hiệu quả là thu nhỏ biểu thức, xác định token nào kích hoạt rule, rồi xây lại payload theo từng phần. Việc tách sanitizer bypass khỏi WAF bypass giúp xác định đúng lớp đang chặn.

## Tác động

- Stored XSS trong origin tin cậy.
- Đọc dữ liệu phía client của tài khoản bot.
- Biến bot review thành kênh thực thi đặc quyền.

## Khuyến nghị phòng thủ

- Không compile template Vue từ nội dung người dùng.
- Dùng renderer tĩnh và allowlist tag/attribute theo ngữ cảnh.
- Không lưu secret trong `localStorage`.
- Cô lập bot bằng origin và tài khoản không chứa dữ liệu nhạy cảm.

## Bài học

Sanitizer chỉ an toàn trong đúng ngữ cảnh mà nó hiểu. Khi output được chuyển sang một interpreter khác, phải threat-model lại từ đầu.
