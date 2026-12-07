// #demo → footer, scrubbed while the window is pinned.
//   0 → 0.4    Figma 56:6204 → 56:6170: copy lifts 129px, the 3D bird flies in from the bottom right, the landscape settles.
//   0.5 → 0.8  copy blurs away; the bird flies off to the top left.
//   0.6 → 0.9  the landscape cross-fades to the footer's (low hills, clear of the links).
//   0.65 → 0.95 the footer content resolves from a blur in the same window.
// The bird is the hero's crystal hummingbird (bird-scene.ts), loaded when the section nears the viewport.
import { gsap, ScrollTrigger } from './gsap';
import { SHIFT } from './motion';
import type { BirdFrame } from '../story/timeline';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

export function initDemoStory() {
  const root = document.querySelector<HTMLElement>('[data-demo]');
  if (!root) return;
  const win = root.querySelector<HTMLElement>('[data-demo-window]')!;
  const canvas = root.querySelector<HTMLCanvasElement>('[data-demo-bird]');
  const footer = root.querySelector<HTMLElement>('[data-demo-footer]');
  const em = (px: number) => `${px / 14}em`;   // Figma 1440 frame

  gsap.set(footer, { autoAlpha: 0, filter: 'blur(0.75em)', y: SHIFT });
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.6, onUpdate: (st) => fly(st.progress) },
  })
    .fromTo('[data-demo-sky]', { scale: 1.08 }, { scale: 1, duration: 1 }, 0)
    .fromTo('[data-demo-copy]', { y: 0 }, { y: em(-129), duration: 0.4 }, 0)
    .to('[data-demo-copy]', { autoAlpha: 0, filter: 'blur(0.75em)', duration: 0.25 }, 0.5)
    .to('[data-demo-footer-sky]', { opacity: 1, duration: 0.3 }, 0.6)
    .to(footer, { autoAlpha: 1, filter: 'blur(0em)', y: 0, duration: 0.3, ease: 'power1.out' }, 0.65);

  // Bird path in design px (bird-scene: x from the window's centre line, y from its top; 16 design px = 1em).
  let bird: import('../bird/bird-scene').BirdScene | null = null;
  let progress = 0;
  const copy = root.querySelector<HTMLElement>('[data-demo-copy]')!;
  const frame = (p: number): BirdFrame => {
    const unit = parseFloat(getComputedStyle(win).fontSize) / 16;          // screen px per design px
    const hD = win.clientHeight / unit;
    // Rest below the copy as it ends up after lifting (never touching the button): copy bottom + 48px gap.
    const wr = win.getBoundingClientRect(), cr = copy.getBoundingClientRect();
    const lifted = 129 * (16 / 14) * (1 - smooth(clamp(p / 0.4)));          // lift still to come, in design px
    const copyBottom = (cr.bottom - wr.top) / unit - lifted;
    const room = hD - 32 - (copyBottom + 48);                               // space between copy and window bottom
    // Phones + portrait tablets: a smaller floor, so the bird always fits between the copy and the window bottom.
    const phone = innerWidth < 900;
    const size = Math.max(phone ? 120 : 240, Math.min(phone ? 420 : 520, room));
    const rest = copyBottom + 48 + size / 2;
    const below = hD + size, above = -size;
    const rise = smooth(clamp(p / 0.4)), leave = smooth(clamp((p - 0.5) / 0.3));
    // Exit: flies off toward the top-left corner (the way it faces), easing in like a take-off.
    // Entry from the bottom-right corner, exit toward the top-left (the way it faces): one diagonal flight.
    const wD = win.clientWidth / unit;
    const go = leave * leave;
    const come = 1 - rise;
    const x = (phone ? 0 : 24) + (wD / 2 + size) * come + (-(wD / 2) - size - 24) * go;
    const y = rest + (below - rest) * come + (above - rest) * go;
    return { x, y, size: size * (1 - 0.25 * go), r: 0, b: 8 * go };
  };
  function fly(p: number) { progress = p; bird?.setState(frame(p)); }

  if (!canvas) return;
  // Building the scene (WebGL context, lighting, model, shaders) is one heavy burst. Do it while the
  // reader pauses, not as they scroll toward it; arriving early still builds it then.
  let built = false;
  const build = () => {
    if (built) return; built = true;
    import('../bird/bird-scene').then(async ({ BirdScene }) => {
      bird = new BirdScene(canvas, win);
      bird.setState(frame(progress));
      await bird.load();
      bird.setState(frame(progress));
      new IntersectionObserver(([e]) => (e.isIntersecting ? bird!.start() : bird!.stop())).observe(root);
      document.addEventListener('visibilitychange', () => (document.hidden ? bird!.stop() : bird!.start()));
    });
  };
  whenStill(build);
  ScrollTrigger.create({ trigger: root, start: 'top 200%', once: true, onEnter: build });
  void tl;
}

/** Run once the page has loaded, the main thread is idle and the reader hasn't scrolled for a moment. */
function whenStill(fn: () => void) {
  let scrolledAt = performance.now();
  addEventListener('scroll', () => { scrolledAt = performance.now(); }, { passive: true });
  const idle = (cb: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(cb, { timeout: 2000 }) : setTimeout(cb, 200));
  const check = () => (performance.now() - scrolledAt > 400 ? fn() : setTimeout(() => idle(check), 300));
  const go = () => setTimeout(() => idle(check), 1200);
  document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true });
}
