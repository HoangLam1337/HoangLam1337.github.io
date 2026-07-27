# Duck Nettool Revenge

> **Ghi nhận nguồn:** bài gốc trong kho tư liệu mang tác giả `tungdlm99`. Bản tiếng Việt này là phần biên tập tóm lược cho kho kiến thức của đội.

## Phạm vi và mục tiêu

Ứng dụng cho phép chạy một công cụ mạng nhưng ghép input vào shell command. Bộ lọc chỉ cho phép một tập ký tự rất nhỏ, tạo cảm giác command injection không thể khai thác.

## Tóm tắt chuỗi khai thác

```text
Input đi vào shell
  → dùng ? để glob tên binary
  → gọi dash mà không cần viết đầy đủ tên lệnh
  → ép shell đọc nội dung app.py như cú pháp
  → stderr phản hồi từng đoạn dữ liệu
  → khôi phục secret/flag
```

## Phân tích kỹ thuật

Điểm mấu chốt là bộ lọc ký tự không xóa bỏ ngữ nghĩa của shell. Wildcard `?` vẫn được shell mở rộng, vì vậy attacker có thể tham chiếu binary mà không cần gõ ký tự bị cấm.

Khi output chuẩn bị giới hạn, thông báo lỗi trở thành kênh phụ. Đưa file Python vào `dash` tạo lỗi cú pháp chứa chính token từ source. Lặp có kiểm soát giúp khôi phục nội dung cần thiết dù không thể dùng `cat`, redirect hay dấu cách theo cách thông thường.

## Tác động

- Thực thi command ngoài ý định.
- Đọc source và secret qua error channel.
- Bypass blacklist ký tự.

## Khuyến nghị phòng thủ

- Không truyền input người dùng qua shell; dùng API process với mảng argument.
- Allowlist giá trị nghiệp vụ, không allowlist ký tự.
- Không trả stderr chi tiết về client.
- Chạy process trong sandbox với filesystem tối thiểu.

## Bài học

Blacklist thường giới hạn cú pháp bề mặt nhưng bỏ sót semantics. Khi còn shell expansion, bề mặt tấn công vẫn rất lớn.
