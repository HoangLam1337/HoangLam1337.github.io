# B1tsy Ducky

> **Ghi nhận nguồn:** bài gốc trong kho tư liệu mang tác giả `tungdlm99`. Bản tiếng Việt này là phần biên tập tóm lược cho kho kiến thức của đội.

## Phạm vi và mục tiêu

Một game Bitsy tải module Go-WASM để dẫn xuất khóa AES-GCM từ ba giá trị có nguồn gốc khác nhau trên trang. Mục tiêu là tái tạo chính xác chuỗi đầu vào mà module nhận.

## Tóm tắt chuỗi phân tích

```text
Đọc call site JavaScript
  → xác định hợp đồng 3 tham số
  → khôi phục picked32
  → suy ra referrer phía remote
  → tái tạo room3Block đúng serializer
  → lấy constants từ WASM
  → derive key và AES-GCM decrypt
```

## Phân tích kỹ thuật

Sai lầm dễ gặp là reverse toàn bộ binary trước khi hiểu interface. Call site JavaScript đã mô tả gần như đầy đủ “hợp đồng” của module: thứ tự tham số, kiểu dữ liệu và thời điểm chúng được lấy.

Phần khó không phải AES-GCM mà là byte-for-byte compatibility. Referrer ở local khác môi trường challenge; block dữ liệu trong game cần đúng format serializer; constants trong WASM phải được lấy đúng thứ tự. Chỉ một khác biệt encoding cũng làm tag xác thực thất bại.

## Tác động

Challenge cho thấy crypto mạnh không bảo vệ được secret nếu toàn bộ key material và thuật toán dẫn xuất đều nằm phía client.

## Khuyến nghị phòng thủ

- Không dùng dữ liệu phía client để bảo vệ secret có giá trị thật.
- Đưa quyết định cấp quyền và key material về server.
- Nếu cần WebAssembly, xem nó là obfuscation chứ không phải security boundary.

## Bài học

Trong reverse engineering, hãy reverse contract trước rồi mới reverse implementation. Cách này giảm đáng kể phạm vi cần phân tích.
