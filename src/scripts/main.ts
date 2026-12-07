// Entry point (wf-template src/index.ts pattern). Keep this file a manifest:
// one run() call per module. Feature code lives in src/scripts/modules/<name>.ts
// and exports an init function that no-ops when its selector is absent.
import { initSmoothScroll } from './modules/smooth-scroll';
import { initRiskStory } from './modules/risk-story';
import { initParallax } from './modules/parallax';
import { initAsciiClouds } from './modules/ascii-clouds';
import { initNavState } from './modules/nav-state';
import { initFeaturesStory } from './modules/features-story';
import { initReveal } from './modules/reveal';
import { initArcTransition } from './modules/arc-transition';
import { initDemoStory } from './modules/demo-story';
import { initAudienceVisuals } from './modules/audience-visuals';
import { initHowItWorks } from './modules/how-it-works';
import { initFeaturePills } from './modules/feature-pills';
import { initPerspectiveHover } from './modules/perspective-hover';
import { initHashLinks } from './modules/hash-links';

// Each module runs in isolation: one that throws is logged and skipped,
// and every module after it still initializes.
function run(name: string, init: () => void) {
  try {
    init();
  } catch (error) {
    console.error(`[kestrel] ${name} failed to initialize`, error);
  }
}

/** Hand the main thread back between modules, so boot is a row of short tasks instead of one long one. */
const yieldToMain = () => new Promise<void>((resolve) => {
  const sch = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  sch?.yield ? sch.yield().then(resolve) : setTimeout(resolve, 0);
});

async function boot() {
  // Release the pre-paint scroll lock first (wf-template): Lenis measures the page height at init.
  document.documentElement.classList.remove('is-loading');

  // The hero (first screen) sets up in one go; order is kept for everything after it, one task each.
  // Lenis first: it measures the page height when it starts.
  // Modules that scroll or lock the page take this instance (handle null).
  run('smooth-scroll', () => { initSmoothScroll(); });
  run('risk-story', initRiskStory);
  run('parallax', initParallax);
  run('ascii-clouds', initAsciiClouds);
  run('nav-state', initNavState);
  const later: [string, () => void][] = [
    ['features-story', initFeaturesStory],
    ['reveal', initReveal],
    ['feature-pills', initFeaturePills],
    ['perspective-hover', initPerspectiveHover],
    ['arc-transition', initArcTransition],
    ['demo-story', initDemoStory],
    ['audience-visuals', initAudienceVisuals],
    ['how-it-works', initHowItWorks],
    ['hash-links', initHashLinks],   // last: section links land once every pin is set up
    // Add project feature initializers here: ['<name>', init<Name>],
  ];
  for (const [name, init] of later) { await yieldToMain(); run(name, init); }
  ScrollTrigger.refresh();
}

// Scroll-driven sections measure their positions at boot; images and fonts that finish loading later shift
// the layout, so measure again once everything is in (otherwise e.g. the pill tabs switch at the wrong place).
import { ScrollTrigger } from './modules/gsap';
const remeasure = () => ScrollTrigger.refresh();
if (document.readyState === 'complete') requestAnimationFrame(remeasure);
else addEventListener('load', remeasure, { once: true });
document.fonts?.ready.then(remeasure);

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { void boot(); }, { once: true });
} else {
  void boot();
}
