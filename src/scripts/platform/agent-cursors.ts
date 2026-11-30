// AI agent cursors for the Platform sections (requested: floating chips become Figma-style
// teammate cursors). Each [data-agents] layer holds a JSON script of agents; every agent
// glides between [data-agent-target] elements in its section on an eased, slightly curved
// path, pauses, presses (small squeeze + ripple), may highlight the element, and its label
// says what it is doing.
// Runs only while its section is on screen and the tab is visible.
// Reduced motion: cursors sit still at their first target with the first label.
import { gsap, reducedMotion } from '../modules/gsap';

interface Step { target: string; label: string; action?: 'click' | 'hover' | 'select'; dwell?: number; fx?: number; fy?: number }
interface AgentDef { name: string; color: string; steps: Step[] }

const COLORS: Record<string, string> = { terracotta: '#B5574B', olive: '#7E8B5A', amber: '#C9925E', ink: '#452724' };
const ARROW = '<svg class="pf-agent-arrow" viewBox="0 0 22 22" aria-hidden="true"><path d="M3.667 2.292 17.875 10.725l-6.142 1.467 3.484 6.508-2.384 1.283-3.483-6.508-4.492 4.217z" stroke="#fff" stroke-width="1.283" stroke-linejoin="round"/></svg>';

class AgentCursor {
  el: HTMLElement;
  arrow: SVGElement;
  text: HTMLElement;
  ripple: HTMLElement;
  i = 0;
  pos = { x: 0, y: 0 };
  tl: gsap.core.Timeline | null = null;
  focused: Element | null = null;
  running = false;

  constructor(public def: AgentDef, public layer: HTMLElement, public root: HTMLElement, index: number) {
    this.el = document.createElement('div');
    this.el.className = `pf-agent is-${def.color}`;
    this.el.innerHTML = `${ARROW}<span class="pf-agent-ripple"></span><span class="pf-agent-label"><span class="pf-agent-name">${def.name}</span><span class="pf-agent-sep">·</span><span class="pf-agent-text"></span></span>`;
    this.arrow = this.el.querySelector('.pf-agent-arrow')!;
    this.text = this.el.querySelector('.pf-agent-text')!;
    this.ripple = this.el.querySelector('.pf-agent-ripple')!;
    layer.appendChild(this.el);
    // Stagger the agents so they never move in lockstep.
    this.i = 0;
    this.offset = index * 1.1;
    this.place(0);
  }
  offset = 0;

  point(step: Step) {
    const t = this.root.querySelector<HTMLElement>(`[data-agent-target="${step.target}"]`);
    const lr = this.layer.getBoundingClientRect();
    if (!t) return { x: lr.width / 2, y: lr.height / 2, t: null };
    const r = t.getBoundingClientRect();
    return { x: r.left - lr.left + r.width * (step.fx ?? 0.5), y: r.top - lr.top + r.height * (step.fy ?? 0.55), t };
  }

  /** Static placement (first paint, reduced motion, resize). */
  place(i: number) {
    const step = this.def.steps[i];
    const p = this.point(step);
    this.avoid(p);
    this.pos.x = p.x; this.pos.y = p.y;
    this.dest = { x: p.x, y: p.y };
    this.text.textContent = step.label;
    gsap.set(this.el, { x: p.x, y: p.y, autoAlpha: 1 });
  }

  start() {
    if (this.running) return;
    this.running = true;
    if (this.tl) { this.tl.resume(); return; }
    this.tl = gsap.timeline({ delay: this.offset });
    this.tl.call(() => this.next());
  }

  stop() {
    this.running = false;
    this.tl?.pause();
  }

  clearFocus() {
    if (!this.focused) return;
    this.focused.classList.remove('is-agent-focus', 'is-agent-press');
    (this.focused as HTMLElement).style.removeProperty('--agent-focus');
    this.focused = null;
  }

  /** Where this agent is heading (or sits); siblings use it to keep apart. */
  dest = { x: 0, y: 0 };
  siblings: AgentCursor[] = [];

