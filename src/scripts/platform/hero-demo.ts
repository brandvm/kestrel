// Platform hero: tab switch, live panes and the scripted cursor demo (a guided screen recording).
// Ported from the user's prototype artifact. Loops Risk → Alerts → AI. A real tab click restarts the demo
// from that tab; any other real click stops the cursor and simply interacts. Paused off screen and in
// hidden tabs; no cursor under reduced motion.
import { reducedMotion } from '@/scripts/modules/gsap';
import {
  C, lvlC, holdings, factors, baseAlerts, newAlert, AI_LIST, Q, A, CHANGES, ic,
  type Alert, type Holding, ink } from './hero-data';

type Tab = 'risk' | 'alerts' | 'ai';
const ORDER: Tab[] = ['risk', 'alerts', 'ai'];
const STOP = Symbol('stop');

function init(root: HTMLElement) {
  if (root.dataset.ready) return;
  root.dataset.ready = '1';

  const app = root.querySelector<HTMLElement>('[data-app]')!;
  // Phones show the app scaled to a picture (controls ~10px tall): there it plays on its own and is inert,
  // so its tiny controls leave the tap and tab order. Tablets and up keep it interactive.
  const small = matchMedia('(max-width: 767px)');
  const syncInert = () => { app.inert = small.matches; };
  syncInert(); small.addEventListener('change', syncInert);
  const cur = root.querySelector<HTMLElement>('[data-cursor]')!;
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s);
  const logos: Record<string, string> = JSON.parse(root.dataset.logos || '{}');
  const markSvg = root.querySelector('.pf-side-logo')?.outerHTML.replace('pf-side-logo', 'ai-mark') ?? '';

  // ---------- state ----------
  let hSel = 0;
  let hFilter: 'All' | Holding['l'] = 'All';
  let alerts: Alert[] = baseAlerts();
  let aSel = 2;
  let tab: Tab = 'risk';

  const pill = (l: string, c: string) => `<span class="pill" style="background:${c}1f;color:${ink(c)}"><span class="dot" style="background:${c}"></span>${l}</span>`;
  const avatar = (h: Holding, xl = false) => {
    const k = h.crop;
    return `<span class="av${xl ? ' xl' : ''}" style="background:${k.bg ?? '#fff'}"><img src="${logos[h.logo]}" alt="" style="left:${k.l}%;top:${k.t}%;width:${k.w}%;height:${k.h}%"></span>`;
  };
  const afterPaint = (fn: () => void) => requestAnimationFrame(() => requestAnimationFrame(fn));

  // ---------- RISK ----------
  function renderRiskList() {
    const rows = holdings.map((h, i) => ({ h, i })).filter(({ h }) => hFilter === 'All' || h.l === hFilter);
    $('#pf-L-risk')!.innerHTML = `<span class="pic">${ic('gauge')}</span><h2 class="ptitle">Risk scores</h2>
    <div class="chips">${(['All', 'High', 'Medium', 'Low'] as const).map((f) => `<button type="button" class="chip${f === hFilter ? ' on' : ''}" data-filter="${f}">${f}</button>`).join('')}</div>
    <div class="stack">${rows.map(({ h, i }) => `<button type="button" class="card${i === hSel ? ' sel' : ''}" data-hold="${i}">
      <span class="sb" style="width:100%"><span class="row" style="gap:.5714em">${avatar(h)}<span><span class="t" style="display:block">${h.n}</span><span class="s" style="display:block">${h.s}</span></span></span>
      <span class="row" style="gap:.4581em"><span class="dot" style="background:${lvlC[h.l]};width:.4em;height:.4em"></span><span class="val">${h.v}</span></span></span>
      <span class="track" style="width:100%"><i style="width:${h.v}%;background:${lvlC[h.l]}"></i></span></button>`).join('')}</div>`;
  }
  function spark(vals: number[], col: string) {
    const W = 420, H = 90, max = 80, min = 10;
    const pts = vals.map((v, i) => [i * (W / (vals.length - 1)), H - ((v - min) / (max - min)) * H]);
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const cx = (x0 + x1) / 2; d += ` C${cx} ${y0} ${cx} ${y1} ${x1} ${y1}`; }
    return `<svg viewBox="0 0 ${W} ${H + 4}" preserveAspectRatio="none" style="width:100%;height:6.2857em;flex:none"><defs><linearGradient id="pf-sg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${col}" stop-opacity=".16"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${W} ${H + 4} L0 ${H + 4}Z" fill="url(#pf-sg)"/><path class="spark-line" d="${d}" stroke="${col}" stroke-width="2" fill="none" vector-effect="non-scaling-stroke" pathLength="100" style="stroke-dasharray:100;stroke-dashoffset:100"/></svg>`;
  }
  function count(el: HTMLElement, to: number) {
    if (reducedMotion()) { el.textContent = String(to); return; }
    const t0 = performance.now(), d = 800;
    const f = (t: number) => { const k = Math.min(1, (t - t0) / d); el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
  function renderRiskDetail() {
    const h = holdings[hSel], c = lvlC[h.l];
    const delta = h.d > 0 ? `+${h.d} this week` : h.d < 0 ? `−${-h.d} this week` : 'No change this week';
    const dc = h.d > 0 ? C.high : h.d < 0 ? C.low : C.mid;
    $('#pf-D-risk')!.innerHTML = `<div class="sb"><div class="row" style="gap:.8em"><span class="meta">Updated 12 sec ago</span>${pill(h.l, c)}</div><div class="icons">${ic('expand')}${ic('more')}${ic('x')}</div></div>
    <div class="row" style="gap:.8em">${avatar(h, true)}<div><div style="font-size:1.6032em;letter-spacing:-.02em;line-height:1.15">${h.n}</div><div class="meta" style="font-size:.8016em;margin-top:.2em">${h.s} · ${h.p} of portfolio</div></div></div>
    <div class="sb" style="align-items:flex-end"><div style="display:flex;flex-direction:column;gap:.229em"><div class="cap">Risk score</div><div class="row" style="align-items:baseline;gap:.3436em"><span class="big" data-rv>0</span><span class="meta" style="font-size:1.0306em">/ 100</span></div><div style="font-size:.7443em;font-weight:500;color:${ink(dc)}">${delta}</div></div>
    <svg viewBox="0 0 200 110" style="width:11.4516em;height:auto"><path d="M14 100 A86 86 0 0 1 186 100" fill="none" stroke="#45272412" stroke-width="20"/><path class="gauge-arc" data-gauge d="M14 100 A86 86 0 0 1 186 100" fill="none" stroke="${c}" stroke-width="20" pathLength="100" style="stroke-dasharray:100;stroke-dashoffset:100"/></svg></div>
    <div class="hr"></div><div class="h3">What drives the score</div>
    <div style="display:flex;flex-direction:column;gap:.9161em">${factors.map((f, i) => { const v = h.f[i], cc = v > 66 ? C.high : v > 40 ? C.med : C.low; return `<div class="fac"><div class="sb"><span>${f}</span><span class="meta">${v} / 100</span></div><div class="track lg" style="height:.2857em"><i data-w="${v}" style="width:0;background:${cc}"></i></div></div>`; }).join('')}</div>
    <div class="h3">Score history · 30 days</div>${spark(h.h.map((v) => 90 - v), c)}`;
    afterPaint(() => {
      const g = $('#pf-D-risk [data-gauge]'); if (g) g.style.strokeDashoffset = String(100 - h.v);
      root.querySelectorAll<HTMLElement>('#pf-D-risk [data-w]').forEach((b) => (b.style.width = `${b.dataset.w}%`));
      const sp = $('#pf-D-risk .spark-line'); if (sp) sp.style.strokeDashoffset = '0';
      const rv = $('#pf-D-risk [data-rv]'); if (rv) count(rv, h.v);
    });
  }
  function selectHolding(i: number) { hSel = i; renderRiskList(); renderRiskDetail(); }
  function setFilter(f: typeof hFilter) {
    hFilter = f;
    if (f !== 'All' && holdings[hSel].l !== f) { hSel = holdings.findIndex((h) => h.l === f); renderRiskDetail(); }
    renderRiskList();
  }

  // ---------- ALERTS ----------
  function renderAlertList(fresh?: number) {
    const G: [Alert['g'], string][] = [['review', 'Needs review'], ['mon', 'Monitoring'], ['res', 'Resolved']];
    $('#pf-L-alerts')!.innerHTML = `<span class="pic">${ic('bell')}</span><h2 class="ptitle">Alerts</h2>` + G.map(([g, l]) => {
      const it = alerts.filter((a) => a.g === g); if (!it.length) return '';
      return `<div class="grp"><div class="grph">${l}<em>${it.length}</em></div>${it.map((a) => `<button type="button" class="card${a.id === aSel ? ' sel' : ''}${a.id === fresh ? ' new' : ''}" data-alert="${a.id}"><span class="sb" style="width:100%"><span class="row" style="gap:.4em;font-size:.6871em;font-weight:500;color:${ink(a.c)}"><span class="dot" style="background:${a.c};width:.5em;height:.5em"></span>${a.st}</span><span class="meta" style="font-size:.6871em">${a.time}</span></span><span style="font-size:.8016em;line-height:1.3">${a.t}</span></button>`).join('')}</div>`;
    }).join('');
  }
  function renderAlertDetail() {
    const a = alerts.find((x) => x.id === aSel); if (!a) return;
    const done = a.g === 'res';
    $('#pf-D-alerts')!.innerHTML = `<div class="sb"><div class="row" style="gap:.8em"><span class="row meta" style="gap:.4em"><span style="width:1.1em;height:1.1em;display:block">${ic('cal')}</span>${a.date}</span>${pill(a.st, a.c)}</div><div class="icons">${ic('expand')}${ic('more')}${ic('x')}</div></div>
    <div class="row" style="gap:.7143em;font-size:1.6032em;letter-spacing:-.02em;line-height:1.15;align-items:flex-start"><span style="width:.75em;height:.75em;margin-top:.2em;border:1.5px solid ${done ? a.c : C.ink};border-radius:.2em;flex:none;display:grid;place-items:center;background:${done ? a.c : 'transparent'};color:#fff;font-size:.6em">${done ? '✓' : ''}</span>${a.t}</div>
    <p class="meta" style="font-size:.8016em;line-height:1.6;margin:0">${a.d}</p>
    <div class="chartbox"><div class="sb" style="margin-bottom:.6em"><span style="font-size:.8016em;font-weight:500">Volatility · last 30 days</span><span class="meta" style="font-size:.6871em">Alert threshold</span></div>
    <svg viewBox="0 0 440 120" preserveAspectRatio="none" style="width:100%;height:8.5714em"><defs><linearGradient id="pf-ag" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a.c}" stop-opacity=".16"/><stop offset="1" stop-color="${a.c}" stop-opacity="0"/></linearGradient></defs>
    <path d="M0 96 C30 92 50 100 78 90 S122 88 144 84 S186 90 210 78 S250 70 274 56 S312 36 336 28 S384 18 440 12 L440 120 L0 120Z" fill="url(#pf-ag)" class="fade" data-aarea/>
    <path class="alert-line" data-aline d="M0 96 C30 92 50 100 78 90 S122 88 144 84 S186 90 210 78 S250 70 274 56 S312 36 336 28 S384 18 440 12" stroke="${a.c}" stroke-width="2" vector-effect="non-scaling-stroke" fill="none" pathLength="100" style="stroke-dasharray:100;stroke-dashoffset:100"/>
    <path d="M0 60H440" stroke="#452724" stroke-opacity=".35" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>
    <g class="fade" data-amark><circle cx="268" cy="60" r="5" fill="#fff" stroke="${a.c}" stroke-width="2"/></g></svg></div>
    <div class="facts"><div class="r"><span>${ic('target')}Threshold</span><b style="font-weight:500">${a.th}</b></div><div class="r"><span>${ic('gauge')}Risk score</span><b style="font-weight:500">${a.sc}</b></div><div class="r"><span>${ic('bell')}Sent to</span><b style="font-weight:500">Email · Slack #risk-desk</b></div></div>
    <div class="btns"><button type="button" class="btn dark" data-ack="${a.id}">${done ? 'Acknowledged ✓' : 'Acknowledge'}</button><button type="button" class="btn">Snooze 24h</button><button type="button" class="btn">Adjust threshold</button></div>`;
    afterPaint(() => {
      const l = $('#pf-D-alerts [data-aline]'); if (l) l.style.strokeDashoffset = '0';
      $('#pf-D-alerts [data-aarea]')?.classList.add('in');
      setTimeout(() => $('#pf-D-alerts [data-amark]')?.classList.add('in'), reducedMotion() ? 0 : 900);
    });
  }
  function selectAlert(id: number) { aSel = id; renderAlertList(); renderAlertDetail(); }
  function pushNewAlert() { if (alerts.some((a) => a.id === 1)) return; alerts.unshift({ ...newAlert }); renderAlertList(1); }
  function ack(id: number) {
    const a = alerts.find((x) => x.id === id); if (!a || a.g === 'res') return;
    Object.assign(a, { g: 'res', st: 'Acknowledged', c: C.low, time: 'now' });
    renderAlertList(); renderAlertDetail();
  }

  // ---------- AI ----------
  function renderAI() {
    $('#pf-L-ai')!.innerHTML = `<span class="pic">${ic('spark')}</span><h2 class="ptitle">AI insights</h2><div class="stack">${AI_LIST.map(([t, d, s], i) => `<div class="card${i === 0 ? ' sel' : ''}"><span class="sb" style="width:100%"><span class="t">${t}</span><span class="s" style="margin:0">${d}</span></span><span class="s" style="margin:0">${s}</span></div>`).join('')}</div>`;
    $('#pf-D-ai')!.innerHTML = `<div class="sb"><span class="row meta" style="gap:.5em"><span style="width:1.1em;height:1.1em;display:block;color:${C.high}">${ic('spark')}</span>Kestrel AI · Northwind Capital</span><div class="icons">${ic('share')}${ic('more')}${ic('x')}</div></div>
    <div class="conv" data-conv><div class="empty" data-empty>${ic('spark')}<span>Ask anything about your portfolio.<br>Kestrel answers in plain language.</span></div></div>
    <div class="ask" data-ask><span class="ph" data-ph>Ask Kestrel about your portfolio…</span><button type="button" class="send" data-send aria-label="Send">${ic('arrow')}</button></div>`;
  }
  async function aiAnswer(tok: number) {
    const conv = $('#pf-D-ai [data-conv]')!;
    $('#pf-D-ai [data-empty]')?.remove();
    conv.insertAdjacentHTML('beforeend', `<div class="q fade" data-qq>${Q}</div>`);
    await sleep(30, tok); $('#pf-D-ai [data-qq]')?.classList.add('in');
    const ph = $('#pf-D-ai [data-ph]')!; ph.textContent = 'Ask Kestrel about your portfolio…'; ph.classList.remove('typed'); $('#pf-D-ai [data-ask]')!.classList.remove('focus');
    await sleep(250, tok);
    conv.insertAdjacentHTML('beforeend', `<div data-ab style="display:flex;flex-direction:column;gap:.8571em"><div class="row" style="gap:.5em;font-size:.8016em"><span style="display:block;width:1.3em">${markSvg}</span><b style="font-weight:500">Kestrel AI</b><span class="meta" style="font-size:.8571em">just now</span></div><div class="typing" data-ty><i></i><i></i><i></i></div></div>`);
    await sleep(550, tok);
    $('#pf-D-ai [data-ty]')?.remove();
    const ab = $('#pf-D-ai [data-ab]')!;
    ab.insertAdjacentHTML('beforeend', '<div class="ans" data-ans></div>');
    const ans = $('#pf-D-ai [data-ans]')!;
    let html = '';
    for (const w of A.split(' ')) { html += (html ? ' ' : '') + w; ans.innerHTML = html; await sleep(22, tok); }
    ab.insertAdjacentHTML('beforeend', `<div class="changes fade" data-step>${CHANGES.map(([l, v, c]) => `<div class="r"><span class="row" style="gap:.6em"><span class="dot" style="background:${c}"></span>${l}</span><b style="font-weight:500">${v}</b></div>`).join('')}</div>
    <div class="cap fade" data-step style="margin-top:.4em">Suggested next step</div><div class="sug fade" data-step><div><b style="font-weight:500">Trim Tesla to 4% of the portfolio</b><div style="color:${ink(C.low)};font-size:.857em;font-weight:500;margin-top:.2em">Expected risk score 72 → 55</div></div><button type="button" class="btn dark" data-review>Review</button></div>`);
    for (const el of root.querySelectorAll('#pf-D-ai [data-step]')) { await sleep(220, tok); el.classList.add('in'); }
  }
  /** Reduced motion / static: show the finished answer at once. */
  function aiStatic() {
    const tok = run;
    aiAnswer(tok).catch(() => {});
  }

  // ---------- tabs ----------
  function setTab(k: Tab) {
    tab = k;
    root.querySelectorAll<HTMLElement>('[data-tab]').forEach((b) => { const on = b.dataset.tab === k; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', String(on)); });
    root.querySelectorAll<HTMLElement>('.pf-pane').forEach((p) => p.classList.toggle('is-on', p.id.endsWith(`-${k}`)));
    root.querySelectorAll<HTMLElement>('[data-nav]').forEach((n) => n.classList.toggle('is-on', n.dataset.nav === k));
    app.setAttribute('aria-labelledby', `pf-tab-${k}`);
    if (k === 'risk') renderRiskDetail();
    if (k === 'alerts') renderAlertDetail();
  }

  // ---------- pause: off screen or hidden tab ----------
  let visible = false;
  let waiters: (() => void)[] = [];
  const paused = () => !visible || document.hidden;
  const resume = () => { if (!paused()) { const w = waiters; waiters = []; w.forEach((f) => f()); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; resume(); }, { threshold: 0.15 }).observe(app);
  document.addEventListener('visibilitychange', resume);

  // ---------- cursor engine ----------
  let run = 0;
  let pos = { x: 0, y: 0 };
  async function sleep(ms: number, tok: number) {
    await new Promise((r) => setTimeout(r, ms));
    while (paused() && tok === run) await new Promise<void>((r) => waiters.push(r));
    if (tok !== run) throw STOP;
  }
  function place(x: number, y: number) { pos = { x, y }; cur.style.transform = `translate(${x}px, ${y}px)`; }
  async function moveTo(sel: string, tok: number, dx = 0, dy = 0) {
    const el = root.querySelector<HTMLElement>(sel); if (!el) return;
    const r = el.getBoundingClientRect(), s = app.getBoundingClientRect();
    const em = parseFloat(getComputedStyle(app).fontSize) / 14; // offsets are in px at the 1440 frame
    place(r.left - s.left + r.width / 2 + dx * em, r.top - s.top + r.height / 2 + dy * em);
    await sleep(450, tok);
  }
  async function click(tok: number, fn?: () => void) {
    cur.classList.add('is-down');
    const rp = document.createElement('span'); rp.className = 'pf-ripple'; rp.style.left = `${pos.x}px`; rp.style.top = `${pos.y}px`;
    app.appendChild(rp); setTimeout(() => rp.remove(), 600);
    await sleep(110, tok); cur.classList.remove('is-down'); fn?.(); await sleep(150, tok);
  }

  async function playRisk(tok: number) {
    hSel = 0; hFilter = 'All'; renderRiskList(); renderRiskDetail(); await sleep(500, tok);
    await moveTo('[data-hold="1"]', tok, 40); await click(tok, () => selectHolding(1)); await sleep(1300, tok);
    await moveTo('[data-filter="High"]', tok); await click(tok, () => setFilter('High')); await sleep(900, tok);
    await moveTo('[data-hold="0"]', tok, 40); await click(tok, () => selectHolding(0)); await sleep(1300, tok);
    hFilter = 'All'; renderRiskList();
  }
  async function playAlerts(tok: number) {
    alerts = baseAlerts(); aSel = 2; renderAlertList(); renderAlertDetail(); await sleep(400, tok);
    pushNewAlert(); await sleep(700, tok);
    await moveTo('[data-alert="1"]', tok, 40); await click(tok, () => selectAlert(1)); await sleep(1500, tok);
    await moveTo('[data-ack]', tok); await click(tok, () => ack(1)); await sleep(1300, tok);
  }
  async function playAI(tok: number) {
    renderAI(); await sleep(300, tok);
    const ph = () => $('#pf-D-ai [data-ph]')!;
    await moveTo('#pf-D-ai [data-ask]', tok, -80);
    await click(tok, () => { $('#pf-D-ai [data-ask]')!.classList.add('focus'); ph().classList.add('typed'); ph().innerHTML = '<span class="caret"></span>'; });
    let s = '';
    for (const ch of Q) { s += ch; ph().innerHTML = `${s}<span class="caret"></span>`; await sleep(22, tok); }
    await moveTo('#pf-D-ai [data-send]', tok); await click(tok); await aiAnswer(tok);
    await moveTo('#pf-D-ai [data-review]', tok); await sleep(1400, tok);
  }
  const PLAY: Record<Tab, (tok: number) => Promise<void>> = { risk: playRisk, alerts: playAlerts, ai: playAI };

  async function demo(tok: number, from: Tab) {
    cur.style.opacity = '1';
    let i = ORDER.indexOf(from);
    for (;;) { const k = ORDER[i % 3]; setTab(k); await PLAY[k](tok); await sleep(500, tok); i++; }
  }
  function start(from: Tab) {
    const tok = ++run;
    if (reducedMotion()) { cur.style.opacity = '0'; showStatic(from); return; }
    demo(tok, from).catch((e) => { if (e !== STOP) console.error(e); });
  }
  /** Reduced motion: switch tabs without the cursor; the AI tab shows its finished answer. */
  function showStatic(k: Tab) {
    setTab(k);
    if (k === 'ai') { renderAI(); aiStatic(); }
  }

  // ---------- real clicks ----------
  root.addEventListener('click', (e) => {
    if (!e.isTrusted) return;
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-tab],[data-hold],[data-filter],[data-alert],[data-ack],[data-send]');
    if (!t) return;
    if (t.dataset.tab) { start(t.dataset.tab as Tab); return; }
    run++; cur.style.opacity = '0';
    if (t.dataset.hold) selectHolding(+t.dataset.hold);
    else if (t.dataset.filter) setFilter(t.dataset.filter as typeof hFilter);
    else if (t.dataset.alert) selectAlert(+t.dataset.alert);
    else if (t.dataset.ack) ack(+t.dataset.ack);
    else if (t.hasAttribute('data-send') && !$('#pf-D-ai [data-qq]')) { const tok = ++run; aiAnswer(tok).catch(() => {}); }
  });

  // ---------- story hand-off (scripts/platform/story.ts) ----------
  // While the scroll story runs, the demo stops and the app rests on Risk scores (the list the story
  // flies out); scrolling back to the hero restarts it.
  root.addEventListener('pf:story-start', () => {
    run++; cur.style.opacity = '0';
    hSel = 0; hFilter = 'All'; setTab('risk'); renderRiskList();
  });
  root.addEventListener('pf:story-end', () => start('risk'));

  // ---------- boot ----------
  renderRiskList(); renderAlertList(); renderAI(); setTab('risk');
  place(app.clientWidth * 0.73, app.clientHeight * 0.85);
  start('risk');
}

function boot() { document.querySelectorAll<HTMLElement>('[data-platform-hero]').forEach(init); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
