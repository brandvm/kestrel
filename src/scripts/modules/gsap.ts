// One shared GSAP with ScrollTrigger registered (wf-template recipes/smooth-scroll).
// Every module imports gsap from here, never from 'gsap' directly, so they all
// share the ticker that drives Lenis and plugins are registered once.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

/** Read at call time: the setting can change while the page is open. */
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export { gsap, ScrollTrigger, SplitText };
