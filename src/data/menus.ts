/** Nav mega menus — Figma 63:8281 (Platform) 63:8364 (Solutions) and 142:3242 (Company). Hrefs are relative to the site base. */
export const menus = {
  platform: {
    eyebrow: 'PLATFORM',
    links: [
      { title: 'Risk score', body: 'One number for every holding, updated live', href: 'platform#risk-score' },
      { title: 'Early alerts', body: 'Warnings before risk hits your portfolio', href: 'platform#early-alerts' },
      { title: 'AI insights', body: 'What changed and why, in plain language', href: 'platform#ai-insights' },
      { title: 'Integrations', body: 'Brokers, custodians and CSV upload', href: 'integrations' },
      { title: 'Security', body: 'Bank-grade protection for your data', href: 'platform#security' },
    ],
    card: {
      title: 'Portfolio risk', meta: 'last 30 days', top: false,
      rows: [
        { icon: 'gauge', title: 'Risk score', value: '58 → 32' },
        { icon: 'bell', title: 'Early warnings', value: '3 days ahead on average' },
        { icon: 'check', title: 'Alerts resolved', value: '24 this month' },
      ],
    },
    overview: { title: 'Platform overview', body: 'Risk intelligence, end to end', href: 'platform' },
  },
  solutions: {
    eyebrow: 'SOLUTIONS',
    links: [
      { title: 'Hedge funds', body: 'Real-time risk across every strategy', href: 'solutions#hedge-funds' },
      { title: 'Asset managers', body: 'Portfolio-wide oversight for PMs', href: 'solutions#asset-managers' },
      { title: 'Family offices', body: 'One clear view across all assets', href: 'solutions#family-offices' },
      { title: 'Banks', body: 'Exposure monitoring at scale', href: 'solutions#banks' },
    ],
    card: {
      title: 'Kestrel in numbers', meta: '2026', top: true,
      rows: [
        { icon: 'users', title: 'Investment teams', value: '120+ funds' },
        { icon: 'briefcase', title: 'Assets monitored', value: '$40B+' },
        { icon: 'signal', title: 'Signals scanned', value: '1M+ per day' },
      ],
    },
    overview: { title: 'Solutions overview', body: 'Built for every investment team', href: 'solutions' },
  },
  company: {
    eyebrow: 'COMPANY',
    links: [
      { title: 'About Kestrel', body: 'Our mark, mission and how we work', href: 'company' },
      { title: 'Contact', body: 'Talk to the team or book a demo', href: 'contact' },
    ],
    more: { eyebrow: 'RESOURCES', links: [{ title: 'Resource library', body: 'Field guides for every team', href: 'resources' }] },
    article: 'one-view-across-five-custodians',   // shown on the right; a file name in src/content/resources
  },
} as const;
