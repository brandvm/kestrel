/** Footer copy (Figma 31:2632 "Footer / Desktop"). */
export const footer = {
  headline: ['AI risk intelligence', 'For modern investors'],
  tagline: ['Watch the market.', 'Protect what you own.'],
  columns: [
    { title: 'Platform', links: [['Risk score', 'platform#risk-score'], ['Early alerts', 'platform#early-alerts'], ['AI insights', 'platform#ai-insights'], ['Integrations', 'integrations']] },
    { title: 'Solutions', links: [['Hedge funds', 'solutions#hedge-funds'], ['Asset managers', 'solutions#asset-managers'], ['Family offices', 'solutions#family-offices'], ['Banks', 'solutions#banks']] },
    { title: 'Resources', links: [['Blog', 'resources'], ['Book a demo', 'contact']] },
    { title: 'Company', links: [['About', 'company'], ['Security', 'platform#security'], ['Privacy', 'privacy'], ['Terms', 'terms']] },
  ],
  // Social profiles: add { label, icon, href } entries here once the accounts exist; the row hides when empty.
  social: [] as { label: string; icon: string; href: string }[],
};
