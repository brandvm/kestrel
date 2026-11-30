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
import { initFeaturePills } from './modules/feature-pills';
import { initPerspectiveHover } from './modules/perspective-hover';

// Each module runs in isolation: one that throws is logged and skipped,
// and every module after it still initializes.
function run(name: string, init: () => void) {
  try {
    init();
  } catch (error) {
    console.error(`[kestrel] ${name} failed to initialize`, error);
  }
}

function boot() {
  // Release the pre-paint scroll lock first (wf-template): Lenis measures the page height at init.
  document.documentElement.classList.remove('is-loading');

  // Lenis first: it measures the page height when it starts.
  // Modules that scroll or lock the page take this instance (handle null).
  run('smooth-scroll', () => { initSmoothScroll(); });
  run('risk-story', initRiskStory);
  run('parallax', initParallax);
  run('ascii-clouds', initAsciiClouds);
  run('nav-state', initNavState);
  run('features-story', initFeaturesStory);
  run('reveal', initReveal);
  run('feature-pills', initFeaturePills);
  run('perspective-hover', initPerspectiveHover);
  run('arc-transition', initArcTransition);
  run('demo-story', initDemoStory);
  run('audience-visuals', initAudienceVisuals);
  // Add project feature initializers here: run('<name>', init<Name>);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
