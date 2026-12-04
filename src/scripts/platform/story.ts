// Platform story (ported from the user's prototype artifact, "STORY"). Plays inside the hero's sticky
// window after hero-pin.ts has slid the app fully into view:
//   1) flight (first PA of the story): the hero block recedes, the window turns white and the app's own
//      Risk scores list flies out to become the first feature card;
//   2) six steps, each a card on a textured backing that slides right ↔ left, with a caption, a chip
//      and a live loop on the visible card; tabs at the bottom follow the group and jump on click.
// Scroll engine: one ScrollTrigger scrubbed by the (Lenis-smoothed) scroll, snapping directionally to each
// step's resting frame, so one gesture moves one step. No wheel hijacking.
// 900px and up only (below that, PlatformStory's stack variant shows the steps simply).
import { onHashTarget } from '../modules/hash-links';
import { gsap, ScrollTrigger, reducedMotion } from '../modules/gsap';
import { lenis } from '../modules/smooth-scroll';

const SIDE = ['R', 'L', 'R', 'L', 'R', 'L'] as const;    // backing side per step
const BX = { R: 702, L: 148 }, CX = { R: 148, L: 913 }, BY = 180, CARD0 = { x: 55, y: 87 };
const PA = 0.13;      // share of the story spent on the flight
const REST = 0.4;     // resting frame within a step
const STEPS_VH = 8;   // story length in viewport heights (the artifact's)
const PANEL = [251, 246, 244];
const FLY_W0 = 336;   // the app list's width (24em) in the fly's 14px units

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeO = (t: number) => 1 - Math.pow(1 - t, 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ph = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
/** Visibility of step i at story position u (0…6). */
const vis = (u: number, i: number) => (i === 0 ? 1 : clamp((u - (i - 0.22)) / 0.16)) * (i === 5 ? 1 : 1 - clamp((u - (i + 1 - 0.36)) / 0.12));
const restP = (k: number) => (k < 0 ? 0 : PA + ((k + REST) / 6) * (1 - PA));

export function initStory() {
  const root = document.querySelector<HTMLElement>('[data-hero-pin]');
  const layer = root?.querySelector<HTMLElement>('[data-story]');
  if (!root || !layer || layer.dataset.ready) return;
  layer.dataset.ready = '1';

  const q = <T extends Element = HTMLElement>(s: string, el: ParentNode = layer) => el.querySelector<T & HTMLElement>(s)!;
  const inner = q('[data-hero-inner]', root);
  const list = q('.pf-list', root);
  const srcPane = q('#pf-L-risk', root);
  const white = q('[data-white]'), st2 = q('[data-st2]'), back = q('[data-back]'), fly = q('[data-fly]');
  const cards = [...back.querySelectorAll<HTMLElement>('.fc')];
  const chips = [...back.querySelectorAll<HTMLElement>('.chipf')];
  const texs = [...back.querySelectorAll<HTMLElement>('.ps-tex')];
  const caps = [...layer.querySelectorAll<HTMLElement>('[data-cap]')];
  const tabsBar = q('[data-story-tabs]');
  const tabs = [...tabsBar.querySelectorAll<HTMLButtonElement>('button')];
  const cardEl = (i: number) => (i === 0 ? fly : back.querySelector<HTMLElement>(`.fc[data-i="${i}"]`)!);

  let Ls = 1, ox = 0, oy = 0;
  let src: { x: number; y: number; w: number; h: number } | null = null;
  let storyOn = false, jumpO = 1, liveK = -1, shownK = -1, liveT0 = 0, busy = false;
  let st: ScrollTrigger | null = null;

  const travel = () => parseFloat(root.style.getPropertyValue('--pin-travel')) || 0;
  // The story ends on the last step's resting frame, so the gesture after it leaves the pin right away.
  const P_END = restP(5);
  const storyLen = () => STEPS_VH * innerHeight * P_END;

  function layout() {
    // Only the part of the window that fits on screen counts, so nothing (tabs included) is cut off below.
    const full = layer.clientHeight, W = layer.clientWidth, H = Math.min(full, innerHeight - 20);
    layer.style.setProperty('--tabs-off', `${full - H}px`);
    Ls = Math.min(W / 1420, H / 1060); ox = (W - 1420 * Ls) / 2; oy = (H - 1060 * Ls) / 2;
    st2.style.transform = `translate(${ox}px, ${oy}px) scale(${Ls})`;
  }
  /** The list panel's box in design space (measured with the hero block at rest). */
  function measure() {
    inner.style.scale = ''; inner.style.translate = '';
    const lr = layer.getBoundingClientRect(), r = list.getBoundingClientRect();
    if (r.width > 0) src = { x: (r.left - lr.left - ox) / Ls, y: (r.top - lr.top - oy) / Ls, w: r.width / Ls, h: r.height / Ls };
  }
  function cloneList() {
    fly.innerHTML = srcPane.innerHTML;
    fly.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    fly.querySelectorAll('button').forEach((b) => { b.removeAttribute('data-hold'); b.removeAttribute('data-filter'); b.tabIndex = -1; });
    fly.querySelectorAll('.card').forEach((c, k) => c.classList.toggle('xtra', k >= 4));
  }

  function enter() {
    storyOn = true; layer.style.visibility = 'visible';
    root.dispatchEvent(new CustomEvent('pf:story-start'));   // hero-demo stops and resets to Risk scores
    measure(); cloneList();
  }
  function leave() {
    storyOn = false; liveK = -1;
    inner.style.opacity = ''; inner.style.pointerEvents = ''; inner.style.scale = ''; inner.style.translate = '';
    list.style.visibility = ''; layer.style.visibility = 'hidden';
    root.dispatchEvent(new CustomEvent('pf:story-end'));     // hero-demo restarts
  }

  function update(p: number) {
    layout();
    const reduce = reducedMotion();
    if (p <= 0.0005) { if (storyOn) leave(); measure(); return; }
    if (!storyOn) enter();
    if (!src) measure(); if (!src) return;

    let e = reduce ? 1 : ease(clamp(p / PA));
    let u = clamp((p - PA) / (1 - PA)) * 6;
    // Reduced motion: no flight, steps switch as static frames.
    const sk = Math.min(5, Math.floor(u));
    const V = reduce ? (_u: number, i: number) => (i === sk ? 1 : 0) : vis;
    if (reduce) u = sk + REST;

    // 1) the hero block recedes, the window turns white
    inner.style.opacity = String(1 - clamp(e * 1.4));
    inner.style.pointerEvents = e > 0.5 ? 'none' : '';
    inner.style.transformOrigin = '50% 30%';
    inner.style.translate = `0 ${-40 * e}px`; inner.style.scale = String(1 - 0.06 * e);
    white.style.opacity = String(clamp(e * 1.2));
    list.style.visibility = 'hidden';

    // 2) the backing slides between right and left as the steps alternate; texture per group
    const sidePos = (i: number) => BX[SIDE[clamp(i, 0, 5)]];
    const k = Math.floor(clamp(u, 0, 5.999)), f = u - k;
    const tr = reduce ? 0 : ease(clamp((f - 0.66) / 0.34));
    const bx = k < 5 ? lerp(sidePos(k), sidePos(k + 1), tr) : sidePos(5);
    const bIn = ease(clamp((e - 0.35) / 0.65));
    back.style.opacity = String(bIn * jumpO);
    back.style.transform = `translate(${bx}px, ${BY + (1 - bIn) * 40}px) scale(${0.94 + 0.06 * bIn})`;
    const texOp: Record<string, number> = reduce
      ? { gold: +(k < 2), pink: +(k >= 2 && k < 4), rose: +(k >= 4) }
      : { gold: 1 - clamp((u - 1.66) / 0.34), pink: Math.min(clamp((u - 1.66) / 0.34), 1 - clamp((u - 3.66) / 0.34)), rose: clamp((u - 3.66) / 0.34) };
    texs.forEach((im) => (im.style.opacity = String(texOp[im.dataset.t!])));

    // 3) the list panel flies out: widens, rounds, turns white, drops its icon and last two rows
    const s0 = src.w / FLY_W0;
    fly.style.setProperty('--e', e.toFixed(4));
    fly.style.width = `${lerp(FLY_W0, 460, e)}px`;
    fly.style.minHeight = `${lerp(src.h / s0, 466, e)}px`;
    fly.style.padding = `${lerp(24, 33, e)}px ${lerp(22.4, 31, e)}px ${lerp(19.2, 26, e)}px`;
    fly.style.borderRadius = `${lerp(12, 26, e)}px`;
    fly.style.background = `rgb(${PANEL.map((c) => Math.round(lerp(c, 255, e))).join(',')})`;
    fly.style.boxShadow = `0 ${8 + 16 * e}px ${24 + 36 * e}px rgba(69,39,36,${0.04 + 0.08 * e})`;
    const pic = fly.querySelector<HTMLElement>('.pic');
    if (pic) { pic.style.opacity = String(1 - clamp(e / 0.4)); pic.style.height = `${20.8 * (1 - clamp(e / 0.6))}px`; pic.style.marginBottom = `${-15 * clamp(e / 0.6)}px`; }
    fly.querySelectorAll<HTMLElement>('.xtra').forEach((x) => {
      x.style.opacity = String(1 - clamp(e / 0.45));
      x.style.maxHeight = `${90 * (1 - clamp(e / 0.7))}px`;
      x.style.marginTop = `${-9 * clamp(e / 0.7)}px`;
      const gone = e > 0.69;
      x.style.paddingTop = x.style.paddingBottom = gone ? '0' : ''; x.style.borderWidth = gone ? '0' : '';
    });
    const landed = e >= 0.999;
    const tx = (landed ? bx : BX.R) + CARD0.x, ty = BY + CARD0.y;
    const op0 = landed ? V(u, 0) : 1;
    fly.style.transform = `translate(${lerp(src.x, tx, e)}px, ${lerp(src.y, ty, e) + (landed ? (1 - op0) * 14 : 0)}px) scale(${lerp(s0, 1, e)})`;
    fly.style.opacity = String(op0 * jumpO);

    // 4) cards and chips on the backing
    cards.forEach((c) => {
      const i = +c.dataset.i!, op = landed ? V(u, i) : 0;
      c.style.opacity = String(op); c.style.transform = `translateY(${(1 - op) * 14}px) scale(${0.985 + 0.015 * op})`;
    });
    chips.forEach((ch) => {
      const i = +ch.dataset.i!, op = landed ? (reduce ? V(u, i) : Math.min(V(u, i), clamp((u - i - 0.1) / 0.15))) : 0;
      ch.style.opacity = String(op); ch.style.transform = `translateY(${(1 - op) * 8}px)`;
    });
    let ak = -1; if (landed) for (let i = 0; i < 6; i++) if (V(u, i) > 0) ak = i;
    liveK = reduce ? -1 : ak;

    // 5) captions and tabs
    caps.forEach((c, i) => {
      let op = V(u, i); if (i === 0) op *= clamp((e - 0.7) / 0.3);
      c.style.opacity = String(op * jumpO);
      c.style.left = `${CX[SIDE[i]]}px`; c.style.top = `${530 - c.offsetHeight / 2}px`;
      c.style.transform = `translateY(${(1 - op) * 16}px)`;
      c.setAttribute('aria-hidden', String(op < 0.5));
    });
    const tOp = clamp((e - 0.6) / 0.4);
    tabsBar.style.opacity = String(tOp); tabsBar.style.pointerEvents = tOp > 0.6 ? 'auto' : 'none';
    const act = Math.min(2, Math.floor(u / 2));
    tabs.forEach((t, i) => { t.classList.toggle('on', i === act); t.setAttribute('aria-selected', String(i === act)); });
  }

  // ---------- live loops: the visible card plays its own short demo ----------
  const setO = (el: HTMLElement | null, o: number, dy = 6) => { if (!el) return; el.style.opacity = String(o); el.style.transform = `translateY(${(1 - o) * dy}px)`; };
  const all = (el: HTMLElement, s: string) => [...el.querySelectorAll<HTMLElement>(s)];
  const LIVE: ((t: number, el: HTMLElement) => void)[] = [
    // 0 · Risk scores: the selection walks down the list
    (t, el) => {
      const rows = all(el, '.card:not(.xtra)'); const n = Math.floor((t % 6.4) / 1.6) % rows.length;
      rows.forEach((r, i) => {
        r.classList.toggle('sel', i === n);
        const b = r.querySelector<HTMLElement>('.track i'), v = +(r.querySelector('.val')?.textContent || 0);
        if (b) b.style.width = `${i === n ? v * easeO(ph(t % 1.6, 0, 0.7)) : v}%`;
      });
    },
    // 1 · Tesla detail: the score builds up, then stays live
    (t, el) => {
      const g = q('.gar', el), big = q('.big', el);
      const intro = easeO(ph(t, 0.1, 1.3)), live = t > 1.3 ? Math.round(Math.sin((t - 1.3) * 1.4) * 1.2) : 0;
      const sc = Math.round(72 * intro) + live;
      big.textContent = String(sc); g.style.strokeDashoffset = String(100 - sc);
      all(el, '.fac .gro').forEach((b, i) => { const v = +b.dataset.w!; b.style.width = `${v * easeO(ph(t, 0.3 + i * 0.15, 1.2 + i * 0.15)) + (t > 1.8 ? Math.sin(t * 1.1 + i * 1.7) * 2.5 : 0)}%`; });
    },
    // 2 · Alerts: the volatility line crosses the threshold, the alert pops in
    (t, el) => {
      const P = 5.6, tt = t % P, out = 1 - ph(tt, P - 0.5, P);
      const line = q('.drw', el), area = q('.area', el), pulse = q('.pulse', el), mk = q('.mark', el);
      line.style.strokeDashoffset = String(100 - 100 * easeO(ph(tt, 0.1, 1.9))); line.style.opacity = String(out);
      area.style.opacity = String(ph(tt, 0.4, 1.9) * out);
      mk.style.opacity = String(ph(tt, 1.15, 1.35) * out);
      const pr = (((tt - 1.2) % 1.4) + 1.4) % 1.4 / 1.4;
      pulse.setAttribute('r', String(5 + pr * 13)); pulse.style.opacity = String(tt > 1.2 ? (1 - pr) * 0.9 * out : 0);
      setO(q('.toast', el), easeO(ph(tt, 1.3, 1.75)) * out, -10);
      all(el, '.rowc').forEach((r, i) => setO(r, easeO(ph(tt, 2.1 + i * 0.3, 2.5 + i * 0.3)) * out));
    },
    // 3 · Alert detail: facts and the activity log fill in, Acknowledged pops
    (t, el) => {
      const P = 6, tt = t % P, out = 1 - ph(tt, P - 0.5, P);
      all(el, '.facts .r').forEach((r, i) => setO(r, easeO(ph(tt, 0.15 + i * 0.22, 0.55 + i * 0.22)) * out));
      const ab = q('.btn.acked', el), pop = ph(tt, 1.2, 1.5);
      ab.style.transform = `scale(${1 + Math.sin(pop * Math.PI) * 0.08})`; ab.style.opacity = String(0.35 + 0.65 * Math.min(pop, out));
      all(el, '.chartbox.log .row').forEach((r, i) => setO(r, easeO(ph(tt, 1.8 + i * 0.5, 2.2 + i * 0.5)) * out));
    },
    // 4 · AI insights: the question, then the answer types itself
    (t, el) => {
      const P = 8, tt = t % P, out = 1 - ph(tt, P - 0.5, P);
      setO(q('.q', el), easeO(ph(tt, 0.1, 0.45)) * out);
      const ws = all(el, '.ans .w'), nW = ws.length * ph(tt, 0.9, 3.8);
      ws.forEach((w, i) => (w.style.opacity = String(clamp(nW - i) * out)));
      all(el, '.chips .chip').forEach((c, i) => setO(c, easeO(ph(tt, 4 + i * 0.25, 4.4 + i * 0.25)) * out));
    },
    // 5 · What changed: rows land, the suggestion appears, bars show the effect of the trim
    (t, el) => {
      const P = 7, tt = t % P, out = 1 - ph(tt, P - 0.5, P);
      all(el, '.changes .r').forEach((r, i) => setO(r, easeO(ph(tt, 0.15 + i * 0.2, 0.55 + i * 0.2)) * out));
      setO(q('.sug', el), easeO(ph(tt, 1, 1.4)) * out);
      all(el, '.chartbox.bars .gro').forEach((b, i) => (b.style.width = `${+b.dataset.w! * easeO(ph(tt, 1.6 + i * 0.35, 2.5 + i * 0.35)) * out}%`));
      const rv = q('.sug .btn', el), pl = ph(tt, 3, 3.4); rv.style.transform = `scale(${1 + Math.sin(pl * Math.PI) * 0.08})`;
    },
  ];
  const liveTick = () => {
    if (!storyOn || liveK < 0 || document.hidden) { shownK = -1; return; }
    const now = performance.now();
    if (liveK !== shownK) { shownK = liveK; liveT0 = now; }
    LIVE[liveK](((now - liveT0) / 1000) * 1.6, cardEl(liveK));
  };

  // ---------- tabs jump: fade out, jump, fade back in ----------
  const yOf = (k: number) => (st ? st.start + (restP(k) / P_END) * (st.end - st.start) : 0);
  const scrollNow = (y: number) => { if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y); ScrollTrigger.update(); };
  function jumpTo(k: number) {
    if (!st || busy) return;
    const y = yOf(k);
    if (Math.abs(scrollY - y) < 4) return;
    if (reducedMotion()) { scrollNow(y); return; }
    busy = true;
    const o = { v: jumpO };
    gsap.to(o, {
      v: 0, duration: 0.2, ease: 'power2.inOut', onUpdate: () => { jumpO = o.v; update(st!.progress * P_END); },
      onComplete: () => {
        scrollNow(y);
        gsap.to(o, { v: 1, duration: 0.32, ease: 'power2.inOut', onUpdate: () => { jumpO = o.v; update(st!.progress * P_END); }, onComplete: () => { busy = false; } });
      },
    });
  }
  tabs.forEach((t) => t.addEventListener('click', () => jumpTo(2 * +t.dataset.k!)));
  // Nav links to a feature (platform#risk-score …): its step in the pinned story; stacked steps on phones.
  const STEP_OF: Record<string, number> = { 'risk-score': 0, 'early-alerts': 2, 'ai-insights': 4 };
  onHashTarget((id, instant) => {
    const k = STEP_OF[id];
    if (k === undefined) return false;
    if (st) { if (instant) scrollNow(yOf(k)); else if (lenis) lenis.scrollTo(yOf(k), { duration: 1.2, force: true }); else window.scrollTo({ top: yOf(k), behavior: 'smooth' }); return true; }
    const step = document.querySelectorAll<HTMLElement>('.ps-step')[k];
    if (!step) return false;
    if (lenis) lenis.scrollTo(step, { offset: -80, immediate: instant, force: true }); else step.scrollIntoView();
    return true;
  });

  // ---------- scroll engine (900px and up) ----------
  const mm = gsap.matchMedia();
  mm.add({ wide: '(min-width: 900px)', reduce: '(prefers-reduced-motion: reduce)' }, (ctx) => {
    const { wide, reduce } = ctx.conditions as { wide: boolean; reduce: boolean };
    if (!wide) { root.style.setProperty('--story-len', '0px'); return; }
    const setLen = () => root.style.setProperty('--story-len', `${storyLen()}px`);
    setLen();
    const points = [-1, 0, 1, 2, 3, 4, 5].map((k) => restP(k) / P_END);
    st = ScrollTrigger.create({
      trigger: root,
      start: () => `top+=${travel()} top`,
      end: () => `+=${storyLen()}`,
      invalidateOnRefresh: true,
      onRefreshInit: setLen,
      onUpdate: (self) => update(self.progress * P_END),
      onRefresh: (self) => { src = null; update(self.progress * P_END); },
      snap: reduce ? undefined : { snapTo: points, directional: true, inertia: false, delay: 0.06, duration: { min: 0.5, max: 0.7 }, ease: 'power2.inOut' },
    });
    if (!reduce) gsap.ticker.add(liveTick);
    const onResize = () => { src = null; };
    addEventListener('resize', onResize);
    return () => {
      gsap.ticker.remove(liveTick); removeEventListener('resize', onResize);
      st?.kill(); st = null;
      if (storyOn) leave();
      root.style.setProperty('--story-len', '0px');
    };
  });
}
