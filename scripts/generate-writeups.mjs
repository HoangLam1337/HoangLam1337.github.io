import { cp, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { marked } from "marked";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const contentRoot = path.join(root, "content", "writeups");
const publicRoot = path.join(root, "public");
const outputRoot = path.join(publicRoot, "writeups");
const imageRoot = path.join(publicRoot, "static", "img");
const manifest = JSON.parse(
  await readFile(path.join(contentRoot, "manifest.json"), "utf8"),
);

const escapeHtml = (value = "") =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const slugify = (value) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

function stripFrontmatter(markdown) {
  return markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");
}

function stripFirstHeading(markdown) {
  return markdown.replace(/^#\s+.+\r?\n+/, "");
}

function addHeadingIdsAndBuildToc(html) {
  const used = new Map();
  const toc = [];
  const updated = html.replace(
    /<h([23])>([\s\S]*?)<\/h\1>/g,
    (full, level, inner) => {
      const text = inner.replace(/<[^>]+>/g, "").trim();
      let id = slugify(text) || "section";
      const count = used.get(id) ?? 0;
      used.set(id, count + 1);
      if (count) id = `${id}-${count + 1}`;
      toc.push({ level: Number(level), text, id });
      return `<h${level} id="${id}">${inner}</h${level}>`;
    },
  );
  return { html: updated, toc };
}

function renderToc(toc) {
  if (!toc.length) return "";
  return `<nav class="article-toc" aria-label="Mục lục">
    <p class="toc-eyebrow">Mục lục bài viết</p>
    <ol>
      ${toc
        .map(
          (item) =>
            `<li class="toc-level-${item.level}"><a href="#${item.id}">${escapeHtml(item.text)}</a></li>`,
        )
        .join("")}
    </ol>
  </nav>`;
}

function renderPage(post, articleHtml, toc) {
  const skillTags = post.skills
    .map((skill) => `<span>${escapeHtml(skill)}</span>`)
    .join("");
  const authorNote =
    post.event === "v1t"
      ? `<div class="source-note"><strong>Ghi nhận tác giả gốc:</strong> ${escapeHtml(post.author)}. Đây là tài liệu nhóm được biên tập lại bằng tiếng Việt; hồ sơ không nhận quyền tác giả thay cho nguồn gốc.</div>`
      : "";

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#090b0b">
  <title>${escapeHtml(post.title)} | Hoang Ngoc Lam</title>
  <meta name="description" content="${escapeHtml(post.summary)}">
  <link rel="stylesheet" href="../../../static/css/writeup.css">
</head>
<body>
  <div class="noise" aria-hidden="true"></div>
  <header class="article-header">
    <a class="brand" href="../../../">HL<span>//</span>SEC</a>
    <a class="back-link" href="../../../#writeups">← Tất cả writeup</a>
  </header>
  <main>
    <section class="article-hero">
      <div class="article-kicker"><span>${escapeHtml(post.eventName)}</span><span>${escapeHtml(post.category)}</span></div>
      <h1>${escapeHtml(post.title)}</h1>
      <p class="article-summary">${escapeHtml(post.summary)}</p>
      <div class="article-meta">
        <span>${escapeHtml(post.date)}</span>
        <span>${escapeHtml(post.readTime)}</span>
        <span>${escapeHtml(post.difficulty)}</span>
        <span>${escapeHtml(post.status)}</span>
      </div>
      <div class="skill-tags">${skillTags}</div>
    </section>
    ${authorNote}
    <div class="article-layout">
      <article class="writeup-body">${articleHtml}</article>
      ${renderToc(toc)}
    </div>
    <aside class="scope-note">
      <strong>Phạm vi đạo đức.</strong>
      Nội dung mô tả kỹ thuật trong môi trường CTF/lab được cấp quyền. Không áp dụng lên hệ thống thực khi chưa có sự cho phép rõ ràng.
    </aside>
  </main>
  <footer>
    <p>Hoang Ngoc Lam · Web Application Security · Offensive Security</p>
    <a href="mailto:lamnhoang7805@gmail.com">lamnhoang7805@gmail.com</a>
  </footer>
</body>
</html>`;
}

await rm(outputRoot, { recursive: true, force: true });
for (const event of ["ine", "lyknctf", "v1t"]) {
  await rm(path.join(imageRoot, event), { recursive: true, force: true });
}
await mkdir(outputRoot, { recursive: true });

for (const post of manifest) {
  const sourceDir = path.join(contentRoot, post.event, post.slug);
  let markdown = await readFile(path.join(sourceDir, "index.md"), "utf8");
  markdown = stripFirstHeading(stripFrontmatter(markdown));

  for (const assetDir of ["images", "assets"]) {
    const sourceAssetDir = path.join(sourceDir, assetDir);
    try {
      if ((await stat(sourceAssetDir)).isDirectory()) {
        const targetAssetDir = path.join(
          imageRoot,
          post.event,
          post.slug,
          assetDir,
        );
        await mkdir(path.dirname(targetAssetDir), { recursive: true });
        await cp(sourceAssetDir, targetAssetDir, { recursive: true });
      }
    } catch {
      // A text-only writeup legitimately has no asset directory.
    }
  }

  markdown = markdown
    .replaceAll(
      "](images/",
      `](../../../static/img/${post.event}/${post.slug}/images/`,
    )
    .replaceAll(
      "](assets/",
      `](../../../static/img/${post.event}/${post.slug}/assets/`,
    );

  const parsed = await marked.parse(markdown, {
    gfm: true,
    breaks: false,
  });
  const { html, toc } = addHeadingIdsAndBuildToc(parsed);
  const targetDir = path.join(outputRoot, post.event, post.slug);
  await mkdir(targetDir, { recursive: true });
  await writeFile(
    path.join(targetDir, "index.html"),
    renderPage(post, html, toc),
    "utf8",
  );
}

await writeFile(
  path.join(outputRoot, "index.json"),
  JSON.stringify(manifest, null, 2),
  "utf8",
);

console.log(`Generated ${manifest.length} writeup pages.`);
