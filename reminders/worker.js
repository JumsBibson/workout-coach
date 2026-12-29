// Sends a push at the times each phone asked for. It holds a notification address and a list of times, nothing else:
// no names, emails or workouts. The words of the reminder are worked out on the phone.
import { DurableObject, WorkerEntrypoint } from 'cloudflare:workers';
import { seal } from './seal.js';

const LATE = 2 * 3600, WAIT = 6 * 3600, KEEP = 7 * 86400, RETRY = 300, BATCH = 40, MOST = 5000; // seconds late we may be, seconds a sleeping phone has to pick it up, seconds we remember the last send, seconds, sends per run (free plan allows 50), phones
// Only real push services, so this can't be used to send requests anywhere else.
const SERVICES = /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)$/;
const now = () => Math.floor(Date.now() / 1000);
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const words = o => b64(new TextEncoder().encode(JSON.stringify(o)));
const EC = { name: 'ECDSA', namedCurve: 'P-256' };

export function check(body) {
  let b, u; try { b = JSON.parse(body); u = new URL(b.endpoint); } catch { return null; }
  if (u.protocol !== 'https:' || u.port || !SERVICES.test(u.hostname) || b.endpoint.length > 1000) return null;
  if (!Array.isArray(b.times) || b.times.length > 80 || !b.times.every(t => Number.isInteger(t) && t > 0 && t < now() + 90 * 86400)) return null;
  return { endpoint: b.endpoint, times: [...new Set(b.times)].filter(t => t > now()).sort((x, y) => x - y) };
}

export default {
  async fetch(req, env) {
    const from = req.headers.get('origin'), known = from && [env.APP, ...(env.ALSO || [])].includes(from);
    const cors = { 'access-control-allow-origin': known ? from : env.APP, vary: 'origin' }, say = (status, o) => Response.json(o, { status, headers: cors });
    const path = new URL(req.url).pathname, clock = () => env.CLOCK.get(env.CLOCK.idFromName('all'));
    if (path === '/' && req.method === 'GET') return new Response('+EXP reminders are running.');
    if (!known) return say(403, { error: 'origin' });
    if (path === '/key' && req.method === 'GET') return say(200, { key: await clock().key() });
    if (path === '/times' && req.method === 'POST') {
      if (+req.headers.get('content-length') > 4000) return say(413, { error: 'size' });
      const ok = check((await req.text()).slice(0, 4000)); if (!ok) return say(400, { error: 'request' });
      const r = await clock().put(ok.endpoint, ok.times); return r ? say(200, { ok: true, last: r.last }) : say(503, { error: 'full' });
    }
    return say(404, { error: 'path' });
  },
};

// Sends one phone a message with words in it. There is no web address for this: only the plus-exp Worker can call it, through its binding.
export class Bell extends WorkerEntrypoint {
  async ring(sub, words) { return fits(sub) ? this.env.CLOCK.get(this.env.CLOCK.idFromName('all')).ring(sub, words) : 410; }
}
const fits = s => { try { const u = new URL(s.endpoint); return u.protocol === 'https:' && !u.port && SERVICES.test(u.hostname) && s.endpoint.length <= 1000; } catch { return false; } };

