// Optional accounts. The phone always holds the working copy; this keeps one compressed copy online per person.
// Talks to Firebase over plain HTTPS so the app needs no libraries.
import { FIREBASE as SET } from './config.js';

const FIREBASE = SET?.contact ? SET : null; // no sign-up until people have someone to contact about their data

const ME = 'workout-coach:cloud';
const AUTH = 'https://identitytoolkit.googleapis.com/v1/accounts:', DOCS = 'https://firestore.googleapis.com/v1/projects/';
export const project = FIREBASE;
export const ready = () => !!FIREBASE;

// me: { uid, email, refresh, rev: version last seen online, dirty: changes not sent yet, out: must sign in again, at: last saved }
let me = null, token = null, host = null, problem = null, old = null; // old: email of a sign-in from an earlier Firebase project
export const load = () => { try { me = FIREBASE && JSON.parse(localStorage.getItem(ME)); } catch { me = null; } token = old = null; if (me && me.project !== FIREBASE.projectId) { old = me.email; me = null; } };
load();
const keep = () => { try { me ? localStorage.setItem(ME, JSON.stringify(me)) : localStorage.removeItem(ME); } catch { /* storage full: the app already warns */ } };
export const account = () => me && { uid: me.uid, email: me.email, out: !!me.out, waiting: !!me.dirty, at: me.at, problem };
export const moved = () => old;
export const forget = () => { me = token = problem = old = null; clearTimeout(timer); keep(); };
// host: { get(): state, apply(state), changed(), read(text): state or throws, merge(mine, theirs) }
export const connect = h => { host = h; };

class Fail extends Error { constructor(code, status) { super(code); this.code = code; this.status = status; } }
async function call(url, opt) {
  let r; try { r = await fetch(url, { cache: 'no-store', referrerPolicy: 'strict-origin-when-cross-origin', signal: AbortSignal.timeout?.(20000), ...opt }); } catch { throw new Fail('OFFLINE', 0); }
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Fail(/^[A-Z_]{4,}(?= |$)/.exec(body.error?.message)?.[0] || body.error?.status || String(r.status), r.status);
  return body;
}
const post = (what, data) => call(`${AUTH}${what}?key=${FIREBASE.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
const SAY = {
  OFFLINE: 'No connection. Try again when you have a signal.', EMAIL_EXISTS: 'There is already an account with that email. Sign in instead.', INVALID_EMAIL: 'Check the email address.', MISSING_EMAIL: 'Enter your email.',
  INVALID_LOGIN_CREDENTIALS: "That email and password don't match.", INVALID_PASSWORD: "That email and password don't match.", EMAIL_NOT_FOUND: "That email and password don't match.", USER_DISABLED: 'This account has been switched off.', ADMIN_ONLY_OPERATION: '+EXP is invite only at the moment.',
  CODE_WRONG: 'That code isn’t right. Check it and try again.', CODE_OLD: 'That code has run out. Press “Send another email” for a new one.', USE_PASSWORD: 'We can’t send codes right now. Use your password instead, or try again later.',
  EXPIRED_OOB_CODE: 'This link is too old. Ask for a new one.', INVALID_OOB_CODE: 'This link has been used or replaced by a newer one. Use the latest email, or ask for a new one.',
  TOO_MANY_ATTEMPTS_TRY_LATER: 'Too many tries. Wait a few minutes, then try again.', WEAK_PASSWORD: 'Use a longer password.', PASSWORD_DOES_NOT_MEET_REQUIREMENTS: 'Use a longer password with a mix of letters and numbers.', TOO_BIG: 'Your log is too big to save online. Save a backup instead.', OLD_BROWSER: 'Update your browser to save online.',
};
export const explain = e => SAY[e.code] || 'Something went wrong online. Try again in a minute.';

const signedIn = r => ({ uid: r.localId, email: r.email, refresh: r.refreshToken, id: r.idToken, till: Date.now() + (Number(r.expiresIn) - 120) * 1000 });
async function bearer() {
  if (token && token.uid === me.uid && token.till > Date.now()) return token.id;
  const who = me, r = await call(`https://securetoken.googleapis.com/v1/token?key=${FIREBASE.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: me.refresh }) });
  if (me !== who) throw new Fail('GONE', 0);
  token = { uid: me.uid, id: r.id_token, till: Date.now() + (Number(r.expires_in) - 120) * 1000 };
  if (r.refresh_token !== me.refresh) { me.refresh = r.refresh_token; keep(); }
  return token.id;
}

