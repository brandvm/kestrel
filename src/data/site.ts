export const site = {
  name: 'Kestrel',
  title: 'Kestrel — AI Risk Intelligence',
  description: 'Kestrel watches every signal across your portfolio, so you see the threat long before the market does.',
  // href is relative to the site base (BASE_URL is prepended in GNav). menu: the mega menu it opens (Figma 63:8281, 63:8364).
  nav: [
    { label: 'Platform', href: 'platform', expandable: true, menu: 'platform' },
    { label: 'Solutions', href: 'solutions', expandable: true, menu: 'solutions' },
    { label: 'Resources', href: 'resources', expandable: false },
    { label: 'Company', href: 'company', expandable: false },
  ],
  cta: { label: 'Book a Demo', href: 'contact' },
} as const;
