# Writeup CTF: Migrant 223

> Mục tiêu: phân tích chức năng migrate account, hiểu lỗi mã hóa token, forge profile `admin` và lấy flag.  
> Bối cảnh: đây là môi trường CTF/lab được cấp instance tạm thời, không áp dụng lên hệ thống ngoài phạm vi cho phép.

![Challenge card](assets/01_challenge_card.png)

## 1. Thông tin ban đầu

Challenge mô tả rằng công ty vừa đổi nhận diện thương hiệu, toàn bộ nhân viên phải migrate tài khoản sang website mới. Câu gợi ý quan trọng là:

> “something is off with the transfer function.”

Khi mở instance, trang web hiển thị chức năng **System V2 Migration**. Người dùng được cấp một **V1 Migration Token** dạng Base64 và có ô để submit token đó.

![Trang migrate và token V1](assets/02_homepage_v1_token.png)

Token mẫu trong quá trình làm bài:

```txt
K5X5skDsS+5QoyERP7cuc+6tt8/j220uP1B8MwVprNfUc9CZsyejuFE8IAS4dZv59N3PZA4CWyZ9ECLwOxseag==
```

Khi gửi token gốc, server trả về profile bình thường:

```json
{
  "message": "Migration successful.",
  "profile": {
    "role": "user",
    "user": "guest",
    "v": "1.0"
  }
}
```

![Submit token gốc thành công](assets/03_success_with_original_user_token.png)

Burp Suite cho thấy endpoint xử lý là:

```http
POST /api/migrate
Content-Type: application/json

{"token":"<base64 token>"}
```

![Burp bắt request POST /api/migrate](assets/04_burp_api_migrate.png)

## 2. Nhận định ban đầu

Token có các dấu hiệu đáng chú ý:

- Token là Base64.
- Decode ra dữ liệu nhị phân, không phải JSON/JWT đọc trực tiếp.
- Độ dài token sau khi decode chia hết cho 16 byte.
- Khi sửa token, server có các thông báo lỗi khác nhau.

Đây là dấu hiệu rất mạnh của một cơ chế mã hóa block cipher, thường gặp là **AES-CBC + PKCS#7 padding**.

Cấu trúc nghi ngờ:

```txt
Base64( IV || Ciphertext )
```

Trong CBC, plaintext block đầu được tính như sau:

```txt
P0 = DEC(C1) XOR IV
```

Điều này có nghĩa là nếu sửa IV, ta có thể làm thay đổi plaintext block đầu sau khi decrypt. Đây là lý do mình thử hướng **CBC bit-flipping** trước.

## 3. Hướng thử 1: CBC bit-flipping

Ý tưởng đơn giản:

```txt
role=user  ->  role=root
```

Vì `user` và `root` đều dài 4 ký tự, về lý thuyết có thể sửa vài byte mà không làm thay đổi độ dài JSON.

Tuy nhiên quá trình thử gặp nhiều lỗi thực tế:

- Copy nhầm ký tự Base64, ví dụ `O` và `0`.
- Instance đổi token mới nhưng vẫn dùng token cũ.
- Plaintext JSON thực tế có thể không nằm đúng block như suy đoán ban đầu.
- Đổi `user` thành `admin` dài hơn 1 ký tự nên dễ làm JSON hỏng.

Ví dụ khi bit-flip sai, response vẫn HTTP 200 nhưng field bị đổi lệch:

![Bit-flip sai làm user đổi thành iout](assets/05_bitflip_wrong_copy_iout.png)

Khi cố đổi role thành `admin` bằng cách sửa IV đơn giản, server decrypt được nhưng JSON không còn hợp lệ:

```json
{
  "error": "Token decrypted, but profile data is unreadable"
}
```

![Token decrypt được nhưng JSON hỏng](assets/06_admin_bitflip_json_unreadable.png)

Kết luận sau hướng thử này:

> Bit-flipping giúp chứng minh token có tính chất CBC/malleable, nhưng chưa đủ để forge profile admin hoàn chỉnh vì cần tạo JSON hợp lệ với độ dài khác.

