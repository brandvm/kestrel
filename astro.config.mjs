// @ts-check
import { defineConfig } from 'astro/config';

// Hosted on Cloudflare (wrangler.jsonc, built and deployed by Cloudflare Workers Builds on push to main) at the domain root. SITE_URL sets the absolute origin used for
// canonical, Open Graph and sitemap URLs. PAGES_BASE is kept for a sub-path build (the old GitHub Pages
// deploy used /kestrel); asset paths in markup are relative (images/…), so they work under either base.
const base = process.env.PAGES_BASE ?? '/';
const site = process.env.SITE_URL ?? 'https://kestrel.hamoun-ce6.workers.dev';

export default defineConfig({
  site,
  base,
  server: { host: true, port: 4330 }, // reachable on the LAN
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'always' },   // ~15 KB gzipped: one round trip less before first paint
  // Every <Image> gets a srcset + sizes, so phones download a phone-sized file (no layout styles added).
  image: { layout: 'constrained', responsiveStyles: false },
});
