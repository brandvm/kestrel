// Solutions pill visuals (Figma 58:7661), animated as requested (Mari's brief):
//   Hedge funds    particles drift in from scattered positions and gather at the target; reticle corners close in;
//                  "92%" counts up. Loop: particles gently jitter.
//   Asset managers nodes pop in one by one, lines draw between them, the red node pulses.
//                  Loop: nodes slowly float and the lines follow.
//   Family offices ticks appear clockwise, the green arc draws around the nest with the dot riding its end.
//                  Loop: the dial slowly rotates and the dot breathes.
//   Banks          ruler ticks draw down, the hand grows from the centre, each ring notch appears as the hand passes
//                  it (the red one last). Loop: a light dot travels along the hand; notches blink as it passes.
// Also used, without the number labels, by the Solutions page slider ([data-audience-host]).
// Each intro plays when its pill opens ([data-feature-pills-visual][data-active="true"]); loops pause when hidden.
// Reduced motion: the finished frame, no loop.
import { gsap, reducedMotion } from './gsap';

type Ctl = { play(): void; stop(): void };
const SVGNS = 'http://www.w3.org/2000/svg';

export function initAudienceVisuals() {
  document.querySelectorAll<HTMLElement>('[data-audience]').forEach((root) => {
    const kind = root.dataset.audience!;
    const svg = root.querySelector<SVGSVGElement>('svg');
    if (!svg) return;
    const v = (n: number) => svg.querySelector<SVGGraphicsElement>(`#${kind}-${n === 1 ? 'Vector' : `Vector_${n}`}`)!;
    const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => v(a + i)).filter(Boolean);
    const build = { hedge, asset, family, banks }[kind as 'hedge'];
    if (!build) return;
    const ctl = build(root, svg, v, range);

    const host = root.closest<HTMLElement>('[data-feature-pills-visual], [data-audience-host]');
    const sync = () => (host?.dataset.active === 'true' ? ctl.play() : ctl.stop());
    if (host) new MutationObserver(sync).observe(host, { attributes: true, attributeFilter: ['data-active'] });
    sync();
  });
}

/** Prepare a path to be drawn with stroke-dashoffset; returns its length. */
function drawable(el: SVGGeometryElement) {
  const len = el.getTotalLength();
  el.style.strokeDasharray = `${len}`;
  return len;
}
const centre = (el: SVGGraphicsElement) => { const b = el.getBBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };

/** Shared lifecycle: intro timeline + loop tweens, restartable. */
function lifecycle(intro: () => gsap.core.Timeline, loop: () => (() => void), final: () => void): Ctl {
  let tl: gsap.core.Timeline | null = null, stopLoop: (() => void) | null = null, playing = false;
  return {
    play() {
      if (playing) return;
      playing = true;
      if (reducedMotion()) { final(); return; }
      tl = intro().eventCallback('onComplete', () => { if (playing) stopLoop = loop(); });
    },
    stop() {
      if (!playing) return;
      playing = false;
      tl?.kill(); tl = null;
      stopLoop?.(); stopLoop = null;
    },
  };
}