/* ---------- the online copy ---------- */
const pipe = (bytes, stream) => new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then(b => new Uint8Array(b));
export async function pack(text) {
  if (typeof CompressionStream === 'undefined') throw new Fail('OLD_BROWSER', 0);
  const z = await pipe(new TextEncoder().encode(text), new CompressionStream('gzip')); if (z.length > 890000) throw new Fail('TOO_BIG', 0);
  let s = ''; for (let i = 0; i < z.length; i += 8192) s += String.fromCharCode(...z.subarray(i, i + 8192));
  return btoa(s);
}
export async function unpack(b64) {
  if (typeof DecompressionStream === 'undefined') throw new Fail('OLD_BROWSER', 0);
  return new TextDecoder().decode(await pipe(Uint8Array.from(atob(b64), c => c.charCodeAt(0)), new DecompressionStream('gzip')));
}
const doc = uid => `${DOCS}${FIREBASE.projectId}/databases/(default)/documents/users/${uid}`;
async function pull(uid, id) {
  try { const r = await call(doc(uid), { headers: { authorization: `Bearer ${id}` } }); return { rev: r.updateTime, text: await unpack(r.fields.z.bytesValue) }; }
  catch (e) { if (e.status === 404) return null; throw e; }
}
// Only saves over the version this phone last saw, so two phones can't wipe out each other's work.
async function push(uid, id, state, rev) {
  const update = { name: `projects/${FIREBASE.projectId}/databases/(default)/documents/users/${uid}`, fields: { z: { bytesValue: await pack(JSON.stringify(state)) }, at: { timestampValue: new Date().toISOString() } } };
  const r = await call(`${DOCS}${FIREBASE.projectId}/databases/(default)/documents:commit`, { method: 'POST', headers: { authorization: `Bearer ${id}`, 'content-type': 'application/json' },
    body: JSON.stringify({ writes: [{ update, currentDocument: rev ? { updateTime: rev } : { exists: false } }] }) });
  return r.writeResults[0].updateTime || r.commitTime;
}

/* ---------- meals shared with a partner: one small document each, found only by the long random id in the link ---------- */
const spot = id => `${DOCS}${FIREBASE.projectId}/databases/(default)/documents/pairs/${id}`;
export const usable = () => !!me && !me.out;
export async function pairGet(id) {
  try { return (await call(spot(id), { headers: { authorization: `Bearer ${await bearer()}` } })).fields.d.stringValue; }
  catch (e) { if (e.status === 404) return null; throw e; }
}
export async function pairPut(id, text) {
  const t = await bearer(); await call(spot(id), { method: 'PATCH', headers: { authorization: `Bearer ${t}`, 'content-type': 'application/json' }, body: JSON.stringify({ fields: { o: { stringValue: me.uid }, d: { stringValue: text }, at: { timestampValue: new Date().toISOString() } } }) });
}
export async function pairDrop(id) { await call(spot(id), { method: 'DELETE', headers: { authorization: `Bearer ${await bearer()}` } }); }

