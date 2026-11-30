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
    this.pos.x = p.x; this.pos.y = p.y;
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

  next() {
    this.i = (this.i + 1) % this.def.steps.length;
    const step = this.def.steps[this.i];
    const p = this.point(step);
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
    groups.push({ root, agents: defs.map((d, i) => new AgentCursor(d, layer, root, i)), visible: false });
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
