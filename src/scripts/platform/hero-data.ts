// Sample data for the Platform hero app window (ported from the user's prototype artifact).
// Concept demo: sample portfolio and figures.

export const C = { high: '#b5574b', med: '#c9925e', low: '#7e8b5a', ink: '#452724', mid: '#7c5d5d' };
/** Status colour → a deeper shade of it for text (4.5:1 on the light panels and on its own 12% tint).
 *  Dots, bars, tints and icons keep the status colour itself. */
const INK: Record<string, string> = { [C.high]: '#9f4d42', [C.med]: '#85603e', [C.low]: '#626c46' };
export const ink = (c: string) => INK[c] ?? c;
export type Level = 'High' | 'Medium' | 'Low';
export const lvlC: Record<Level, string> = { High: C.high, Medium: C.med, Low: C.low };

/** Logo crop inside the rounded avatar, in % of the avatar (Figma 63:9170 avatar fills). */
export interface Crop { l: number; t: number; w: number; h: number; bg?: string }

export interface Holding {
  logo: string; n: string; s: string; v: number; l: Level; p: string; d: number;
  f: number[]; h: number[]; crop: Crop;
}

export const holdings: Holding[] = [
  { logo: 'tesla', n: 'Tesla', s: 'TSLA · Consumer', v: 72, l: 'High', p: '6.2%', d: 14, f: [82, 64, 58, 22], h: [70, 68, 72, 66, 63, 64, 58, 52, 46, 40, 32, 26, 22, 18], crop: { l: 0, t: 0, w: 100, h: 100 } },
  { logo: 'exxon', n: 'Exxon Mobil', s: 'XOM · Energy', v: 54, l: 'Medium', p: '4.1%', d: 6, f: [48, 71, 44, 30], h: [64, 66, 62, 60, 62, 58, 54, 56, 50, 46, 48, 44, 40, 42], crop: { l: 9.5, t: 33.85, w: 83.33, h: 32.29 } },
  { logo: 'pfizer', n: 'Pfizer', s: 'PFE · Healthcare', v: 46, l: 'Medium', p: '3.3%', d: -2, f: [40, 58, 36, 28], h: [56, 54, 58, 55, 52, 50, 52, 49, 47, 48, 46, 45, 47, 46], crop: { l: -15.07, t: 13.87, w: 128.45, h: 72.25 } },
  { logo: 'microsoft', n: 'Microsoft', s: 'MSFT · Technology', v: 31, l: 'Low', p: '7.4%', d: 1, f: [34, 22, 40, 18], h: [62, 60, 61, 63, 60, 62, 64, 61, 63, 60, 62, 64, 63, 62], crop: { l: 14.63, t: 13.98, w: 72.04, h: 72.04, bg: '#f3f3f3' } },
  { logo: 'jpmorgan', n: 'JPMorgan', s: 'JPM · Financials', v: 28, l: 'Low', p: '5.0%', d: 0, f: [26, 30, 32, 34], h: [64, 63, 65, 62, 64, 66, 63, 65, 64, 66, 64, 65, 63, 64], crop: { l: 8.09, t: 13.55, w: 86.23, h: 75.16 } },
  { logo: 'apple', n: 'Apple', s: 'AAPL · Technology', v: 24, l: 'Low', p: '8.1%', d: -3, f: [22, 18, 36, 14], h: [66, 65, 67, 66, 68, 66, 67, 69, 68, 67, 69, 68, 70, 69], crop: { l: -19.74, t: 9.01, w: 139.49, h: 78.46 } },
];
export const factors = ['Price volatility', 'News sentiment', 'Position size', 'Credit & rates'];

export interface Alert {
  id: number; t: string; st: string; c: string; time: string; g: 'review' | 'mon' | 'res';
  d: string; date: string; th: string; sc: string;
}
export const baseAlerts = (): Alert[] => [
  { id: 2, t: 'Credit spreads widening in EU high-yield', st: 'High risk', c: C.high, time: '12m', g: 'review', d: 'Spreads on your EU high-yield bonds widened 18bp since Friday, faster than usual.', date: 'Tue, 2 Dec · 09:04', th: '+15bp in 3 days', sc: '49 → 61' },
  { id: 3, t: 'Oil supply shock exposure in Energy', st: 'Monitoring', c: C.med, time: '1h', g: 'mon', d: 'A supply cut would affect 9% of your assets through the Energy sleeve.', date: 'Tue, 2 Dec · 08:12', th: 'Scenario loss > 2%', sc: '41 → 54' },
  { id: 4, t: 'Rate sensitivity rising on REIT holdings', st: 'Monitoring', c: C.med, time: '3h', g: 'mon', d: 'Rising yields are adding pressure on three REIT positions.', date: 'Tue, 2 Dec · 06:30', th: 'Duration > 7', sc: '33 → 39' },
  { id: 5, t: 'FX drift on JPY-hedged positions', st: 'Resolved', c: C.low, time: 'Yesterday', g: 'res', d: 'Hedge ratio drifted below target and was rebalanced.', date: 'Mon, 1 Dec · 14:20', th: 'Hedge < 90%', sc: '38 → 30' },
];
export const newAlert: Alert = { id: 1, t: 'Tesla volatility above 30-day range', st: 'High risk', c: C.high, time: 'now', g: 'review', d: 'Daily price swings on Tesla moved above their 30-day range this morning. The position is now 6.2% of your portfolio, close to your 7% limit.', date: 'Tue, 2 Dec · 09:16', th: 'Outside 30-day range', sc: '58 → 72' };

export const AI_LIST: [string, string, string][] = [
  ['Why did my risk score go up?', 'Today', 'Risk rose from 58 to 72, mostly from one position.'],
  ['Weekly summary', 'Mon', 'Calm week overall. Two alerts, both resolved.'],
  ['Energy exposure check', 'Fri', 'Oil shocks would hit 9% of your assets.'],
  ['Rates and your REITs', 'Thu', 'Rising yields add pressure on 3 holdings.'],
  ['Monthly report draft', '1 Dec', 'Ready to share with your investment committee.'],
];
export const Q = 'Why did my risk score go up this week?';
export const A = 'Your portfolio risk rose from 58 to 72. Most of the change comes from <b>Tesla</b>: its price swings are 18% above normal, and it has grown to 6.2% of your portfolio. Energy also moved up after the latest supply news.';
export const CHANGES: [string, string, string][] = [['Consumer (Tesla)', '48 → 72', C.high], ['Energy', '41 → 54', C.med], ['Financials', '28 → 28', C.low]];

/** Lucide-style strokes, 24 × 24. */
export const IC: Record<string, string> = {
  gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  spark: '<path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z"/><path d="M19 17l.7 2.3L22 20l-2.3.7L19 23l-.7-2.3L16 20l2.3-.7z"/>',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  expand: '<path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>',
  share: '<path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  side: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>',
  ud: '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>',
  cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 2v4"/><path d="M16 2v4"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
};
export const ic = (k: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