/* ---------- feedback: anyone signed in can send it, only the owner can read it all (see firestore.rules) ---------- */
const ROOT = () => `${DOCS}${FIREBASE.projectId}/databases/(default)/documents`, str = v => ({ stringValue: v });
export async function feedbackSend({ k, m, n, v, reply }) {
  const id = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g, '-').replace(/\//g, '_').slice(0, 22), t = await bearer();
  await call(`${ROOT()}/feedback?documentId=${id}`, { method: 'POST', headers: { authorization: `Bearer ${t}`, 'content-type': 'application/json' }, body: JSON.stringify({ fields: { o: str(me.uid), k: str(k), m: str(m), n: str(n), v: str(v), ...(reply && { e: str(me.email) }), at: { timestampValue: new Date().toISOString() } } }) });
}
const feedbackFind = async (id, query) => (await call(`${ROOT()}:runQuery`, { method: 'POST', headers: { authorization: `Bearer ${id}`, 'content-type': 'application/json' }, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'feedback' }], ...query } }) })).filter(r => r.document).map(r => r.document);
const feedbackGone = (id, name) => call(`${ROOT()}/feedback/${name}`, { method: 'DELETE', headers: { authorization: `Bearer ${id}` } });
export async function feedbackList() {
  const l = await feedbackFind(await bearer(), { orderBy: [{ field: { fieldPath: 'at' }, direction: 'DESCENDING' }], limit: 300 });
  return l.map(({ name, fields: f }) => ({ id: name.split('/').pop(), k: f.k.stringValue, m: f.m.stringValue, n: f.n.stringValue, v: f.v.stringValue, e: f.e?.stringValue || '', at: f.at.timestampValue }));
}
// The website's waiting list. site/worker.js asks Google who this is, and only answers the owner.
export const waiting = async (what = {}) => call('/waiting', { method: 'POST', headers: { authorization: `Bearer ${await bearer()}`, 'content-type': 'application/json' }, body: JSON.stringify(what) });
export const feedbackDrop = async id => feedbackGone(await bearer(), id);

let timer, busy = null, again = false;
export function changed() { if (!me) return; if (!me.dirty) { me.dirty = true; keep(); } clearTimeout(timer); timer = setTimeout(() => sync(false), 3000); }
export function sync(look = true) {
  if (!me || me.out) return Promise.resolve();
  if (busy) { again = true; return busy; }
  clearTimeout(timer);
  return busy = run(look).then(() => { problem = null; }, e => {
    if (!me || e.code === 'GONE') return;
    if (e.code === 'USER_NOT_FOUND') { forget(); host.changed('deleted'); return; }
    if (['TOKEN_EXPIRED', 'INVALID_REFRESH_TOKEN', 'USER_DISABLED', 'INVALID_GRANT'].includes(e.code)) { me.out = true; token = null; keep(); }
    problem = explain(e);
  }).finally(() => { busy = null; host.changed(); if (again) { again = false; sync(false); } });
}
async function run(look) {
  for (let tries = 0; tries < 4; tries++) {
    const who = me, id = await bearer(), same = () => { if (me !== who) throw new Fail('GONE', 0); };
    if (look) {
      const there = await pull(me.uid, id); same();
      if (!there && me.rev) { forget(); host.changed('deleted'); return; } // deleted from another phone: don't bring it back
      if (there && there.rev !== me.rev) { const theirs = host.read(there.text); host.apply(me.dirty ? host.merge(host.get(), theirs) : theirs); me.rev = there.rev; keep(); }
    }
    if (!me.dirty) return;
    me.dirty = false;
    try { const rev = await push(me.uid, id, host.get(), me.rev); same(); me.rev = rev; me.at = Date.now(); keep(); if (!me.dirty) return; look = false; }
    catch (e) { if (me === who) { me.dirty = true; keep(); } if (!['FAILED_PRECONDITION', 'ALREADY_EXISTS', 'ABORTED', 'NOT_FOUND'].includes(e.code)) throw e; look = true; }
  }
  throw new Fail('BUSY', 0);
}

