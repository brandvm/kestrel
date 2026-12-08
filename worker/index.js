// Sends the bare domain to www and plain http to https (301, path and query kept);
// everything else is the static site.
const CANONICAL_HOST = 'www.kestrelrisklabs.com';
const REDIRECT_HOSTS = new Set(['kestrelrisklabs.com']);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const wrongHost = REDIRECT_HOSTS.has(url.hostname);
    const insecure = url.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(url.hostname);
    if (wrongHost || insecure) {
      if (wrongHost) url.hostname = CANONICAL_HOST;
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