## 4. Dấu hiệu quan trọng: Padding Oracle

Trong lúc thử sai token, server trả về hai loại lỗi khác nhau:

### Lỗi padding sai

```json
{
  "error": "Token corrupted, invalid padding"
}
```

![Dùng token cũ sau khi đổi instance gây invalid padding](assets/07_new_instance_invalid_padding_old_token.png)

### Lỗi padding đúng nhưng JSON sai

```json
{
  "error": "Token decrypted, but profile data is unreadable"
}
```

![Sai format/copy nhầm gây profile unreadable](assets/09_original_token_profile_unreadable_typo.png)

Hai lỗi này là điểm quyết định của bài.

Server đang tiết lộ cho attacker biết:

```txt
Padding sai  -> invalid padding
Padding đúng -> profile data is unreadable hoặc migration successful
```

Đây chính là **Padding Oracle**.

Nói dễ hiểu: server vô tình trở thành “máy kiểm tra padding”. Mỗi lần ta gửi một ciphertext thử, server nói cho ta biết phần padding sau decrypt có hợp lệ hay không. Chỉ cần hỏi lặp lại đủ nhiều lần, ta có thể dựng được ciphertext mới cho plaintext mình muốn, dù không biết secret key.

## 5. Vì sao Padding Oracle nguy hiểm?

AES-CBC giải mã từng block theo công thức:

```txt
P_i = DEC(C_i) XOR C_{i-1}
```

Nếu ta muốn tạo plaintext mong muốn `P_i`, ta không cần biết key AES. Ta chỉ cần tìm được giá trị trung gian:

```txt
I_i = DEC(C_i)
```

Sau đó tính block trước đó:

```txt
C_{i-1} = I_i XOR P_i
```

Padding oracle giúp khôi phục `I_i` từng byte một. Khi có `I_i`, ta forge được token chứa JSON tùy ý.

## 6. Payload mong muốn

Mục tiêu là tạo profile admin hợp lệ:

```json
{"role":"admin","user":"guest","v":"1.0"}
```

Plaintext compact dùng trong script:

```txt
{"role":"admin","user":"guest","v":"1.0"}
```

Sau khi padding PKCS#7, script forge một ciphertext mới tương ứng với plaintext trên.

## 7. Script khai thác

File script đầy đủ nằm trong thư mục:

```txt
scripts/forge_admin_padding_oracle.py
```

Phần logic quan trọng:

```python
def oracle(raw_token: bytes) -> bool:
    token = base64.b64encode(raw_token).decode()
    r = requests.post(URL, json={"token": token}, timeout=10)
    return "invalid padding" not in r.text.lower()
```

Nếu response **không chứa** `invalid padding`, ta xem như padding hợp lệ.

Script chạy theo quy trình:

1. Chọn plaintext mong muốn là profile admin.
2. Padding plaintext theo PKCS#7.
3. Chia plaintext thành block 16 byte.
4. Dùng oracle để khôi phục intermediate value từng block.
5. Tính ciphertext block trước bằng `intermediate XOR plaintext_block`.
6. Ghép các block lại, Base64 encode và gửi token mới lên `/api/migrate`.

Một số lần thử trước khi dùng oracle:

![Thử root nhưng vẫn unreadable](assets/10_root_attempt_unreadable.png)

![Thử đổi user thành admin nhưng chưa đúng](assets/11_user_admin_attempt_unreadable.png)

![Thử chèn role admin nhưng JSON vẫn lỗi](assets/12_role_admin_attempt_unreadable.png)

![Tiếp tục xác nhận lỗi unreadable](assets/13_more_root_attempt_unreadable.png)

## 8. Kết quả khai thác

Chạy script:

```powershell
python test.py
```

Output quan trọng:

```txt
[*] Plaintext: b'{"role":"admin","user":"guest","v":"1.0"}'
[+] pad 01 byte 15 ok
[+] pad 02 byte 14 ok
...
[+] pad 16 byte 00 ok

[+] Forged admin token:
ARfRTchiY5PBC8NzLkDPP3+AkNsVqa8+fWorAK7gid6qokNQa+V4vmlpWySHVOYP1GYjH34H7BOh41xinLenBQ==

[+] Server response:
200
{"flag":"LYKNCTF{5d4fa06fc75c406e8c205a4f057bbbc2}","message":"Migration successful. Welcome back, Admin.","profile":{"role":"admin","user":"guest","v":"1.0"}}
```

