// One Cloudflare project serves two addresses: the website at plusexp.com and the app everywhere else (app.plusexp.com).
// It only runs for the paths in run_worker_first (wrangler.jsonc) and for files that don't exist. The rest is served directly.
// It also keeps the website's waiting list: an email, the day it was left and the day it was invited, nothing else. Only the owner of the app can read it or let people in.
import { DurableObject } from 'cloudflare:workers';
import { FIREBASE, OWNER } from '../config.js';
import { invite, ready } from './invite.js';

const SITE = 'plusexp.com';
const PAGES = { '/': '/site/', '/privacy': '/site/privacy', '/sw.js': '/site/sw.js' };
const OLD = { '/index.html': '/', '/privacy.html': '/privacy' };
const HOUR = 3600000, EACH = 6, ALL = 300, MOST = 5000; // sign-ups an hour from one connection, from everyone, and the longest the list gets
const say = (status, o) => Response.json(o, { status, headers: { 'cache-control': 'no-store' } });
const same = (req, url) => { try { return new URL(req.headers.get('origin')).host === url.host; } catch { return false; } };
export const clean = v => { const e = String(v ?? '').trim().toLowerCase(); return e.length <= 254 && /^[^\s@<>"',;:()\[\]\\]+@[^\s@<>"',;:()\[\]\\]+\.[^\s@<>"',;:()\[\]\\.]{2,}$/.test(e) ? e : null; };

async function join(req, env, url) {
  if (req.method !== 'POST' || !same(req, url)) return say(403, { error: 'origin' });
  if (+req.headers.get('content-length') > 2000) return say(413, { error: 'size' });
  const f = new URLSearchParams((await req.text()).slice(0, 2000));
  if (f.get('website')) return say(200, { ok: true }); // a box people can't see: only robots fill it in
  const email = clean(f.get('email')); if (!email) return say(400, { error: 'email' });
  const r = await list(env).join(email, req.headers.get('cf-connecting-ip') || '');
  return r === 'ok' ? say(200, { ok: true }) : say(r === 'slow' ? 429 : 503, { error: r }); // the answer never says whether the email was already there
}
// Google checks the sign-in and says whose it is. It must be the owner's confirmed email.
async function isOwner(req, env) {
  const idToken = /^Bearer (\S{20,4000})$/.exec(req.headers.get('authorization') || '')?.[1]; if (!idToken) return false;
  const r = await fetch(`${env.AUTH || 'https://identitytoolkit.googleapis.com'}/v1/accounts:lookup?key=${FIREBASE.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken }) });
  if (!r.ok) return false;
  const u = (await r.json()).users?.[0]; if (!u?.emailVerified || !u.email) return false;
  const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(u.email.toLowerCase())))].map(b => b.toString(16).padStart(2, '0')).join('');
  return h === (env.OWNER || OWNER);
}
async function waiting(req, env, url) {
  if (req.method !== 'POST' || !same(req, url) || !await isOwner(req, env)) return say(403, { error: 'owner' });
  const b = await req.json().catch(() => ({}));
  if (typeof b.drop === 'string') await list(env).drop(b.drop);
  let done; if (typeof b.invite === 'string') {
    const email = clean(b.invite); if (!email) return say(400, { error: 'email' });
    done = await invite(email, env); if (!done.error) await list(env).invited(email);
  }
  return say(200, { people: await list(env).all(), ready: ready(env), done });
}
const list = env => env.LIST.get(env.LIST.idFromName('all'));

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // A phone won't follow a redirect for sw.js, so that one is answered at www too
    if (url.hostname === `www.${SITE}` && url.pathname !== '/sw.js') { url.hostname = SITE; return Response.redirect(url, 301); }
    if (url.hostname.replace('www.', '') === SITE) {
      if (url.pathname === '/join') return join(request, env, url);
      if (OLD[url.pathname]) return Response.redirect(new URL(OLD[url.pathname], url), 301);
      if (PAGES[url.pathname]) return env.ASSETS.fetch(new Request(new URL(PAGES[url.pathname], url), request));
    } else if (url.pathname === '/waiting') return waiting(request, env, url);
    return env.ASSETS.fetch(request);
  },
};

export class List extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.sql.exec('CREATE TABLE IF NOT EXISTS people (email TEXT PRIMARY KEY, at INTEGER)');
    if (!this.sql.exec("SELECT name FROM pragma_table_info('people') WHERE name = 'invited'").toArray().length) this.sql.exec('ALTER TABLE people ADD COLUMN invited INTEGER');
    this.tries = new Map(); this.since = 0; // counted in memory for an hour, never stored
  }
  join(email, from) {
    const t = Date.now(); if (t - this.since > HOUR) { this.tries.clear(); this.since = t; }
    const n = (this.tries.get(from) || 0) + 1, all = (this.tries.get('all') || 0) + 1; if (n > EACH || all > ALL) return 'slow';
    this.tries.set(from, n).set('all', all);
    if (this.sql.exec('SELECT COUNT(*) AS n FROM people').one().n >= MOST) return 'full';
    this.sql.exec('INSERT OR IGNORE INTO people (email, at) VALUES (?, ?)', email, t); return 'ok';
  }
  invited(email) { const t = Date.now(); this.sql.exec('INSERT INTO people (email, at, invited) VALUES (?, ?, ?) ON CONFLICT (email) DO UPDATE SET invited = excluded.invited', email, t, t); }
  all() { return this.sql.exec('SELECT email, at, invited FROM people ORDER BY at DESC, email').toArray(); }
  drop(email) { this.sql.exec('DELETE FROM people WHERE email = ?', email); }
}
