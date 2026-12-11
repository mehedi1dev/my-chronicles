// Pre-renders every route to static HTML after `vite build`, so each URL
// returns real content immediately (fast first paint, full HTML for search
// engines and link previews). React then hydrates it in the browser.
//
// Output (in dist/):
//   index.html, works.html, extras/calendar.html, ...   one file per route
//   spa.html       empty app shell — fallback for any other URL
//   _redirects     maps each clean URL to its file for Netlify
//   sitemap.xml    generated from the same route list, never stale
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const SITE = "https://meetmehedi.com";

const { render, routes } = await import(pathToFileURL(path.join(root, "dist-ssr", "entry-server.js")).href);
const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");

// Entrance animations render their start state (opacity:0) into the HTML. This
// keeps that content visible from the first paint; src/main.jsx removes the
// rule once React has taken over.
const REVEAL_CSS = `<style id="ssr-reveal">#root [style*="opacity:0"]{opacity:1!important;transform:none!important}</style>`;

// Bangla pages fetch the Bangla font straight away instead of waiting for the CSS.
const BN_FONT_PRELOAD = `<link rel="preload" as="font" type="font/woff2" href="/fonts/noto-sans-bengali-v1.woff2" crossorigin />`;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function applyHead(html, head) {
  const set = (re, value) => (value ? html.replace(re, (m, a, _old, b) => `${a}${esc(value)}${b}`) : html);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(head.title)}</title>`);
  html = set(/(<meta\s+name="description"\s+content=")([^"]*)("\s*\/?>)/, head.description);
  html = set(/(<meta\s+property="og:description"\s+content=")([^"]*)("\s*\/?>)/, head.description);
  html = set(/(<meta\s+name="twitter:description"\s+content=")([^"]*)("\s*\/?>)/, head.description);
  html = set(/(<meta\s+property="og:title"\s+content=")([^"]*)("\s*\/?>)/, head.title);
  html = set(/(<meta\s+name="twitter:title"\s+content=")([^"]*)("\s*\/?>)/, head.title);
  html = set(/(<meta\s+property="og:url"\s+content=")([^"]*)("\s*\/?>)/, head.url);
  html = set(/(<link\s+rel="canonical"\s+href=")([^"]*)("\s*\/?>)/, head.url);
  html = set(/(<meta\s+name="robots"\s+content=")([^"]*)("\s*\/?>)/, head.robots);
  html = set(/(<meta\s+property="og:locale"\s+content=")([^"]*)("\s*\/?>)/, head.locale);
  html = set(/(<meta\s+property="og:site_name"\s+content=")([^"]*)("\s*\/?>)/, head.lang === "bn" ? "এস. এম. মেহেদী" : "S. M. Mehedi");
  html = html.replace(/<html lang="[^"]*">/, `<html lang="${head.lang || "en"}">`);
  // hreflang: each page points at its English and Bangla twin.
  if (head.alternates) {
    const alt = [
      `<link rel="alternate" hreflang="en" href="${head.alternates.en}" />`,
      `<link rel="alternate" hreflang="bn" href="${head.alternates.bn}" />`,
      `<link rel="alternate" hreflang="x-default" href="${head.alternates.en}" />`,
    ].join("");
    html = html.replace("</head>", `${alt}</head>`);
  }
  return html;
}

// Normalise the multi-line meta tags in index.html so the regexes above match.
const flat = template.replace(/<meta\s+([^>]*?)\s*\/>/g, (m, attrs) => `<meta ${attrs.replace(/\s+/g, " ").trim()} />`);

fs.writeFileSync(path.join(dist, "spa.html"), template);

const redirects = [];
let failed = 0;
for (const { path: url } of routes) {
  try {
    const { html, head } = await render(url);
    const page = applyHead(flat, head)
      .replace("</head>", `${head.lang === "bn" ? BN_FONT_PRELOAD : ""}${REVEAL_CSS}</head>`)
      .replace('<div id="root"></div>', `<div id="root">${html}</div>`);
    const file = url === "/" ? "index.html" : `${url.slice(1)}.html`;
    fs.mkdirSync(path.dirname(path.join(dist, file)), { recursive: true });
    fs.writeFileSync(path.join(dist, file), page);
    if (url !== "/") redirects.push(`${url}  /${file}  200`);
    console.log(`  ✓ ${url.padEnd(34)} ${head.title}`);
  } catch (err) {
    failed++;
    console.error(`  ✗ ${url}: ${err.message}`);
  }
}

// Old URLs, then every pre-rendered page, then the SPA fallback for anything else.
fs.writeFileSync(
  path.join(dist, "_redirects"),
  [
    "/travels  /pastimes  301",
    "/works  /career#projects  301",
    "/journey  /career#journey  301",
    "/entertainment  /extras/games  301",
    "/others  /extras  301",
    "/others/pomodoro  /extras/focus-clock  301",
    "/others/*  /extras/:splat  301",
    "/extras/pomodoro  /extras/focus-clock  301",
    "/bn/travels  /bn/pastimes  301",
    "/bn/works  /bn/career#projects  301",
    "/bn/journey  /bn/career#journey  301",
    "/bn/entertainment  /bn/extras/games  301",
    "/bn/others  /bn/extras  301",
    "/bn/others/pomodoro  /bn/extras/focus-clock  301",
    "/bn/others/*  /bn/extras/:splat  301",
    "/bn/extras/pomodoro  /bn/extras/focus-clock  301",
    ...redirects,
    "/*  /spa.html  200",
  ].join("\n") + "\n"
);

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    routes
      .map((r) => {
        const en = r.lang === "bn" ? r.alt : r.path;
        const bn = r.lang === "bn" ? r.path : r.alt;
        const alts = [`<xhtml:link rel="alternate" hreflang="en" href="${SITE}${en}"/>`, `<xhtml:link rel="alternate" hreflang="bn" href="${SITE}${bn}"/>`, `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${en}"/>`].join("");
        return `  <url><loc>${SITE}${r.path}</loc>${alts}<lastmod>${today}</lastmod><priority>${r.priority.toFixed(1)}</priority></url>`;
      })
      .join("\n") +
    `\n</urlset>\n`
);

fs.rmSync(path.join(root, "dist-ssr"), { recursive: true, force: true });
console.log(`\nPre-rendered ${routes.length - failed}/${routes.length} pages, wrote _redirects and sitemap.xml.`);
if (failed) process.exit(1);
