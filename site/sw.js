// The app used to live at this address. Phones that opened it here still hold a copy, so this clears it away and shows the website.
// The log in the phone's own storage is left alone.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) await caches.delete(k);
  const open = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  await self.registration.unregister();
  for (const c of open) await c.navigate('/').catch(() => {});
})()));
