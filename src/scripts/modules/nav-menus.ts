// Nav mega menus (Figma 63:8281 Platform, 63:8364 Solutions).
// Opens on hover (with a short close delay so the pointer can travel to the panel) or on click/Enter for touch
// and keyboard; Escape, an outside click or scrolling the nav away closes it. One menu open at a time.
export function initNavMenus() {
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  if (!nav || nav.dataset.menusReady) return;
  nav.dataset.menusReady = '1';
  // Bring the closed menus into the page (and start their images) on first intent, before any can open.
  const warm = () => nav.classList.add('is-warm');
  ['pointerenter', 'focusin', 'touchstart'].forEach((ev) => nav.addEventListener(ev, warm, { once: true, passive: true }));
  const triggers = [...nav.querySelectorAll<HTMLButtonElement>('[data-menu-trigger]')];
  const panel = (key: string) => nav.querySelector<HTMLElement>(`[data-menu="${key}"]`);
  let open: string | null = null;
  let closeTimer = 0;
  let openedAt = 0;
  const hover = matchMedia('(hover: hover)').matches;

  const set = (key: string | null) => {
    clearTimeout(closeTimer);
    if (key === open) return;
    if (open) {
      const p = panel(open)!;
      p.classList.remove('is-open');
      p.querySelector<HTMLVideoElement>('[data-menu-video]')?.pause();
      const was = open;
      setTimeout(() => { if (open !== was) p.hidden = true; }, 260);
    }
    triggers.forEach((t) => t.setAttribute('aria-expanded', String(t.dataset.menuTrigger === key)));
    open = key;
    if (key) {
      const p = panel(key)!;
      p.hidden = false;
      requestAnimationFrame(() => p.classList.add('is-open'));
      const video = p.querySelector<HTMLVideoElement>('[data-menu-video]');
      if (video && !matchMedia('(prefers-reduced-motion: reduce)').matches) { video.currentTime = 0; video.play().catch(() => {}); }   // once per opening
      nav.classList.remove('is-hidden');
    }
    nav.classList.toggle('is-menu-open', !!key);
  };
  const closeSoon = () => { clearTimeout(closeTimer); closeTimer = window.setTimeout(() => set(null), 180); };

  triggers.forEach((t) => {
    const key = t.dataset.menuTrigger!;
    // A click right after hover-open must not toggle it shut again.
    t.addEventListener('click', () => set(open === key && performance.now() - openedAt > 400 ? null : key));
    if (hover) {
      t.addEventListener('pointerenter', () => { if (open !== key) openedAt = performance.now(); set(key); });
      t.addEventListener('pointerleave', closeSoon);
    }
  });
  nav.querySelectorAll<HTMLElement>('[data-menu]').forEach((p) => {
    if (hover) {
      p.addEventListener('pointerenter', () => clearTimeout(closeTimer));
      p.addEventListener('pointerleave', closeSoon);
    }
    p.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) set(null); });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) {
      const t = triggers.find((x) => x.dataset.menuTrigger === open);
      set(null); t?.focus();
    }
  });
  document.addEventListener('pointerdown', (e) => { if (open && !nav.contains(e.target as Node)) set(null); });
  // Scrolling the page closes it (the nav may hide on scroll).
  let y0 = scrollY;
  addEventListener('scroll', () => { if (open && Math.abs(scrollY - y0) > 40) set(null); if (!open) y0 = scrollY; }, { passive: true });
  // Keyboard: leaving the nav entirely closes the menu.
  nav.addEventListener('focusout', (e) => { if (open && !nav.contains(e.relatedTarget as Node)) set(null); });
}
