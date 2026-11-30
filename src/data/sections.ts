/** Copy for the home page sections after the story (nav anchors: #platform #solutions #company #demo).
 *  Concept copy — not from Figma, which has no designs for these. */

export const platform = {
  eyebrow: 'PLATFORM',
  title: 'One view of every risk you hold.',
  body: 'Kestrel scores each holding against prices, news, credit and macro signals, then rolls it up by sector so you see where pressure is building.',
  points: [
    { title: 'Live risk scores', body: 'Every holding scored 0–100 and refreshed as signals arrive.' },
    { title: 'Alerts with reasons', body: 'Each alert says what moved, by how much, and which positions it touches.' },
    { title: 'Sector roll-ups', body: 'Exposure, signal count and trend for each sector in one card.' },
  ],
};

export const solutions = {
  eyebrow: 'SOLUTIONS',
  title: 'Built for the people who answer for the portfolio.',
  body: 'Pick who you are. Each team gets the same live scores and alerts, tuned to the questions it has to answer.',
  cover: { label: 'One risk view', stat: '4 teams', note: 'Open a pill to see how each one uses Kestrel.' },
  items: [
    { label: 'Hedge funds', body: 'Catch crowded trades early.', detail: 'Volatility and concentration alerts fire before positions hit their limits, so you can trim on your terms.', image: 'images/features/risk.jpg', chip: 'NVDA · 72 / 100' },
    { label: 'Asset managers', body: 'Watch every fund at once.', detail: 'Sector roll-ups show where pressure is building across mandates, with the holdings driving it.', image: 'images/features/alerts.jpg', chip: '7 active alerts' },
    { label: 'Family offices', body: 'Explain risk in plain words.', detail: 'Every score comes with a reason you can read out in a review meeting, no quant team needed.', image: 'images/features/insights.jpg', chip: 'Why did my score go up?' },
    { label: 'Banks', body: 'Prove the process.', detail: 'Every signal, score and alert is logged, so you can show what you knew and when you knew it.', image: 'landscape', chip: 'Audit trail · 24/7' },
  ],
};

export const company = {
  eyebrow: 'COMPANY',
  title: 'We build the early warning, not the trade.',
  body: 'Kestrel is named after the bird that hovers still and spots the smallest movement below. We make tools that help investors see threats sooner, and leave the decisions to them.',
  facts: [
    { value: '1,284', label: 'signals scanned per portfolio, daily' },
    { value: '24/7', label: 'monitoring across markets' },
    { value: '2 min', label: 'from signal to alert' },
  ],
};

export const demo = {
  eyebrow: 'BOOK A DEMO',
  title: 'See Kestrel on your own portfolio.',
  body: 'Tell us a little about your firm and we will set up a 30-minute walkthrough with your holdings.',
  fields: [
    { id: 'demo-name', label: 'Name', type: 'text', autocomplete: 'name' },
    { id: 'demo-email', label: 'Work email', type: 'email', autocomplete: 'email' },
    { id: 'demo-firm', label: 'Firm', type: 'text', autocomplete: 'organization' },
  ],
  submit: 'Request a demo',
  sent: 'Thanks — we will be in touch within one business day.',
};

/** #features — "What you get" (Figma 31:2463). One pinned visual, three items scrubbed by scroll. */
export const features = {
  eyebrow: 'WHAT YOU GET',
  title: 'Clarity, before the market reacts.',
  primary: { label: 'Book a Demo', href: '#demo' },
  secondary: { label: 'Explore Platform', href: '#platform' },
  items: [
    {
      id: 'risk',
      title: 'Risk score.',
      body: 'One number for every holding, updated live. Kestrel rates each stock, bond and fund from 0 to 100 based on price swings, news and market conditions, so you see at a glance what is safe and what needs attention.',
      image: 'images/features/risk.jpg',
    },
    {
      id: 'alerts',
      title: 'Early alerts.',
      body: 'Kestrel watches volatility, credit spreads and sector moves around the clock, and tells you the moment a holding drifts outside its normal range, with the reason and the positions it touches.',
      image: 'images/features/alerts.jpg',
    },
    {
      id: 'insights',
      title: 'Insights.',
      body: 'Ask why a score moved and get a plain answer: what changed, which holdings drove it, and what a further drop would cost you. Then act on it in one tap.',
      image: 'images/features/insights.jpg',
    },
  ],
};
