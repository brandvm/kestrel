// #demo → footer, scrubbed while the window is pinned.
//   0 → 0.4    Figma 56:6204 → 56:6170: copy lifts 129px, the 3D bird flies in from the bottom right, the landscape settles.
//   0.5 → 0.8  copy blurs away; the bird flies off to the top left.
//   0.5 → 1    phones + portrait tablets: the hills slide down, clear of the footer links.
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
    .to(footer, { autoAlpha: 1, filter: 'blur(0em)', y: 0, duration: 0.3, ease: 'power1.out' }, 0.65);

  // Phones + portrait tablets (requested): the stacked footer links reach the hills, so as the footer comes in the
  // hills slide down until they start just below the last link. The clouds stay put; CSS fades the photo's top edge.
  const HILLS = 0.63;   // where the hills start, as a share of the photo's height
  const drop = () => {
    const links = footer?.querySelector<HTMLElement>('.g-footer-links'), h = win.clientHeight;
    if (!links) return 0;
    let top = links.offsetHeight, el: HTMLElement | null = links;   // layout position, ignoring the fade-in shift
    while (el && el !== win) { top += el.offsetTop; el = el.offsetParent as HTMLElement | null; }
    return gsap.utils.clamp(0, h * 0.3, top - h * HILLS);
  };
  gsap.matchMedia().add('(max-width: 899px)', () => {
    gsap.fromTo('.home-demo-img', { y: 0 }, {
      y: drop, ease: 'none', immediateRender: false,
      scrollTrigger: {
        trigger: root, scrub: 0.6, invalidateOnRefresh: true,
        start: () => `top+=${(root.offsetHeight - innerHeight) * 0.5} top`, end: 'bottom bottom',
      },
    });
  });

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
  ScrollTrigger.create({
    trigger: root, start: 'top 200%', once: true,
    onEnter: () => import('../bird/bird-scene').then(async ({ BirdScene }) => {
      bird = new BirdScene(canvas, win);
      bird.setState(frame(progress));
      await bird.load();
      bird.setState(frame(progress));
      new IntersectionObserver(([e]) => (e.isIntersecting ? bird!.start() : bird!.stop())).observe(root);
      document.addEventListener('visibilitychange', () => (document.hidden ? bird!.stop() : bird!.start()));
    }),
  });
  void tl;
}
