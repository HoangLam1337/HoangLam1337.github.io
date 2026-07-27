# HVL

> **Ghi nhận nguồn:** bài gốc trong kho tư liệu mang tác giả `tungdlm99`. Bản tiếng Việt này là phần biên tập tóm lược cho kho kiến thức của đội.

## Phạm vi và mục tiêu

Trang web hiển thị một chuỗi emoji tưởng như chỉ là trò đánh lạc hướng Unicode. Mục tiêu thật nằm trong font tùy biến được tải bởi trang.

## Tóm tắt hướng giải

```text
Quan sát DOM và network
  → phát hiện variation selectors là decoy
  → tải và phân tích custom font
  → ánh xạ glyph/codepoint emoji
  → dựng substitution table
  → giải mã chuỗi hiển thị thành flag
```

## Phân tích kỹ thuật

Variation selector vô hình khiến việc copy/paste và so sánh chuỗi trở nên nhiễu, nhưng không trực tiếp chứa flag. Network trace cho thấy tài nguyên font bất thường; bảng cmap của font ánh xạ các codepoint emoji sang glyph có hình dạng ký tự khác.

Khi tách nội dung logic khỏi cách trình bày, bài toán trở thành substitution cipher. Script chỉ cần đọc mapping trong font, lấy chuỗi codepoint từ DOM và thay thế theo bảng tương ứng.

## Tác động

Đây là bài misc/web về data representation hơn là lỗ hổng bảo mật truyền thống. Nó rèn khả năng phân biệt dữ liệu, encoding và render layer.

## Khuyến nghị kỹ thuật

- Khi điều tra nội dung bất thường, so sánh DOM text, codepoint và glyph hiển thị.
- Kiểm tra toàn bộ asset tải từ network, không chỉ JavaScript.
- Dùng công cụ font inspection thay vì suy đoán từ ảnh chụp.

## Bài học

Thứ nhìn thấy trên màn hình không nhất thiết là dữ liệu thật. Browser rendering là một pipeline có nhiều lớp và mỗi lớp đều có thể chứa manh mối.
