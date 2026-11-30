// Surface scan (Figma 56:6503) — between "AI that watches the market" and "Scanning 1,284 signals".
// A bright scan line sweeps down over the hills; behind it an ASCII field of figures settles onto the
// ground in perspective, and market markers pin to the surface as the line passes them.
// Scrubbed by the story progress (set from risk-story.ts), so it plays both ways with the scroll.
// Still frame under reduced motion; the loop only runs while the overlay is visible.
import { reducedMotion } from './gsap';

const GLYPHS = '0123456789.-+%';
const ROWS = 26;
const HORIZON = 0.56;          // top of the scanned ground, as a fraction of the layer height
const DRIFT = 3;               // px — markers breathe in place, never travel far

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
function hash(x: number, y: number) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

export type SurfaceScan = { set(p: number): void };

export function initSurfaceScan(): SurfaceScan | null {
  const root = document.querySelector<HTMLElement>('[data-scan]');
  const canvas = root?.querySelector<HTMLCanvasElement>('[data-scan-canvas]');
  if (!root || !canvas) return null;
  const ctx = canvas.getContext('2d')!;
  const markers = [...root.querySelectorAll<HTMLElement>('[data-scan-marker]')].map((el) => ({
    el, y: parseFloat(el.style.getPropertyValue('--y')) / 100, seed: Math.random() * 6.28, on: false,
  }));

  let w = 0, h = 0, dpr = 1, p = 0, frame = 0, running = false, visible = false;

  const resize = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = root.clientWidth; h = root.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    draw(performance.now());
  };

  // Scroll → scan state. 11 is reached at 0.6 and 12 at 0.8 (story/timeline.ts STOPS).
  const state = () => {
    const show = clamp((p - 0.6) / 0.05) * (1 - clamp((p - 0.88) / 0.1));
    const t = smooth(clamp((p - 0.63) / 0.17));
    return { show, line: HORIZON + (1.02 - HORIZON) * t, t };
  };

  const copy = document.querySelector<HTMLElement>('[data-track="copyCenter"] .story-copy');
  const keepOut = () => {
    if (!copy) return null;
    const cr = canvas.getBoundingClientRect(), r = copy.getBoundingClientRect();
    if (!cr.width || !r.width) return null;
    const k = w / cr.width, pad = 24;   // screen px of clear air around the copy
    return { l: (r.left - cr.left - pad) * k, r: (r.right - cr.left + pad) * k, t: (r.top - cr.top - pad) * k, b: (r.bottom - cr.top + pad) * k };
  };
  const inside = (o: ReturnType<typeof keepOut>, x: number, y: number) => !!o && x > o.l && x < o.r && y > o.t && y < o.b;

  // Landscape sampler: a small copy of the hills image exactly as it sits under the canvas, so each
  // figure takes the colour of the ground beneath it and the image's light/shade reads as depth
  // (bright ridges catch more figures, shadowed hollows fewer).
  const img = root.parentElement?.querySelector<HTMLImageElement>('img.home-window-media') ?? null;
  const SCALE = 0.25;
  const sample = document.createElement('canvas');
  const sctx = sample.getContext('2d', { willReadFrequently: true })!;
  let pixels: Uint8ClampedArray | null = null, sw = 0, sh = 0, sampledAt = -1;
  const resample = () => {
    if (!img || !img.complete || !img.naturalWidth || !w) return;
    const rr = root.getBoundingClientRect(), ir = img.getBoundingClientRect();
    const k = w / (rr.width || 1);
    const bw = ir.width * k, bh = ir.height * k, bx = (ir.left - rr.left) * k, by = (ir.top - rr.top) * k;
    // object-fit: cover, anchored centre-bottom
    const s = Math.max(bw / img.naturalWidth, bh / img.naturalHeight);
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    const dx = bx + (bw - dw) / 2, dy = by + (bh - dh);
    sw = Math.max(1, Math.round(w * SCALE)); sh = Math.max(1, Math.round(h * SCALE));
    sample.width = sw; sample.height = sh;
    sctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    sctx.drawImage(img, dx, dy, dw, dh);
    pixels = sctx.getImageData(0, 0, sw, sh).data;
  };
  img?.addEventListener('load', resample);
  const at = (x: number, y: number) => {
    if (!pixels) return null;
    const i = (Math.min(sh - 1, Math.max(0, Math.round(y * SCALE))) * sw + Math.min(sw - 1, Math.max(0, Math.round(x * SCALE)))) * 4;
    return [pixels[i], pixels[i + 1], pixels[i + 2]];
  };

  function draw(now: number) {
    const { show, line, t } = state();
    const ko = keepOut();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    canvas.style.opacity = String(show);
    const lineY = line * h;

    if (show > 0.001) {
      if (sampledAt < 0 || now - sampledAt > 400) { resample(); sampledAt = now; }   // follows the zoom + parallax
      const em = parseFloat(getComputedStyle(root).fontSize) || 16;
      const tick = reducedMotion() ? 0 : Math.floor(now / 140);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let r = 0; r < ROWS; r++) {
        const k = r / (ROWS - 1);                         // 0 far → 1 near
        const y = (HORIZON + (1 - HORIZON) * Math.pow(k, 1.5)) * h;
        if (y > lineY + 2) break;
        const size = em * (0.38 + 0.4 * k);
        const step = size * 1.5;
        ctx.font = `${size}px ui-monospace, "SF Mono", Menlo, monospace`;
        // Brightest just behind the line, settling to a faint field.
        const near = clamp(1 - (lineY - y) / (h * 0.12));
        const base = 0.24 + 0.26 * k + 0.5 * near;
        const offset = (r % 2) * step * 0.5;
        for (let x = offset, c = 0; x < w; x += step, c++) {
          if (inside(ko, x, y)) continue;   // never draw over the copy
          const px = at(x, y);
          const lum = px ? (0.299 * px[0] + 0.587 * px[1] + 0.114 * px[2]) / 255 : 0.6;
          const n = hash(c, r);
          if (n > 0.15 + 0.75 * lum) continue;           // depth from shading: lit ridges dense, hollows sparse
          const flick = hash(c + tick * (n < 0.08 ? 1 : 0), r + 7);
          // The ground's own colour, lifted toward light so it reads as a glowing scan of that surface.
          const [cr, cg, cb] = px ?? [255, 251, 246];
          const lift = 0.62 + 0.3 * near;
          ctx.fillStyle = `rgba(${Math.round(cr + (255 - cr) * lift)}, ${Math.round(cg + (252 - cg) * lift)}, ${Math.round(cb + (246 - cb) * lift)}, ${Math.min(1, 0.25 + base * (0.8 + 0.6 * lum))})`;
          ctx.fillText(GLYPHS[Math.floor(flick * GLYPHS.length)], x, y);
        }
      }

      // The scan line: a hairline with a soft glow, fading out at the window edges.
      if (t > 0 && t < 1) {
        const glow = ctx.createLinearGradient(0, lineY - em * 2.5, 0, lineY + em * 0.5);
        glow.addColorStop(0, 'rgba(255, 250, 244, 0)');
        glow.addColorStop(0.83, 'rgba(255, 250, 244, 0.28)');
        glow.addColorStop(1, 'rgba(255, 250, 244, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, lineY - em * 2.5, w, em * 3);
        const edge = ctx.createLinearGradient(0, 0, w, 0);
        edge.addColorStop(0, 'rgba(255,255,255,0)');
        edge.addColorStop(0.15, 'rgba(255,255,255,0.95)');
        edge.addColorStop(0.85, 'rgba(255,255,255,0.95)');
        edge.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = edge;
        ctx.fillRect(0, lineY - 1, w, 2);
      }
    }

    // Markers pin on as the line passes them, then breathe a few px in place.
    for (const m of markers) {
      const mr = m.el.getBoundingClientRect(), cr = canvas.getBoundingClientRect(), kk = w / (cr.width || 1);
      const ml = (mr.left - cr.left) * kk, mrt = (mr.right - cr.left) * kk, mt = (mr.top - cr.top) * kk, mb = (mr.bottom - cr.top) * kk;
      const clear = !ko || mrt < ko.l || ml > ko.r || mb < ko.t || mt > ko.b;
      const on = show > 0.5 && lineY >= m.y * h && clear;
      if (on !== m.on) { m.on = on; m.el.classList.toggle('is-on', on); }
      if (!reducedMotion()) {
        const s = now / 1000 + m.seed;
        m.el.style.translate = `${Math.sin(s * 0.9) * DRIFT}px ${Math.cos(s * 0.7) * DRIFT * 0.6}px`;
      }
    }
  }

  const loop = (now: number) => {
    if (!running) return;
    draw(now);
    frame = requestAnimationFrame(loop);
  };
  const sync = () => {
    const want = visible && !document.hidden && !reducedMotion() && state().show > 0.001;
    if (want && !running) { running = true; frame = requestAnimationFrame(loop); }
    if (!want && running) { running = false; cancelAnimationFrame(frame); draw(performance.now()); }
  };

  new ResizeObserver(() => { resize(); sampledAt = -1; }).observe(root);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(root);
  document.addEventListener('visibilitychange', sync);
  resize();

  return {
    set(next: number) {
      p = next;
      if (!running) draw(performance.now());
      sync();
    },
  };
}
