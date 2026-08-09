/* layout.js — builds the shared chrome (topbar + sidebar nav + footer)
   from a single source of truth so every page in nodeJS.ai stays in sync. */

const SITE = {
  repo: "https://github.com/joemrnice/nodeJS.ai",
};

/* file = filename inside /pages/, id = used for active-state + prev/next */
const NAV = [
  {
    group: "00 · foundations",
    items: [
      { id: "home", title: "Welcome & how to use this repo", file: null, root: true, glyph: "~/" },
      { id: "getting-started", title: "Getting started & runtime internals", file: "getting-started.html", glyph: "◇" },
      { id: "modules", title: "Modules — CommonJS vs ESM", file: "modules-esm-commonjs.html", glyph: "◇" },
    ],
  },
  {
    group: "01 · core runtime",
    items: [
      { id: "event-loop", title: "Event loop, libuv & async patterns", file: "event-loop.html", glyph: "◇" },
      { id: "streams", title: "Buffers & streams", file: "streams-buffers.html", glyph: "◇" },
      { id: "fs", title: "File system (fs) deep dive", file: "file-system-fs.html", glyph: "◇" },
    ],
  },
  {
    group: "02 · building services",
    items: [
      { id: "http", title: "HTTP core, Express & Fastify", file: "http-frameworks.html", glyph: "◇" },
      { id: "npm", title: "npm, package.json & semver", file: "npm-packages.html", glyph: "◇" },
    ],
  },
  {
    group: "03 · quality",
    items: [
      { id: "errors", title: "Error handling & debugging", file: "error-handling-debugging.html", glyph: "◇" },
      { id: "testing", title: "Testing (node:test, Jest, Supertest)", file: "testing.html", glyph: "◇" },
    ],
  },
  {
    group: "04 · production",
    items: [
      { id: "security-perf", title: "Security & performance", file: "security-performance.html", glyph: "◇" },
      { id: "deployment", title: "Process management & deployment", file: "deployment-process.html", glyph: "◇" },
    ],
  },
  {
    group: "05 · practice",
    items: [
      { id: "projects", title: "Hands-on projects", file: "projects.html", glyph: "◇" },
      { id: "interview", title: "Interview questions & answers", file: "interview-questions.html", glyph: "★" },
    ],
  },
];

function flatNav() {
  return NAV.flatMap((g) => g.items);
}

function inPagesDir() {
  return location.pathname.includes("/pages/");
}

function linkFor(item) {
  if (item.root) return inPagesDir() ? "../index.html" : "index.html";
  return inPagesDir() ? item.file : "pages/" + item.file;
}

function assetPath(p) {
  return inPagesDir() ? "../" + p : p;
}

function renderTopbar(activeId) {
  const el = document.getElementById("site-topbar");
  if (!el) return;
  el.innerHTML = `
    <div class="topbar">
      <button class="menu-btn" id="menuBtn" aria-label="Toggle navigation">☰</button>
      <a class="brand" href="${linkFor({ root: true })}">
        <span class="dot"></span> nodeJS.ai
      </a>
      <span class="prompt-path">~/nodeJS.ai${activeId && activeId !== "home" ? "/" + activeId : ""}</span>
      <span class="spacer"></span>
      <a class="gh-link" href="${SITE.repo}" target="_blank" rel="noopener">★ GitHub repo</a>
    </div>`;
}

function renderSidebar(activeId) {
  const el = document.getElementById("sidebar");
  if (!el) return;
  const groups = NAV.map((g) => {
    const links = g.items
      .map((item) => {
        const active = item.id === activeId ? "active" : "";
        return `<a class="tree-link ${active}" href="${linkFor(item)}">
          <span class="glyph">${item.glyph}</span> ${item.title}
        </a>`;
      })
      .join("");
    return `<div class="tree-group">
      <div class="tree-group-label">${g.group}</div>
      ${links}
    </div>`;
  }).join("");

  el.innerHTML = `
    <div class="tree-root">nodeJS.ai/ <span style="color:var(--text-dim)">— open-source Node.js field guide</span></div>
    ${groups}
    <div class="sidebar-foot">
      PRs welcome. Found a gap or a stale API? Open an issue — this repo is meant to be corrected in public.
    </div>`;
}

function wireMobileNav() {
  const btn = document.getElementById("menuBtn");
  const sidebar = document.getElementById("sidebar");
  if (!btn || !sidebar) return;
  const scrim = document.createElement("div");
  scrim.className = "scrim";
  document.body.appendChild(scrim);
  const close = () => { sidebar.classList.remove("open"); scrim.classList.remove("open"); };
  btn.addEventListener("click", () => {
    sidebar.classList.toggle("open");
    scrim.classList.toggle("open");
  });
  scrim.addEventListener("click", close);
  sidebar.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
}

function renderFooter() {
  const el = document.getElementById("site-footer");
  if (!el) return;
  el.innerHTML = `
    <footer class="site-footer">
      <span>nodeJS.ai · MIT licensed · community field guide, not affiliated with the Node.js Foundation</span>
      <span>Cross-checked against nodejs.org/docs & developer.mozilla.org — always confirm against current LTS before shipping</span>
    </footer>`;
}

function renderPageNav(activeId) {
  const mount = document.getElementById("page-nav");
  if (!mount) return;
  const flat = flatNav();
  const i = flat.findIndex((n) => n.id === activeId);
  if (i === -1) return;
  const prev = flat[i - 1];
  const next = flat[i + 1];
  mount.innerHTML = `
    <div class="page-nav">
      ${prev ? `<a class="prev" href="${linkFor(prev)}"><span class="dir">← previous</span>${prev.title}</a>` : "<span></span>"}
      ${next ? `<a class="next" href="${linkFor(next)}"><span class="dir">next →</span>${next.title}</a>` : "<span></span>"}
    </div>`;
}

function wireCopyButtons() {
  document.querySelectorAll(".code-window").forEach((win) => {
    const btn = win.querySelector(".copy-btn");
    const code = win.querySelector("code");
    if (!btn || !code) return;
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code.innerText);
        const old = btn.textContent;
        btn.textContent = "copied ✓";
        setTimeout(() => (btn.textContent = old), 1400);
      } catch (e) {
        btn.textContent = "select & copy";
      }
    });
  });
}

function initLayout(activeId) {
  renderTopbar(activeId);
  renderSidebar(activeId);
  renderFooter();
  renderPageNav(activeId);
  wireMobileNav();
  wireCopyButtons();
}
