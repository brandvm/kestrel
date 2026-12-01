// Platform hero pin (requested): the window stays put while scrolling slides the copy + app up,
// until the app's bottom edge (plus a little air) is inside the window; then the page moves on.
// Scrubbed with the scroll, so it reverses on the way up. Off below 768px (the hero scales to fit there).
import { gsap, ScrollTrigger } from '../modules/gsap';

export function initHeroPin() {
  const root = document.querySelector<HTMLElement>('[data-hero-pin]');
  const win = root?.querySelector<HTMLElement>('[data-hero-window]');
  const inner = root?.querySelector<HTMLElement>('[data-hero-inner]');
  const app = root?.querySelector<HTMLElement>('[data-app]');
  if (!root || !win || !inner || !app) return;

  let travel = 0;
  const measure = () => {
    gsap.set(inner, { y: 0 });
    if (innerWidth < 900) { travel = 0; root.style.setProperty('--pin-travel', '0px'); return; }
    const air = parseFloat(getComputedStyle(root).fontSize) * 2.5;     // ~40px under the app
    const w = win.getBoundingClientRect(), a = app.getBoundingClientRect();
    travel = Math.max(0, Math.ceil(a.bottom - w.bottom + air));
    root.style.setProperty('--pin-travel', `${travel}px`);
  };
  measure();

  // The bottom blur + haze soften the app's lower edge at rest; they clear as the app arrives fully.
  const veil = root.querySelectorAll<HTMLElement>('.pf-pblur, .pf-haze');
  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: root, start: 'top top', end: () => `+=${travel}`, scrub: 0.4,
      invalidateOnRefresh: true, onRefreshInit: measure,
    },
  })
    .to(inner, { y: () => -travel, duration: 1 }, 0)
    .to(veil, { autoAlpha: 0, duration: 0.5 }, 0.5);
  addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}
