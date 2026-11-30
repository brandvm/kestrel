// Scroll-scrubbed parallax (GSAP ScrollTrigger). Elements opt in with:
//   data-parallax="<em>"          distance travelled over the section's scroll: positive = up, negative = down
//   data-parallax-end="<0–1>"     optional: finish at this fraction of the section's scroll (default 1)
// No-ops when nothing on the page opts in.
import { gsap, ScrollTrigger } from './gsap';

export function initParallax() {
  const items = gsap.utils.toArray<HTMLElement>('[data-parallax]');
  for (const el of items) {
    const travel = Number(el.dataset.parallax) || 0;
    const endAt = Number(el.dataset.parallaxEnd ?? 1);
    const trigger = el.closest<HTMLElement>('[data-story]') ?? el;
    gsap.fromTo(el, { y: 0 }, {
      y: () => -travel * parseFloat(getComputedStyle(el).fontSize), // em → px, re-read on refresh
      ease: 'none',
      scrollTrigger: {
        trigger,
        start: 'top top',
        end: () => `top+=${(trigger.offsetHeight - innerHeight) * endAt} top`,
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });
  }

  // Enter parallax: data-parallax-enter="<em>" moves from that offset (− = starts above) to 0 while its
  // [data-parallax-root] scrolls into view (root top hits viewport bottom → root bottom hits viewport bottom).
  for (const el of gsap.utils.toArray<HTMLElement>('[data-parallax-enter]')) {
    const from = Number(el.dataset.parallaxEnter) || 0;
    const root = el.closest<HTMLElement>('[data-parallax-root]') ?? el;
    // Offsets are in page em (body font size), not the element's own em — a huge wordmark must not travel further.
    gsap.fromTo(el, { y: () => from * parseFloat(getComputedStyle(document.body).fontSize) }, {
      y: 0, ease: 'none',
      scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true },
    });
  }
  ScrollTrigger.refresh();
}
