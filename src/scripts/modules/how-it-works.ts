// How it works (Figma 56:6032) — played once when the section comes into view (requested: animate only the
// cards appearing on their backgrounds and the UI inside them; no 3D). The three cards come in as one staggered
// intro (STAGGER apart) and each card's UI plays at the same time — nothing waits for the previous card.
//   1 Connect  photo + card appear · each account spins, then ticks to "Connected" · holdings count up ·
//              the upload arrow nudges.
//   2 Watch    photo + card appear · the radar sweep starts turning, signals light up as it passes ·
//              source pills pop in · the live dot pulses.
//   3 Act      photo + card appear · "High risk" pops · the share counts to 14% · the suggestion slides in and
//              the score drops 72 → 49 · Apply is pressed and turns to "Applied".
// Loops afterwards: radar sweep, live dot, upload arrow. Reduced motion: the finished state, no loops.
import { gsap, ScrollTrigger, reducedMotion } from './gsap';
import { EASE_OUT, SHIFT } from './motion';

export function initHowItWorks() {
  const root = document.querySelector<HTMLElement>('[data-how]');
  if (!root) return;
  const steps = gsap.utils.toArray<HTMLElement>('[data-how-step]', root);
  const [s1, s2, s3] = steps;
  const q = <T extends Element = HTMLElement>(sel: string, el: Element) => gsap.utils.toArray<T>(sel, el);

  // Radar parts (ids from the inlined SVG).
  const r = (n: number) => root.querySelector<SVGGraphicsElement>(`#how-radar-${n === 1 ? 'Vector' : `Vector_${n}`}`);
  const sweep = [r(5), r(6)].filter(Boolean) as SVGGraphicsElement[];
  const blips = [[r(7), r(8)], [r(9)], [r(10)], [r(11)], [r(12)]].map((els) => els.filter(Boolean) as SVGGraphicsElement[]);
  const blipAngle = blips.map((els) => { const b = els[els.length - 1].getBBox(); return Math.atan2(b.y + b.height / 2 - 100, b.x + b.width / 2 - 100) * 180 / Math.PI; });
  const LEAD = -30;   // the sweep's leading edge (to 183, 52) in degrees

  const counts = q('[data-how-count]', root);
  const setCount = (el: HTMLElement, v: number) => { el.textContent = String(Math.round(v)); };
  const from = s3.querySelector<HTMLElement>('[data-how-from]')!;
  const to = s3.querySelector<HTMLElement>('[data-how-to]')!;
  const applyLabel = s3.querySelector<HTMLElement>('[data-how-apply-label]')!;
  const checks = q('[data-how-check]', s1), spinners = q('[data-how-spinner]', s1), statuses = q('[data-how-status]', s1);

  const finalState = () => {
    counts.forEach((c) => setCount(c, Number(c.dataset.howCount)));
    to.textContent = '49'; applyLabel.textContent = 'Applied';
    statuses.forEach((s) => { s.textContent = 'Connected'; });
    gsap.set(spinners, { opacity: 0 });
  };
  if (reducedMotion()) { finalState(); return; }

  // Starting state: photos and UI cards hidden, UI details reset.
  steps.forEach((s) => {
    gsap.set(q('[data-how-photo]', s), { autoAlpha: 0, scale: 1.06 });
    gsap.set(q('[data-how-ui]', s), { autoAlpha: 0, y: SHIFT, filter: 'blur(0.5em)' });
    gsap.set(q('[data-how-text]', s), { autoAlpha: 0, y: SHIFT });
  });
  gsap.set(q('[data-how-account]', s1), { autoAlpha: 0, y: SHIFT });
  gsap.set(checks, { autoAlpha: 0, scale: 0.4 });
  gsap.set(q('[data-how-upload]', s1), { autoAlpha: 0 });
  gsap.set(q('[data-how-pill]', s2), { autoAlpha: 0, scale: 0.8 });
  gsap.set(blips.flat(), { opacity: 0.15 });
  gsap.set(sweep, { opacity: 0, rotation: 0, svgOrigin: '100 100' });
  gsap.set([s3.querySelector('[data-how-risk]'), s3.querySelector('[data-how-suggest]'), ...q('.how-buttons', s3)], { autoAlpha: 0, y: SHIFT });
  counts.forEach((c) => setCount(c, 0));

  const appear = (tl: gsap.core.Timeline, s: HTMLElement, at: number | string) => tl
    .to(q('[data-how-photo]', s), { autoAlpha: 1, scale: 1, duration: 1.1, ease: EASE_OUT }, at)
    .to(q('[data-how-ui]', s), { autoAlpha: 1, y: 0, filter: 'blur(0em)', duration: 0.8, ease: EASE_OUT }, '<0.35')
    .to(q('[data-how-text]', s), { autoAlpha: 1, y: 0, duration: 0.7, ease: EASE_OUT }, '<0.15');

  const STAGGER_CARD = 0.18;   // seconds between the three cards' entrances
  const tl = gsap.timeline({ paused: true });

  // 1 · Connect
  appear(tl, s1, 0);
  q('[data-how-account]', s1).forEach((acc, i) => {
    const t = 0.9 + i * 0.7;
    tl.to(acc, { autoAlpha: 1, y: 0, duration: 0.5, ease: EASE_OUT }, t)
      .set(statuses[i], { textContent: 'Connecting' }, t)
      .to(spinners[i], { opacity: 1, rotation: 360, duration: 0.6, ease: 'none' }, t + 0.1)
      .to(spinners[i], { opacity: 0, duration: 0.15 }, t + 0.7)
      .to(checks[i], { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(2.5)' }, t + 0.72)
      .set(statuses[i], { textContent: 'Connected' }, t + 0.72);
  });
  const holdings = counts.find((c) => c.dataset.howCount === '48')!;
  tl.to({ v: 0 }, { v: 48, duration: 1.4, ease: 'power2.out', onUpdate() { setCount(holdings, this.targets()[0].v); } }, 1.0)
    .to(q('[data-how-upload]', s1), { autoAlpha: 1, duration: 0.5 }, 2.4);

  // 2 · Watch (starts one stagger after Connect)
  const W = STAGGER_CARD;
  appear(tl, s2, W);
  tl.to(sweep, { opacity: 1, duration: 0.4 }, W + 0.8)
    .to(q('[data-how-pill]', s2), { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(2)', stagger: 0.12 }, W + 1.0);

  // 3 · Act (one more stagger)
  const A = STAGGER_CARD * 2;
  appear(tl, s3, A);
  const share = counts.find((c) => c.dataset.howCount === '14')!;
  tl.to(s3.querySelector('[data-how-risk]'), { autoAlpha: 1, y: 0, duration: 0.4, ease: 'back.out(2)' }, A + 0.8)
    .to({ v: 0 }, { v: 14, duration: 0.9, ease: 'power2.out', onUpdate() { setCount(share, this.targets()[0].v); } }, A + 0.9)
    .to(s3.querySelector('[data-how-suggest]'), { autoAlpha: 1, y: 0, duration: 0.5, ease: EASE_OUT }, A + 1.2)
    .to({ v: 72 }, { v: 49, duration: 1.0, ease: 'power2.out', onUpdate() { to.textContent = String(Math.round(this.targets()[0].v)); } }, A + 1.4)
    .to(q('.how-buttons', s3), { autoAlpha: 1, y: 0, duration: 0.4, ease: EASE_OUT }, A + 1.4)
    .to(s3.querySelector('[data-how-apply]'), { scale: 0.94, duration: 0.12, ease: 'power2.in' }, A + 2.5)
    .to(s3.querySelector('[data-how-apply]'), { scale: 1, duration: 0.3, ease: 'back.out(3)' }, A + 2.62)
    .set(applyLabel, { textContent: 'Applied ✓' }, A + 2.62);
  void from;

  // Loops: the radar sweep (with blips lighting as it passes), the live dot, the upload arrow.
  let loops: gsap.core.Animation[] = [];
  const startLoops = () => {
    const spin = { a: 0 };
    loops.push(gsap.to(spin, {
      a: 360, duration: 4, ease: 'none', repeat: -1,
      onUpdate: () => {
        gsap.set(sweep, { rotation: spin.a, svgOrigin: '100 100' });
        const lead = LEAD + spin.a;
        blipAngle.forEach((ba, i) => {
          const d = (((lead - ba) % 360) + 360) % 360;          // degrees since the sweep passed this blip
          gsap.set(blips[i], { opacity: d < 8 ? 1 : Math.max(0.25, 1 - d / 300) });
        });
      },
    }));
    loops.push(gsap.to(s2.querySelector('[data-how-live]'), { scale: 1.6, opacity: 0.4, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    loops.push(gsap.to(s1.querySelector('[data-how-arrow]'), { y: -1.5, duration: 0.8, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
  };
  tl.call(startLoops, [], W + 0.8);

  ScrollTrigger.create({ trigger: root.querySelector('.how-steps'), start: 'top 75%', once: true, onEnter: () => tl.play() });
  // Pause the loops while the section is off screen.
  ScrollTrigger.create({
    trigger: root, start: 'top bottom', end: 'bottom top',
    onToggle: (st) => loops.forEach((l) => (st.isActive ? l.resume() : l.pause())),
  });
}
