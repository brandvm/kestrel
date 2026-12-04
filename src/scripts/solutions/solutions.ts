// Solutions page, below the hero. Site motion vocabulary (modules/motion.ts); reduced motion: instant swaps.
//   slider  the window stays pinned while you scroll; each quarter of the scroll is one slide. Changing slide is a subtle
//           zoom + fade; copy rises in, the illustration plays, then its tags appear. The tabs fill with scroll progress
//           and jump to their slide (click or arrow keys).
//   catch   pinned: the track slides and the line draws with scroll; each card scales up from its dot as the line arrives
//   notes   the filter swaps the three articles
import { gsap, ScrollTrigger, reducedMotion } from '../modules/gsap';
import { lenis } from '../modules/smooth-scroll';
import { onHashTarget } from '../modules/hash-links';
import { DURATION, EASE_IN_OUT, EASE_OUT, SHIFT, STAGGER } from '../modules/motion';

gsap.config({ nullTargetWarn: false });   // some cards and slides have no figures or lines to animate
const q = <T extends Element = HTMLElement>(sel: string, el: ParentNode = document) => [...el.querySelectorAll<T>(sel)];

function slider(still: boolean) {
  const root = document.querySelector<HTMLElement>('[data-slider]');
  if (!root) return;
  const slides = q('[data-slide]', root), dots = q('[data-dot]', root), bars = q('[data-dot-bar]', root);
  const n = slides.length;
  let at = 0, visible = false;
  const tags = slides.map((s) => q('[data-tag]', s)), texts = slides.map((s) => q('[data-slide-text]', s));
  const zooms = slides.map((s) => s.querySelector<HTMLElement>('[data-zoom]')!);
  gsap.set(slides.slice(1), { autoAlpha: 0 });
  if (!still) { gsap.set(tags.flat(), { autoAlpha: 0, y: SHIFT }); gsap.set(texts.flat(), { autoAlpha: 0, y: SHIFT }); }

  const enter = (i: number) => {
    slides[i].dataset.active = String(visible);
    if (still) return;
    gsap.fromTo(texts[i], { autoAlpha: 0, y: SHIFT, filter: 'blur(0.4em)' }, { autoAlpha: 1, y: 0, filter: 'blur(0em)', duration: DURATION, ease: EASE_OUT, stagger: STAGGER, delay: 0.3, overwrite: true });
    gsap.fromTo(tags[i], { autoAlpha: 0, y: SHIFT }, { autoAlpha: 1, y: 0, duration: DURATION, ease: EASE_OUT, stagger: STAGGER * 2, delay: 1.2, overwrite: true });
  };

  function show(next: number) {
    if (next === at) return;
    const prev = at;
    at = next;
    slides.forEach((s, i) => { s.setAttribute('aria-hidden', String(i !== at)); s.style.zIndex = i === at ? '2' : i === prev ? '1' : '0'; });
    dots.forEach((d, i) => { d.setAttribute('aria-current', String(i === at)); d.classList.toggle('is-past', i < at); });
    slides[prev].dataset.active = 'false';
    if (still) gsap.set(slides, { autoAlpha: (i: number) => (i === at ? 1 : 0) });
    else {
      gsap.killTweensOf([...slides, ...zooms]);
      slides.forEach((s, i) => { if (i !== at && i !== prev) gsap.set(s, { autoAlpha: 0 }); });
      gsap.set(slides[prev], { autoAlpha: 1 });
      gsap.to(zooms[prev], { scale: 1.05, duration: 1.1, ease: EASE_IN_OUT });
      gsap.to([...texts[prev], ...tags[prev]], { autoAlpha: 0, duration: 0.35, ease: EASE_OUT, overwrite: true });
      gsap.to(slides[prev], { autoAlpha: 0, duration: 0.01, delay: 1.1 });
      gsap.fromTo(slides[at], { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.1, ease: EASE_IN_OUT });
      gsap.fromTo(zooms[at], { scale: 1.06 }, { scale: 1, duration: 1.4, ease: EASE_OUT });
    }
    enter(at);
  }

  const st = ScrollTrigger.create({
    trigger: root, start: 'top top', end: 'bottom bottom', invalidateOnRefresh: true,
    onUpdate: update, onRefresh: update,
  });
  function update(self: ScrollTrigger) {
    const p = self.progress * n;
    bars.forEach((b, i) => b.style.setProperty('--p', gsap.utils.clamp(0, 1, p - i).toFixed(4)));
    show(Math.min(n - 1, Math.floor(p)));
  }

  // Tabs: scroll to just inside that slide's stretch.
  const goTo = (i: number) => {
    const y = st.start + ((st.end - st.start) * (i + 0.08)) / n;
    if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y });
  };
  dots.forEach((d, i) => d.addEventListener('click', () => goTo(i)));
  // Nav links to a team (solutions#family-offices): that slide's stretch of the pin.
  onHashTarget((id, instant) => {
    const i = slides.findIndex((s) => s.id === id);
    if (i < 0) return false;
    if (instant) { const y = st.start + ((st.end - st.start) * (i + 0.08)) / n; if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y); }
    else goTo(i);
    return true;
  });
  root.querySelector('.sv-dots')!.addEventListener('keydown', (e) => {
    const k = (e as KeyboardEvent).key, i = dots.indexOf(document.activeElement as HTMLElement);
    const to = k === 'ArrowRight' ? i + 1 : k === 'ArrowLeft' ? i - 1 : -1;
    if (i < 0 || to < 0 || to >= n) return;
    e.preventDefault(); dots[to].focus({ preventScroll: true }); goTo(to);
  });

  let seen = false;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !seen) { seen = true; enter(at); }
    else slides[at].dataset.active = String(visible);   // the illustration's loop rests off screen
  }, { threshold: 0.45 }).observe(root.querySelector('.sv-slider')!);
}

