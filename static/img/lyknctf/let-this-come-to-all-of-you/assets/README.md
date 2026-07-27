# Danh sách ảnh bằng chứng

| File | Nội dung |
|---|---|
| `01_challenge_modal.png` | Màn hình challenge "Let this come to all of you" trên CTFd: yêu cầu tìm participant lạ trong Discord rồi bắt đầu challenge. |
| `02_discord_stage5_breadcrumb.png` | Tin nhắn Discord sau khi hoàn tất các crypto stage: Stage 5 Web Server Challenge, target ban đầu và yêu cầu đọc flag.txt. |
| `03_initial_403_vietnamese_hint.png` | Truy cập root path trả 403 và câu hint tiếng Việt: "Vòng thạch anh vuốt ve màn đêm". |
| `04_dirsearch_health_login.png` | Dirsearch ban đầu chỉ thấy /health và /login, cho thấy attack surface rất nhỏ. |
| `05_whm_login_page.png` | Trang WHM Login: client-side JS gửi JSON và User-Agent ayase/1.0. |
| `06_health_version.png` | Endpoint /health trả version 11.109.9001.1. |
| `07_discord_youtube_hint.png` | Hint từ BTC: tìm bài hát "Vòng Thạch Anh Vuốt Ve Màn Đêm", artist có thể là key, đưa vào User-Agent/X-Forwarded-For. |
| `08_discord_session_key_hint.png` | Hint từ BTC: WHM dùng host + ":whmtoken_v2" làm session key để tạo admin session. |
| `09_no_8443_hint.png` | Hint ban tổ chức: không có port 8443, breadcrumb server:8443 là mồi nhử/không nên scan mù. |
| `10_discord_channel_user_bio_role_hint.png` | Hint mới: Channel, User, Biography, Role; Parsley/Sage/Rosemary/Thyme/Lavender gợi ý quay lại Discord participant. |
| `11_haru_token_access_key_hint.png` | Haru xác nhận: token lấy được là access key của next server. |