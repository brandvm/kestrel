// "What you get" — one scroll-scrubbed timeline drives everything in the pin (requested: changing
// background with a subtle zoom-out per item, UI cards fading in/out, changing copy on the right).
// The copy uses the masked line reveal, but scrubbed with the scroll like the rest of the pin, so it
// moves frame by frame with the visual instead of firing a separate timed tween at a threshold.
// No-ops without [data-features].
import { ariaFor } from './reveal';
import { gsap, SplitText } from './gsap';
import { SHIFT } from './motion';

export function initFeaturesStory() {
  const root = document.querySelector<HTMLElement>('[data-features]');
  if (!root) return;
  const q = (s: string, el: Element = root) => gsap.utils.toArray<HTMLElement>(s, el);
  const bgs = q('[data-features-bg]');
  const uis = q('[data-features-ui]');
  const texts = q('[data-features-text]');
  const ticks = q('[data-features-tick]');
  const n = bgs.length;
  const X = 0.4;        // swap window, in items
  const H = X / 2;      // out half, then in half

  // Split each item's title + body into masked lines. autoSplit re-splits on resize / font load,
  // which replaces the line elements — so the timeline is rebuilt whenever that happens.
  const lines: HTMLElement[][] = texts.map(() => []);
  let tl: gsap.core.Timeline | null = null;   // declared before the splits: onSplit can fire synchronously
  let pending = 0;
  let ready = 0;
  const splitTargets = texts.map((t) => q('[data-features-split]', t));
  const total = splitTargets.flat().length;
  splitTargets.forEach((els, i) => els.forEach((el) =>
    SplitText.create(el, {
      type: 'lines', mask: 'lines', linesClass: 'text-line', autoSplit: true, aria: ariaFor(el),
      onSplit() {
        lines[i] = q('.text-line', texts[i]);
        if (ready < total) { ready++; if (ready === total) build(); }
        else schedule();
      },
    })));

  function schedule() { cancelAnimationFrame(pending); pending = requestAnimationFrame(build); }

  function setActive(idx: number) {
    ticks.forEach((el, i) => el.classList.toggle('is-active', i === idx));
    texts.forEach((t, i) => {
      t.setAttribute('aria-hidden', String(i !== idx));
      t.style.pointerEvents = i === idx ? 'auto' : 'none';
    });
  }

  function build() {
    const progress = tl?.scrollTrigger?.progress ?? 0;
    tl?.scrollTrigger?.kill();
    tl?.kill();

    // Initial state: item 0 shown, the rest waiting below their masks.
    texts.forEach((t, i) => {
      // Items not on screen are hidden outright: the line masks carry a little padding for descenders,
      // so a parked line's ascenders could otherwise peek into the item above.
      gsap.set(t, { autoAlpha: i === 0 ? 1 : 0 });
      gsap.set(lines[i], { yPercent: i === 0 ? 0 : 130 });
      gsap.set(t.querySelector('[data-features-ctas]'), { autoAlpha: i === 0 ? 1 : 0, y: 0 });
    });

    tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.6,
        onUpdate: (st) => {
          // Active item (ticks, focus, a11y) flips at the middle of each swap.
          const t = st.progress * n;
          let idx = 0;
          for (let i = 1; i < n; i++) if (t >= i - H) idx = i;
          setActive(idx);
        },
      },
    });

    // Backgrounds: each zooms out slowly for as long as it is on screen.
    bgs.forEach((bg, i) => {
      const from = i === 0 ? 0 : i - X;
      const to = i === n - 1 ? n : i + 1;
      tl!.fromTo(bg, { scale: 1.06 }, { scale: 1, duration: to - from }, from);
    });

    // Swaps: background crossfades across the window; cards and copy go out in the first half, in in the second.
    for (let i = 1; i < n; i++) {
      const at = i - X;
      const outCtas = texts[i - 1].querySelector('[data-features-ctas]');
      // Each item is only visible while it is on screen or mid-swap.
      tl.set(texts[i], { autoAlpha: 1 }, at + H);
      tl.set(texts[i - 1], { autoAlpha: 0 }, at + H);
      const inCtas = texts[i].querySelector('[data-features-ctas]');
      tl.to(bgs[i], { opacity: 1, duration: X }, at);

      tl.to(uis[i - 1], { autoAlpha: 0, y: `-${SHIFT}`, filter: 'blur(0.75em)', duration: H, ease: 'power1.in' }, at);
      tl.fromTo(uis[i], { autoAlpha: 0, y: SHIFT, filter: 'blur(0.75em)' }, { autoAlpha: 1, y: 0, filter: 'blur(0em)', duration: H, ease: 'power1.out' }, at + H);

      tl.to(lines[i - 1], { yPercent: -130, duration: H * 0.8, ease: 'power2.in', stagger: H * 0.2 / Math.max(1, lines[i - 1].length - 1) }, at);
      tl.to(outCtas, { autoAlpha: 0, y: `-${SHIFT}`, duration: H * 0.6, ease: 'power1.in' }, at);
      tl.fromTo(lines[i], { yPercent: 130 }, { yPercent: 0, duration: H * 0.8, ease: 'power2.out', stagger: H * 0.2 / Math.max(1, lines[i].length - 1), immediateRender: false }, at + H);
      tl.fromTo(inCtas, { autoAlpha: 0, y: SHIFT }, { autoAlpha: 1, y: 0, duration: H * 0.6, ease: 'power1.out', immediateRender: false }, at + H + H * 0.4);
    }
    tl.set({}, {}, n); // timeline length = n items
    tl.scrollTrigger?.refresh();
    if (progress) tl.progress(progress);
    setActive(0);
  }
}
