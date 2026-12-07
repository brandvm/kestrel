// Scroll reveals (requested: site-wide, consistent with the features line reveal).
//   data-reveal="lines"   titles: progressive blur — words sharpen and fade in one after another, rising SHIFT
//   data-reveal           anything else: fade in while rising SHIFT (8px)
//   data-reveal-group     on a parent: its [data-reveal] children stagger together
// Plays once when the element's top passes 85% of the viewport. Off for reduced motion (content just shows).
import { gsap, ScrollTrigger, SplitText, reducedMotion } from './gsap';
import { DURATION, EASE_OUT, SHIFT, STAGGER } from './motion';

export function initReveal() {
  const els = gsap.utils.toArray<HTMLElement>('[data-reveal]');
  if (!els.length) return;
  if (reducedMotion()) { gsap.set(els, { clearProps: 'all' }); return; }

  const start = 'top 85%';
  const groups = new Map<Element, HTMLElement[]>();
  for (const el of els) {
    const g = el.closest('[data-reveal-group]');
    if (g) { if (!groups.has(g)) groups.set(g, []); groups.get(g)!.push(el); continue; }
    reveal([el], el);
  }
  groups.forEach((list, g) => reveal(list, g as HTMLElement));

  function reveal(list: HTMLElement[], trigger: HTMLElement) {
    const tl = gsap.timeline({ paused: true });
    list.forEach((el, i) => {
      const at = i * STAGGER;
      if (el.dataset.reveal === 'lines') {
        const split = SplitText.create(el, { type: 'words', wordsClass: 'text-word', aria: ariaFor(el) });
        gsap.set(el, { autoAlpha: 1 });
        // First-screen titles start at 1% (see global.css: painted for LCP, still invisible); the rest
        // start fully hidden until they reveal.
        const first = el.getBoundingClientRect().top < innerHeight;
        tl.fromTo(split.words,
          { autoAlpha: first ? 0.01 : 0, y: SHIFT, filter: 'blur(0.4em)' },
          { autoAlpha: 1, y: 0, filter: 'blur(0em)', duration: DURATION * 1.25, ease: EASE_OUT, stagger: STAGGER * 0.75, clearProps: 'filter' }, at);
      } else {
        tl.fromTo(el, { autoAlpha: 0, y: SHIFT }, { autoAlpha: 1, y: 0, duration: DURATION, ease: EASE_OUT }, at);
      }
    });
    ScrollTrigger.create({ trigger, start, once: true, onEnter: () => tl.play() });
  }
}

/** Headings take SplitText's aria-label; on a <p> that attribute isn't allowed, so the words stay plain text
 *  (whole words, read in order: nothing for a screen reader to stitch back together). */
export const ariaFor = (el: Element) => (/^H[1-6]$/.test(el.tagName) ? 'auto' : 'none') as 'auto' | 'none';
