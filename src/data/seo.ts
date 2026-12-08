/** Search and sharing copy for every page, in one place: the <title>, the meta description, the schema.org type of
 *  the page and its short name in breadcrumbs. Pages pass these to BaseLayout; llms.txt and the sitemap read them too.
 *  Titles read "Topic | Kestrel Risk Labs" and stay under ~60 characters so search results show them whole. */

export const brand = {
  /** The company. Titles, Organization schema and og:site_name use this. */
  name: 'Kestrel Risk Labs',
  /** The product. */
  product: 'Kestrel',
  separator: ' | ',
} as const;

export type SchemaPageType = 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';

export interface PageSeo {
  /** Route relative to the site base, no slashes: '' is home. */
  path: string;
  title: string;
  description: string;
  /** Short name for breadcrumbs and llms.txt. */
  crumb: string;
  type: SchemaPageType;
}

const titled = (topic: string) => `${topic}${brand.separator}${brand.name}`;

export const pages = {
  home: {
    path: '',
    title: `${brand.name}${brand.separator}AI risk monitoring for investment teams`,
    description: 'Kestrel watches prices, news and macro data across every holding and warns your team before a drop reaches the portfolio. Built for funds, family offices and banks.',
    crumb: 'Home',
    type: 'WebPage',
  },
  platform: {
    path: 'platform',
    title: titled('Live risk scores and early alerts'),
    description: 'One live risk score for every holding, early alerts that explain themselves, and answers in plain English. See how the Kestrel platform works.',
    crumb: 'Platform',
    type: 'WebPage',
  },
  solutions: {
    path: 'solutions',
    title: titled('Risk monitoring for funds and family offices'),
    description: 'How hedge funds, asset managers, family offices and banks use Kestrel to catch concentration, crowding, rate and liquidity risk before it costs them.',
    crumb: 'Solutions',
    type: 'WebPage',
  },
  integrations: {
    path: 'integrations',
    title: titled('Connect your custodians and tools'),
    description: 'Connect brokers and custodians in minutes or upload holdings as a CSV, then send Kestrel alerts to the tools your team already works in.',
    crumb: 'Integrations',
    type: 'WebPage',
  },
  company: {
    path: 'company',
    title: `About ${brand.name}`,
    description: 'Named after the bird that holds still in the wind. We build the early warning, not the trade, for the people who answer for other people’s money.',
    crumb: 'Company',
    type: 'AboutPage',
  },
  resources: {
    path: 'resources',
    title: titled('Field notes on portfolio risk'),
    description: 'Practical notes on positioning, rates, liquidity and reporting, written for the teams who have to explain risk to a board or a client.',
    crumb: 'Resources',
    type: 'CollectionPage',
  },
  contact: {
    path: 'contact',
    title: titled('Book a 20-minute demo'),
    description: 'See your own portfolio’s risk score and the alerts Kestrel would send today. A 20-minute call, no setup needed.',
    crumb: 'Book a demo',
    type: 'ContactPage',
  },
  privacy: {
    path: 'privacy',
    title: titled('Privacy Policy'),
    description: 'What information Kestrel Risk Labs collects on this website and in the Kestrel platform, how we use it, and the choices you have.',
    crumb: 'Privacy Policy',
    type: 'WebPage',
  },
  terms: {
    path: 'terms',
    title: titled('Terms of Use'),
    description: 'The terms that apply when you use the Kestrel Risk Labs website and the Kestrel platform, including why our alerts are not investment advice.',
    crumb: 'Terms of Use',
    type: 'WebPage',
  },
  notFound: {
    path: '404',
    title: titled('Page not found'),
    description: 'This page doesn’t exist or has moved.',
    crumb: 'Page not found',
    type: 'WebPage',
  },
} satisfies Record<string, PageSeo>;

/** An article's <title>: the headline with the brand when it fits, the headline alone when it's already long. */
export const articleTitle = (headline: string) => {
  const full = titled(headline);
  return full.length <= 70 ? full : headline;
};
