// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages serves the site at https://hamounbv.github.io/kestrel/. The deploy workflow sets
// PAGES_BASE=/kestrel; locally it stays at the root. Asset paths in markup are relative (images/…),
// so they work under either base.
const base = process.env.PAGES_BASE ?? '/';

export default defineConfig({
  site: 'https://hamounbv.github.io',
  base,
  server: { host: true, port: 4330 }, // reachable on the LAN
  devToolbar: { enabled: false },
});
