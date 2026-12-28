// One Cloudflare project serves two addresses: the website at plusexp.com and the app everywhere else (app.plusexp.com).
// It only runs for the paths in run_worker_first (wrangler.jsonc) and for files that don't exist. The rest is served directly.
// It also keeps the website's waiting list: an email, the day it was left and the day it was invited, nothing else. Only the owner of the app can read it or let people in.
import { DurableObject } from 'cloudflare:workers';
import { FIREBASE, OWNER } from '../config.js';
import { invite, password, passFor, ready, sendCode, whose } from './invite.js';

const SITE = 'plusexp.com';
const PAGES = { '/': '/site/', '/privacy': '/site/privacy', '/sw.js': '/site/sw.js' };
const OLD = { '/index.html': '/', '/privacy.html': '/privacy' };
// Cloudflare Turnstile, the "are you human" check. The site key is public. The check is on once this is filled in and the TURNSTILE_KEY secret is saved on the Worker.
const HUMAN = '0x4AAAAAAHEA0zjlZX6Tc_iU';
const HOUR = 3600000, HUSH = 600000, EACH = 6, ALL = 300, MOST = 5000; // HUSH: at most one alert in ten minutes. Then sign-ups an hour from one connection, from everyone, and the longest the list gets
const say = (status, o) => Response.json(o, { status, headers: { 'cache-control': 'no-store' } });
const same = (req, url) => { try { return new URL(req.headers.get('origin')).host === url.host; } catch { return false; } };
export const clean = v => { const e = String(v ?? '').trim().toLowerCase(); return e.length <= 254 && /^[^\s@<>"',;:()\[\]\\]+@[^\s@<>"',;:()\[\]\\]+\.[^\s@<>"',;:()\[\]\\.]{2,}$/.test(e) ? e : null; };

const human = env => env.TURNSTILE_KEY ? env.HUMAN || HUMAN : '';
async function person(token, req, env, url) {
  if (!token || token.length > 2048) return false;
  const r = await fetch(env.VERIFY || 'https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({ secret: env.TURNSTILE_KEY.trim(), response: token, remoteip: req.headers.get('cf-connecting-ip') || '' }) });
  const b = await r.json(); if (b['error-codes']?.some(c => /secret/.test(c))) throw new Error('TURNSTILE_KEY is wrong');
  return b.success === true && b.hostname === url.hostname;
}
async function join(req, env, url) {
  if (req.method === 'GET') return say(200, { human: human(env) });
  if (req.method !== 'POST' || !same(req, url)) return say(403, { error: 'origin' });
  if (+req.headers.get('content-length') > 2000) return say(413, { error: 'size' });
  const f = new URLSearchParams((await req.text()).slice(0, 2000));
  if (f.get('website')) return say(200, { ok: true }); // a box people can't see: only robots fill it in
  const email = clean(f.get('email')); if (!email) return say(400, { error: 'email' });
  if (human(env)) { let ok; try { ok = await person(f.get('cf-turnstile-response'), req, env, url); } catch { return say(503, { error: 'check' }); } if (!ok) return say(403, { error: 'human' }); }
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
  if (b.bell && typeof b.bell === 'object') await list(env).bell(b.bell);
  let done; if (typeof b.invite === 'string') {
    const email = clean(b.invite); if (!email) return say(400, { error: 'email' });
    done = await invite(email, env); if (!done.error) await list(env).invited(email);
  }
  return say(200, { people: await list(env).all(), ready: ready(env), human: !!human(env), done });
}
// A themed password email. Limited, so nobody can use it to fill someone's inbox or use up the day's emails.
async function forgot(req, env, url) {
  if (req.method !== 'POST' || !same(req, url)) return say(403, { error: { message: 'ORIGIN' } });
  const b = await req.json().catch(() => ({})), email = clean(b?.email); if (!email) return say(400, { error: { message: 'INVALID_EMAIL' } });
  if (!await list(env).may(email, req.headers.get('cf-connecting-ip') || '')) return say(429, { error: { message: 'TOO_MANY_ATTEMPTS_TRY_LATER' } });
  const r = await password(email, env);
  return r === 'ok' ? say(200, { ok: true }) : r === 'unknown' ? say(400, { error: { message: 'EMAIL_NOT_FOUND' } }) : say(503, { error: { message: 'USE_GOOGLE' } });
}
// Signing in with a 6-digit code. { email } sends one and gives a ticket, and { email, ticket, code } swaps the right code for a pass to sign in with.
// Only the phone holding the ticket can try the code, so nobody else can guess it or use up its tries.
// An email that hasn't been let in gets the same answers at the same speed, but no email.
async function code(req, env, url) {
  const no = (status, message) => say(status, { error: { message } }), min = +(env.PAD ?? 1500);
  if (req.method !== 'POST' || !same(req, url)) return no(403, 'ORIGIN');
  if (+req.headers.get('content-length') > 2000) return no(413, 'SIZE');
  const b = await req.json().catch(() => ({})), email = clean(b?.email), ticket = /^[\w-]{32}$/.test(b?.ticket) ? b.ticket : null; if (!email) return no(400, 'INVALID_EMAIL');
  if (!ready(env).add || !ready(env).mail) return no(503, 'USE_PASSWORD');
  if (b.code !== undefined) {
    const digits = String(b.code).replace(/\s/g, ''), r = ticket && /^\d{6}$/.test(digits) ? await list(env).tryCode(email, ticket, digits) : { no: ticket ? 'CODE_WRONG' : 'CODE_OLD' };
    if (r.no) return no(400, r.no); try { return say(200, { token: await passFor(r.uid, env) }); } catch (e) { console.error('sign-in pass', e.message); return no(503, 'USE_PASSWORD'); }
  }
  if (!await list(env).mayCode(email, req.headers.get('cf-connecting-ip') || '')) return no(429, 'TOO_MANY_ATTEMPTS_TRY_LATER');
  const wait = new Promise(r => setTimeout(r, min));
  try {
    const uid = await whose(email, env), r = await list(env).newCode(email, uid, ticket); if (!r) return no(503, 'USE_PASSWORD');
    if (uid) await sendCode(email, r.code, env); await wait; return say(200, { ticket: r.ticket });
  } catch (e) { console.error('sign-in code', e.message); return no(503, 'USE_PASSWORD'); }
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
    else if (url.pathname === '/password') return forgot(request, env, url);
    else if (url.pathname === '/code') return code(request, env, url);
    return env.ASSETS.fetch(request);
  },
};

