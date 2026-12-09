/* «Основа» — понятный интерфейс:
   1) экран «Сегодня»: одно главное дело, комплекс дня, ближайший приём;
   2) одна кнопка «Помощь» вместо кнопки консультанта и чата в шапке (112/103, служба, консультант, куратор);
   3) одинаковые карточки: «Сделано» одним нажатием, затем «Отменить» и «Что дальше?».
   Вкладки: Сегодня · Маршрут · Практика · Я. «Документы» — в маршруте (направление «Документы») и в «Я»,
   «Сообщество» — в «Помощи» и в «Я». Содержимое базы знаний не меняется. */
(function () {
  'use strict';
  const PHONE = '88002015504', PHONE_T = '8 800 201-55-04';
  const F = window.osnovaFlow;

  /* ---------- Вкладки ---------- */
  TABS.splice(0, TABS.length,
    { id: 'today', t: 'Сегодня', i: ic.target },
    { id: 'route', t: 'Маршрут', i: ic.route },
    { id: 'practice', t: 'Практика', i: ic.practice },
    { id: 'me', t: 'Я', full: 'Мой кабинет', i: ic.me });
  const scr = document.createElement('section'); scr.className = 'screen'; scr.id = 'scr-today'; scr.setAttribute('aria-label', 'Сегодня');
  const anchor = $('#scr-route'); anchor.parentNode.insertBefore(scr, anchor);

  const _go = window.go;
  window.go = go = function (id) {
    if (id !== 'today') return _go(id);
    if (S.practiceKey !== todayKey()) { S.practiceDone = []; S.practiceKey = todayKey(); }
    S.tab = 'today';
    $$('.screen').forEach(s => s.classList.toggle('on', s.id === 'scr-today'));
    $$('[data-go]').forEach(b => b.dataset.go === 'today' ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    window.renderToday(); renderAside();
    $('#dayCounter').textContent = `День ${routeDay()}`;
    window.scrollTo({ top: 0, behavior: H.dataset.motion === 'off' ? 'auto' : 'smooth' });
  };
  // документы и сообщество открываются из других мест — подсветка остаётся на ближайшей вкладке
  const _go2 = window.go;
  window.go = go = function (id) { _go2(id); const owner = { docs: 'route', help: 'me' }[id]; if (owner) $$('[data-go]').forEach(b => b.dataset.go === owner ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); };
  const _finishOnb = window.finishOnb;
  window.finishOnb = finishOnb = function () { const r = _finishOnb.apply(this, arguments); if (!S.tab || S.tab === 'route') go('today'); return r; };

  /* ---------- Стили ---------- */
  const st = document.createElement('style');
  st.textContent = `
  .td-hello{margin:4px 0 14px}.td-hello h2{font-size:1.5rem;margin:4px 0 0}
  .td-sos{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:14px;background:#fdecea;color:#a3321f;text-decoration:none;font-size:.9rem;margin:0 0 14px}
  .td-sos b{white-space:nowrap}
  .td-block{position:relative;padding:18px}
  .td-num{position:absolute;top:-10px;left:16px;font-size:.72rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;background:var(--grad);color:#fff;border-radius:99px;padding:3px 10px}
  .td-block h3{margin:6px 0 4px;font-size:1.18rem;line-height:1.25}
  .td-block .td-dir{font-size:.78rem;font-weight:700;color:var(--c,var(--blue))}
  .td-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.td-acts .btn{flex:1 1 140px}
  .td-ex{display:grid;grid-template-columns:96px 1fr;gap:12px;align-items:center}
  .td-ex .hero-av{width:96px}
  .td-dots{display:flex;gap:4px;margin:8px 0}.td-dots span{flex:1;height:8px;border-radius:99px;background:rgba(13,19,50,.1)}.td-dots span.on{background:#2E9E8F}
  .td-links{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .td-link{display:flex;flex-direction:column;gap:2px;text-align:left;padding:14px;border-radius:18px;border:1px solid var(--line);background:var(--surface,#fff);font:inherit;color:inherit;cursor:pointer;min-height:var(--tap)}
  .td-link b{font-size:.95rem}.td-link span{font-size:.8rem;color:var(--slate)}
  .help-hub .hh-sos{background:#fdecea;border-radius:18px;padding:14px;margin-bottom:12px}
  .help-hub .hh-sos .td-acts .btn{background:#c13f27;color:#fff;border-color:#c13f27;text-decoration:none}
  .hh-row{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:14px;border-radius:16px;border:1px solid var(--line);background:var(--surface,#fff);font:inherit;color:inherit;cursor:pointer;margin:0 0 8px;text-decoration:none;min-height:var(--tap)}
  .hh-row .hh-ic{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:rgba(62,82,200,.1);font-size:1.2rem}
  .hh-row b{display:block}.hh-row span.small{display:block;color:var(--slate)}
  #a11yFab.help-fab{background:#c13f27!important;color:#fff!important}
  #a11yFab.help-fab .fab-label{color:#fff}#a11yFab.help-fab .fab-sub{color:rgba(255,255,255,.85)}
  .td-ex .hero-av svg{transform:scale(1.12);transform-origin:50% 55%}
  #scr-today .card{margin-bottom:18px}.td-links{margin-top:4px}
  html[data-contrast="high"] .td-sos,html[data-contrast="high"] .help-hub .hh-sos{background:#000;border:2px solid #ff8a80;color:#fff}
  html[data-contrast="high"] #a11yFab.help-fab{background:#000!important;border:2px solid #ff8a80!important;color:#FFE100!important}
  @media(max-width:380px){.td-links{grid-template-columns:1fr}}`;
  document.head.appendChild(st);

  /* ---------- Экран «Сегодня» ---------- */
  const hour = new Date().getHours(), hi = hour < 5 ? 'Доброй ночи' : hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер';
  function renderToday() {
    F.prefill();
    const fd = F.feed(), m = fd.main, name = (S.account.name || '').split(' ')[0];
    const ex = EXS, done = ex.filter(e => S.practiceDone.includes(e.id)).length, next = ex.find(e => !S.practiceDone.includes(e.id));
    const G = window.osnovaGame, lv = G ? G.levelOf(G.total()) : null;
    const appt = F.upcoming()[0];
    const date = new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
    let n = 0;
    $('#scr-today').innerHTML = `
      <div class="td-hello"><div class="eyebrow">${esc(date)}</div><h2>${hi}${name ? ', ' + esc(name) : ''}</h2>
        <p class="small muted" style="margin:6px 0 0">${isCarer() ? 'Здесь — главное на сегодня для вашего близкого.' : 'Здесь — главное на сегодня. Всё остальное — в «Маршруте».'}</p></div>
      <a class="td-sos" href="tel:112"><span aria-hidden="true">⚠</span><span><b>Угроза жизни?</b> Звоните 112 или 103</span></a>
      ${m ? `<section class="card td-block" style="--c:var(--fl-${m.c.dir})"><span class="td-num">${++n} · Главное дело</span>
        <div class="td-dir">${esc(F.DIRS[m.c.dir])}</div>
        <h3>${esc(m.c.t)}</h3>
        <p class="small muted" style="margin:0">${esc(m.c.text.split('. ')[0])}.</p>
        <div class="td-acts"><button type="button" class="btn btn-primary" data-fl-card="${esc(m.key)}">Что сделать</button>
          <button type="button" class="btn btn-ghost" data-quick-done="${esc(m.key)}">${svg(ic.check, 'ck')} Сделано</button></div>
      </section>` : `<section class="card td-block"><span class="td-num">${++n} · Главное дело</span><h3>Сейчас от вас ничего не нужно</h3>
        <p class="small muted" style="margin:0">Если появятся вопросы — нажмите «Помощь».</p></section>`}
      <section class="card td-block"><span class="td-num">${++n} · Комплекс дня</span>
        <div class="td-ex"><div class="hero-av">${G ? G.avatar(lv.n) : ''}</div>
          <div style="min-width:0"><h3>${!ex.length ? 'Комплекс дня ещё не назначен' : done === ex.length ? 'Выполнен — отлично!' : done ? `Осталось ${ex.length - done} из ${ex.length}` : `${ex.length} ${ex.length < 5 ? 'упражнения' : 'упражнений'}`}</h3>
            <div class="td-dots" aria-hidden="true">${ex.map(e => `<span class="${S.practiceDone.includes(e.id) ? 'on' : ''}"></span>`).join('')}</div>
            ${!ex.length ? '<span class="small muted" style="display:block;margin-bottom:4px">Откроется, когда специалист согласует план. Пока можно ознакомиться с упражнениями.</span>' : ''}
            ${next ? `<span class="small" style="display:block;margin-bottom:4px">${done ? 'Дальше' : 'Первое'}: <b>${esc(next.t)}</b></span>` : ''}
            ${lv ? `<span class="small muted">Персонаж: уровень ${lv.n} — «${lv.t}»</span>` : ''}</div></div>
        <div class="td-acts">${next ? `<button type="button" class="btn btn-primary" data-td-ex="${esc(next.id)}">${done ? 'Продолжить' : 'Начать'}</button>` : ''}
          <button type="button" class="btn btn-ghost" data-td-go="practice">Весь комплекс</button></div>
      </section>
      ${appt ? `<section class="card td-block"><span class="td-num">${++n} · Ближайший приём</span>
        <h3>${esc(F.apptT(appt[0]))}</h3><p class="small muted" style="margin:0">${esc(F.apptText(appt[1]))}</p>
        <div class="td-acts"><button type="button" class="btn btn-ghost" data-fl-card="${esc(appt[0])}">Открыть</button></div></section>` : ''}
      <div class="td-links">
        <button type="button" class="td-link" data-td-go="route"><b>Весь маршрут</b><span>Здоровье, документы, протез, поддержка</span></button>
        <button type="button" class="td-link" data-td-diary="1"><b>Как вы сегодня?</b><span>Отметить самочувствие</span></button>
        <button type="button" class="td-link" data-td-go="docs"><b>Мои документы</b><span>МСЭ, ИПРА, сертификат</span></button>
        <button type="button" class="td-link" data-help-hub="1"><b>Помощь</b><span>Служба, консультант, 112</span></button>
      </div>`;
  }
  window.renderToday = renderToday;

  /* ---------- Одна кнопка «Помощь» ---------- */
  function openHelpHub() {
    const A = window.OSNOVA_API, live = !!(A && A.on() && A.token);
    sheet(`<div class="sheet-head"><div style="flex:1"><div class="eyebrow">Помощь</div><h2 id="sheetTitle" style="margin-top:6px">Чем помочь?</h2></div>
      <button class="icon-btn" data-close="1" aria-label="Закрыть">${svg(ic.close)}</button></div>
      <div class="help-hub">
        <div class="hh-sos"><b>Угроза жизни</b><p class="small" style="margin:4px 0 0">Сильное кровотечение, высокая температура с ознобом, потеря сознания — не ждите ответа куратора.</p>
          <div class="td-acts"><a class="btn" href="tel:112">Позвонить 112</a><a class="btn" href="tel:103">Позвонить 103</a></div></div>
        <a class="hh-row" href="tel:${PHONE}"><span class="hh-ic" aria-hidden="true">📞</span><span><b>Позвонить в службу «Основа»</b><span class="small" style="white-space:nowrap">${PHONE_T}</span></span></a>
        <button type="button" class="hh-row" data-hh="ai"><span class="hh-ic" aria-hidden="true">✦</span><span><b>Спросить консультанта</b><span class="small">Ответ на вопрос о протезе, документах, уходе</span></span></button>
        <button type="button" class="hh-row" data-hh="cur"><span class="hh-ic" aria-hidden="true">💬</span><span><b>${live ? 'Написать куратору' : 'Куратор'}</b><span class="small">${live ? 'Ответит в рабочее время' : 'Переписка пока не подключена — звоните в службу'}</span></span></button>
        <button type="button" class="hh-row" data-hh="urgent"><span class="hh-ic" aria-hidden="true">🩺</span><span><b>Когда срочно к врачу</b><span class="small">Признаки, при которых не ждать</span></span></button>
        <p class="small muted" style="margin:4px 0 10px">Служба и куратор отвечают в рабочее время. В другое время: угроза жизни — 112 или 103; ухудшение раны или температура — неотложная помощь или поликлиника.</p>
        <button type="button" class="hh-row" data-hh="help"><span class="hh-ic" aria-hidden="true">👥</span><span><b>Специалисты и сообщество</b><span class="small">Юрист, психолог, встречи, протезные предприятия</span></span></button>
      </div>`);
    $$('[data-hh]', $('#sheet')).forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.hh; closeSheet();
      setTimeout(() => ({ ai: () => openAI(), cur: () => openCurator(), urgent: () => openUrgent(), help: () => go('help') }[k])(), 320);
    }));
  }
  window.openHelpHub = openHelpHub;
  const fab = $('#a11yFab'), fab2 = fab.cloneNode(false); fab.replaceWith(fab2); // старый обработчик «Консультант» снят
  fab2.classList.add('help-fab'); fab2.setAttribute('aria-label', 'Помощь: 112, служба «Основа», консультант');
  fab2.innerHTML = '<span aria-hidden="true" style="font-size:1.2rem">✚</span><span><span class="fab-label">Помощь</span><span class="fab-sub">112 · служба · вопрос</span></span>';
  fab2.addEventListener('click', openHelpHub);
  const hb = $('#helpBtn'); if (hb) hb.style.display = 'none'; // чат в шапке — внутри «Помощи»

  /* ---------- Действия: «Сделано» → «Отменить» / «Что дальше?» ---------- */
  function refreshAll() { ({ today: () => window.renderToday(), route: renderRoute, practice: renderPractice }[S.tab] || (() => {}))(); renderAside(); }
  document.addEventListener('click', e => {
    const q = e.target.closest('[data-quick-done]');
    if (q) {
      const key = q.dataset.quickDone, title = F.C[key.split('@')[0]].t, undo = F.quickDone(key);
      refreshAll();
      const nx = F.feed().main;
      return toast('Сделано: ' + title, [{ t: 'Отменить', fn: () => { undo(); refreshAll(); toast('Отметка снята'); } }]
        .concat(nx ? [{ t: 'Что дальше?', fn: () => F.openCard(nx.key) }] : []));
    }
    const g = e.target.closest('[data-td-go]'); if (g) return go(g.dataset.tdGo);
    const x = e.target.closest('[data-td-ex]'); if (x) return openEx(x.dataset.tdEx);
    if (e.target.closest('[data-td-diary]')) return openDiary();
    if (e.target.closest('[data-help-hub]')) return openHelpHub();
    if (e.target.closest('[data-goto-docs]')) return go('docs');
  });

  /* ---------- «Я»: быстрые ссылки на документы и сообщество ---------- */
  const _renderMe = window.renderMe;
  window.renderMe = renderMe = function () {
    _renderMe.apply(this, arguments);
    const hero = $('#scr-me .cabinet-hero');
    const links = `<div class="td-links" style="margin:0 0 14px">
      <button type="button" class="td-link" data-td-go="docs"><b>Мои документы</b><span>МСЭ, ИПРА, сертификат</span></button>
      <button type="button" class="td-link" data-td-go="help"><b>Сообщество</b><span>Специалисты, встречи, предприятия</span></button></div>`;
    if (hero) hero.insertAdjacentHTML('afterend', links); else $('#scr-me').insertAdjacentHTML('afterbegin', links);
  };

  /* боковая панель на «Сегодня»: «Главное сейчас» уже в центре экрана — не дублируем */
  const _renderAside = window.renderAside;
  window.renderAside = renderAside = function () { _renderAside.apply(this, arguments); const b = $('#aside [data-aside-route]'); if (b && b.parentElement) b.parentElement.style.display = S.tab === 'today' ? 'none' : ''; };

  /* после выполнения упражнения с экрана «Сегодня» — вернуть обновлённый экран */
  const _complete = window.complete;
  window.complete = complete = function () { const r = _complete.apply(this, arguments); if (S.tab === 'today') window.renderToday(); return r; };
})();
