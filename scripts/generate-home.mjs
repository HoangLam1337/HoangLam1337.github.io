import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(
  await readFile(path.join(root, "content", "writeups", "manifest.json"), "utf8"),
);
const collections = JSON.parse(
  await readFile(path.join(root, "content", "collections.json"), "utf8"),
);
const eventsOnly = process.argv.includes("--events-only");

const escapeHtml = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function postsFor(collection) {
  if (collection.slugs) {
    return collection.slugs
      .map((slug) => manifest.find((post) => post.slug === slug))
      .filter(Boolean);
  }

  return manifest.filter((post) => collection.events.includes(post.event));
}

function tagList(tags, className = "tag-list") {
  return '<div class="' + className + '">' +
    tags.map((tag) => '<span>' + escapeHtml(tag) + "</span>").join("") +
    "</div>";
}

function postCard(post, hrefPrefix) {
  return [
    '<article class="post-card">',
    '<div class="post-card-meta">',
    "<span>" + escapeHtml(post.eventName) + "</span>",
    "<span>" + escapeHtml(post.category) + "</span>",
    "</div>",
    '<h2><a href="' + hrefPrefix + "writeups/" + post.event + "/" + post.slug + '/">' +
      escapeHtml(post.title) +
      "</a></h2>",
    '<p class="post-summary">' + escapeHtml(post.summary) + "</p>",
    tagList(post.skills.slice(0, 4)),
    '<div class="post-card-footer">',
    "<span>" + escapeHtml(post.date) + "</span>",
    '<a href="' + hrefPrefix + "writeups/" + post.event + "/" + post.slug + '/">Đọc bài <span aria-hidden="true">→</span></a>',
    "</div>",
    "</article>",
  ].join("");
}

function collectionCard(collection, hrefPrefix) {
  const posts = postsFor(collection);
  const countLabel = posts.length + (posts.length === 1 ? " writeup" : " writeup");
  return [
    '<article class="collection-card">',
    '<p class="collection-type">' + escapeHtml(collection.type) + "</p>",
    '<h2><a href="' + hrefPrefix + "events/" + collection.slug + '/">' +
      escapeHtml(collection.title) +
      "</a></h2>",
    '<p class="collection-description">' + escapeHtml(collection.description) + "</p>",
    tagList(collection.tags),
    '<div class="collection-footer">',
    "<span>" + escapeHtml(collection.date) + "</span>",
    "<span>" + escapeHtml(collection.rank || countLabel) + "</span>",
    '<a href="' + hrefPrefix + "events/" + collection.slug + '/">Xem tất cả ' +
      countLabel +
      ' <span aria-hidden="true">→</span></a>',
    "</div>",
    "</article>",
  ].join("");
}

function sidebar(hrefPrefix) {
  const eventCounts = new Map();
  for (const post of manifest) {
    eventCounts.set(post.eventName, (eventCounts.get(post.eventName) || 0) + 1);
  }
  const eventLinks = [...eventCounts.entries()]
    .map(
      ([name, count]) =>
        '<li><a href="' + hrefPrefix + 'events/"><span>' +
        escapeHtml(name) +
        "</span><b>" +
        count +
        "</b></a></li>",
    )
    .join("");
  const allTags = [...new Set(manifest.flatMap((post) => post.skills))]
    .slice(0, 16);

  return [
    '<aside class="blog-sidebar">',
    '<section class="identity">',
    '<a class="identity-name" href="' + hrefPrefix + '">Hoang Ngoc Lam</a>',
    "<p>CTF writeups · Web, API và Cloud Security</p>",
    '<div class="identity-links">',
    '<a href="https://github.com/HoangLam1337" target="_blank" rel="noreferrer">GitHub</a>',
    '<a href="mailto:lamnhoang7805@gmail.com">Email</a>',
    "</div>",
    "</section>",
    '<section class="sidebar-section">',
    "<h2>Cuộc thi</h2>",
    "<ul>" + eventLinks + "</ul>",
    "</section>",
    '<section class="sidebar-section">',
    "<h2>Chủ đề</h2>",
    tagList(allTags, "sidebar-tags"),
    "</section>",
    "</aside>",
  ].join("");
}

function header(hrefPrefix, active) {
  return [
    '<header class="site-header">',
    '<div class="site-header-inner">',
    '<a class="brand" href="' + hrefPrefix + '">HL<span>//</span>SEC</a>',
    '<nav aria-label="Điều hướng">',
    '<a class="' + (active === "home" ? "active" : "") + '" href="' + hrefPrefix + '">Trang chủ</a>',
    '<a class="' + (active === "events" ? "active" : "") + '" href="' + hrefPrefix + 'events/">Cuộc thi</a>',
    '<a href="https://github.com/HoangLam1337" target="_blank" rel="noreferrer">GitHub ↗</a>',
    "</nav>",
    "</div>",
    "</header>",
  ].join("");
}

