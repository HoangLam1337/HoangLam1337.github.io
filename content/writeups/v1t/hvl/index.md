# HVL


## Tóm tắt

~~~text
embedded SRT
  -> variation selectors giải ra "hello sir" (decoy)
  -> inspect custom font
  -> cmap ánh xạ emoji codepoint sang glyph chữ cái/số
  -> giữ đúng thứ tự emoji trong SRT
  -> ghép thành flag
~~~

## 1. Decoy variation selector

Trong <code>embeddedSrt</code>, cue có emoji lửa kèm một chuỗi Unicode vô hình. Các codepoint nằm trong Variation Selectors và Variation Selectors Supplement có thể mã hóa bytes.

~~~text
U+E0158 U+E0155 U+E015C U+E015C U+E015F U+E0110 U+E0163 U+E0159 U+E0162
    h       e       l       l       o      _       s       i       r
~~~

Kết quả là <code>hello sir</code>. Chuỗi này đúng là hidden data nhưng không có format <code>v1t{...}</code>, nên chỉ là decoy.

## 2. Artifact quyết định: custom font

Asset <code>NotoSans-Regular.ttf</code> không phải Noto Sans thông thường. Bảng name cho thấy:

~~~text
nameID 1: Emoji To AZ
nameID 3: Emoji To AZ Regular
~~~

Font là substitution cipher: bảng <code>cmap</code> map emoji codepoint sang glyph tên chữ cái, số, dấu gạch dưới và brace. Browser render caption bằng font này, nên emoji trong DOM xuất hiện như flag trên màn hình.

## 3. Bảng mapping cần thiết

| Emoji | Glyph name | Ký tự |
| --- | --- | --- |
| 😀 | <code>v</code> | <code>v</code> |
| 😃 | <code>one</code> | <code>1</code> |
| 😄 | <code>t</code> | <code>t</code> |
| 😁 | <code>braceleft</code> | <code>{</code> |
| 😅 | <code>zero</code> | <code>0</code> |
| 😂 | <code>four</code> | <code>4</code> |
| 🥲 | <code>underscore</code> | <code>_</code> |
| 😍 | <code>braceright</code> | <code>}</code> |

Các glyph một ký tự như <code>v</code>, <code>g</code>, <code>m</code> dùng trực tiếp. Glyph name như <code>one</code>, <code>four</code>, <code>braceleft</code> phải đổi sang character tương ứng.

## 4. Decoder tái hiện

Tệp decoder: [hvl-decode.py](assets/hvl-decode.py).

~~~python
import re
from fontTools.ttLib import TTFont

font = TTFont("NotoSans-Regular.ttf")
cmap = font.getBestCmap()
names = {
    "braceleft": "{", "braceright": "}", "underscore": "_",
    "zero": "0", "one": "1", "two": "2", "three": "3",
    "four": "4", "five": "5", "six": "6", "seven": "7",
    "eight": "8", "nine": "9",
}

html = open("index.html", encoding="utf-8").read()
srt = re.search(r'const embeddedSrt = "(.*?)";', html, re.S).group(1)
srt = re.sub(
    r"\\u([0-9a-fA-F]{4})",
    lambda m: chr(int(m.group(1), 16)),
    srt,
)

flag = "".join(
    names.get(cmap[ord(ch)], cmap[ord(ch)])
    for ch in srt
    if ord(ch) >= 0x1F000 and ord(ch) in cmap
)
print(flag)
~~~

Filter chỉ giữ codepoint emoji có trong <code>cmap</code>. Nếu đưa toàn bộ Latin text hoặc variation selector decoy vào decoder, output sẽ sai hoặc có <code>KeyError</code>.

## Dấu vết kiểm chứng

~~~text
$ python3 decode.py
v1t{g04t_mck_hvl}
~~~

## Flag

~~~text
v1t{g04t_mck_hvl}
~~~
