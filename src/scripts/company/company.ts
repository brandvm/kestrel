// Company page motion, in the site's vocabulary (modules/motion.ts): nothing plays off screen; reduced motion = still.
//   strip   the hero panels drift slowly left in a loop; drag to throw them (like the Solutions oval)
//   chat    the messages arrive one after another, once
//   cards   photo settles 1.06 → 1, then its text (as in How it works)
//   stats   figures count up once
//   chips   the cursors glide a short way and back, out of step
//   steps   the list moves up one row at a time; the middle row is the active one
import { gsap, ScrollTrigger, reducedMotion } from '../modules/gsap';
import { EASE_IN_OUT, EASE_OUT, DURATION, SHIFT } from '../modules/motion';

const q = (sel: string, el: ParentNode = document) => gsap.utils.toArray<HTMLElement>(sel, el as Element);
const once = (trigger: Element, onEnter: () => void, start = 'top 80%') => ScrollTrigger.create({ trigger, start, once: true, onEnter });
/** Calls on(true/false) as el enters/leaves the screen or the tab hides. */
function whileVisible(el: Element, on: (v: boolean) => void) {
  let seen = false;
  const sync = () => on(seen && !document.hidden);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }).observe(el);
  document.addEventListener('visibilitychange', sync);
}

function strip(still: boolean) {
  const root = document.querySelector<HTMLElement>('[data-strip]');
  const track = root?.querySelector<HTMLElement>('[data-strip-track]');
  const set = root?.querySelector<HTMLElement>('[data-strip-set]');
  if (!root || !track || !set) return;
  const MAX = 1400;                                    // fastest throw, px/s
  let x = 0, v = 0, dir = -1, drag = false, last = 0, lastT = 0, visible = false;
  const paint = () => { gsap.set(track, { x: gsap.utils.wrap(-set.offsetWidth, 0, x) }); };
  const drift = () => (still ? 0 : dir * 1.6 * parseFloat(getComputedStyle(root).fontSize));   // ~22px/s
  root.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    drag = true; v = 0; last = e.clientX; lastT = e.timeStamp;
    root.setPointerCapture(e.pointerId); root.classList.add('is-dragging');
  });
  root.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - last, dt = Math.max(1, e.timeStamp - lastT) / 1000;
    x += dx; v = gsap.utils.clamp(-MAX, MAX, v * 0.6 + (dx / dt) * 0.4);
    last = e.clientX; lastT = e.timeStamp; paint();
  });
  const end = (e: PointerEvent) => {
    if (!drag) return;
    drag = false; root.classList.remove('is-dragging');
    if (e.timeStamp - lastT > 80) v = 0;
    if (Math.abs(v) > 40) dir = Math.sign(v);
    if (still) v = 0;
  };
  root.addEventListener('pointerup', end);
  root.addEventListener('pointercancel', end);
  whileVisible(root, (on) => { visible = on; });
  if (!still) gsap.ticker.add((_t, ms) => {
    if (!visible || drag) return;
    const dt = Math.min(ms, 60) / 1000;
    v += (drift() - v) * (1 - Math.exp(-dt / 0.6));     // glide, then back to the slow drift
    x += v * dt; paint();
  });
}

function steps() {
  const root = document.querySelector<HTMLElement>('[data-steps]');
  if (!root) return;
  const rows = q('[data-step]', root), n = rows.length, HALF = n / 2;
  const p = { v: 0 };
  let at = 0;
  const paint = () => rows.forEach((r, i) => {
    const o = gsap.utils.wrap(-HALF, HALF, i - p.v);
    r.style.setProperty('--o', o.toFixed(4));
    r.classList.toggle('is-active', Math.abs(o) < 0.5);
    r.style.opacity = String(gsap.utils.clamp(0, 1, (HALF + 0.2 - Math.abs(o)) * 2.5));   // the wrap happens unseen
  });
  paint();
  // One row per beat: a fresh tween each time, so it never rewinds.
  let beat: gsap.core.Tween | null = null;
  const next = () => { beat = gsap.to(p, { v: ++at, duration: DURATION * 1.25, delay: 1.6, ease: EASE_IN_OUT, onUpdate: paint, onComplete: next }); };
  whileVisible(root, (on) => { if (on) { if (beat) beat.resume(); else next(); } else beat?.pause(); });
}

export function initCompany() {
  const still = reducedMotion();
  strip(still);
  if (still) return;

  const chats = q('[data-chat]');
  chats.forEach((c) => {
    const items = q('[data-chat-item]', c);
    gsap.set(items, { autoAlpha: 0, y: SHIFT });
    // Both copies of the strip play together, so a panel is never blank when it loops round.
    once(document.querySelector('[data-strip]')!, () => gsap.to(items, { autoAlpha: 1, y: 0, duration: DURATION, ease: EASE_OUT, stagger: 0.55, delay: 0.6 }), 'top 95%');
  });

  const cards = document.querySelector('[data-cards]');
  if (cards) q('[data-card]', cards).forEach((card, i) => {
    const photo = q('[data-card-photo]', card), text = q('[data-card-text]', card);
    gsap.set(photo, { autoAlpha: 0, scale: 1.06 }); gsap.set(text, { autoAlpha: 0, y: SHIFT });
    once(card, () => {
      const delay = innerWidth >= 900 ? i * 0.18 : 0;
      gsap.to(photo, { autoAlpha: 1, scale: 1, duration: 1.1, ease: EASE_OUT, delay });
      gsap.to(text, { autoAlpha: 1, y: 0, duration: DURATION, ease: EASE_OUT, delay: delay + 0.5 });
    });
  });

  q('[data-count]').forEach((el) => {
    const to = Number(el.dataset.count), o = { v: 0 };
    el.style.display = 'inline-block'; el.style.minWidth = `${el.offsetWidth}px`;   // nothing shifts while it counts
    el.textContent = '0';
    once(el.closest('[data-stats]')!, () => gsap.to(o, {
      v: to, duration: 1.4, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('en-US'); },
      onComplete: () => { el.style.minWidth = ''; },
    }));
  });

  const stage = document.querySelector('[data-chips]');
  if (stage) {
    const path = [['1.6em', '-1em'], ['-1.2em', '1.4em'], ['1.2em', '1.2em']];
    const moves = q('[data-chip]', stage).map((chip, i) => gsap.to(chip, { x: path[i][0], y: path[i][1], duration: 3.2 + i * 0.5, ease: 'sine.inOut', repeat: -1, yoyo: true, repeatDelay: 0.8, paused: true }));
    whileVisible(stage, (on) => moves.forEach((m) => (on ? m.resume() : m.pause())));
  }
  steps();
}
