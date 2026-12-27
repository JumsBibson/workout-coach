// Bump VERSION on every release so installed copies pick up the change.
const VERSION = '76';
const PREFIX = 'workout-coach-';
const CACHE = PREFIX + VERSION;
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'cloud.js', 'remind.js', 'config.js', 'coach.js', 'program.js', 'plan.js', 'match.js', 'setup.js', 'sprites.js', 'meals.js', 'tips.js', 'warm.js', 'loot.js', 'game.js', 'tricks.js', 'cutin.js', 'music.js', 'manifest.webmanifest', 'fonts/press-start-2p.woff2', 'fonts/vt323.woff2', 'icons/style-8.png', 'icons/style-16.png', 'icons/style-mix.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(tellUpdate)));
// A new version arrived while the app was out of sight. Only for people who already allow notifications.
async function tellUpdate() {
  try {
    if (!self.registration.active || self.Notification?.permission !== 'granted') return;
    if ((await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).some(c => c.visibilityState === 'visible')) return; // the app shows its own message
    await self.registration.showNotification('Update ready', { body: 'Tap to refresh +EXP and get the latest version.', tag: 'update', icon: 'icons/icon-192.png' });
  } catch { /* the update matters more than the message */ }
}
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Rest alerts: the page hands over the end time, so the alert still comes when the page is closed or asleep.
// Browsers stop a worker after about five minutes, which covers any normal rest.
let rest = null;
function setRest({ end, title, body }) {
  clearTimeout(rest?.t); rest?.done(); rest = null;
  if (!end || end <= Date.now()) return null;
  return new Promise(done => {
    const t = setTimeout(async () => {
      rest = null;
      const open = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      if (!open.some(c => c.visibilityState === 'visible') && Date.now() - end < 120000) await self.registration.showNotification(title, { body, tag: 'rest', renotify: true, vibrate: [250, 120, 250], icon: 'icons/icon-192.png' }).catch(() => {});
      done();
    }, end - Date.now());
    rest = { t, done };
  });
}
self.addEventListener('message', e => {
  if (e.data === 'update') self.skipWaiting();
  else if (e.data?.rest) { const p = setRest(e.data.rest); if (p) e.waitUntil(p); }
});
// A workout reminder. The push is empty: the app left the words for each day in its own cache.
const pad = n => String(n).padStart(2, '0');
self.addEventListener('push', e => e.waitUntil((async () => {
  const w = await caches.open('plus-exp-reminders').then(c => c.match('words')).then(r => r?.json()).catch(() => null), d = new Date(), day = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const [title, body] = w?.test > Date.now() ? ['Reminders are working', 'You’ll get one on each training day.'] : w?.days?.[day] || (w && day <= w.until ? ['All done for today', 'Nice work.'] : ['Time to train', 'Tap to see today’s workout.']);
  await self.registration.showNotification(title, { body, tag: 'workout', renotify: true, icon: 'icons/icon-192.png' });
  await self.registration.update().catch(() => {}); // a good moment to look for a new version, as the app may not have been opened for days
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  if (e.notification.tag === 'update') self.registration.waiting?.postMessage('update');
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l[0] ? l[0].focus() : self.clients.openWindow('./')));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c =>
    (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await c.match('./')) ||
    // The 16-bit art isn't part of the install, so most phones never download it. It is kept the first time it is used.
    // It is always checked with the server, or a browser's own short-lived copy could pair new pictures with old code.
    (/\/hd(\.js|\/)/.test(e.request.url) ? fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }) : fetch(e.request))));
});
