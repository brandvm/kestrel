// Lenis smooth scrolling, driven by the shared GSAP ticker so ScrollTrigger
// scrubs and pins stay in step with it (wf-template recipes/smooth-scroll).
//
// - Skipped under reduced motion: the page scrolls natively and `lenis` stays
//   null. Every caller must handle null.
// - Pass the returned instance to modules that need it. Never read
//   `window.lenis`: Lenis sets that global to a version marker, not the instance.
import Lenis from 'lenis';
import { gsap, ScrollTrigger, reducedMotion } from './gsap';

export let lenis: Lenis | null = null;

export function initSmoothScroll(): Lenis | null {
  if (lenis) return lenis;
  if (reducedMotion()) return null;

  lenis = new Lenis({
    // Exponential damping, not a duration: 0.1 settles a 400px wheel tick in
    // about 1.1 s, 0.2 in about 0.55 s. Raise it for less smoothing.
    lerp: 0.1,
    allowNestedScroll: true,
  });
  const instance = lenis;
  instance.on('scroll', ScrollTrigger.update);
  // Pin spacers change the page height after Lenis has measured it.
  ScrollTrigger.addEventListener('refresh', () => instance.resize());
  gsap.ticker.add((time) => instance.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return instance;
}
