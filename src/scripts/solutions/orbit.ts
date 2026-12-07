// Solutions hero (requested): four tiles travel round an oval; drag right = anticlockwise, left = clockwise.
// CSS places each tile from its angle + --rot (degrees, clockwise on screen); this only turns --rot.
// After a drag it glides, then keeps drifting in the direction it was thrown.
// Runs only while on screen. Reduced motion: no drift or glide, dragging still works.
import { gsap, reducedMotion } from '../modules/gsap';
import { Hummingbird } from './hummingbird';

const DRIFT = 5;        // degrees per second (72s a lap)
const MAX = 90;         // fastest throw, degrees per second
const SETTLE = 0.9;     // seconds for a throw to ease back to the drift

export function initOrbit() {
  const stage = document.querySelector<HTMLElement>('[data-orbit]');
  if (!stage) return;
  const still = reducedMotion();
  let rot = 0, dir = 1, vel = still ? 0 : DRIFT, dragging = false, visible = false;
  let lastX = 0, lastT = 0;

  // A drag of one oval radius turns the tiles by one radian, so tiles keep pace with the pointer.
  const perPx = () => {
    // --rx is a CSS calc: measure it with a throwaway element rather than repeat the numbers here.
    const probe = document.createElement('i');
    probe.style.cssText = 'position:absolute;visibility:hidden;width:var(--rx);height:0';
    stage.append(probe);
    const rx = probe.offsetWidth || 300;
    probe.remove();
    return 180 / Math.PI / rx;
  };
  let k = perPx();
  addEventListener('resize', () => { k = perPx(); });

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    dragging = true; lastX = e.clientX; lastT = e.timeStamp; vel = 0;
    stage.setPointerCapture(e.pointerId);
    stage.classList.add('is-dragging');
  });
  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const turn = -(e.clientX - lastX) * k;                      // right (+x) = anticlockwise (−)
    const dt = Math.max(1, e.timeStamp - lastT) / 1000;
    rot += turn;
    vel = vel * 0.6 + gsap.utils.clamp(-MAX, MAX, turn / dt) * 0.4;
    if (Math.abs(turn) > 0.02) dir = Math.sign(turn);
    lastX = e.clientX; lastT = e.timeStamp;
    paint();
  });
  const release = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove('is-dragging');
    if (still || e.timeStamp - lastT > 120) vel = 0;            // held still before letting go: no throw
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);

  const paint = () => stage.style.setProperty('--rot', `${(rot % 360).toFixed(3)}deg`);
  gsap.ticker.add((_t, deltaMs) => {
    if (!visible || dragging || still) return;
    const dt = Math.min(deltaMs, 100) / 1000;
    vel += (dir * DRIFT - vel) * (1 - Math.exp(-dt / SETTLE * 2));
    rot += vel * dt;
    paint();
  });

  // The home page's crystal hummingbird, small, flying in the middle (hummingbird.ts). Three.js loads after the page.
  const canvas = stage.querySelector<HTMLCanvasElement>('[data-orbit-bird]');
  let bird: import('../bird/bird-scene').BirdScene | null = null;
  const sync = () => { if (bird) (visible && !document.hidden ? bird.start() : bird.stop()); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(stage);
  document.addEventListener('visibilitychange', sync);
  if (!canvas) return;
  // Start the 2.7 MB model only after the page has loaded, so on a phone connection it never competes
  // with the heading and the first-screen images.
  const afterLoad = (fn: () => void) => {
    const go = () => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 200));
    document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true });
  };
  afterLoad(() => import('../bird/bird-scene').then(async ({ BirdScene }) => {
    bird = new BirdScene(canvas, canvas);
    const flight = new Hummingbird(bird, canvas);
    flight.place();
    new ResizeObserver(() => flight.place()).observe(canvas);
    await bird.load();
    flight.place();
    sync();
    if (!still) gsap.ticker.add((_t, ms) => { if (visible) flight.step(Math.min(ms, 60) / 1000); });
  }));
}
