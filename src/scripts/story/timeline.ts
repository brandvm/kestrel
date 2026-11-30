/**
 * Home window keyframes, one per Figma frame: 7 → 8 → 9 → 11 → 12 → 13.
 * Values are Figma px on the 4px grid (converted to em at 16px by scroll-story.ts).
 *   x/y: translate · s: scale · o: opacity · b: blur · h: window height (card only)
 * The window ("card") fills the viewport (h = FULL) and shrinks to 456px at frame 13,
 * revealing the What You Get section below it.
 * Bird: x is the bird's centre relative to the window's centre line, y from the window top.
 */
export type Frame = { x?: number; y?: number; s?: number; o?: number; b?: number; h?: number };
export type BirdFrame = { x: number; y: number; size: number; r: number; b: number };

export const FULL = 1060;
export const CLOSED = 456;

/** Scroll progress (0–1) at which each frame is fully reached.
 *  7 hero · A dashboard centred + zoomed in · A2 card gone (bird already flying in) · B left copy in, bird arrives · 11 · 12 · 13
 *  The copy only starts after the card has fully left, so they never overlap. */
export const STOPS = [0, 0.16, 0.27, 0.38, 0.6, 0.8, 1];

// Dashboard (756px tall, top 468): centring it at 1.15× in a ~1019px window puts its top at ~76px.
const DASH_CENTRED = { y: -392, s: 1.15 };
const DASH_GONE = { y: -1100, s: 0.85, o: 0 };

export const TRACKS: Record<string, Frame[]> = {
  //            7 · A · A2 · B · 11 · 12 · 13
  card:       [{ h: FULL }, { h: FULL }, { h: FULL }, { h: FULL }, { h: FULL }, { h: FULL }, { h: CLOSED }],
  landscape:  [{}, {}, {}, {}, { s: 1.18 }, { s: 1.4 }, { s: 1.4 }],
  title:      [{}, { y: -300, b: 8, o: 0 }, { y: -300, o: 0 }, { y: -300, o: 0 }, { y: -300, o: 0 }, { y: -300, o: 0 }, { y: -300, o: 0 }],
  dashboard:  [{}, DASH_CENTRED, DASH_GONE, DASH_GONE, DASH_GONE, DASH_GONE, DASH_GONE],
  cta:        [{}, { y: 20, o: 0 }, { y: 20, o: 0 }, { y: 20, o: 0 }, { y: 20, o: 0 }, { y: 20, o: 0 }, { y: 20, o: 0 }],
  copyLeft:   [{ y: 40, o: 0 }, { y: 40, o: 0 }, { y: 40, o: 0 }, {}, { y: -60, b: 8, o: 0 }, { y: -60, o: 0 }, { y: -60, o: 0 }],
  copyRight:  [{ y: 40, o: 0 }, { y: 40, o: 0 }, { y: 40, o: 0 }, { y: 40, o: 0 }, {}, { y: -624, b: 16 }, { y: -624, b: 16, o: 0 }],
  copyCenter: [{ y: 40, o: 0 }, { y: 40, o: 0 }, { y: 40, o: 0 }, { y: 40, o: 0 }, { y: 40, o: 0 }, {}, { y: -132, b: 16 }],
};

const TURN = Math.PI;
const OFF = { x: 1400, y: 1500, size: 720, r: 0, b: 0 };
export const BIRD: BirdFrame[] = [
  OFF,                                              // 7: off-stage, lower right
  OFF,                                              // A
  { x: 640, y: 820, size: 720, r: 0, b: 0 },        // A2: flying in while the card leaves
  { x: 260, y: 620, size: 720, r: 0, b: 0 },        // B: arrives beside "one dashboard" as the copy comes up
  { x: -300, y: 540, size: 640, r: TURN, b: 0 },    // 11: turns to face right
  { x: -300, y: -40, size: 640, r: TURN, b: 16 },   // 12: flies up and out
  { x: -300, y: -560, size: 640, r: TURN, b: 16 },  // 13: gone
];
