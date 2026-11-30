// Osmo Supply "3D Perspective Hover" — elements with [data-3d-hover-target] tilt toward the pointer;
// [data-3d-hover-inner="layer-n"] children sit on separate depth planes. Fine pointers only, off for reduced motion.
import { gsap } from './gsap';
import { EASE_OUT } from './motion';

const DEFAULT_MAX_DEG = 20;
const EASE = EASE_OUT;
const DURATION = 0.5;

export function initPerspectiveHover() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const nodes = document.querySelectorAll<HTMLElement>('[data-3d-hover-target]');
  if (!nodes.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const targets = Array.from(nodes).map((el) => {
    const m = parseFloat(el.getAttribute('data-max-rotate') ?? '');
    return {
      el, maxRotate: Number.isFinite(m) ? m : DEFAULT_MAX_DEG, rect: el.getBoundingClientRect(),
      proxy: { rx: 0, ry: 0 },
      setRotationX: gsap.quickSetter(el, 'rotationX', 'deg'),
      setRotationY: gsap.quickSetter(el, 'rotationY', 'deg'),
    };
  });

  let mouseX = innerWidth / 2, mouseY = innerHeight / 2, scheduled = false;
  const measureAll = () => { for (const t of targets) t.rect = t.el.getBoundingClientRect(); };
  function updateAll() {
    scheduled = false;
    for (const t of targets) {
      const { rect, maxRotate, proxy } = t;
      const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
      const nx = Math.max(-1, Math.min(1, (mouseX - cx) / (rect.width / 2 || 1)));
      const ny = Math.max(-1, Math.min(1, (mouseY - cy) / (rect.height / 2 || 1)));
      gsap.to(proxy, {
        rx: -ny * maxRotate, ry: nx * maxRotate, duration: DURATION, ease: EASE, overwrite: true,
        onUpdate: () => { t.setRotationX(proxy.rx); t.setRotationY(proxy.ry); },
      });
    }
  }
  document.addEventListener('pointermove', (e) => {
    mouseX = e.clientX; mouseY = e.clientY;
    if (!scheduled) { scheduled = true; requestAnimationFrame(updateAll); }
  }, { passive: true });
  addEventListener('resize', () => requestAnimationFrame(measureAll), { passive: true });
  addEventListener('scroll', () => requestAnimationFrame(measureAll), { passive: true });
  measureAll();
}