![Console chạy padding oracle và lấy flag](assets/14_console_padding_oracle_result.png)

Flag:

```txt
LYKNCTF{5d4fa06fc75c406e8c205a4f057bbbc2}
```

## 9. Luồng tấn công tổng quát

```mermaid
flowchart TD
    A[Truy cập challenge Migrant 223] --> B[Lấy V1 Migration Token]
    B --> C[Submit token gốc]
    C --> D[Quan sát profile role=user]
    D --> E[Decode Base64 và nghi ngờ AES-CBC]
    E --> F[Thử bit-flipping]
    F --> G[Phát hiện server phân biệt invalid padding và JSON unreadable]
    G --> H[Xác nhận Padding Oracle]
    H --> I[Forge plaintext admin profile]
    I --> J[Gửi token admin mới tới /api/migrate]
    J --> K[Nhận flag]
```

## 10. Bài học pentest rút ra

### 10.1. Không chỉ nhìn vào status code

Nhiều request đều trả HTTP 400 hoặc 200, nhưng nội dung lỗi khác nhau mới là điểm chính. Ở bài này, sự khác biệt giữa:

```txt
invalid padding
```

và:

```txt
profile data is unreadable
```

là chìa khóa để đi từ “sửa token thủ công” sang “forge token tùy ý”.

### 10.2. Mã hóa không đồng nghĩa với chống sửa đổi

Token được mã hóa nên người dùng không đọc được nội dung, nhưng nếu thiếu cơ chế xác thực dữ liệu, attacker vẫn có thể chỉnh ciphertext.

Sai lầm thiết kế:

```txt
encrypt(profile) rồi tin rằng client không sửa được
```

Thiết kế tốt hơn:

```txt
Encrypt-then-MAC
```

hoặc dùng AEAD như:

```txt
AES-GCM / ChaCha20-Poly1305
```

### 10.3. Error message quá chi tiết có thể biến thành oracle

Server không nên trả lỗi phân biệt quá rõ giữa:

```txt
padding sai
JSON sai
role không đủ quyền
```

Với token nhạy cảm, nên trả lỗi chung chung:

```json
{"error":"invalid token"}
```

và log chi tiết ở phía server.

## 11. Cách vá lỗi

Khuyến nghị phòng thủ:

1. Không dùng AES-CBC trần cho token client-side.
2. Dùng AEAD: AES-GCM hoặc ChaCha20-Poly1305.
3. Nếu vẫn dùng CBC, phải thêm HMAC và kiểm tra MAC trước khi decrypt.
4. Không trả lỗi padding riêng biệt cho client.
5. Không tin role/user lấy trực tiếp từ token migrate nếu token không được xác thực toàn vẹn.
6. Token migrate nên có thời hạn ngắn, nonce, replay protection và ràng buộc với user cụ thể.

## 12. Tóm tắt ngắn gọn cho blog

Migrant 223 là một challenge về lỗi crypto trong chức năng migrate account. Ứng dụng cấp cho user một migration token Base64. Khi submit token gốc, server decrypt ra profile `role=user`. Ban đầu mình thử CBC bit-flipping nhưng không đủ để tạo JSON admin hợp lệ. Trong quá trình thử, server để lộ hai lỗi khác nhau: `invalid padding` và `profile data is unreadable`. Sự khác biệt này tạo thành Padding Oracle. Bằng cách dùng oracle để khôi phục intermediate value từng byte, mình forge được ciphertext mới chứa plaintext `{"role":"admin","user":"guest","v":"1.0"}`. Submit token admin thành công và nhận flag.

```txt
LYKNCTF{5d4fa06fc75c406e8c205a4f057bbbc2}
```

---

## Phụ lục: ảnh tổng hợp

![Contact sheet](assets/00_contact_sheet.jpg)
