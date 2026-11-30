// Platform features as ONE pinned section (requested): the blush panel stays while scrolling steps through
// six beats (Risk score ×2 → Early alerts ×2 → AI insights ×2). Each swap: copy blurs out/in (the site's title
// language), the card crossfades with a small rise. The pills follow the group and jump to it on click.
// Only the shown beat's agent cursors run (data-agent-active, read by agent-cursors.ts).
// Below 900px the beats simply stack (CSS), all agents allowed.
import { gsap, ScrollTrigger, reducedMotion } from '../modules/gsap';
import { EASE_OUT, SHIFT } from '../modules/motion';

export function initFeaturesPin() {
  const root = document.querySelector<HTMLElement>('[data-pf-pin]');
  if (!root) return;
  const stack = root.querySelector<HTMLElement>('.pf-stack')!;
  const beats = gsap.utils.toArray<HTMLElement>('[data-pf-beat]', root);
  const pills = gsap.utils.toArray<HTMLButtonElement>('[data-pf-pill]', root);
  const n = beats.length;
  const mq = matchMedia('(max-width: 899px)');
  let current = -1;

  // Keep each card inside the panel on short screens.
  const fit = () => beats.forEach((b) => {
    const slot = b.querySelector<HTMLElement>('[data-pf-card]')!;
    slot.style.scale = '';
    if (mq.matches) return;
    const room = stack.clientHeight - parseFloat(getComputedStyle(stack).fontSize) * 8;   // air for the pills
    const k = Math.min(1, room / slot.offsetHeight);
    if (k < 1) slot.style.scale = String(k);
  });

  const parts = (b: HTMLElement) => ({ copy: b.querySelectorAll<HTMLElement>('[data-pf-copy] > *'), card: b.querySelector<HTMLElement>('[data-pf-card]')! });

  const show = (i: number, instant = false) => {
    if (i === current) return;
    const prev = current;
    current = i;
    beats.forEach((b, k) => { if (k !== i && k !== prev) { b.classList.remove('is-shown'); b.dataset.agentActive = 'false'; } });
    const g = Number(beats[i].dataset.group);
    pills.forEach((p, k) => { p.classList.toggle('is-active', k === g); p.setAttribute('aria-current', String(k === g)); });

    const next = beats[i], nx = parts(next);
    next.classList.add('is-shown');
    next.dataset.agentActive = 'true';
    if (instant || reducedMotion()) {
      if (prev >= 0) { beats[prev].classList.remove('is-shown'); beats[prev].dataset.agentActive = 'false'; }
      gsap.set([...nx.copy, nx.card], { clearProps: 'opacity,filter,transform,visibility' });
      return;
    }
    if (prev >= 0) {
      const old = beats[prev], ox = parts(old);
      old.dataset.agentActive = 'false';
      gsap.killTweensOf([...ox.copy, ox.card]);
      gsap.to(ox.copy, { autoAlpha: 0, filter: 'blur(0.4em)', y: `-${SHIFT}`, duration: 0.35, ease: 'power2.in', stagger: 0.04 });
      gsap.to(ox.card, { autoAlpha: 0, y: `-${SHIFT}`, duration: 0.35, ease: 'power2.in',
        onComplete: () => { if (current !== prev) old.classList.remove('is-shown'); } });
    }
    gsap.killTweensOf([...nx.copy, nx.card]);
    gsap.fromTo(nx.copy, { autoAlpha: 0, filter: 'blur(0.4em)', y: SHIFT },
      { autoAlpha: 1, filter: 'blur(0em)', y: 0, duration: 0.7, ease: EASE_OUT, stagger: 0.06, delay: prev >= 0 ? 0.25 : 0, clearProps: 'filter' });
    gsap.fromTo(nx.card, { autoAlpha: 0, y: SHIFT },
      { autoAlpha: 1, y: 0, duration: 0.7, ease: EASE_OUT, delay: prev >= 0 ? 0.3 : 0 });
  };

  const setup = () => {
    fit();
    if (mq.matches) {   // stacked: everything visible, every stage may run
      beats.forEach((b) => { b.classList.add('is-shown'); b.dataset.agentActive = 'true'; gsap.set([...parts(b).copy, parts(b).card], { clearProps: 'all' }); });
      current = -1;
      return;
    }
    beats.forEach((b) => { b.classList.remove('is-shown'); b.dataset.agentActive = 'false'; });
    current = -1;
    show(0, true);
  };
  setup();

  const st = ScrollTrigger.create({
    trigger: root, start: 'top top', end: 'bottom bottom',
    onUpdate: (s) => { if (!mq.matches) show(Math.min(n - 1, Math.floor(s.progress * n))); },
    onRefresh: fit,
  });

  // Pills jump to the first beat of their group.
  pills.forEach((p, g) => p.addEventListener('click', () => {
    const i = beats.findIndex((b) => Number(b.dataset.group) === g);
    const y = st.start + (st.end - st.start) * ((i + 0.5) / n);
    window.scrollTo({ top: y, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }));

  mq.addEventListener('change', setup);
  addEventListener('resize', fit);
}