function catches(still: boolean) {
  const root = document.querySelector<HTMLElement>('[data-catch]');
  const track = root?.querySelector<HTMLElement>('[data-catch-track]');
  const wave = root?.querySelector<SVGPathElement>('[data-wave]');
  if (!root || !track || !wave) return;
  const moments = q('[data-moment]', root);
  const win = track.parentElement!;
  const mm = gsap.matchMedia();

  const from = { scale: 0.6, autoAlpha: 0 }, to = { scale: 1, autoAlpha: 1 };
  // A card's own figures count / draw once, when it arrives.
  const prep = (m: HTMLElement) => {
    const nums = q('[data-num]', m), lines = q<SVGPathElement>('[data-line]', m), bars = q('[data-bar]', m);
    gsap.set(lines, { strokeDasharray: 1, strokeDashoffset: 1 }); gsap.set(bars, { scaleX: 0 });
    let done = false;
    return () => {
      if (done) return; done = true;
      gsap.to(lines, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.out', delay: 0.2 });
      gsap.to(bars, { scaleX: 1, duration: 1.2, ease: 'power2.out', delay: 0.2 });
      nums.forEach((n) => {
        const end = Number(n.dataset.num), dp = n.dataset.num!.includes('.') ? 1 : 0, o = { v: 0 };
        gsap.to(o, { v: end, duration: 1.2, ease: 'power2.out', delay: 0.2, onUpdate: () => { n.textContent = o.v.toFixed(dp); } });
      });
    };
  };
  const card = (m: HTMLElement) => m.querySelector<HTMLElement>('[data-card]')!;
  const node = (m: HTMLElement) => m.querySelector<HTMLElement>('[data-node]')!;

  if (still) return;
  mm.add('(min-width: 900px)', () => {
    const DRAW = 0.86, GROW = 0.13;                       // shares of the pinned scroll
    const shows = moments.map(prep);
    const len = wave.getTotalLength();
    // Where on the line each dot sits (its x, searched along the length).
    const stops = moments.map((m) => { const x = Number(m.dataset.moment) - 2; let l = 0; while (l < len && wave.getPointAtLength(l).x < x) l += 4; return (l / len) * DRAW; });
    gsap.set(wave, { strokeDasharray: len, strokeDashoffset: len });
    const travel = () => Math.min(0, win.clientWidth - track.offsetWidth);
    const pinAt = () => Math.max(0, win.offsetHeight + 2 * parseFloat(getComputedStyle(root).paddingTop) - innerHeight);
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root, start: () => `top+=${pinAt()} top`, end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true,
        onUpdate: (st) => stops.forEach((s, i) => { if (st.progress >= s) shows[i](); }),
      },
    }).to(wave, { strokeDashoffset: 0, duration: DRAW }, 0).to(track, { x: travel, duration: DRAW * 0.6 }, DRAW * 0.32);
    moments.forEach((m, i) => tl
      .fromTo(node(m), { scale: 0 }, { scale: 1, duration: 0.03, ease: 'power2.out' }, stops[i] - 0.015)
      .fromTo(card(m), from, { ...to, duration: GROW, ease: 'power2.out' }, stops[i]));
    tl.set({}, {}, 1);                                    // a short rest at the end before the page moves on
  });
  mm.add('(max-width: 899px)', () => {
    moments.forEach((m) => {
      const show = prep(m);
      gsap.fromTo(card(m), { ...from, scale: 0.8 }, { ...to, ease: 'power2.out', scrollTrigger: { trigger: m, start: 'top 92%', end: 'top 62%', scrub: 0.6, onUpdate: (st) => { if (st.progress > 0.4) show(); } } });
      gsap.fromTo(node(m), { scale: 0 }, { scale: 1, ease: 'power2.out', scrollTrigger: { trigger: m, start: 'top 92%', end: 'top 82%', scrub: 0.6 } });
    });
  });
}

function notes(still: boolean) {
  const root = document.querySelector<HTMLElement>('[data-notes]');
  if (!root) return;
  const buttons = q('[data-note-filter]', root), panels = q('[data-note-panel]', root);
  buttons.forEach((b, i) => b.addEventListener('click', () => {
    if (b.getAttribute('aria-pressed') === 'true') return;
    buttons.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    panels.forEach((p, j) => { p.hidden = j !== i; });
    const items = q('[data-reveal]', panels[i]);
    gsap.set(panels[i].querySelectorAll('[data-settle]'), { scale: 1 });
    if (still) gsap.set(items, { autoAlpha: 1, y: 0 });
    else gsap.fromTo(items, { autoAlpha: 0, y: SHIFT }, { autoAlpha: 1, y: 0, duration: DURATION * 0.75, ease: EASE_OUT, stagger: STAGGER, overwrite: true });
    ScrollTrigger.refresh();
  }));
}

export function initSolutions() {
  const still = reducedMotion();
  slider(still); catches(still); notes(still);
}
