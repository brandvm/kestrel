// The Kestrel scroll story: sticky stage + crystal hummingbird.
// No-ops when the story section isn't on the page.
import { initScrollStory, birdAt } from '../story/scroll-story';
import { initSurfaceScan } from './surface-scan';
import type { BirdFrame } from '../story/timeline';

const phone = window.matchMedia('(max-width: 899px)');
/** Phones + portrait tablets: copy is centred in the upper window, so the bird keeps near the centre line,
 *  ~0.45× smaller, in the lower part of the window above the hills. Off-stage frames stay off-stage. */
function fit(f: BirdFrame, stage: HTMLElement | null): BirdFrame {
  if (!phone.matches || !stage) return f;
  const em = parseFloat(getComputedStyle(stage).fontSize) / 16;       // screen px per design px
  const hD = stage.getBoundingClientRect().height / em;               // window height in design px
  const wD = stage.getBoundingClientRect().width / em;
  const size = f.size * 0.45;
  // Continuous remap: resting frames (desktop y≈540–620) sit ~64% down the window; off-stage frames stay off-stage.
  const y = hD * 0.64 + (f.y - 580) * 0.8;
  // On the fly-out (desktop y < 540) the bird also slides off the side, so it never crosses the centred copy.
  const t = Math.min(1, Math.max(0, (540 - f.y) / 400));
  const side = Math.sign(f.x || -1) * (wD / 2 + size * 0.6);
  const x = f.x * 0.1 + (side - f.x * 0.1) * t;
  return { ...f, x, y, size };
}

export function initRiskStory() {
  const root = document.querySelector<HTMLElement>('[data-story]');
  if (!root) return;
  const canvas = root.querySelector<HTMLCanvasElement>('[data-bird]');
  let bird: import('../bird/bird-scene').BirdScene | null = null;
  let progress = 0;
  const stage = root.querySelector<HTMLElement>('[data-story-stage]');
  const at = (p: number) => fit(birdAt(p), stage);

  const scan = initSurfaceScan();
  initScrollStory(root, (p) => { progress = p; bird?.setState(at(p)); scan?.set(p); });
  if (!canvas) return;

  // Three.js loads after first paint so the hero text and images come first.
  import('../bird/bird-scene').then(async ({ BirdScene }) => {
    bird = new BirdScene(canvas, root.querySelector<HTMLElement>('[data-story-stage]') ?? root);
    bird.setState(at(progress));
    await bird.load();
    bird.setState(at(progress));
    new IntersectionObserver(([e]) => (e.isIntersecting ? bird!.start() : bird!.stop())).observe(root);
    document.addEventListener('visibilitychange', () => (document.hidden ? bird!.stop() : bird!.start()));
  });
}