/* ---------- signing in ---------- */
// choose(theirs) decides what happens when both this phone and the account have a log: 'online', 'phone' or null to stop.
// agree() is asked before anything is saved for someone whose account is still empty.
export async function signIn(make, email, password, choose, hasData, agree) {
  const s = signedIn(await post(make ? 'signUp' : 'signInWithPassword', { email, password, returnSecureToken: true }));
  if (make) post('sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: s.id }).catch(() => {}); // a mistyped address shows up as a missing email
  return enter(s, choose, hasData, agree);
}
// Signing in with a code from an email. ask gives a ticket, which goes back with the code.
const mine = o => call('/code', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(o) });
export const askCode = async (email, ticket) => { try { return (await mine({ email, ticket })).ticket; } catch (e) { if (['INVALID_EMAIL', 'TOO_MANY_ATTEMPTS_TRY_LATER', 'OFFLINE'].includes(e.code)) throw e; throw new Fail('USE_PASSWORD', e.status); } };
export async function useCode(email, ticket, code) {
  const r = await post('signInWithCustomToken', { token: (await mine({ email, ticket, code })).token, returnSecureToken: true });
  return signedIn({ ...r, email, localId: JSON.parse(atob(r.idToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).user_id });
}
export async function enter(s, choose, hasData, agree) {
  const next = { project: FIREBASE.projectId, uid: s.uid, email: s.email, refresh: s.refresh, rev: null, dirty: false };
  if (me?.uid === s.uid) { old = null; me = { ...me, refresh: s.refresh, email: s.email }; delete me.out; token = s; keep(); await sync(); return true; }
  const there = await pull(s.uid, s.id); if (!there && agree && !await agree()) return false; old = null;
  if (there) {
    const theirs = host.read(there.text), pick = hasData() ? await choose(theirs) : 'online';
    if (!pick) return false;
    next.rev = there.rev; next.dirty = pick === 'phone';
    me = next; token = s; keep(); if (pick === 'online') host.apply(theirs);
  } else { next.dirty = hasData(); me = next; token = s; keep(); }
  problem = null; await sync(false); return true;
}
// Our own server sends the +EXP email. If it can't, Google sends its plain one.
// Fails with EMAIL_NOT_FOUND for an unknown email, but only while "Email enumeration protection" is off in Firebase. With it on, Google always says yes.
export const forgot = async email => {
  try { return await call('/password', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email }) }); }
  catch (e) { if (['EMAIL_NOT_FOUND', 'INVALID_EMAIL', 'TOO_MANY_ATTEMPTS_TRY_LATER', 'OFFLINE'].includes(e.code)) throw e; return post('sendOobCode', { requestType: 'PASSWORD_RESET', email }); }
};
// The links in the emails: a code that works once. The first says whose password it is for, without using the code up.
export const linkFor = async code => (await post('resetPassword', { oobCode: code })).email;
export const newPassword = (code, password) => post('resetPassword', { oobCode: code, newPassword: password });
export const confirmEmail = code => post('update', { oobCode: code });
// A password is optional. proof is a fresh sign-in from a code. Google signs their other phones out, so this phone keeps the new sign-in.
export async function setPassword(proof, password) {
  if (proof.uid !== me?.uid) throw new Fail('GONE', 0); const who = me, r = await post('update', { idToken: proof.id, password, returnSecureToken: true }); if (me !== who) throw new Fail('GONE', 0);
  if (r.refreshToken) { me.refresh = r.refreshToken; delete me.out; token = r.idToken ? signedIn({ ...r, localId: me.uid, email: me.email }) : null; keep(); }
}
// proof: their password, or a fresh sign-in from a code
export async function remove(proof, pair) {
  const s = typeof proof === 'string' ? signedIn(await post('signInWithPassword', { email: me.email, password: proof, returnSecureToken: true })) : proof; if (s.uid !== me.uid) throw new Fail('GONE', 0);
  clearTimeout(timer); await busy;
  if (pair) await call(spot(pair), { method: 'DELETE', headers: { authorization: `Bearer ${s.id}` } }).catch(e => { if (e.status !== 403 && e.status !== 404) throw e; });
  try { for (const d of await feedbackFind(s.id, { where: { fieldFilter: { field: { fieldPath: 'o' }, op: 'EQUAL', value: str(s.uid) } } })) await feedbackGone(s.id, d.name.split('/').pop()); }
  catch (e) { if (e.status !== 403) throw e; }
  await call(doc(s.uid), { method: 'DELETE', headers: { authorization: `Bearer ${s.id}` } });
  await post('delete', { idToken: s.id }); forget();
}
