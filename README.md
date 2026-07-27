# Hoang Ngoc Lam - Offensive Security Portfolio

Portfolio/blog tĩnh bằng tiếng Việt, tập trung vào Pentest, Web Application
Security, API Security và CTF writeups. Dự án hiện có 17 bài thuộc INE CTF,
LYKN CTF và V1T CTF.

## Chạy tại máy

Yêu cầu Node.js 22 trở lên.

```bash
npm ci
npm run dev
```

Build kiểm tra:

```bash
npm run build
```

Tạo artifact tĩnh cho GitHub Pages:

```bash
npm run build:pages
```

## Cấu trúc nội dung

```text
content/
  writeups/
    manifest.json
    ine/<slug>/index.md
    lyknctf/<slug>/index.md
    v1t/<slug>/index.md
public/
  static/
    img/<event>/<slug>/
    css/writeup.css
scripts/
  generate-writeups.mjs
  prepare-github-pages.mjs
```

`content/writeups/manifest.json` là nguồn metadata duy nhất cho trang chủ và
bộ tạo trang bài viết.

## Thêm writeup mới

1. Tạo `content/writeups/<event>/<slug>/index.md`.
2. Đặt ảnh vào thư mục `images/` hoặc `assets/` ngay cạnh `index.md`.
3. Thêm một object tương ứng vào `content/writeups/manifest.json`.
4. Chạy `npm run content:build` để sinh trang HTML và copy ảnh sang
   `public/static/img/<event>/<slug>/`.
5. Chạy `npm run build` trước khi commit.

Markdown hỗ trợ heading, bảng, blockquote, code fence, ảnh và link. Không đặt
secret thật hoặc dữ liệu chưa được phép công khai trong writeup.

Tư liệu gốc được gom cục bộ vào `source-materials/` và được Git bỏ qua; nội dung
đã chuẩn hóa để xuất bản nằm trong `content/writeups/`.

## GitHub Pages

Workflow `.github/workflows/deploy-pages.yml` tự build và deploy khi có commit
được push lên nhánh `main`. Trong phần Settings > Pages của repository, chọn
nguồn `GitHub Actions`.

## Ghi nhận tác giả

Các bài V1T trong kho tư liệu gốc mang tác giả `tungdlm99`; website giữ ghi
nhận này rõ ràng và không gán quyền tác giả cho hồ sơ cá nhân.
