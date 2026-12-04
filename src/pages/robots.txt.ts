// robots.txt: allow everything and point to the sitemap. (On GitHub Pages under /kestrel this file is served at
// /kestrel/robots.txt; search engines read it from the domain root once the site has its own domain.)
import type { APIRoute } from 'astro';
export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL(`${base}sitemap.xml`, site).href}\n`, { headers: { 'Content-Type': 'text/plain' } });
};
