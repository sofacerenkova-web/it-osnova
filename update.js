/* Обновление версии: если на сервере вышла новая версия — предложить обновить одним нажатием.
   Версию поднимает scripts/bump-version.py (меняет её здесь и в version.json). */
(function () {
  var V = '2026-12-10.14';
  window.OSNOVA_VERSION = V;
  var shown = false;
  function banner() {
    if (shown) return; shown = true;
    var b = document.createElement('div');
    b.className = 'upd-bar'; b.setAttribute('role', 'status');
    b.innerHTML = '<span>Доступна новая версия приложения</span><button type="button">Обновить</button>';
    b.querySelector('button').addEventListener('click', function () {
      var done = function () { location.reload(); };
      try {
        if (window.caches && caches.keys) caches.keys().then(function (k) { return Promise.all(k.map(function (x) { return caches.delete(x); })); }).then(done, done);
        else done();
      } catch (e) { done(); }
    });
    document.body.appendChild(b);
  }
  function check() {
    if (!/^https?:/.test(location.protocol)) return; // при открытии файла с диска не проверяем
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.v && j.v !== V) banner(); })
      .catch(function () {});
  }
  var st = document.createElement('style');
  st.textContent = '.upd-bar{position:fixed;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top));z-index:10000;display:flex;align-items:center;gap:12px;justify-content:space-between;padding:12px 14px 12px 18px;border-radius:18px;background:#0F1B3D;color:#fff;font:600 15px/1.3 Onest,system-ui,sans-serif;box-shadow:0 12px 30px rgba(15,27,61,.3);max-width:560px;margin:0 auto}'
    + '.upd-bar button{flex:none;border:0;border-radius:999px;background:#2F5BEA;color:#fff;font:700 15px Onest,system-ui,sans-serif;padding:10px 18px;min-height:44px;cursor:pointer}'
    + 'html[data-contrast="high"] .upd-bar{background:#000;border:2px solid #FFE100}html[data-contrast="high"] .upd-bar button{background:#FFE100;color:#000}';
  document.head.appendChild(st);
  check();
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  setInterval(check, 30 * 60 * 1000);
})();
