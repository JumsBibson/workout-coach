// One Cloudflare project serves two addresses: the website at plusexp.com and the app everywhere else (app.plusexp.com).
// It only runs for the paths in run_worker_first (wrangler.jsonc) and for files that don't exist. The rest is served directly.
const SITE = 'plusexp.com';
const PAGES = { '/': '/site/', '/privacy': '/site/privacy', '/sw.js': '/site/sw.js' };
const OLD = { '/index.html': '/', '/privacy.html': '/privacy' };
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // A phone won't follow a redirect for sw.js, so that one is answered at www too
    if (url.hostname === `www.${SITE}` && url.pathname !== '/sw.js') { url.hostname = SITE; return Response.redirect(url, 301); }
    if (url.hostname.replace('www.', '') === SITE) {
      if (OLD[url.pathname]) return Response.redirect(new URL(OLD[url.pathname], url), 301);
      if (PAGES[url.pathname]) return env.ASSETS.fetch(new Request(new URL(PAGES[url.pathname], url), request));
    }
    return env.ASSETS.fetch(request);
  },
};
