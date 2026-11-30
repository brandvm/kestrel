/** Example portfolio shown in the product dashboard mock (sample data, not live). */
export type RiskLevel = 'high' | 'medium' | 'low';
export type AlertStatus = 'high' | 'monitoring' | 'resolved';

export const workspace = { initials: 'NC', name: 'Northwind Capital' };

export const navItems = [
  { label: 'Overview', icon: 'overview', active: true },
  { label: 'Signals', icon: 'signals' },
  { label: 'Watchlist', icon: 'watchlist' },
  { label: 'Reports', icon: 'reports' },
] as const;

export const alerts: { text: string; status: AlertStatus }[] = [
  { text: 'NVDA volatility spike above 30-day range', status: 'high' },
  { text: 'Credit spreads widening in EU high-yield', status: 'high' },
  { text: 'Oil supply shock exposure in Energy sleeve', status: 'monitoring' },
  { text: 'Rate sensitivity rising on REIT holdings', status: 'monitoring' },
  { text: 'Tech concentration close to limit', status: 'resolved' },
  { text: 'FX drift on JPY-hedged positions', status: 'resolved' },
  { text: 'Liquidity check passed for small caps', status: 'resolved' },
];

export const alertStatusLabel: Record<AlertStatus, string> = {
  high: 'High risk',
  monitoring: 'Monitoring',
  resolved: 'Resolved',
};

export const portfolio = {
  name: 'Northwind Capital',
  meta: 'Multi-asset portfolio · 48 holdings · Updated 2 min ago',
};

export const stats = [
  { label: 'RISK SCORE', value: '32', note: 'Low · down 4 this week' },
  { label: 'ACTIVE ALERTS', value: '7', note: '2 need review' },
  { label: 'HOLDINGS', value: '48', note: 'Monitored 24/7' },
  { label: 'SIGNALS', value: '1,284', note: 'Scanned today' },
];

export const sectors: { name: string; level: RiskLevel; exposure: string; signals: number; note: string; score: number }[] = [
  { name: 'Technology', level: 'high', exposure: '$18.6M', signals: 12, note: 'Semiconductor volatility is 18% above its 30-day average.', score: 72 },
  { name: 'Energy', level: 'medium', exposure: '$9.2M', signals: 8, note: 'OPEC+ supply cuts are only partly priced in.', score: 54 },
  { name: 'Financials', level: 'low', exposure: '$14.1M', signals: 5, note: 'Bank exposure is stable and credit quality remains strong.', score: 28 },
  { name: 'Healthcare', level: 'low', exposure: '$7.8M', signals: 3, note: 'Low correlation with market drawdowns this quarter.', score: 21 },
  { name: 'Real Estate', level: 'medium', exposure: '$6.3M', signals: 9, note: 'Rising yields are putting pressure on REIT valuations.', score: 47 },
  { name: 'Consumer', level: 'low', exposure: '$5.5M', signals: 4, note: 'Spending signals stay steady across key retailers.', score: 18 },
];
