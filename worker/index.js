// Every address lands on https://www.kestrelrisklabs.com: any other hostname (the bare domain,
// kestrel.<account>.workers.dev, a domain attached later) and plain http get a 301 there, path and
// query kept. Branch preview URLs (<alias>-kestrel.<account>.workers.dev) and local dev are left
// alone so previews keep working. Everything else is the static site.
const CANONICAL_HOST = 'www.kestrelrisklabs.com';

const isPreview = (host) => host.endsWith('.workers.dev') && !host.startsWith('kestrel.');
const isLocal = (host) => host === 'localhost' || host === '127.0.0.1' || host === '[::1]';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname;
    if (!isPreview(host) && !isLocal(host) && (host !== CANONICAL_HOST || url.protocol !== 'https:')) {
      url.hostname = CANONICAL_HOST;
      url.protocol = 'https:';
      url.port = '';
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
