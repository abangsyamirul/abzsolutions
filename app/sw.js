// Keeps the app opening without a connection. The app's files and data are fetched fresh when online.
const C = 'ashq-1', SHELL = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'data.enc'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = u.origin + u.pathname, save = r => { if (r.ok) { const copy = r.clone(); caches.open(C).then(c => c.put(key, copy)); } return r; };
  // Photos never change once named, so the saved copy is used; everything else tries the network first
  e.respondWith(u.pathname.includes('/photos/') ? caches.match(key).then(m => m || fetch(e.request).then(save)) : fetch(e.request, { cache: 'no-store' }).then(save).catch(() => caches.match(key)));
});
