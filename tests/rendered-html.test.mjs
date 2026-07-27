import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("renders the security portfolio", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Hoang Ngoc Lam/);
  assert.match(html, /Pentest the/);
  assert.match(html, /Tất cả writeup/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/i);
});

test("generates all writeup pages and social preview", async () => {
  const manifest = JSON.parse(
    await readFile(
      new URL("../content/writeups/manifest.json", import.meta.url),
      "utf8",
    ),
  );
  assert.equal(manifest.length, 17);
  await access(new URL("../public/og.png", import.meta.url));

  for (const post of manifest) {
    const page = new URL(
      `../public/writeups/${post.event}/${post.slug}/index.html`,
      import.meta.url,
    );
    const html = await readFile(page, "utf8");
    assert.match(html, new RegExp(post.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.match(html, /Phạm vi đạo đức/);
  }

  await access(new URL("app/_sites-preview/", root)).then(
    () => assert.fail("Starter preview directory should be removed"),
    () => undefined,
  );
});
