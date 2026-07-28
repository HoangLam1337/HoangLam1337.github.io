# B1tsy Ducky


## Tóm tắt exploit chain

~~~text
Đọc JavaScript wrapper
  -> xác định contract của duckWasmReveal()
  -> khôi phục document.referrer, ROOM 3 và picked32
  -> lấy KDF constants từ Go-WASM strings
  -> HMAC-SHA256 tạo key, SHA256 tạo nonce
  -> AES-GCM decrypt và kiểm tra tag
~~~

## 1. Đọc contract trước khi reverse WASM

<code>wasm_exec.js</code> chủ yếu là Go runtime glue. Reverse toàn bộ Go-WASM không cần thiết vì wrapper JavaScript đã nói chính xác hàm export nhận gì:

~~~js
var room3Block = serializeRoomBlock("3");
var referrer   = document.referrer || "";
var picked32   = pick32();

var flag = window.duckWasmReveal(referrer, room3Block, picked32);
~~~

Contract có thứ tự cố định:

~~~text
arg0 = document.referrer
arg1 = serialized ROOM 3 block
arg2 = picked32 token
~~~

AES-GCM xác thực toàn bộ ciphertext. Vì vậy decrypt thành công cũng đồng thời chứng minh ba input và KDF đúng byte-for-byte.

## 2. Khôi phục picked32

<code>pick32()</code> duyệt các thẻ script theo thứ tự ngược và lấy token hex 32 ký tự đầu tiên trong attribute. Token cuối file nằm trong Cloudflare beacon:

~~~html
<script
  data-cf-beacon='{"version":"2024.11.0","token":"797084dac2504482bcfaec15adc048bb"}'>
</script>
~~~

Do vòng lặp duyệt từ cuối về đầu, đây là token phải dùng:

~~~text
picked32 = 797084dac2504482bcfaec15adc048bb
~~~

Lấy token hex đầu tiên trong file có thể cho input khác và làm GCM tag fail.

## 3. Khôi phục referrer và ROOM 3

Giá trị runtime ở site thật:

~~~text
referrer = https://b1tsy.v1t.site/
~~~

Trailing slash là byte có ý nghĩa. Mở file qua <code>file://</code> hoặc local server sẽ tạo referrer rỗng, nên không thể dùng trực tiếp giá trị local.

<code>serializeRoomBlock("3")</code> dùng format dữ liệu Bitsy. Phần <code>ROOM 3</code> trong <code>game.html</code> có thể lấy tới trước section top-level kế tiếp:

~~~python
match = re.search(
    r"\nROOM 3\n(.*?)(?=\n\nTIL |\nROOM |\nTIL )",
    html,
    re.S,
)
room3_block = "ROOM 3\n" + match.group(1).strip("\n")
~~~

Không thay bằng JSON hoặc tự format lại tilemap: chỉ khác một newline cũng làm key sai.

## 4. Constants trong WASM

Không cần disassemble. <code>strings</code> trên binary lộ các literal crypto:

~~~text
duckWasmReveal
b1tsy-ducky-aesgcm
nonce|
9e8c2b395bbf6bd7434230ab998c6e86f3228c503324c8660715ccd0bc74deb7d6346dfcc4a9614e58cb
~~~

Diễn giải phù hợp kích thước dữ liệu:

| Artifact | Vai trò |
| --- | --- |
| <code>b1tsy-ducky-aesgcm</code> | HMAC key/label |
| <code>nonce|</code> | prefix để derive nonce |
| hex blob 42 byte | AES-GCM ciphertext đã gồm 16-byte authentication tag |

KDF tái tạo:

~~~text
password = referrer + "|" + room3Block + "|" + picked32
key      = HMAC-SHA256("b1tsy-ducky-aesgcm", password)
nonce    = SHA256("nonce|" + password)[:12]
plaintext = AES-GCM-Decrypt(key, nonce, ciphertext, aad=None)
~~~

## 5. Script giải mã

Tệp chạy lại độc lập: [b1tsy-decode.py](assets/b1tsy-decode.py).

~~~python
import hashlib, hmac, re
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

html = Path("game.html").read_text(encoding="utf-8")

match = re.search(
    r"\nROOM 3\n(.*?)(?=\n\nTIL |\nROOM |\nTIL )",
    html,
    re.S,
)
if not match:
    raise SystemExit("ROOM 3 not found")

room3 = "ROOM 3\n" + match.group(1).strip("\n")
picked32 = re.findall(r"\b[a-f0-9]{32}\b", html, re.I)[-1]
referrer = "https://b1tsy.v1t.site/"

ciphertext = bytes.fromhex(
    "9e8c2b395bbf6bd7434230ab998c6e86"
    "f3228c503324c8660715ccd0bc74deb7"
    "d6346dfcc4a9614e58cb"
)

password = f"{referrer}|{room3}|{picked32}".encode()
key = hmac.new(
    b"b1tsy-ducky-aesgcm",
    password,
    hashlib.sha256,
).digest()
nonce = hashlib.sha256(b"nonce|" + password).digest()[:12]

print(AESGCM(key).decrypt(nonce, ciphertext, None).decode())
~~~

## Dấu vết kiểm chứng

~~~text
$ python3 solve.py
v1t{b1tsy_t1psy_duck_w4sm}
~~~

Nếu <code>picked32</code>, trailing slash của referrer, boundary ROOM 3 hoặc nonce lệch, lệnh <code>decrypt()</code> ném lỗi authentication tag thay vì trả plaintext.

## Flag

~~~text
v1t{b1tsy_t1psy_duck_w4sm}
~~~