export class List extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.sql.exec('CREATE TABLE IF NOT EXISTS people (email TEXT PRIMARY KEY, at INTEGER)');
    if (!this.sql.exec("SELECT name FROM pragma_table_info('people') WHERE name = 'invited'").toArray().length) this.sql.exec('ALTER TABLE people ADD COLUMN invited INTEGER');
    this.sql.exec('CREATE TABLE IF NOT EXISTS bells (endpoint TEXT PRIMARY KEY, p256dh TEXT, auth TEXT)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS asks (who TEXT, at INTEGER)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS codes (ticket TEXT PRIMARY KEY, email TEXT, uid TEXT, born INTEGER, until INTEGER, tries INTEGER); CREATE TABLE IF NOT EXISTS codeasks (who TEXT, at INTEGER)');
    this.tries = new Map(); this.since = 0; // counted in memory for an hour, never stored
  }
  // Password emails: three an hour to one address, ten an hour from one connection, sixty a day in all. Kept for a day, scrambled.
  async may(email, from) {
    const t = Date.now(), hide = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join(''), [to, by] = [await hide(`to ${email}`), await hide(`by ${from}`)];
    this.sql.exec('DELETE FROM asks WHERE at < ?', t - 24 * HOUR); const n = (where, ...v) => this.sql.exec(`SELECT COUNT(*) AS n FROM asks WHERE ${where}`, ...v).one().n;
    if (n('who = ? AND at > ?', to, t - HOUR) >= 3 || n('who = ? AND at > ?', by, t - HOUR) >= 10 || n('1') >= 120) return false;
    this.sql.exec('INSERT INTO asks VALUES (?, ?), (?, ?)', to, t, by, t); return true;
  }
  // Sign-in codes: five an hour to one address, fifteen an hour from one connection, eighty real emails a day in all.
  async mayCode(email, from) {
    const t = Date.now(), hide = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join(''), [to, by] = [await hide(`to ${email}`), await hide(`by ${from}`)];
    this.sql.exec('DELETE FROM codeasks WHERE at < ?', t - 24 * HOUR); this.sql.exec('DELETE FROM codes WHERE until < ?', t);
    const n = who => this.sql.exec('SELECT COUNT(*) AS n FROM codeasks WHERE who = ? AND at > ?', who, t - HOUR).one().n;
    if (n(to) >= 5 || n(by) >= 15) return false;
    this.sql.exec('INSERT INTO codeasks VALUES (?, ?), (?, ?)', to, t, by, t); return true;
  }
  // The code is worked out from the ticket with a key that never leaves here, so no code is ever stored. Asking again gives the same one for up to half an hour, so any email that turns up works.
  async digits(ticket) {
    this.mac ||= await this.ctx.blockConcurrencyWhile(async () => { let k = await this.ctx.storage.get('mac'); if (!k) { k = crypto.getRandomValues(new Uint8Array(32)); await this.ctx.storage.put('mac', k); } return crypto.subtle.importKey('raw', k, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); });
    const h = new DataView(await crypto.subtle.sign('HMAC', this.mac, new TextEncoder().encode(ticket))); return String(Number(h.getBigUint64(0) % 1000000n)).padStart(6, '0');
  }
  async newCode(email, uid, ticket) {
    const t = Date.now(); if (uid && this.sql.exec("SELECT COUNT(*) AS n FROM codeasks WHERE who = 'sent'").one().n >= 80) return null;
    const was = ticket && this.sql.exec('SELECT * FROM codes WHERE ticket = ? AND email = ? AND until > ? AND tries < 5 AND born > ?', ticket, email, t, t - 20 * 60000).toArray()[0];
    if (was) this.sql.exec('UPDATE codes SET until = ?, uid = ? WHERE ticket = ?', t + 10 * 60000, uid, ticket);
    else { ticket = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replace(/\+/g, '-').replace(/\//g, '_'); this.sql.exec('INSERT INTO codes VALUES (?, ?, ?, ?, ?, 0)', ticket, email, uid, t, t + 10 * 60000); }
    if (uid) this.sql.exec("INSERT INTO codeasks VALUES ('sent', ?)", t); return { ticket, code: await this.digits(ticket) };
  }
  // Five tries, then it is dead. The right code works once.
  async tryCode(email, ticket, digits) {
    const right = await this.digits(ticket), c = this.sql.exec('SELECT * FROM codes WHERE ticket = ? AND email = ? AND until > ? AND tries < 5', ticket, email, Date.now()).toArray()[0]; if (!c) return { no: 'CODE_OLD' };
    if (c.uid && right === digits) { this.sql.exec('DELETE FROM codes WHERE ticket = ?', ticket); return { uid: c.uid }; }
    this.sql.exec('UPDATE codes SET tries = tries + 1 WHERE ticket = ?', ticket); return { no: c.tries >= 4 ? 'CODE_OLD' : 'CODE_WRONG' };
  }
  async join(email, from) {
    const t = Date.now(); if (t - this.since > HOUR) { this.tries.clear(); this.since = t; }
    const n = (this.tries.get(from) || 0) + 1, all = (this.tries.get('all') || 0) + 1; if (n > EACH || all > ALL) return 'slow';
    this.tries.set(from, n).set('all', all);
    if (this.sql.exec('SELECT COUNT(*) AS n FROM people').one().n >= MOST) return 'full';
    if (this.sql.exec('SELECT 1 FROM people WHERE email = ?', email).toArray().length) return 'ok';
    this.sql.exec('INSERT INTO people (email, at) VALUES (?, ?)', email, t);
    if (this.sql.exec('SELECT COUNT(*) AS n FROM bells').one().n && await this.ctx.storage.getAlarm() === null) await this.ctx.storage.setAlarm(Math.max(t, (await this.ctx.storage.get('rang') || 0) + (+this.env.HUSH || HUSH)));
    return 'ok';
  }
  // The owner's phones that want to know. { endpoint, p256dh, auth } turns one on; { endpoint } alone turns it off.
  async bell({ endpoint, p256dh, auth }) {
    if (typeof endpoint !== 'string' || endpoint.length > 1000) return;
    if (!p256dh) return void this.sql.exec('DELETE FROM bells WHERE endpoint = ?', endpoint);
    if (!/^[\w-]{80,100}$/.test(p256dh) || !/^[\w-]{20,30}$/.test(auth)) return;
    if (!this.sql.exec('SELECT COUNT(*) AS n FROM bells').one().n) await this.ctx.storage.put('since', Date.now()); // only people who join from now on
    this.sql.exec('INSERT OR REPLACE INTO bells VALUES (?, ?, ?)', endpoint, p256dh, auth);
    this.sql.exec('DELETE FROM bells WHERE rowid NOT IN (SELECT rowid FROM bells ORDER BY rowid DESC LIMIT 5)');
  }
  // One alert covers everyone who joined since the last one. It never says who.
  async alarm() {
    const since = await this.ctx.storage.get('since') || 0, t = Date.now(), n = this.sql.exec('SELECT COUNT(*) AS n FROM people WHERE at > ? AND invited IS NULL', since).one().n; if (!n) return;
    await this.ctx.storage.put({ rang: t, since: t });
    const text = { title: n > 1 ? `${n} people joined the waiting list` : 'Someone joined the waiting list', body: 'Tap to let them in.' };
    for (const b of this.sql.exec('SELECT * FROM bells').toArray()) {
      const status = await this.env.BELL.ring({ ...b }, text).catch(e => { console.error('alert failed', e.message); return 0; });
      if (status === 404 || status === 410) this.sql.exec('DELETE FROM bells WHERE endpoint = ?', b.endpoint); else if (status >= 400) console.error('alert refused', status);
    }
  }
  invited(email) { const t = Date.now(); this.sql.exec('INSERT INTO people (email, at, invited) VALUES (?, ?, ?) ON CONFLICT (email) DO UPDATE SET invited = excluded.invited', email, t, t); }
  all() { return this.sql.exec('SELECT email, at, invited FROM people ORDER BY at DESC, email').toArray(); }
  drop(email) { this.sql.exec('DELETE FROM people WHERE email = ?', email); }
}
