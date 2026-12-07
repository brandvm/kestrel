// ASCII-art clouds drifting across the sky on a light wind.
// Draws into <canvas data-ascii-clouds>. No-ops when it isn't on the page.
// Still (one frame) under reduced motion; paused off-screen and in hidden tabs.
import { reducedMotion } from './gsap';

const CHARS = ' .·:;+*?%#@';        // light → dense density ramp (as on brandvm.com/ask)
const CELL_EM = 0.625;               // 10px glyph cell at the design frame
const WIND = 0.8;                    // cells per second: a slow sideways drift
const SKY_TOP = 0.08, SKY_BOTTOM = 0.58; // clouds live in this band of the window height

// Small value noise + fbm, enough for soft cloud shapes.
function hash(x: number, y: number) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function noise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x: number, y: number) {
  let s = 0, amp = 0.5, f = 1;
  for (let i = 0; i < 4; i++) { s += amp * noise(x * f, y * f); f *= 2; amp *= 0.5; }
  return s / 0.9375;
}

const LEVELS = 6;                    // opacity steps baked into the glyph atlas
const FPS = 30;                      // redraws a second (drift + cursor)
const REACH = 18;                    // cursor brush radius, in cells (~180px at the design frame)
const EASE = 0.06;                   // the brush trails the cursor, catching up over ~1s
const BRUSH = 0.3;                   // how much density the brush adds to cloud at its centre

export function initAsciiClouds() {
  // Every <canvas data-ascii-clouds> on the page gets its own sky (hero window, footer).
  document.querySelectorAll<HTMLCanvasElement>('[data-ascii-clouds]').forEach(setupClouds);
}

function setupClouds(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  let cell = 10, cols = 0, rows = 0, t = 0, running = false;
  let atlas: HTMLCanvasElement | null = null;
  // Brush position in cell units (eased toward the pointer) and strength (fades in on move, out on leave).
  const mouse = { x: -999, y: -999, tx: -999, ty: -999, s: 0, ts: 0 };

  // Pre-draw every glyph at every opacity once; each frame just stamps them (much cheaper than fillText).
  const buildAtlas = () => {
    const a = document.createElement('canvas');
    a.width = Math.ceil(cell) * CHARS.length;
    a.height = Math.ceil(cell) * LEVELS * 2;   // rows: cream levels, then warm levels
    const g = a.getContext('2d')!;
    g.font = `${cell * 0.9}px ui-monospace, "SF Mono", Menlo, monospace`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const c = Math.ceil(cell);
    for (let warm = 0; warm < 2; warm++) {
      for (let l = 0; l < LEVELS; l++) {
        const a = 0.5 + (l / (LEVELS - 1)) * 0.5;
        g.fillStyle = warm ? `rgba(226, 150, 136, ${a})` : `rgba(255, 253, 251, ${a})`;
        const row = warm * LEVELS + l;
        for (let i = 1; i < CHARS.length; i++) g.fillText(CHARS[i], i * c + c / 2, row * c + c / 2);
      }
    }
    atlas = a;
  };

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    const em = parseFloat(getComputedStyle(canvas).fontSize);
    canvas.width = Math.round(canvas.offsetWidth);   // 1× density: soft clouds don't need retina pixels
    canvas.height = Math.round(canvas.offsetHeight);
    cell = CELL_EM * em;
    cols = Math.ceil(canvas.width / cell);
    rows = Math.ceil(canvas.height / cell);
    void r;
    buildAtlas();
    draw();
  };

  const draw = () => {
    if (!atlas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const c = Math.ceil(cell);
    const top = Math.floor(rows * SKY_TOP), bottom = Math.ceil(rows * SKY_BOTTOM);
    for (let y = top; y < bottom; y++) {
      // clouds live in the sky band and fade at its edges
      const band = Math.sin(((y - top) / (bottom - top)) * Math.PI);
      for (let x = 0; x < cols; x++) {
        let n = fbm((x + t) * 0.045, y * 0.11) * band;
        if (n <= 0.38) continue;                            // clear sky: never drawn, never touched
        // Cursor brush (clouds only): a soft glow that trails the pointer, thickening the cloud it
        // passes over and warming it at the heart.
        let f = 0;
        if (mouse.s > 0.01) {
          const dx = x - mouse.x, dy = (y - mouse.y) * 1.6, d = Math.hypot(dx, dy);
          // Organic edge: the reach wobbles with drifting noise, so the glow is never a clean oval.
          const reach = REACH * (0.55 + 0.9 * fbm(x * 0.16 + t * 0.5, y * 0.28 - t * 0.35));
          if (d < reach) {
            const q = 1 - d / reach;
            // ragged, dithered falloff: each character gets its own small push or pull
            f = Math.max(0, q * q * (3 - 2 * q) * (0.7 + 0.6 * hash(x, y)) - 0.08) * mouse.s;
            n += f * BRUSH;
          }
        }
        const k = (n - 0.38) / 0.26;                       // only the denser parts become cloud
        if (k <= 0) continue;
        const i = Math.min(CHARS.length - 1, Math.floor(k * CHARS.length));
        if (i === 0) continue;
        const l = Math.min(LEVELS - 1, Math.floor(k * LEVELS));
        const row = (f > 0.25 + 0.3 * hash(y, x) ? LEVELS : 0) + l;   // warm core with a broken edge
        ctx.drawImage(atlas, i * c, row * c, c, c, x * cell, y * cell, c, c);
      }
    }
  };

  let last = 0, acc = 0, scrolledAt = 0;
  addEventListener('scroll', () => { scrolledAt = performance.now(); }, { passive: true });
  const loop = (now: number) => {
    if (!running) return;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    t += dt * WIND;
    acc += dt;
    mouse.x += (mouse.tx - mouse.x) * EASE; mouse.y += (mouse.ty - mouse.y) * EASE;
    mouse.s += (mouse.ts - mouse.s) * EASE;
    // Hold the redraw while the page scrolls: the sky still moves with its layer (parallax / zoom), and
    // the slow drift catching up a beat later is invisible, but a full redraw mid-scroll costs frames.
    if (acc >= 1 / FPS && now - scrolledAt > 160) { acc = 0; draw(); }
    requestAnimationFrame(loop);
  };
  const start = () => { if (!running && !reducedMotion()) { running = true; requestAnimationFrame(loop); } };
  const stop = () => { running = false; last = 0; };

  // The canvas sits under content with pointer-events off, so follow the pointer on the window and
  // map it into the canvas (its rect includes the background's zoom).
  addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    const sx = r.width / canvas.width, sy = r.height / canvas.height;
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    mouse.tx = (e.clientX - r.left) / sx / cell;
    mouse.ty = (e.clientY - r.top) / sy / cell;
    if (mouse.s < 0.01) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
    mouse.ts = inside ? 1 : 0;
    if (!running) { mouse.x = mouse.tx; mouse.y = mouse.ty; mouse.s = mouse.ts; draw(); } // reduced motion: follow directly
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mouse.ts = 0; });

  new ResizeObserver(resize).observe(canvas);
  // Only animate while on screen (two skies never run at once unless both are visible).
  let visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden || !visible ? stop() : start()));
}
