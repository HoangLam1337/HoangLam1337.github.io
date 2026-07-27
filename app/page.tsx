"use client";

import { useMemo, useState } from "react";
import manifest from "../content/writeups/manifest.json";

type Writeup = {
  slug: string;
  event: string;
  eventName: string;
  title: string;
  summary: string;
  date: string;
  category: string;
  difficulty: string;
  status: string;
  featured: boolean;
  author: string;
  readTime: string;
  skills: string[];
};

const writeups = manifest as Writeup[];

const filters = [
  { id: "all", label: "Tất cả" },
  { id: "ine", label: "INE CTF" },
  { id: "lyknctf", label: "LYKN CTF" },
  { id: "v1t", label: "V1T CTF" },
];

const stats = [
  { value: "#08", label: "INE CTF · Worldwide" },
  { value: "06/658", label: "LYKN CTF 2026" },
  { value: "15/951", label: "V1T CTF 2026" },
  { value: "17", label: "Writeup kỹ thuật" },
];

const capabilityGroups = [
  {
    index: "01",
    title: "Web & API Security",
    detail:
      "OWASP Top 10, API Security Top 10, authentication, authorization, business logic và HTTP analysis.",
  },
  {
    index: "02",
    title: "Offensive Workflow",
    detail:
      "Recon, attack-surface mapping, manual validation, exploit chaining, PoC scripting và technical reporting.",
  },
  {
    index: "03",
    title: "Tools & Systems",
    detail:
      "Burp Suite, Nmap, ffuf, sqlmap, Nuclei, Docker, Linux, Git, Python, JavaScript và SQL.",
  },
];

function WriteupCard({ post, index }: { post: Writeup; index: number }) {
  const sourceLabel =
    post.event === "v1t" ? `Tác giả gốc: ${post.author}` : post.author;

  return (
    <article className="writeup-card">
      <div className="card-topline">
        <span>{String(index + 1).padStart(2, "0")}</span>
        <span>{post.eventName}</span>
      </div>
      <div className="card-body">
        <div className="card-meta">
          <span>{post.category}</span>
          <span>{post.difficulty}</span>
        </div>
        <h3>{post.title}</h3>
        <p>{post.summary}</p>
        <div className="card-skills">
          {post.skills.slice(0, 4).map((skill) => (
            <span key={skill}>{skill}</span>
          ))}
        </div>
      </div>
      <div className="card-footer">
        <span>
          {post.readTime} · {sourceLabel}
        </span>
        <a href={`writeups/${post.event}/${post.slug}/`}>
          Đọc phân tích <span aria-hidden="true">↗</span>
        </a>
      </div>
    </article>
  );
}