function footer(hrefPrefix) {
  return [
    '<footer class="site-footer">',
    '<div><span>© 2026 Hoang Ngoc Lam</span><a href="' + hrefPrefix + '">Về đầu trang ↑</a></div>',
    "</footer>",
  ].join("");
}

function documentPage({ title, description, hrefPrefix, active, main }) {
  return [
    "<!doctype html>",
    '<html lang="vi">',
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<meta name="theme-color" content="#090b0b">',
    "<title>" + escapeHtml(title) + "</title>",
    '<meta name="description" content="' + escapeHtml(description) + '">',
    '<link rel="stylesheet" href="' + hrefPrefix + 'static/css/home.css">',
    "</head>",
    "<body>",
    header(hrefPrefix, active),
    main,
    footer(hrefPrefix),
    "</body>",
    "</html>",
  ].join("");
}

const homeMain = [
  '<main class="blog-layout" id="top">',
  sidebar(""),
  '<section class="post-feed" aria-labelledby="page-title">',
  '<header class="feed-header">',
  '<p class="feed-eyebrow">CTF Writeups</p>',
  '<h1 id="page-title">Cuộc thi và tuyển tập kỹ thuật</h1>',
  '<p>Ghi chép kỹ thuật theo từng giải: bối cảnh, bề mặt tấn công, payload, PoC, output và flag đã xác thực.</p>',
  "</header>",
  '<div class="collection-grid">',
  collections.map((collection) => collectionCard(collection, "")).join(""),
  "</div>",
  "</section>",
  "</main>",
].join("");

if (!eventsOnly) {
  await writeFile(
    path.join(root, "index.html"),
    documentPage({
      title: "Hoang Ngoc Lam — CTF Writeups",
      description: "Blog CTF bằng tiếng Việt: Web, API, Cloud và Reverse Security.",
      hrefPrefix: "",
      active: "home",
      main: homeMain,
    }),
    "utf8",
  );
}

const eventsRoot = path.join(root, "events");
await rm(eventsRoot, { recursive: true, force: true });
await mkdir(eventsRoot, { recursive: true });

const eventIndexMain = [
  '<main class="blog-layout" id="top">',
  sidebar("../"),
  '<section class="post-feed" aria-labelledby="page-title">',
  '<header class="feed-header">',
  '<p class="feed-eyebrow">Danh mục</p>',
  '<h1 id="page-title">Cuộc thi và tuyển tập</h1>',
  '<p>Chọn một cuộc thi hoặc một tuyển tập để xem toàn bộ bài viết liên quan.</p>',
  "</header>",
  '<div class="collection-grid">',
  collections.map((collection) => collectionCard(collection, "../")).join(""),
  "</div>",
  "</section>",
  "</main>",
].join("");

await writeFile(
  path.join(eventsRoot, "index.html"),
  documentPage({
    title: "Cuộc thi — Hoang Ngoc Lam",
    description: "Danh mục cuộc thi CTF và tuyển tập kỹ thuật.",
    hrefPrefix: "../",
    active: "events",
    main: eventIndexMain,
  }),
  "utf8",
);

for (const collection of collections) {
  const posts = postsFor(collection);
  const collectionDir = path.join(eventsRoot, collection.slug);
  await mkdir(collectionDir, { recursive: true });

  const eventMain = [
    '<main class="event-page" id="top">',
    '<section class="event-hero">',
    '<p class="feed-eyebrow">' + escapeHtml(collection.type) + "</p>",
    "<h1>" + escapeHtml(collection.title) + "</h1>",
    '<p class="event-description">' + escapeHtml(collection.description) + "</p>",
    '<div class="event-stats">',
    "<span>" + posts.length + " writeup</span>",
    "<span>" + escapeHtml(collection.rank || collection.date) + "</span>",
    '<a href="../">← Tất cả cuộc thi</a>',
    "</div>",
    collection.evidenceImage
      ? '<figure class="event-evidence"><img src="../../static/img/achievements/' +
        escapeHtml(collection.evidenceImage) +
        '" alt="' +
        escapeHtml(collection.evidenceAlt || "Bằng chứng cuộc thi") +
        '"><figcaption>Bằng chứng kết quả cuộc thi</figcaption></figure>'
      : "",
    "</section>",
    '<section class="event-posts" aria-label="Danh sách writeup">',
    posts.map((post) => postCard(post, "../../")).join(""),
    "</section>",
    "</main>",
  ].join("");

  await writeFile(
    path.join(collectionDir, "index.html"),
    documentPage({
      title: collection.title + " — Hoang Ngoc Lam",
      description: collection.description,
      hrefPrefix: "../../",
      active: "events",
      main: eventMain,
    }),
    "utf8",
  );
}

console.log(
  (eventsOnly ? "Preserved custom homepage; generated event index and " : "Generated homepage, event index, and ") +
    collections.length +
    " collection pages.",
);
