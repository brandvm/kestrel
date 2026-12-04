// Links to a section: #id, or another page's /page#id.
// Some targets aren't plain elements — a step inside a pinned story (platform#early-alerts) or a slide
// (solutions#banks). Those modules register a handler; it scrolls to the right point in their pin.
// On arrival with a hash, and on same-page hash links, the handler runs; otherwise the page scrolls to the
// element (smoothly through Lenis, minus the nav).
import { ScrollTrigger } from './gsap';
import { lenis } from './smooth-scroll';

type Handler = (id: string, instant: boolean) => boolean;   // true = handled
const handlers: Handler[] = [];
export const onHashTarget = (h: Handler) => { handlers.push(h); };

function go(id: string, instant: boolean) {
  if (!id) return;
  if (handlers.some((h) => h(id, instant))) return;
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { immediate: instant, force: true });
  else el.scrollIntoView({ behavior: instant ? 'auto' : 'smooth' });
}

export function initHashLinks() {
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a[href*="#"]') as HTMLAnchorElement | null;
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname.replace(/\/$/, '') !== location.pathname.replace(/\/$/, '') || !url.hash) return;
    e.preventDefault();
    history.pushState(null, '', url.hash);
    go(decodeURIComponent(url.hash.slice(1)), false);
  });
  addEventListener('popstate', () => go(decodeURIComponent(location.hash.slice(1)), true));
  // Arriving with a hash: wait until pins are measured (fonts, images), then jump once.
  if (location.hash) {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    const id = decodeURIComponent(location.hash.slice(1));
    // Twice: late images or fonts can still move a pin after the first jump.
    const run = () => { ScrollTrigger.refresh(); requestAnimationFrame(() => go(id, true)); setTimeout(() => { ScrollTrigger.refresh(); go(id, true); }, 700); };
    if (document.readyState === 'complete') setTimeout(run, 50);
    else addEventListener('load', () => setTimeout(run, 50), { once: true });
  }
}
