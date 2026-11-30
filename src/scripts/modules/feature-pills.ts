// Osmo Supply "Expanding Feature Pills" — locked accordion of pills, each synced by index to a visual.
// Root: [data-feature-pills-init]. Close with the × button or Escape.
import { gsap, ScrollTrigger } from './gsap';
import { EASE_IN_OUT } from './motion';

export function initFeaturePills() {
  const wraps = document.querySelectorAll<HTMLElement>('[data-feature-pills-init]');
  if (!wraps.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  wraps.forEach((wrap, wrapIdx) => {
    const items = Array.from(wrap.querySelectorAll<HTMLElement>('[data-feature-pills-item]'));
    const visuals = Array.from(wrap.querySelectorAll<HTMLElement>('[data-feature-pills-visual]'));
    const cover = wrap.querySelector<HTMLElement>('[data-feature-pills-cover]');
    const closeBtn = wrap.querySelector<HTMLButtonElement>('[data-feature-pills-close]');
    if (!items.length) return;
    if (visuals.length && visuals.length !== items.length) console.warn(`[feature-pills] items/visuals mismatch in #${wrapIdx}`);

    const uid = `feature-pills-${wrapIdx}`;
    const ease = EASE_IN_OUT; // site motion vocabulary (Osmo default was back.out(2))
    const duration = 0.5;
    const expandedW = () => getComputedStyle(wrap).getPropertyValue('--content-item-expanded').trim() || '';
    const activeIndex = () => { const a = items.find((it) => it.dataset.active === 'true'); return a ? Number(a.dataset.featurePillsIndex) : null; };

    const setWrapActive = (on: boolean) => {
      wrap.setAttribute('data-feature-pills-active', String(on));
      closeBtn?.setAttribute('aria-hidden', String(!on));
      if (cover) { cover.setAttribute('data-active', String(!on)); cover.setAttribute('aria-hidden', String(on)); }
    };
    const setVisual = (idx: number | null) => visuals.forEach((v, i) => {
      v.setAttribute('data-active', String(idx === i)); v.setAttribute('aria-hidden', String(idx !== i));
    });
    const setA11y = (item: HTMLElement, open: boolean) => {
      item.querySelector('[data-feature-pills-button]')?.setAttribute('aria-expanded', String(open));
      item.querySelector('[data-feature-pills-content]')?.setAttribute('aria-hidden', String(!open));
    };
    const buttonH = (item: HTMLElement) => Math.ceil(item.querySelector('[data-feature-pills-button]')?.getBoundingClientRect().height ?? 0);
    const innerH = (item: HTMLElement, w: string) => {
      const inner = item.querySelector<HTMLElement>('[data-feature-pills-inner]');
      if (!inner) return 0;
      const mask = item.querySelector<HTMLElement>('.feature-pills__item-mask');
      const prevO = mask?.style.overflow ?? '';
      if (mask) mask.style.overflow = 'visible';
      const prevW = inner.style.maxWidth;
      if (w) inner.style.maxWidth = w;
      const h = Math.ceil(inner.getBoundingClientRect().height);
      inner.style.maxWidth = prevW;
      if (mask) mask.style.overflow = prevO;
      return h;
    };
    const collapsedW = new Map<HTMLElement, number>();
    const captureWidths = () => items.forEach((it) => {
      const prev = it.style.width; it.style.width = '';
      collapsedW.set(it, Math.ceil(it.getBoundingClientRect().width)); it.style.width = prev;
    });
    const animateBox = (el: HTMLElement, vars: { height: number; width: number | string }) => {
      gsap.killTweensOf(el);
      if (reduce) { el.style.height = `${vars.height}px`; el.style.width = typeof vars.width === 'number' ? `${vars.width}px` : vars.width; return; }
      gsap.to(el, { ...vars, duration, ease, overwrite: true });
    };
    const openItem = (item: HTMLElement) => {
      const w = expandedW();
      const h = Math.max(buttonH(item), innerH(item, w));
      item.dataset.active = 'true'; setA11y(item, true); setWrapActive(true);
      animateBox(item, { height: h, width: w || `${collapsedW.get(item) ?? Math.ceil(item.getBoundingClientRect().width)}px` });
    };
    const closeItem = (item: HTMLElement) => {
      item.dataset.active = 'false'; setA11y(item, false);
      animateBox(item, { height: buttonH(item), width: collapsedW.get(item) ?? Math.ceil(item.getBoundingClientRect().width) });
    };
    const switchTo = (i: number) => {
      const cur = activeIndex();
      if (cur === i || !items[i]) return;
      if (cur !== null) closeItem(items[cur]);
      openItem(items[i]); setVisual(i);
    };
    const closeAll = () => {
      const cur = activeIndex();
      if (cur === null) return;
      closeItem(items[cur]); setVisual(null); setWrapActive(false);
    };

    items.forEach((item, i) => {
      item.dataset.featurePillsIndex = String(i);
      if (!item.dataset.active) item.dataset.active = 'false';
      const btn = item.querySelector<HTMLButtonElement>('[data-feature-pills-button]');
      const content = item.querySelector<HTMLElement>('[data-feature-pills-content]');
      if (btn) { btn.type = 'button'; btn.id ||= `${uid}-trigger-${i}`; btn.addEventListener('click', () => switchTo(i)); }
      if (btn && content) {
        content.id ||= `${uid}-panel-${i}`;
        btn.setAttribute('aria-controls', content.id);
        content.setAttribute('role', 'region'); content.setAttribute('aria-labelledby', btn.id);
      }
      item.style.height = `${buttonH(item)}px`;
    });
    visuals.forEach((v, i) => v.setAttribute('data-feature-pills-index', String(i)));
    if (closeBtn) { closeBtn.type = 'button'; closeBtn.addEventListener('click', closeAll); }
    wrap.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });

    setWrapActive(false); setVisual(null); captureWidths();

    // data-feature-pills-autoopen: open the first pill once, when the module scrolls into view
    // (skipped if the visitor already opened one).
    if (wrap.hasAttribute('data-feature-pills-autoopen')) {
      ScrollTrigger.create({
        trigger: wrap, start: 'top 60%', once: true,
        onEnter: () => { if (activeIndex() === null) switchTo(0); },
      });
    }

    // data-feature-pills-scroll (requested): the box pins in the middle of the viewport and the tabs
    // step through on scroll, one pill per ~60% of a screen. Clicking a pill still works.
    const track = wrap.closest<HTMLElement>('[data-feature-pills-track]');
    if (wrap.hasAttribute('data-feature-pills-scroll') && track) {
      let last = -1;
      ScrollTrigger.create({
        trigger: track, start: () => `top+=${0} ${innerHeight / 2 - wrap.offsetHeight / 2}px`, end: () => `bottom ${innerHeight / 2 + wrap.offsetHeight / 2}px`,
        invalidateOnRefresh: true,
        onUpdate: (st) => {
          const i = Math.round(st.progress * (items.length - 1));   // last tab lands as the box releases
          if (i !== last) { last = i; switchTo(i); }
        },
      });
    }

    let t: number | undefined;
    addEventListener('resize', () => {
      clearTimeout(t);
      t = window.setTimeout(() => {
        const cur = activeIndex();
        items.forEach((it) => { if (it.dataset.active !== 'true') it.style.width = ''; });
        captureWidths();
        if (cur !== null) {
          const it = items[cur], w = expandedW();
          gsap.set(it, { height: Math.max(buttonH(it), innerH(it, w)), width: w || `${Math.ceil(it.getBoundingClientRect().width)}px` });
        } else items.forEach((it) => { it.style.height = `${buttonH(it)}px`; });
      }, 200);
    }, { passive: true });
  });
}
