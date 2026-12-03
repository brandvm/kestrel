// Resources pages, in the site's motion vocabulary (modules/motion.ts). Reduced motion: everything just shows.
//   covers    settle 1.06 → 1 · cards fade up, staggered, once
//   scores    count up once; the gauge arc draws with it
//   article   each block fades up as it comes into view
//   library   search + audience filter; results fade in
import { gsap, ScrollTrigger, reducedMotion } from '../modules/gsap';
import { DURATION, EASE_OUT, SHIFT, STAGGER } from '../modules/motion';

const q = (sel: string, el: ParentNode = document) => [...el.querySelectorAll<HTMLElement>(sel)];
const once = (trigger: Element, onEnter: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger, start, once: true, onEnter });

function library(still: boolean) {
  const root = document.querySelector<HTMLElement>('[data-library]');
  if (!root) return;
  const input = root.querySelector<HTMLInputElement>('[data-search]')!;
  const items = q('[data-item]', root), filters = q('[data-filter]', root);
  const empty = root.querySelector<HTMLElement>('[data-empty]')!;
  let audience = 'All', shown = items.filter((i) => !i.hidden);
  const apply = () => {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const browsing = audience === 'All' && !words.length;
    const next = items.filter((i) => (browsing ? i.dataset.featured === undefined
      : (audience === 'All' || [audience, 'All teams'].includes(i.dataset.audience!)) && words.every((w) => i.dataset.key!.includes(w))));
    if (next.length === shown.length && next.every((n, i) => n === shown[i])) return;
    shown = next;
    items.forEach((i) => { i.hidden = !next.includes(i); });
    empty.textContent = next.length ? '' : 'No resources match. Try another word or team.';
    gsap.killTweensOf(items);
    if (still) gsap.set(items, { clearProps: 'opacity,visibility,transform' });
    else gsap.fromTo(next, { autoAlpha: 0, y: SHIFT }, { autoAlpha: 1, y: 0, duration: DURATION * 0.75, ease: EASE_OUT, stagger: STAGGER / 2 });
    ScrollTrigger.refresh();
  };
  input.addEventListener('input', apply);
  filters.forEach((f) => f.addEventListener('click', () => {
    audience = f.dataset.filter!;
    filters.forEach((o) => o.setAttribute('aria-pressed', String(o === f)));
    apply();
  }));
}

export function initResources() {
  const still = reducedMotion();
  library(still);
  if (still) return;

  q('.rs-grid').forEach((grid) => {
    const cards = q('[data-item]', grid);
    gsap.set(cards, { autoAlpha: 0, y: SHIFT });
    const pending = new Set(cards);
    ScrollTrigger.batch(cards, {
      start: 'top 90%', once: true,
      onEnter: (els) => {
        const now = (els as HTMLElement[]).filter((e) => !e.hidden && pending.delete(e));
        gsap.to(now, { autoAlpha: 1, y: 0, duration: DURATION, ease: EASE_OUT, stagger: STAGGER });
      },
    });
  });
  q('[data-settle]').forEach((img) => {
    gsap.set(img, { scale: 1.06 });
    once(img.parentElement!, () => gsap.to(img, { scale: 1, duration: 1.1, ease: EASE_OUT }), 'top 95%');
  });
  q('[data-score]').forEach((el) => {
    const to = Number(el.dataset.score), o = { v: 0 };
    const arc = el.closest('[data-gauge]')?.querySelector<SVGPathElement>('[data-gauge-arc]');
    el.textContent = '0.0';
    if (arc) gsap.set(arc, { strokeDasharray: 1, strokeDashoffset: 1 });
    once(el, () => {
      gsap.to(o, { v: to, duration: 1.4, ease: 'power2.out', onUpdate: () => { el.textContent = o.v.toFixed(1); } });
      if (arc) gsap.to(arc, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.out' });
    });
  });
  q('[data-prose] > *:not(.rs-callouts), [data-prose] > ol > li').forEach((el) => {
    if (el.tagName === 'OL') return;
    gsap.set(el, { autoAlpha: 0, y: SHIFT });
    once(el, () => gsap.to(el, { autoAlpha: 1, y: 0, duration: DURATION, ease: EASE_OUT }), 'top 90%');
  });
}
