import { STOPS, TRACKS, BIRD, FULL, CLOSED, type Frame, type BirdFrame } from './timeline';

const PX = 16; // design px per em at the design frame (global.css § SCALING)
const DEFAULTS: Required<Frame> = { x: 0, y: 0, s: 1, o: 1, b: 0, h: FULL };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Hold each frame for a moment, then ease into the next. */
const ease = (t: number) => { const u = clamp((t - 0.12) / 0.76); return u * u * (3 - 2 * u); };

function segment(p: number) {
  let i = 0;
  while (i < STOPS.length - 2 && p >= STOPS[i + 1]) i++;
  return { i, t: ease(clamp((p - STOPS[i]) / (STOPS[i + 1] - STOPS[i]))) };
}

function frameAt(frames: Frame[], i: number, t: number): Required<Frame> {
  const a = { ...DEFAULTS, ...frames[i] }, b = { ...DEFAULTS, ...frames[i + 1] };
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: lerp(a.s, b.s, t), o: lerp(a.o, b.o, t), b: lerp(a.b, b.b, t), h: lerp(a.h, b.h, t) };
}

export function birdAt(p: number): BirdFrame {
  const { i, t } = segment(p);
  const a = BIRD[i], b = BIRD[i + 1];
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), size: lerp(a.size, b.size, t), r: lerp(a.r, b.r, t), b: lerp(a.b, b.b, t) };
}

/**
 * Drives the sticky stage from scroll position.
 * Elements opt in with data-track="<name>" matching a key in TRACKS.
 */
export function initScrollStory(root: HTMLElement, onProgress?: (p: number) => void) {
  const tracked = [...root.querySelectorAll<HTMLElement>('[data-track]')]
    .map((el) => ({ el, frames: TRACKS[el.dataset.track!] }))
    .filter((t) => t.frames);

  let queued = false;
  const update = () => {
    queued = false;
    const r = root.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
    const { i, t } = segment(p);
    for (const { el, frames } of tracked) {
      const f = frameAt(frames, i, t);
      if (el.dataset.track === 'card') {
        // FULL = fill the pinned viewport; CLOSED = the 456px window of frame 13.
        const k = (FULL - f.h) / (FULL - CLOSED);
        el.style.height = k <= 0 ? '' : `calc(${1 - k} * 100% + ${k * (CLOSED / PX)}em)`;
        continue;
      }
      el.style.transform = `translate(${f.x / PX}em, ${f.y / PX}em) scale(${f.s})`;
      el.style.opacity = String(f.o);
      el.style.filter = f.b > 0.05 ? `blur(${f.b / PX}em)` : '';
      el.style.visibility = f.o < 0.01 ? 'hidden' : '';
    }
    onProgress?.(p);
  };
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };

  update();
  // Lenis scrolls the window, so native scroll events cover both modes.
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
}