  /** Nudge a destination off any spot another agent occupies or is heading to. */
  avoid(p: { x: number; y: number }) {
    const MIN = 56;                                     // px between arrow tips
    for (let tries = 0; tries < 4; tries++) {
      const hit = this.siblings.find((o) => Math.hypot(o.dest.x - p.x, o.dest.y - p.y) < MIN || Math.hypot(o.pos.x - p.x, o.pos.y - p.y) < MIN);
      if (!hit) break;
      p.y += p.y >= hit.dest.y ? MIN * 0.6 : -MIN * 0.6;
      p.x += p.x >= hit.dest.x ? MIN * 0.5 : -MIN * 0.5;
    }
    return p;
  }

  next() {
    this.i = (this.i + 1) % this.def.steps.length;
    const step = this.def.steps[this.i];
    const p = this.point(step);
    this.avoid(p);
    this.dest = { x: p.x, y: p.y };
    const from = { ...this.pos };
    const dx = p.x - from.x, dy = p.y - from.y;
    const dist = Math.hypot(dx, dy);
    // Organic path: a quadratic curve bowed sideways by a random amount.
    const bow = (Math.random() * 0.36 - 0.18) * dist;
    const cx = from.x + dx / 2 - (dy / (dist || 1)) * bow;
    const cy = from.y + dy / 2 + (dx / (dist || 1)) * bow;
    const dur = gsap.utils.clamp(0.9, 1.9, 0.6 + dist / 320);
    const prog = { t: 0 };
    const color = COLORS[this.def.color] ?? COLORS.terracotta;

    const tl = gsap.timeline({ onComplete: () => { if (this.running) this.next(); } });
    this.tl = tl;
    tl.call(() => this.clearFocus());
    tl.to(prog, {
      t: 1, duration: dur, ease: 'power2.inOut',
      onUpdate: () => {
        const u = prog.t, v = 1 - u;
        this.pos.x = v * v * from.x + 2 * v * u * cx + u * u * p.x;
        this.pos.y = v * v * from.y + 2 * v * u * cy + u * u * p.y;
        gsap.set(this.el, { x: this.pos.x, y: this.pos.y });
      },
    });
    // Label swaps as the cursor settles.
    tl.to(this.text, { autoAlpha: 0, duration: 0.18, ease: 'power1.out' }, `-=${Math.min(0.35, dur / 3)}`);
    tl.call(() => { this.text.textContent = step.label; });
    tl.to(this.text, { autoAlpha: 1, duration: 0.3, ease: 'power2.out' });

    const action = step.action ?? 'hover';
    if (p.t && action !== 'hover') {
      tl.call(() => {
        this.focused = p.t;
        p.t!.style.setProperty('--agent-focus', color);
        p.t!.classList.add('is-agent-focus');
      });
    }
    if (action === 'click') {
      tl.to(this.arrow, { scale: 0.82, duration: 0.12, ease: 'power2.out' }, '+=0.15');
      tl.call(() => p.t?.classList.add('is-agent-press'));
      tl.fromTo(this.ripple, { scale: 0.3, autoAlpha: 0.7 }, { scale: 1.6, autoAlpha: 0, duration: 0.7, ease: 'power2.out' }, '<');
      tl.to(this.arrow, { scale: 1, duration: 0.35, ease: 'back.out(2)' }, '<0.1');
      tl.call(() => p.t?.classList.remove('is-agent-press'), [], '+=0.4');
    } else {
      // Small idle drift while it reads.
      tl.to(this.el, { x: `+=${gsap.utils.random(-4, 4)}`, y: `+=${gsap.utils.random(-3, 3)}`, duration: 0.9, ease: 'sine.inOut',
        onComplete: () => { this.pos.x = Number(gsap.getProperty(this.el, 'x')); this.pos.y = Number(gsap.getProperty(this.el, 'y')); } });
    }
    tl.to({}, { duration: step.dwell ?? 1.8 });
  }
}

