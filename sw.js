/* Офлайн-кэш оболочки приложения «Основа». Данные пациента в кэш не попадают.
   Сначала сеть (чтобы обновления приходили сразу), без сети — сохранённая копия. */
const CACHE = 'osnova-shell-v13';
const SHELL = ['./', 'index.html', 'route-flow.js', 'avatar-m.js', 'avatar-f.js', 'game.js', 'ux.js', 'ux2.js', 'app-live.js', 'config.js', 'manifest.webmanifest', 'theme.css',
  'img/ill/docs.svg', 'img/ill/docs.webp', 'img/ill/mountains.svg', 'img/ill/mountains.webp', 'img/ill/portal.svg', 'img/ill/portal.webp', 'img/ill/practice.svg', 'img/ill/practice.webp', 'img/ill/profile.svg', 'img/ill/profile.webp', 'img/ill/route.svg', 'img/ill/route.webp', 'img/ic/accessibility.svg', 'img/ic/bell.svg', 'img/ic/calendar.svg', 'img/ic/check.svg', 'img/ic/chevron.svg', 'img/ic/diary.svg', 'img/ic/docs.svg', 'img/ic/edit.svg', 'img/ic/exercise.svg', 'img/ic/health.svg', 'img/ic/home.svg', 'img/ic/lightbulb.svg', 'img/ic/lock.svg', 'img/ic/me.svg', 'img/ic/people.svg', 'img/ic/phone.svg', 'img/ic/play.svg', 'img/ic/practice.svg', 'img/ic/prosthesis.svg', 'img/ic/route.svg', 'img/ic/settings.svg', 'img/ic/star.svg', 'img/ic/support.svg', 'img/ic/today.svg', 'img/icp/accessibility.svg', 'img/icp/calendar.svg', 'img/icp/community.svg', 'img/icp/day_plan.svg', 'img/icp/documents.svg', 'img/icp/education.svg', 'img/icp/emergency.svg', 'img/icp/exercise.svg', 'img/icp/favorites.svg', 'img/icp/goals.svg', 'img/icp/health.svg', 'img/icp/help.svg', 'img/icp/home.svg', 'img/icp/knowledge.svg', 'img/icp/legal.svg', 'img/icp/logout.svg', 'img/icp/medical_documents.svg', 'img/icp/notifications.svg', 'img/icp/payments.svg', 'img/icp/practice.svg', 'img/icp/profile.svg', 'img/icp/progress.svg', 'img/icp/route.svg', 'img/icp/security.svg', 'img/icp/settings.svg', 'img/icp/support.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // запросы к API не кэшируем
  e.respondWith(fetch(e.request, { cache: 'no-cache' })
    .then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request)));
});
