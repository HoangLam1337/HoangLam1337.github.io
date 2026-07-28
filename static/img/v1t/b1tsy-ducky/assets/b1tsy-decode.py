#!/usr/bin/env python3
"""Recreate the client-side AES-GCM material from the completed B1tsy Ducky CTF."""

import hashlib
import hmac
import re
from pathlib import Path

from cryptography.hazmat.primitives.ciphers.aead import AESGCM


html = Path("game.html").read_text(encoding="utf-8")
room_match = re.search(
    r"\nROOM 3\n(.*?)(?=\n\nTIL |\nROOM |\nTIL )",
    html,
    re.S,
)
if not room_match:
    raise SystemExit("ROOM 3 not found")

room3 = "ROOM 3\n" + room_match.group(1).strip("\n")
picked32 = re.findall(r"\b[a-f0-9]{32}\b", html, re.I)[-1]
referrer = "https://b1tsy.v1t.site/"

ciphertext = bytes.fromhex(
    "9e8c2b395bbf6bd7434230ab998c6e86"
    "f3228c503324c8660715ccd0bc74deb7"
    "d6346dfcc4a9614e58cb"
)

password = f"{referrer}|{room3}|{picked32}".encode()
key = hmac.new(b"b1tsy-ducky-aesgcm", password, hashlib.sha256).digest()
nonce = hashlib.sha256(b"nonce|" + password).digest()[:12]

print(AESGCM(key).decrypt(nonce, ciphertext, None).decode())
