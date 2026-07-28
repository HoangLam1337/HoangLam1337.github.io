import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// Keep the generated site in the conventional, tracked `docs/` directory so
// GitHub users can inspect the real static entry point directly in the repo.
const output = path.join(root, "docs");
const workerUrl = pathToFileURL(path.join(root, "dist", "server", "index.js"));
workerUrl.searchParams.set("pages", Date.now().toString());

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(path.join(root, "dist", "client"), output, { recursive: true });

const { default: worker } = await import(workerUrl.href);
const response = await worker.fetch(
  new Request("https://hoanglam1337.github.io/", {
    headers: {
      accept: "text/html",
      host: "hoanglam1337.github.io",
      "x-forwarded-proto": "https",
    },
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

if (!response.ok) {
  throw new Error(`Static render failed with status ${response.status}`);
}

let html = await response.text();
html = html
  .replaceAll('href="/assets/', 'href="assets/')
  .replaceAll('src="/assets/', 'src="assets/')
  .replaceAll('href="/og.png"', 'href="og.png"')
  .replaceAll('content="https://hoanglam1337.github.io/og.png"', 'content="og.png"');

await writeFile(path.join(output, "index.html"), html, "utf8");
await writeFile(path.join(output, ".nojekyll"), "", "utf8");

const generatedIndex = JSON.parse(
  await readFile(path.join(output, "writeups", "index.json"), "utf8"),
);
console.log(
  `Prepared GitHub Pages output with ${generatedIndex.length} writeups.`,
);