export default function Home() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [query, setQuery] = useState("");

  const filteredWriteups = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("vi");
    return writeups.filter((post) => {
      const matchesEvent =
        activeFilter === "all" || post.event === activeFilter;
      const haystack = [
        post.title,
        post.summary,
        post.category,
        post.eventName,
        ...post.skills,
      ]
        .join(" ")
        .toLocaleLowerCase("vi");
      return matchesEvent && (!normalizedQuery || haystack.includes(normalizedQuery));
    });
  }, [activeFilter, query]);

  const featured = writeups.filter((post) => post.featured).slice(0, 4);

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Về đầu trang">
          HL<span>//</span>SEC
        </a>
        <nav aria-label="Điều hướng chính">
          <a href="#profile">Hồ sơ</a>
          <a href="#writeups">Writeups</a>
          <a href="#achievements">Thành tích</a>
          <a href="#contact">Liên hệ</a>
        </nav>
        <a className="header-cta" href="mailto:lamnhoang7805@gmail.com">
          Open to work
        </a>
      </header>

      <main id="top">
        <section className="hero section-shell">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="status-dot" aria-hidden="true"></span>
              Ho Chi Minh City · Pentester Intern
            </p>
            <h1>
              Pentest the
              <br />
              <span>assumptions.</span>
            </h1>
            <p className="hero-lede">
              Tôi là <strong>Hoang Ngoc Lam</strong>, sinh viên An toàn
              thông tin tập trung vào Web Application Security, API Security
              và cách ghép nhiều lỗi nhỏ thành một attack chain có tác động rõ
              ràng.
            </p>
            <div className="hero-actions">
              <a className="primary-button" href="#writeups">
                Xem 17 writeup <span aria-hidden="true">↓</span>
              </a>
              <a
                className="text-link"
                href="https://github.com/HoangLam1337"
                target="_blank"
                rel="noreferrer"
              >
                github.com/HoangLam1337 ↗
              </a>
            </div>
          </div>
          <div className="hero-console" aria-label="Hồ sơ năng lực tóm tắt">
            <div className="console-bar">
              <span></span>
              <span></span>
              <span></span>
              <p>operator.profile</p>
            </div>
            <div className="console-content">
              <p>
                <span className="prompt">λ</span> whoami
              </p>
              <div className="console-name">hoanglam1337</div>
              <p>
                <span className="prompt">λ</span> cat focus.txt
              </p>
              <ul>
                <li>web_application_security</li>
                <li>api_penetration_testing</li>
                <li>offensive_security_research</li>
                <li>technical_reporting</li>
              </ul>
              <p>
                <span className="prompt">λ</span> status
              </p>
              <p className="console-status">READY_FOR_INTERNSHIP</p>
            </div>
            <div className="console-scan" aria-hidden="true"></div>
          </div>
        </section>

        <section className="stats-band" aria-label="Thành tích nổi bật">
          <div className="section-shell stats-grid">
            {stats.map((stat) => (
              <div className="stat" key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="section-shell section-block" id="profile">
          <div className="section-heading split-heading">
            <div>
              <p className="section-index">01 / Profile</p>
              <h2>Security mindset, có bằng chứng.</h2>
            </div>
            <p>
              Mình ưu tiên cách trình bày mà một pentester và một người tuyển
              dụng đều có thể đánh giá: giả thuyết ban đầu, bằng chứng, exploit
              chain, tác động và khuyến nghị phòng thủ.
            </p>
          </div>
          <div className="capability-grid">
            {capabilityGroups.map((group) => (
              <article key={group.index}>
                <span>{group.index}</span>
                <h3>{group.title}</h3>
                <p>{group.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="featured-section">
          <div className="section-shell section-block">
            <div className="section-heading">
              <p className="section-index">02 / Selected cases</p>
              <h2>Case study nổi bật.</h2>
            </div>
            <div className="featured-grid">
              {featured.map((post, index) => (
                <a
                  className="featured-card"
                  href={`writeups/${post.event}/${post.slug}/`}
                  key={post.slug}
                >
                  <div className="feature-number">
                    0{index + 1}
                    <span>↗</span>
                  </div>
                  <p>{post.eventName}</p>
                  <h3>{post.title}</h3>
                  <span className="feature-summary">{post.summary}</span>
                  <div className="feature-tags">
                    {post.skills.slice(0, 3).map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="section-shell section-block" id="writeups">
          <div className="section-heading split-heading writeup-heading">
            <div>
              <p className="section-index">03 / Knowledge base</p>
              <h2>Tất cả writeup.</h2>
            </div>
            <p>
              Nội dung được phân theo giải, mỗi bài có ảnh/evidence và đường dẫn
              riêng. Kho V1T giữ nguyên ghi nhận tác giả gốc của tài liệu nhóm.
            </p>
          </div>

          <div className="writeup-toolbar">
            <div className="filters" role="group" aria-label="Lọc theo giải">
              {filters.map((filter) => (
                <button
                  className={activeFilter === filter.id ? "active" : ""}
                  key={filter.id}
                  onClick={() => setActiveFilter(filter.id)}
                  type="button"
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <label className="search-box">
              <span className="sr-only">Tìm writeup</span>
              <span aria-hidden="true">⌕</span>
              <input
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Tìm kỹ thuật, challenge..."
                type="search"
                value={query}
              />
            </label>
          </div>

          <p className="result-count">
            Hiển thị {filteredWriteups.length} / {writeups.length} bài
          </p>
          <div className="writeup-grid">
            {filteredWriteups.map((post, index) => (
              <WriteupCard key={`${post.event}-${post.slug}`} post={post} index={index} />
            ))}
          </div>
          {filteredWriteups.length === 0 && (
            <div className="empty-state">
              Không có bài phù hợp. Hãy thử từ khóa hoặc bộ lọc khác.
            </div>
          )}
        </section>

        <section
          className="section-shell section-block achievements"
          id="achievements"
        >
          <div className="section-heading split-heading">
            <div>
              <p className="section-index">04 / Proof of work</p>
              <h2>Thành tích thi đấu.</h2>
            </div>
            <p>
              Kết quả đi cùng hồ sơ kỹ thuật: ưu tiên Web, API, cloud-native và
              exploit chaining trong môi trường được cấp quyền.
            </p>
          </div>
          <div className="achievement-grid">
            <article className="achievement-card achievement-wide">
              <img
                alt="Hồ sơ INE Capture The Flag với hạng 8 và 7200 điểm"
                loading="lazy"
                src="static/img/achievements/ine-rank-8.jpg"
              />
              <div>
                <span>Worldwide ranking</span>
                <strong>#08</strong>
                <p>INE Capture The Flag · 3 enterprise labs · 7,200 points</p>
              </div>
            </article>
            <article className="achievement-card">
              <img
                alt="Chứng nhận LYKN CTF 2026 hạng 6 trên 658"
                loading="lazy"
                src="static/img/achievements/lykn-rank-6.png"
              />
              <div>
                <span>Team N0Lov3C4nW1n</span>
                <strong>06/658</strong>
                <p>LYKN CTF 2026 · hoàn thành 100% Web challenges</p>
              </div>
            </article>
            <article className="achievement-card">
              <img
                alt="Chứng nhận V1T CTF 2026 hạng 15 trên 951"
                loading="lazy"
                src="static/img/achievements/v1t-rank-15.png"
              />
              <div>
                <span>Team N0Lov3C4nW1n-HUIT</span>
                <strong>15/951</strong>
                <p>V1T CTF 2026 · hoàn thành 100% Web challenges</p>
              </div>
            </article>
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="section-shell contact-grid">
            <div>
              <p className="section-index">05 / Contact</p>
              <h2>
                Let&apos;s test
                <br />
                what matters.
              </h2>
            </div>
            <div className="contact-copy">
              <p>
                Đang tìm cơ hội <strong>Pentester Intern</strong> hoặc{" "}
                <strong>Web Application Security Intern</strong>, nơi mình có
                thể biến kỹ năng offensive thành giá trị kiểm thử thực tế.
              </p>
              <a className="primary-button" href="mailto:lamnhoang7805@gmail.com">
                lamnhoang7805@gmail.com ↗
              </a>
              <a
                className="text-link"
                href="https://github.com/HoangLam1337"
                target="_blank"
                rel="noreferrer"
              >
                GitHub / HoangLam1337
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="section-shell">
          <p>© 2026 Hoang Ngoc Lam</p>
          <p>Built for clear evidence, not empty claims.</p>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </>
  );
}
