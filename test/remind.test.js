// The reminder sender, run for days with a pretend clock, database and phone.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = mkdtempSync(join(tmpdir(), 'remind-')), code = readFileSync(new URL('../reminders/worker.js', import.meta.url), 'utf8');
writeFileSync(join(dir, 'seal.mjs'), readFileSync(new URL('../reminders/seal.js', import.meta.url)));
writeFileSync(join(dir, 'worker.mjs'), code.replace("import { DurableObject, WorkerEntrypoint } from 'cloudflare:workers';", 'class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } class WorkerEntrypoint {}').replace('./seal.js', './seal.mjs'));
const { Clock } = await import(pathToFileURL(join(dir, 'worker.mjs')));
const PHONE = 'https://fcm.googleapis.com/fcm/send/abc', START = Date.UTC(2027, 0, 4, 1);

function rig(t) {
  t.mock.timers.enable({ apis: ['Date'], now: START });
  const db = new DatabaseSync(':memory:'), kv = new Map(), o = { alarm: null, sent: [], status: 201 };
  const exec = (q, ...a) => { if (!a.length && /^CREATE/.test(q)) { db.exec(q); return; } const rows = db.prepare(q).all(...a); return { toArray: () => rows, one: () => rows[0] }; };
  const ctx = { storage: { sql: { exec }, get: async k => kv.get(k), put: async (k, v) => { kv.set(k, v); }, setAlarm: async at => { o.alarm = at; }, deleteAlarm: async () => { o.alarm = null; } }, blockConcurrencyWhile: f => f() };
  t.mock.method(globalThis, 'fetch', async (url, r) => { o.sent.push({ at: Date.now(), url, ttl: +r.headers.ttl }); return { status: o.status, body: null }; });
  o.clock = new Clock(ctx, { APP: 'https://app.example.com' });
  o.until = async end => { while (o.alarm !== null && o.alarm <= end) { t.mock.timers.setTime(Math.max(o.alarm, Date.now())); o.alarm = null; o.clock = new Clock(ctx, { APP: 'https://app.example.com' }); await o.clock.alarm(); } t.mock.timers.setTime(end); }; // a new Clock each time, as after a release
  return o;
}
const day = n => Math.floor(START / 1000) + n * 86400;

test('one goes out at each time asked for, on the minute, day after day', async t => {
  const o = rig(t); assert.equal((await o.clock.put(PHONE, [day(1), day(2), day(4)])).last, null);
  await o.until(START + 6 * 864e5); assert.deepEqual(o.sent.map(s => s.at / 1000), [day(1), day(2), day(4)]); assert(o.sent.every(s => s.ttl === 6 * 3600));
  assert.deepEqual({ ...(await o.clock.put(PHONE, [day(8)])).last }, { at: day(4), status: 201 });
});
test('a busy push service is tried again', async t => {
  const o = rig(t); await o.clock.put(PHONE, [day(1), day(2)]); o.status = 503; await o.until(day(1) * 1000 + 1000); o.status = 201; await o.until(day(3) * 1000);
  assert.deepEqual(o.sent.map(s => s.at / 1000), [day(1), day(1) + 300, day(2)]);
});
test('the app hears about an address that stopped working, and turning off forgets it all', async t => {
  const o = rig(t); await o.clock.put(PHONE, [day(1), day(2)]); o.status = 410; await o.until(day(3) * 1000); assert.equal(o.sent.length, 1);
  assert.equal((await o.clock.put(PHONE, [day(4)])).last.status, 410); assert.equal((await o.clock.put(PHONE, [])).last, null); assert.equal((await o.clock.put(PHONE, [day(4)])).last, null);
});
