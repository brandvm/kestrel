// llms.txt (https://llmstxt.org): a plain-Markdown guide to the site for language models and AI assistants.
// Built from the same copy as the page titles and descriptions (src/data/seo.ts) and the resources collection.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { brand, pages, type PageSeo } from '@/data/seo';

export const GET: APIRoute = async ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  const url = (path: string) => new URL(`${base}${path ? `${path}/` : ''}`, site).href;
  const link = (p: PageSeo) => `- [${p.crumb}](${url(p.path)}): ${p.description}`;
  const articles = (await getCollection('resources')).sort((a, b) => a.data.order - b.data.order);

  const body = `# ${brand.name}

> ${brand.name} makes ${brand.product}, an AI risk monitoring platform for investment teams. ${brand.product} watches prices, news, credit and macro data across every holding, gives each one a live risk score from 0 to 100, and sends early alerts that explain the reason in one sentence. It is built for hedge funds, asset managers, family offices and banks.

Key facts:

- ${brand.product} is an early-warning tool, not a trading system. It never places trades, and its scores and alerts are not investment advice; decisions stay with the client.
- Core features: a live risk score per holding with a 30-day history, early alerts for concentration, crowding, volatility, rates and liquidity, plain-English answers to questions about a portfolio, and a logged audit trail of signals, scores and actions.
- Portfolios connect through brokers and custodians or a CSV upload; alerts go to the tools a team already uses.
- A demo is a 20-minute call that shows a team's own portfolio risk score and the alerts ${brand.product} would send that day.

## Main pages

${[pages.home, pages.platform, pages.solutions, pages.integrations, pages.company, pages.contact].map(link).join('\n')}

## Resources

${link(pages.resources)}
${articles.map((e) => `- [${e.data.title}](${url(`resources/${e.id}`)}): ${e.data.summary}`).join('\n')}

## Legal

${[pages.privacy, pages.terms].map(link).join('\n')}

## Optional

- [Sitemap](${new URL(`${base}sitemap.xml`, site).href}): every page and article on the site.
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
