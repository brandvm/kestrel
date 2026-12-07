// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages serves the site at https://brandvm.github.io/kestrel/. The deploy workflow sets
// PAGES_BASE=/kestrel; locally it stays at the root. Asset paths in markup are relative (images/…),
// so they work under either base.
const base = process.env.PAGES_BASE ?? '/';

export default defineConfig({
  site: 'https://brandvm.github.io',
  base,
  server: { host: true, port: 4330 }, // reachable on the LAN
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'always' },   // ~15 KB gzipped: one round trip less before first paint
  // Every <Image> gets a srcset + sizes, so phones download a phone-sized file (no layout styles added).
  image: { layout: 'constrained', responsiveStyles: false },
});