// ── Hedge funds ─────────────────────────────────────────────────────────────
function hedge(root: HTMLElement, _svg: SVGSVGElement, _v: (n: number) => SVGGraphicsElement, range: (a: number, b: number) => SVGGraphicsElement[]): Ctl {
  const v = _v;
  const particles = range(1, 140);
  const corners = [v(141), v(142), v(143), v(144)];
  const ring = [v(145), v(146)];
  const out = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  const label = root.querySelector<HTMLElement>('[data-aud-label="count"]');
  const scatter = particles.map(() => ({ x: gsap.utils.random(-320, 320), y: gsap.utils.random(-260, 260) }));
  const count = { n: 0 };
  const show = () => { if (label) label.textContent = `${Math.round(count.n)}%`; };
  return lifecycle(
    () => {
      count.n = 0; show();
      return gsap.timeline()
        .fromTo(particles, { x: (i) => scatter[i].x, y: (i) => scatter[i].y, opacity: 0 },
          { x: 0, y: 0, opacity: 1, duration: 1.6, ease: 'power3.out', stagger: { each: 0.006, from: 'random' } }, 0)
        .fromTo(corners, { x: (i) => out[i][0] * 28, y: (i) => out[i][1] * 28, opacity: 0 },
          { x: 0, y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, 0.9)
        .fromTo(ring, { scale: 0.6, opacity: 0, svgOrigin: '470 350' }, { scale: 1, opacity: 1, duration: 0.7, ease: 'power3.out' }, 1.0)
        .fromTo(label ?? [], { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.1)
        .to(count, { n: 92, duration: 1.2, ease: 'power2.out', onUpdate: show }, 1.1);
    },
    () => {
      const tw = particles.map((p) => gsap.to(p, {
        x: () => gsap.utils.random(-2.5, 2.5), y: () => gsap.utils.random(-2.5, 2.5),
        duration: gsap.utils.random(0.6, 1.4), ease: 'sine.inOut', repeat: -1, repeatRefresh: true, yoyo: true,
      }));
      return () => tw.forEach((t) => t.kill());
    },
    () => { gsap.set([...particles, ...corners, ...ring], { x: 0, y: 0, scale: 1, opacity: 1 }); count.n = 92; show(); },
  );
}

// ── Asset managers ──────────────────────────────────────────────────────────
function asset(_root: HTMLElement, _svg: SVGSVGElement, v: (n: number) => SVGGraphicsElement): Ctl {
  // Nodes: [halo, core?] at a point. Lines: 1–11, each joining two node centres.
  const nodeIds: [number, number | null][] = [[12, 13], [14, 15], [16, 17], [18, 19], [21, null], [22, 23], [24, 25], [26, 27], [28, 29]];
  const nodes = nodeIds.map(([h, c]) => {
    const els = [v(h), c ? v(c) : null].filter(Boolean) as SVGGraphicsElement[];
    return { els, p: centre(els[0]), off: { x: 0, y: 0 }, phase: Math.random() * Math.PI * 2, speed: gsap.utils.random(0.35, 0.6) };
  });
  const red = nodes[5];                                   // the hub at (380, 420)
  red.els[0].setAttribute('data-aud-red', '');
  const lines = Array.from({ length: 11 }, (_, i) => v(i + 1) as unknown as SVGPathElement).map((el) => {
    const [x1, y1, x2, y2] = (el.getAttribute('d')!.match(/-?[\d.]+/g) ?? []).map(Number);
    const near = (x: number, y: number) => nodes.reduce((b, n) => (Math.hypot(n.p.x - x, n.p.y - y) < Math.hypot(b.p.x - x, b.p.y - y) ? n : b));
    return { el, a: near(x1, y1), b: near(x2, y2), len: drawable(el) };
  });
  const order = [...nodes].sort((a, b) => a.p.y - b.p.y);
  const redraw = () => lines.forEach((l) => l.el.setAttribute('d',
    `M${l.a.p.x + l.a.off.x} ${l.a.p.y + l.a.off.y}L${l.b.p.x + l.b.off.x} ${l.b.p.y + l.b.off.y}`));

  return lifecycle(
    () => {
      nodes.forEach((n) => { n.off.x = n.off.y = 0; gsap.set(n.els, { x: 0, y: 0 }); });
      redraw();
      const tl = gsap.timeline();
      order.forEach((n, i) => tl.fromTo(n.els, { scale: 0, opacity: 0, svgOrigin: `${n.p.x} ${n.p.y}` },
        { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2.2)' }, i * 0.12));
      lines.forEach((l, i) => tl.fromTo(l.el, { strokeDashoffset: l.len }, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut' }, 0.35 + i * 0.08));
      tl.fromTo(red.els[0], { scale: 1, svgOrigin: `${red.p.x} ${red.p.y}` }, { scale: 1.45, duration: 0.5, ease: 'sine.inOut', yoyo: true, repeat: 1 }, '>-0.1');
      return tl;
    },
    () => {
      lines.forEach((l) => { l.el.style.strokeDasharray = ''; });
      const pulse = gsap.to(red.els[0], { scale: 1.35, svgOrigin: `${red.p.x} ${red.p.y}`, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      const t0 = performance.now();
      const tick = () => {
        const t = (performance.now() - t0) / 1000;
        nodes.forEach((n) => {
          n.off.x = Math.sin(t * n.speed + n.phase) * 6;
          n.off.y = Math.cos(t * n.speed * 0.8 + n.phase) * 6;
          n.els.forEach((el) => gsap.set(el, { x: n.off.x, y: n.off.y }));
        });
        redraw();
      };
      gsap.ticker.add(tick);
      return () => { gsap.ticker.remove(tick); pulse.kill(); };
    },
    () => { lines.forEach((l) => { l.el.style.strokeDasharray = ''; }); gsap.set(nodes.flatMap((n) => n.els), { scale: 1, opacity: 1 }); },
  );
}

// ── Family offices ──────────────────────────────────────────────────────────
function family(root: HTMLElement, _svg: SVGSVGElement, v: (n: number) => SVGGraphicsElement, range: (a: number, b: number) => SVGGraphicsElement[]): Ctl {
  const ring = v(1);                                       // faint dotted ring
  const ticks = range(2, 73);                              // clockwise from 3 o'clock
  const arc = v(74) as unknown as SVGPathElement;
  const dot = [v(75), v(76)];
  const label = root.querySelector<HTMLElement>('[data-aud-label="score"]');
  const len = drawable(arc);
  const end = centre(dot[0]);
  const ride = (f: number) => {
    const p = arc.getPointAtLength(len * f);
    gsap.set(dot, { x: p.x - end.x, y: p.y - end.y });
  };
  const dial = [ring, ...ticks, arc, ...dot];
  return lifecycle(
    () => {
      gsap.set(dial, { rotation: 0, svgOrigin: '400 400' });
      const draw = { f: 0 };
      return gsap.timeline()
        .fromTo(ring, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0)
        .fromTo(ticks, { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.012 }, 0)
        .fromTo(dot, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3 }, 0.5)
        .fromTo(draw, { f: 0 }, { f: 1, duration: 1.4, ease: 'power2.inOut',
          onUpdate: () => { arc.style.strokeDashoffset = `${len * (1 - draw.f)}`; ride(draw.f); } }, 0.5)
        .fromTo(label ?? [], { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, 1.4);
    },
    () => {
      const spin = gsap.to(dial, { rotation: '+=360', svgOrigin: '400 400', duration: 90, ease: 'none', repeat: -1 });
      const c = centre(dot[0]);
      const breathe = gsap.to(dot[0], { scale: 1.4, opacity: 0.6, transformOrigin: '50% 50%', duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      void c;
      return () => { spin.kill(); breathe.kill(); };
    },
    () => { arc.style.strokeDashoffset = '0'; ride(1); gsap.set([ring, ...ticks, ...dot], { opacity: 1 }); },
  );
}

// ── Banks ───────────────────────────────────────────────────────────────────
function banks(root: HTMLElement, svg: SVGSVGElement, v: (n: number) => SVGGraphicsElement, range: (a: number, b: number) => SVGGraphicsElement[]): Ctl {
  const hand = v(1) as unknown as SVGPathElement;          // from the centre (480, 540) to the tip
  const notches = [[2, 3], [4, 5], [6, 7], [8, 9], [10, 11], [12, 13]].map(([a, b]) => [v(a), v(b)]);
  const redIdx = 2;                                         // (363, 390): the blush one, shown in red, appears last
  notches[redIdx][1].setAttribute('data-aud-red', '');
  const hub = [v(14), v(15)];
  const spine = v(16) as unknown as SVGPathElement;
  const ruler = range(17, 67);
  const labels = Array.from(root.querySelectorAll<HTMLElement>('.aud-label'));
  const handLen = drawable(hand);
  const spineLen = drawable(spine);
  const O = { x: 480, y: 540 };
  const at = notches.map(([, d]) => { const c = centre(d); return Math.hypot(c.x - O.x, c.y - O.y) / handLen; });

  // A light dot for the loop, travelling along the hand.
  const light = document.createElementNS(SVGNS, 'circle');
  light.setAttribute('r', '4'); light.setAttribute('fill', 'white'); light.setAttribute('opacity', '0');
  light.style.filter = 'drop-shadow(0 0 6px #fff)';
  svg.querySelector('g')?.appendChild(light);

  return lifecycle(
    () => {
      const tl = gsap.timeline();
      tl.fromTo(spine, { strokeDashoffset: spineLen }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, 0)
        .fromTo(ruler, { opacity: 0, x: 6 }, { opacity: 1, x: 0, duration: 0.25, stagger: 0.014, ease: 'power2.out' }, 0.1)
        .fromTo(hub, { scale: 0, opacity: 0, svgOrigin: '480 540' }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2)' }, 0.3)
        .fromTo(hand, { strokeDashoffset: handLen }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, 0.5);
      gsap.set([...notches.flat(), ...labels], { opacity: 0 });
      // power2.inOut progress → time: invert so each notch appears exactly as the tip passes it.
      const inv = (f: number) => (f < 0.5 ? Math.sqrt(f / 2) : 1 - Math.sqrt((1 - f) / 2));
      notches.forEach((n, i) => {
        const when = i === redIdx ? 0.5 + 1.4 + 0.15 : 0.5 + 1.4 * inv(at[i]);
        tl.fromTo(n, { opacity: 0, scale: 0.4, svgOrigin: `${centre(n[1]).x} ${centre(n[1]).y}` }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, when);
        if (labels[i]) tl.fromTo(labels[i], { opacity: 0 }, { opacity: 1, duration: 0.3 }, when + 0.05);
      });
      return tl;
    },
    () => {
      const s = { f: 0 };
      const tw = gsap.to(s, {
        f: 1, duration: 2.6, ease: 'none', repeat: -1, repeatDelay: 0.6,
        onRepeat: () => gsap.set(light, { opacity: 0 }),
        onUpdate: () => {
          const p = hand.getPointAtLength(handLen * s.f);
          light.setAttribute('cx', `${p.x}`); light.setAttribute('cy', `${p.y}`);
          light.setAttribute('opacity', `${Math.min(1, s.f * 8, (1 - s.f) * 8)}`);
          at.forEach((a, i) => { if (Math.abs(s.f - a) < 0.012) blink(i); });
        },
      });
      const blinking = new Set<number>();
      function blink(i: number) {
        if (blinking.has(i)) return;
        blinking.add(i);
        gsap.fromTo(notches[i], { opacity: 0.25 }, { opacity: 1, duration: 0.5, ease: 'power2.out', onComplete: () => blinking.delete(i) });
      }
      return () => { tw.kill(); light.setAttribute('opacity', '0'); };
    },
    () => { hand.style.strokeDashoffset = '0'; spine.style.strokeDashoffset = '0'; gsap.set([...notches.flat(), ...labels, ...ruler, ...hub], { opacity: 1 }); },
  );
}
