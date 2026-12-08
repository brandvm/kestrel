// Only /api/* reaches this code (run_worker_first in wrangler.jsonc); every page and file is
// served straight from the static assets, which keeps those requests free and unlimited.
//
// POST /api/contact  — saves a Book a demo submission to D1 (table demo_requests).

const ROLES = ['Portfolio manager', 'CIO', 'Risk / Compliance', 'Analyst', 'Other'];
const AUMS = ['<$100M', '$100M–$1B', '$1B–$10B', '$10B+'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX = 200;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

async function contact(request, env) {
  if (request.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);

  // Same-site posts only: a browser on another site can't fill the table.
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ ok: false, error: 'Forbidden' }, 403);

  let data;
  try { data = await request.json(); } catch { return json({ ok: false, error: 'Invalid request' }, 400); }

  // Honeypot: a hidden field people never see. Bots that fill it get a quiet "ok" and nothing is saved.
  if (data.website) return json({ ok: true });

  const s = (k) => (typeof data[k] === 'string' ? data[k].trim().slice(0, MAX) : '');
  const f = { firstName: s('firstName'), lastName: s('lastName'), email: s('email'), company: s('company'), role: s('role'), aum: s('aum') };
  const errors = {};
  for (const [k, v] of Object.entries(f)) if (!v) errors[k] = 'Required';
  if (f.email && !EMAIL.test(f.email)) errors.email = 'Invalid email';
  if (f.role && !ROLES.includes(f.role)) errors.role = 'Invalid choice';
  if (f.aum && !AUMS.includes(f.aum)) errors.aum = 'Invalid choice';
  if (Object.keys(errors).length) return json({ ok: false, errors }, 422);

  await env.FORMS.prepare(
    'INSERT INTO demo_requests (first_name, last_name, email, company, role, aum, country, user_agent) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(f.firstName, f.lastName, f.email, f.company, f.role, f.aum, request.cf?.country ?? null, (request.headers.get('user-agent') ?? '').slice(0, 300)).run();

  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/contact') {
      try { return await contact(request, env); }
      catch (err) { console.error('contact failed', err); return json({ ok: false, error: 'Server error' }, 500); }
    }
    if (pathname.startsWith('/api/')) return json({ ok: false, error: 'Not found' }, 404);
    return env.ASSETS.fetch(request);
  },
};