export function initAgentCursors() {
  const layers = document.querySelectorAll<HTMLElement>('[data-agents]');
  if (!layers.length) return;

  const groups: { root: HTMLElement; agents: AgentCursor[]; visible: boolean }[] = [];
  layers.forEach((layer) => {
    if (layer.dataset.agentsReady) return;
    layer.dataset.agentsReady = '1';
    let defs: AgentDef[] = [];
    try { defs = JSON.parse(layer.dataset.agents || '[]'); } catch { return; }
    const root = (layer.closest('[data-agent-stage]') as HTMLElement) ?? layer.parentElement!;
    const agents: AgentCursor[] = [];
    defs.forEach((d, i) => { const a = new AgentCursor(d, layer, root, i); a.siblings = agents.slice(); agents.forEach((o) => o.siblings.push(a)); agents.push(a); });
    // Re-place now that every agent knows its siblings, so first positions don't overlap either.
    agents.forEach((a) => a.place(a.i));
    groups.push({ root, agents, visible: false });
  });

  const reduce = reducedMotion();
  // A stage can also be switched off by its owner (pinned beats: data-agent-active="false" when not shown).
  const active = (g: (typeof groups)[number]) => g.root.dataset.agentActive !== 'false';
  const sync = (g: (typeof groups)[number]) => {
    const on = g.visible && active(g) && !document.hidden && !reduce;
    g.agents.forEach((a) => (on ? a.start() : a.stop()));
  };

  if (!reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const g = groups.find((x) => x.root === e.target);
        if (!g) return;
        g.visible = e.isIntersecting;
        sync(g);
      });
    }, { threshold: 0.15 });
    groups.forEach((g) => io.observe(g.root));
    const mo = new MutationObserver((ms) => ms.forEach((m) => { const g = groups.find((x) => x.root === m.target); if (g) sync(g); }));
    groups.forEach((g) => mo.observe(g.root, { attributes: true, attributeFilter: ['data-agent-active'] }));
    document.addEventListener('visibilitychange', () => groups.forEach(sync));
  }

  // Label dodge: each frame, compare the labels of running agents in the same stage using their un-dodged
  // boxes (arrow position + label offset), and swing/drop the later agent's label while they would overlap.
  const box = (a: AgentCursor) => {
    const l = a.el.querySelector<HTMLElement>('.pf-agent-label')!;
    return { x: a.pos.x + l.offsetLeft, y: a.pos.y + l.offsetTop, w: l.offsetWidth, h: l.offsetHeight };
  };
  const hit = (r: { x: number; y: number; w: number; h: number }, o: typeof r, pad = 6) =>
    r.x < o.x + o.w + pad && o.x < r.x + r.w + pad && r.y < o.y + o.h + pad && o.y < r.y + r.h + pad;
  gsap.ticker.add(() => groups.forEach((g) => {
    if (!g.visible) return;
    const em = parseFloat(getComputedStyle(g.agents[0].el.querySelector('.pf-agent-label')!).fontSize) || 12;   // the label's own em, as in the CSS translate
    const placed: ReturnType<typeof box>[] = [];
    g.agents.forEach((a) => {
      const base = box(a);
      // Try: normal → flipped left → dropped below → both; keep the first that is clear of earlier labels.
      const options: [boolean, boolean][] = [[false, false], [true, false], [false, true], [true, true]];
      let chosen = options[0], rect = base;
      for (const [f, d] of options) {
        const r = { ...base, x: f ? base.x - base.w - 1.6 * em : base.x   /* matches the CSS translate on .is-flip */, y: d ? base.y + 2.4 * em : base.y };
        // Clear of earlier labels and inside the panel (a label near the right edge swings left).
        const inside = r.x >= 0 && r.x + r.w <= a.layer.clientWidth;
        if (inside && !placed.some((o) => hit(r, o))) { chosen = [f, d]; rect = r; break; }
      }
      a.el.classList.toggle('is-flip', chosen[0]);
      a.el.classList.toggle('is-drop', chosen[1]);
      placed.push(rect);
    });
  }));

  // Layout changes (fonts, resize): re-seat idle cursors on their current target.
  let raf = 0;
  const reseat = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => groups.forEach((g) => g.agents.forEach((a) => {
      if (a.running) return;
      a.tl?.kill(); a.tl = null; a.clearFocus();
      gsap.set(a.arrow, { scale: 1 }); gsap.set(a.text, { autoAlpha: 1 });
      a.place(a.i);
    })));
  };
  addEventListener('resize', reseat);
  document.fonts?.ready.then(reseat);
}
