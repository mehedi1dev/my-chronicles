// Head data collected while pre-rendering a page at build time (see
// components/ui/SEO.jsx and scripts/prerender.mjs). Unused in the browser.
export const ssrHead = {};
export const resetSsrHead = () => {
  for (const k of Object.keys(ssrHead)) delete ssrHead[k];
};