export class Clock extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS phones (endpoint TEXT PRIMARY KEY, next INTEGER, times TEXT); CREATE INDEX IF NOT EXISTS soonest ON phones (next); CREATE TABLE IF NOT EXISTS sent (endpoint TEXT PRIMARY KEY, at INTEGER, status INTEGER)');
  }
  // The signing key is made here the first time and never leaves, so there is no secret to set up.
  async pair() {
    return this.keys ||= await this.ctx.blockConcurrencyWhile(async () => {
      let k = await this.ctx.storage.get('keys');
      if (!k) { const p = await crypto.subtle.generateKey(EC, true, ['sign', 'verify']); k = { pub: b64(await crypto.subtle.exportKey('raw', p.publicKey)), jwk: await crypto.subtle.exportKey('jwk', p.privateKey) }; await this.ctx.storage.put('keys', k); }
      return { pub: k.pub, sign: await crypto.subtle.importKey('jwk', k.jwk, EC, false, ['sign']) };
    });
  }
  async key() { return (await this.pair()).pub; }
  // Answers with the last send to this phone, { at, status }, so the app can tell when one went missing.
  async put(endpoint, times) {
    if (!times.length) for (const t of ['phones', 'sent']) this.sql.exec(`DELETE FROM ${t} WHERE endpoint = ?`, endpoint);
    else {
      if (!this.sql.exec('SELECT 1 FROM phones WHERE endpoint = ?', endpoint).toArray().length && this.sql.exec('SELECT COUNT(*) AS n FROM phones').one().n >= MOST) return false;
      this.sql.exec('INSERT OR REPLACE INTO phones VALUES (?, ?, ?)', endpoint, times[0], JSON.stringify(times));
    }
    await this.wind(); return { last: this.sql.exec('SELECT at, status FROM sent WHERE endpoint = ?', endpoint).toArray()[0] || null };
  }
  async wind() {
    const at = this.sql.exec('SELECT MIN(next) AS at FROM phones').one().at;
    if (at === null) await this.ctx.storage.deleteAlarm(); else await this.ctx.storage.setAlarm(Math.max(at * 1000, Date.now() + 1000));
  }
  async alarm() {
    try {
      const due = this.sql.exec('SELECT * FROM phones WHERE next <= ? ORDER BY next LIMIT ?', now(), BATCH).toArray();
      await Promise.all(due.map(p => this.one(p))); this.sql.exec('DELETE FROM sent WHERE at < ?', now() - KEEP);
    } catch (e) { console.error('run failed', e.message); }
    await this.wind();
  }
  async one({ endpoint, times }) {
    const list = JSON.parse(times), t = now(); let status = 0;
    if (t - list[0] < LATE) status = await this.send(endpoint).catch(() => 500); // too late: say nothing
    const kept = this.sql.exec('SELECT times FROM phones WHERE endpoint = ?', endpoint).toArray()[0]?.times;
    if (kept) this.sql.exec('INSERT OR REPLACE INTO sent VALUES (?, ?, ?)', endpoint, t, status); // not if it was turned off meanwhile
    // The phone may have sent new times while the push was on its way. Those win.
    if (kept !== times) return;
    if (status === 404 || status === 410) return this.sql.exec('DELETE FROM phones WHERE endpoint = ?', endpoint); // uninstalled or turned off
    if (status === 429 || status >= 500) return this.sql.exec('UPDATE phones SET next = ? WHERE endpoint = ?', t + RETRY, endpoint);
    if (status >= 400) console.error('push refused', status);
    const left = list.filter(x => x > t);
    if (left.length) this.sql.exec('UPDATE phones SET next = ?, times = ? WHERE endpoint = ?', left[0], JSON.stringify(left), endpoint);
    else this.sql.exec('DELETE FROM phones WHERE endpoint = ?', endpoint);
  }
  async ring(sub, words) { return this.send(sub.endpoint, { body: await seal(JSON.stringify(words), sub.p256dh, sub.auth), ttl: 86400, topic: 'waiting' }); }
  async send(endpoint, { body, ttl = WAIT, topic = 'workout' } = {}) {
    const { pub, sign } = await this.pair(), head = `${words({ typ: 'JWT', alg: 'ES256' })}.${words({ aud: new URL(endpoint).origin, exp: now() + 12 * 3600, sub: this.env.APP })}`;
    const sig = b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, sign, new TextEncoder().encode(head)));
    const r = await fetch(endpoint, { method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(15000), headers: { authorization: `vapid t=${head}.${sig}, k=${pub}`, ttl: String(ttl), urgency: 'high', topic, ...body && { 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream' } }, body });
    await r.body?.cancel(); return r.status;
  }
}
