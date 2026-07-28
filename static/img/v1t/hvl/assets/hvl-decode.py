#!/usr/bin/env python3
"""Decode the Emoji To AZ font mapping used by the completed HVL CTF."""

import re

from fontTools.ttLib import TTFont


font = TTFont("NotoSans-Regular.ttf")
cmap = font.getBestCmap()
glyph_names = {
    "braceleft": "{",
    "braceright": "}",
    "underscore": "_",
    "zero": "0",
    "one": "1",
    "two": "2",
    "three": "3",
    "four": "4",
    "five": "5",
    "six": "6",
    "seven": "7",
    "eight": "8",
    "nine": "9",
}

with open("index.html", encoding="utf-8") as source:
    html = source.read()

srt_match = re.search(r'const embeddedSrt = "(.*?)";', html, re.S)
if not srt_match:
    raise SystemExit("embeddedSrt not found")

srt = re.sub(
    r"\\u([0-9a-fA-F]{4})",
    lambda match: chr(int(match.group(1), 16)),
    srt_match.group(1),
)

flag = "".join(
    glyph_names.get(cmap[ord(char)], cmap[ord(char)])
    for char in srt
    if ord(char) >= 0x1F000 and ord(char) in cmap
)
print(flag)
