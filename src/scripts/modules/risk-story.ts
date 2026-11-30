// The Kestrel scroll story: sticky stage + crystal hummingbird.
// No-ops when the story section isn't on the page.
import { initScrollStory, birdAt } from '../story/scroll-story';
import { initSurfaceScan } from './surface-scan';

export function initRiskStory() {
  const root = document.querySelector<HTMLElement>('[data-story]');
  if (!root) return;
  const canvas = root.querySelector<HTMLCanvasElement>('[data-bird]');
  let bird: import('../bird/bird-scene').BirdScene | null = null;
  let progress = 0;

  const scan = initSurfaceScan();
  initScrollStory(root, (p) => { progress = p; bird?.setState(birdAt(p)); scan?.set(p); });
  if (!canvas) return;

  // Three.js loads after first paint so the hero text and images come first.
  import('../bird/bird-scene').then(async ({ BirdScene }) => {
    bird = new BirdScene(canvas, root.querySelector<HTMLElement>('[data-story-stage]') ?? root);
    bird.setState(birdAt(progress));
    await bird.load();
    bird.setState(birdAt(progress));
    new IntersectionObserver(([e]) => (e.isIntersecting ? bird!.start() : bird!.stop())).observe(root);
    document.addEventListener('visibilitychange', () => (document.hidden ? bird!.stop() : bird!.start()));
  });
}
