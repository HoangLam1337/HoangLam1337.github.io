# Hoang Ngoc Lam — Offensive Security Portfolio

Portfolio/blog CTF bằng tiếng Việt, triển khai dưới dạng website tĩnh thuần trên
GitHub Pages. Repository không cần Node.js, framework, database hay bước build.

## Cấu trúc

```text
index.html                         # Trang chủ
.nojekyll                          # Yêu cầu GitHub phục vụ file tĩnh trực tiếp
og.png                             # Ảnh chia sẻ mạng xã hội
static/
  css/
    home.css                       # Giao diện trang chủ
    writeup.css                    # Giao diện bài viết
  js/
    home.js                        # Tìm kiếm và lọc writeup
  img/
    achievements/                  # Ảnh thành tích
    <event>/<challenge>/           # Ảnh riêng của từng bài
writeups/
  index.json                       # Danh mục bài viết
  ine/<challenge>/index.html
  lyknctf/<challenge>/index.html
  v1t/<challenge>/index.html
```

## Xem tại máy

Có thể mở trực tiếp `index.html`. Để kiểm tra đường dẫn giống GitHub Pages hơn:

```bash
python -m http.server 8000
```

Sau đó truy cập `http://localhost:8000`.

## Đưa lên GitHub Pages

1. Tạo repository tên `HoangLam1337.github.io`.
2. Push toàn bộ dự án lên nhánh `main`.
3. Vào **Settings → Pages**.
4. Chọn **Deploy from a branch**, nhánh **main**, thư mục **/(root)**.
5. Website sẽ có địa chỉ `https://hoanglam1337.github.io/`.

Không cần GitHub Actions. GitHub Pages đọc trực tiếp `index.html` ở thư mục gốc.

## Thêm writeup mới

1. Sao chép một thư mục bài viết gần giống trong
   `writeups/<event>/<challenge>/`.
2. Sửa nội dung trong `index.html`.
3. Đặt ảnh vào `static/img/<event>/<challenge>/` và dùng đường dẫn tương đối
   `../../../static/img/<event>/<challenge>/<ten-anh>`.
4. Thêm thẻ bài viết tương ứng vào phần `#writeups` của `index.html`.
5. Cập nhật `writeups/index.json` nếu muốn giữ danh mục máy đọc được.

Các writeup chỉ mô tả thử nghiệm trong CTF/lab được cấp quyền. Kho V1T giữ ghi
nhận tác giả gốc `tungdlm99`.
