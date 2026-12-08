/* Офлайн-кэш оболочки приложения «Основа». Данные пациента в кэш не попадают.
   Сначала сеть (чтобы обновления приходили сразу), без сети — сохранённая копия. */
const CACHE = 'osnova-shell-v7';
const SHELL = ['./', 'index.html', 'route-flow.js', 'avatar-m.js', 'avatar-f.js', 'game.js', 'ux.js', 'ux2.js', 'app-live.js', 'config.js', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // запросы к API не кэшируем
  e.respondWith(fetch(e.request, { cache: 'no-cache' })
    .then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request)));
});
