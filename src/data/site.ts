export const site = {
  name: 'Kestrel',
  legalName: 'Kestrel Risk Labs',   // the company, for copyright and legal lines; name is the product
  title: 'Kestrel — AI Risk Intelligence',
  description: 'Kestrel watches every signal across your portfolio, so you see the threat long before the market does.',
  // href is relative to the site base (BASE_URL is prepended in GNav). menu: the mega menu it opens (Figma 63:8281, 63:8364).
  nav: [
    { label: 'Platform', href: 'platform', expandable: true, menu: 'platform' },
    { label: 'Solutions', href: 'solutions', expandable: true, menu: 'solutions' },
    { label: 'Resources', href: 'resources', expandable: false, sheetOnly: true },   // phone menu only; on desktop it is inside Company
    { label: 'Company', href: 'company', expandable: true, menu: 'company' },
  ],
  cta: { label: 'Book a Demo', href: 'contact' },
} as const;
