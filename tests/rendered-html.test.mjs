import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const escapeRegExp = (value) =>
  value.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&");

test("có entry point GitHub Pages tĩnh và năm mục blog", async () => {
  await access(new URL("../index.html", import.meta.url));
  await access(new URL("../.nojekyll", import.meta.url));
  await access(new URL("../static/css/home.css", import.meta.url));

  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /Hoang Ngoc Lam/);
  assert.doesNotMatch(html, /tungdlm99|Tác giả gốc/i);

  const collections = JSON.parse(
    await readFile(new URL("../content/collections.json", import.meta.url), "utf8"),
  );
  assert.equal(collections.length, 5);
  for (const collection of collections) {
    const page = new URL(
      "../events/" + collection.slug + "/index.html",
      import.meta.url,
    );
    await access(page);
  }
});

test("xuất đủ bài viết và evidence V1T", async () => {
  const manifest = JSON.parse(
    await readFile(
      new URL("../content/writeups/manifest.json", import.meta.url),
      "utf8",
    ),
  );
  assert.equal(manifest.length, 17);
  await access(new URL("../og.png", import.meta.url));

  for (const post of manifest) {
    const page = new URL(
      "../writeups/" + post.event + "/" + post.slug + "/index.html",
      import.meta.url,
    );
    const html = await readFile(page, "utf8");
    assert.match(html, new RegExp(escapeRegExp(post.title)));
    assert.doesNotMatch(html, /Phạm vi đạo đức|\d+ phút|Đã xác thực flag|Hoàn tất/);
  }

  const expectedFlags = {
    "anime-shop": "v1t{twinky_winky_tini_tiny_duck}",
    "duck-smuzzle": "v1t{wh0_smuggl3_my_403}",
    "duck-wiki": "v1t{sm4rty_w1k1_duck}",
    "duck-nettool-revenge": "v1t{br0_th15_15_duck}",
    "b1tsy-ducky": "v1t{b1tsy_t1psy_duck_w4sm}",
    hvl: "v1t{g04t_mck_hvl}",
  };

  for (const [slug, flag] of Object.entries(expectedFlags)) {
    const html = await readFile(
      new URL("writeups/v1t/" + slug + "/index.html", root),
      "utf8",
    );
    assert.match(html, new RegExp(escapeRegExp(flag)));
  }

  await access(
    new URL("static/img/v1t/anime-shop/assets/anime-shop-solver.py", root),
  );
  await access(
    new URL("static/img/v1t/b1tsy-ducky/assets/b1tsy-decode.py", root),
  );
  await access(
    new URL("static/img/v1t/hvl/assets/hvl-decode.py", root),
  );
});
