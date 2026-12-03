// Nav on scroll (requested): past the top it turns into a frosted pill; scrolling down hides it,
// scrolling up brings it back. Lenis drives native scroll, so window scroll events are enough.
export function initNavState() {
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  if (!nav) return;
  const PILL_AT = 40;      // px from top before the pill shows
  const DELTA = 6;         // ignore tiny jitters
  let last = scrollY;
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = scrollY;
    nav.classList.toggle('is-pill', y > PILL_AT);
    nav.classList.toggle('is-past-hero', y > innerHeight * 0.8);   // home: the full logo shows once the big name is gone
    if (Math.abs(y - last) < DELTA) return;
    // Keep it visible near the top and while keyboard focus is inside it.
    const hide = y > last && y > nav.offsetHeight * 2 && !nav.contains(document.activeElement);
    nav.classList.toggle('is-hidden', hide);
    last = y;
  };
  update();
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
}
