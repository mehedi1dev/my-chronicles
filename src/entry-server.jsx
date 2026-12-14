// Build-time renderer: turns each route into static HTML (see scripts/prerender.mjs).
// Not shipped to the browser.
import { StrictMode } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import App from "./App";
import { ssrHead, resetSsrHead } from "./utils/ssrHead";
import { LangContext, langFromPath, BN_BASE } from "./i18n";
import { otherFeatures } from "./data/others";
import { games } from "./data/games";

// Every page that gets its own pre-rendered HTML file (and a sitemap entry),
// in English. Each one is also rendered in Bangla under /bn.
const basePaths = [
  { path: "/", priority: 1.0 },
  { path: "/career", priority: 0.9 },
  { path: "/contact", priority: 0.8 },
  { path: "/education", priority: 0.7 },
  { path: "/pastimes", priority: 0.6 },
  { path: "/faith", priority: 0.5 },
  { path: "/faith/prophet", priority: 0.6 },
  { path: "/extras", priority: 0.7 },
  ...otherFeatures.map((f) => ({ path: f.path, priority: 0.6 })),
  ...games.map((g) => ({ path: `/extras/games/${g.id}`, priority: 0.4 })),
];

export const bnPath = (p) => (p === "/" ? BN_BASE : `${BN_BASE}${p}`);
export const routes = basePaths.flatMap((r) => [
  { ...r, lang: "en", alt: bnPath(r.path) },
  { path: bnPath(r.path), priority: Math.max(0.3, r.priority - 0.1), lang: "bn", alt: r.path },
]);

async function renderOnce(url) {
  resetSsrHead();
  const lang = langFromPath(url);
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <LangContext.Provider value={lang}>
        <StaticRouter location={url} basename={lang === "bn" ? BN_BASE : undefined}>
          <App />
        </StaticRouter>
      </LangContext.Provider>
    </StrictMode>,
    // Never move large sections out of line — write every page as one complete HTML document.
    { progressiveChunkSize: Infinity }
  );
  let html = "";
  for await (const chunk of prelude) html += chunk;
  return html;
}

export async function render(url) {
  // Pass 1 loads every lazy page/component this route uses. Pass 2 then finds
  // them ready, so the content is written straight into the HTML.
  await renderOnce(url);
  const html = await renderOnce(url);
  return { html, head: { ...ssrHead } };
}
