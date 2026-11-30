// Osmo Supply "Arc Scroll Transition" — a curved edge that covers (or reveals) a section on scroll.
// Wrapper: <div data-arc-scroll-transition data-mode="cover|reveal" data-curve="12"> inside a relative, clipped section.
import { gsap, ScrollTrigger } from './gsap';

type Mode = 'cover' | 'reveal';
interface Instance { wrapper: HTMLElement; shape: SVGSVGElement; path: SVGPathElement; section: HTMLElement; mode: Mode; depth: number; tween?: gsap.core.Tween }

const defaultScrollStart = { cover: 'bottom bottom', reveal: 'top bottom' };
const defaultScrollEnd = { cover: 'bottom top', reveal: 'top top' };
const defaultScrub = 0.3;
const defaultCurve = 12;
const viewBox = 100;
const NS = 'http://www.w3.org/2000/svg';
const round = (v: number) => Math.round(v * 100) / 100;

export function initArcTransition() {
  const wrappers = document.querySelectorAll<HTMLElement>('[data-arc-scroll-transition]');
  if (!wrappers.length) return;
  const instances: Instance[] = [];

  const getMode = (w: HTMLElement): Mode => (w.dataset.mode === 'reveal' ? 'reveal' : 'cover');
  const getCurve = (w: HTMLElement) => { const v = parseFloat(w.dataset.curve ?? ''); return Number.isFinite(v) ? v : defaultCurve; };

  function measure(i: Instance) {
    const r = i.section.getBoundingClientRect();
    i.depth = getCurve(i.wrapper) * (r.height ? r.width / r.height : 1);
  }

  function draw(i: Instance, progress: number) {
    const fill = i.mode === 'cover' ? progress : 1 - progress;
    const curve = i.depth * Math.sin(fill * Math.PI);
    if (i.mode === 'cover') {
      const edge = round(viewBox - viewBox * fill);
      const control = round(edge - curve * 2);
      i.path.setAttribute('d', `M0 ${viewBox} L0 ${edge} Q${viewBox / 2} ${control} ${viewBox} ${edge} L${viewBox} ${viewBox} Z`);
      return;
    }
    const edge = round(viewBox * fill);
    const control = round(edge + curve * 2);
    i.path.setAttribute('d', `M0 0 L0 ${edge} Q${viewBox / 2} ${control} ${viewBox} ${edge} L${viewBox} 0 Z`);
  }

  function setup(wrapper: HTMLElement): Instance {
    const shape = document.createElementNS(NS, 'svg');
    shape.setAttribute('data-arc-scroll-shape', '');
    shape.setAttribute('viewBox', `0 0 ${viewBox} ${viewBox}`);
    shape.setAttribute('preserveAspectRatio', 'none');
    shape.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('data-arc-scroll-path', '');
    shape.appendChild(path);
    wrapper.appendChild(shape);
    const mode = getMode(wrapper);
    const inst: Instance = { wrapper, shape, path, mode, depth: 0, section: wrapper.closest('section') ?? wrapper.parentElement! };
    measure(inst);
    draw(inst, 0);
    const state = { progress: 0 };
    inst.tween = gsap.to(state, {
      progress: 1, ease: 'none',
      onUpdate: () => draw(inst, state.progress),
      scrollTrigger: {
        trigger: inst.section,
        start: wrapper.dataset.scrollStart || defaultScrollStart[mode],
        end: wrapper.dataset.scrollEnd || defaultScrollEnd[mode],
        scrub: defaultScrub, invalidateOnRefresh: true,
        onRefresh: () => measure(inst),
      },
    });
    return inst;
  }

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    wrappers.forEach((w) => instances.push(setup(w)));
    ScrollTrigger.refresh();
    return () => {
      instances.forEach((i) => { i.tween?.scrollTrigger?.kill(); i.tween?.kill(); i.shape.remove(); });
      instances.length = 0;
    };
  });
}
