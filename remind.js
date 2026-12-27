// Workout reminders on this phone. Times go to the sender; the words stay here, where the service worker reads them.
import { REMINDERS } from './config.js';
import { remindersFor, iso } from './coach.js';

const KEPT = 'workout-coach:remind', WORDS = 'plus-exp-reminders';
export const can = !!REMINDERS && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const kept = () => { try { return JSON.parse(localStorage.getItem(KEPT)); } catch { return null; } };
const keep = o => o ? localStorage.setItem(KEPT, JSON.stringify(o)) : localStorage.removeItem(KEPT);
export const time = () => kept()?.time || null;
export const on = () => can && Notification.permission === 'granted' && !!time();
const post = async (endpoint, times) => { const r = await fetch(`${REMINDERS}/times`, { method: 'POST', keepalive: true, body: JSON.stringify({ endpoint, times }) }); if (!r.ok) throw new Error(`Reminders: ${r.status}`); };
const words = async o => (await caches.open(WORDS)).put('words', new Response(JSON.stringify(o)));
const subscription = async make => {
  const p = (await navigator.serviceWorker.ready).pushManager, had = await p.getSubscription(); if (had || !make) return had;
  const r = await fetch(`${REMINDERS}/key`); if (!r.ok) throw new Error(`Reminders: ${r.status}`);
  const { key } = await r.json(); return p.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)) });
};

// Sends the next six weeks of times, but only when they have changed.
let queue = Promise.resolve();
export const sync = (state, test) => queue = queue.catch(() => {}).then(async () => {
  if (!on()) return;
  const list = remindersFor(state, new Date(), time()), sub = await subscription(true);
  const until = new Date(); until.setDate(until.getDate() + 41);
  await words({ until: iso(until), test: test ? Date.now() + 120000 : 0, days: Object.fromEntries(list.map(x => [x.date, [x.title, x.body]])) });
  const times = list.map(x => x.at), sig = `${sub.endpoint} ${times.join()}`; if (!test && kept()?.sent === sig) return;
  await post(sub.endpoint, test ? [Math.floor(Date.now() / 1000) + 10, ...times] : times);
  const k = kept(); if (k) keep({ ...k, sent: sig });
});
export async function start(state, at) {
  if (await Notification.requestPermission() !== 'granted') return false;
  const was = kept(); keep({ time: at });
  try { await sync(state); } catch (e) { if (!was) keep(null); else keep({ time: at }); throw e; }
  return true;
}
// The owner's alert when someone joins the website's waiting list. It shares this phone's one notification address with the reminders.
const BELL = 'workout-coach:bell';
export const bellOn = () => can && Notification.permission === 'granted' && !!localStorage.getItem(BELL);
export async function bell(tell) { // tell sends the address to the server. Sent again only if the phone has changed it
  const s = (await subscription(true)).toJSON(); if (localStorage.getItem(BELL) === s.endpoint) return;
  await tell({ endpoint: s.endpoint, p256dh: s.keys.p256dh, auth: s.keys.auth }); localStorage.setItem(BELL, s.endpoint);
}
export async function bellStop(tell) {
  const endpoint = localStorage.getItem(BELL); if (!endpoint) return;
  localStorage.removeItem(BELL); if (!kept()) await (await subscription())?.unsubscribe(); await tell?.({ endpoint });
}
export async function stop() {
  if (!can || !kept()) return;
  keep(null); await queue.catch(() => {}); await caches.delete(WORDS);
  const sub = await subscription(); if (sub) { const end = sub.endpoint; if (!localStorage.getItem(BELL)) await sub.unsubscribe(); await post(end, []).catch(() => {}); } // unsubscribing is enough on its own
}
