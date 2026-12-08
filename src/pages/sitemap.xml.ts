// sitemap.xml for search engines: every page and article (the 404 page is left out).
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  const articles = (await getCollection('resources')).map((e) => `resources/${e.id}`);
  const paths = ['', 'platform', 'solutions', 'company', 'integrations', 'resources', 'contact', 'privacy', 'terms', ...articles];
  const urls = paths.map((p) => `  <url><loc>${new URL(`${base}${p}${p ? '/' : ''}`, site).href}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};
