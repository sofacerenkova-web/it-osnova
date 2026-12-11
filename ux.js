/* «Основа» — понятный интерфейс:
   1) экран «Сегодня»: одно главное дело, упражнения на сегодня по плану, ближайший приём;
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
  .cc-who{display:flex;align-items:center;gap:12px;margin:0 0 14px}
    .cc-ava{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:#2F5BEA;color:#fff;font-weight:800;flex:none}
    .hh-ic img{width:28px;height:28px;display:block}
    .hh-sos-note{margin:10px 2px 0;font-size:.85rem;line-height:1.4;color:rgba(255,255,255,.92)}
    .hh-sos-note b{color:#fff}
    .hh-sos{background:#fdecea;border-radius:18px;padding:14px;margin-bottom:12px}
  .help-hub .hh-sos .td-acts .btn{background:#c13f27;color:#fff;border-color:#c13f27;text-decoration:none}
  .hh-row{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:14px;border-radius:16px;border:1px solid var(--line);background:var(--surface,#fff);font:inherit;color:inherit;cursor:pointer;margin:0 0 8px;text-decoration:none;min-height:var(--tap)}
  .hh-row .hh-ic{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:rgba(62,82,200,.1);font-size:1.2rem}
  .hh-row .hh-ic img{width:30px;height:30px;display:block}
  .hh-row b{display:block}.hh-row span.small{display:block;color:var(--slate)}
  #a11yFab.help-fab{background:#c13f27!important;color:#fff!important}
  #a11yFab.help-fab .fab-label{color:#fff}#a11yFab.help-fab .fab-sub{color:rgba(255,255,255,.85)}
  .td-ex .hero-av svg{transform:scale(1.12);transform-origin:50% 55%}
  #scr-today .card{margin-bottom:18px}.td-links{margin-top:4px}
  html[data-contrast="high"] .td-sos,html[data-contrast="high"] .help-hub .hh-sos{background:#000;border:2px solid #ff8a80;color:#fff}
  html[data-contrast="high"] #a11yFab.help-fab{background:#000!important;border:2px solid #ff8a80!important;color:#FFE100!important}
  @media(max-width:380px){.td-links{grid-template-columns:1fr}}
  /* доска заданий — раскладка; цвета берутся из темы */
  .qb-head{display:flex;align-items:center;gap:12px;margin:2px 0 12px}
  .qb-head h2{font-size:1.4rem;margin:2px 0 6px;line-height:1.15}
  .qb-av{flex:none;width:64px;height:76px;border-radius:var(--r,18px);background:var(--grad-soft);overflow:hidden;display:grid;place-items:end center}
  .qb-av svg{width:100%;height:100%;transform:scale(1.5);transform-origin:50% 30%}
  .qb-lv{display:inline-flex;align-items:center;gap:6px;border:0;font:inherit;font-size:.78rem;font-weight:800;padding:5px 12px;border-radius:99px;background:var(--grad);color:#fff;cursor:pointer;min-height:32px}
  .qb-prog{padding:14px 16px;margin-bottom:12px}
  .qb-prog-t{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.98rem}
  .qb-bar{height:12px;border-radius:99px;background:var(--line);overflow:hidden;margin-top:8px}
  .qb-bar i{display:block;height:100%;border-radius:inherit;background:var(--grad);transition:width .5s ease}
  .qb-star{font-size:1.2rem}
  .qb-quest{position:relative;padding:16px}
  .qb-qh{display:flex;align-items:center;gap:8px;margin-bottom:4px}
  .qb-ico{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:.9rem;border:2px solid var(--c,var(--line));background:var(--surface,#fff)}
  .qb-quest.is-done .qb-ico{background:var(--grad);border-color:transparent;color:#fff}
  .qb-tag{font-size:.78rem;font-weight:700;color:var(--c,var(--slate))}
  .qb-xp{margin-left:auto;font-size:.74rem;font-weight:700;padding:3px 9px;border-radius:99px;background:var(--grad-soft);color:var(--ink);white-space:nowrap}
  .qb-quest h3{margin:6px 0 4px;font-size:1.12rem;line-height:1.25}
  .qb-d{margin:0;font-size:.9rem;color:var(--slate);line-height:1.4}
  .qb-quest.is-done{opacity:.92}.qb-quest.is-done h3{font-size:1.02rem}
  .qb-quest.is-info .qb-ico{border-style:dashed;font-size:.8rem}
  .qb-quest .td-ex{grid-template-columns:72px 1fr;margin-top:2px}.qb-quest .td-ex .hero-av{width:72px}
  .qb-reward{position:absolute;right:14px;top:-12px;font-weight:800;font-size:.86rem;padding:5px 12px;border-radius:99px;background:var(--grad);color:#fff;box-shadow:0 6px 16px rgba(0,0,0,.15);animation:qbUp 1.9s ease forwards;pointer-events:none}
  @keyframes qbUp{0%{opacity:0;transform:translateY(8px) scale(.8)}15%{opacity:1;transform:translateY(0) scale(1.08)}30%{transform:scale(1)}80%{opacity:1}100%{opacity:0;transform:translateY(-10px)}}
  .qb-pop{animation:qbPop .5s ease}
  @keyframes qbPop{0%{transform:scale(1)}40%{transform:scale(1.02)}100%{transform:scale(1)}}
  html[data-motion=off] .qb-reward,html[data-motion=off] .qb-pop{animation:none}
  html[data-motion=off] .qb-bar i{transition:none}
  @media (prefers-reduced-motion:reduce){.qb-reward,.qb-pop{animation:none}.qb-bar i{transition:none}}
  .qb-links{grid-template-columns:repeat(3,minmax(0,1fr))}.qb-links .td-link{padding:12px 10px;min-width:0}#scr-today .qb-links .td-link b{font-size:.84rem;overflow-wrap:normal;word-break:normal;hyphens:none;-webkit-hyphens:none}.qb-links .td-link span{font-size:.76rem}
  #scr-today .td-sos{margin:0 0 14px}
  #scr-today .qb-quest .tts-btn{margin-top:0}
  @media(max-width:340px){.qb-links{grid-template-columns:1fr}}`;
  document.head.appendChild(st);

  /* ---------- Экран «Сегодня»: доска заданий дня ---------- */
  const hour = new Date().getHours(), hi = hour < 5 ? 'Доброй ночи' : hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер';
  const URGENT = ['H01', 'H03'];
  const isoToday = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
  const okDays = () => { S.game = S.game || { days: [] }; return (S.game.ok = S.game.ok || []); }; // «Всё хорошо» — отметка дня в игре, дневник не меняется
  let lastQ = null; // состояние заданий при прошлой отрисовке — чтобы показать награду только за новое
  function quests() {
    F.prefill();
    const fd = F.feed(), m = fd.main, t = isoToday();
    const doneToday = Object.entries(F.F().st || {}).filter(([k, g]) => g.st === 'done' && g.upd === t && !g.auto && F.C[k.split('@')[0]]);
    const urgent = m && URGENT.includes(m.c.id);
    const G = window.osnovaGame, game = S.game || { days: [] };
    const exDone = EXS.length > 0 && (EXS.every(e => S.practiceDone.includes(e.id)) || (game.days || []).includes(todayKey()));
    const day = (S.diary || {})[todayKey()], symN = day && day.sym ? Object.keys(day.sym).length : 0;
    return {
      fd, m, urgent, doneToday, G,
      route: { on: !!(m || doneToday.length), done: !urgent && doneToday.length > 0 },
      ex: { on: EXS.length > 0, done: exDone },
      feel: { on: true, done: symN > 0 || okDays().includes(todayKey()), sym: symN }
    };
  }
  const KIND = { h: 'health', d: 'docs', p: 'prosthesis', s: 'support' };
  /* только рука — значок протеза руки, иначе — протез ноги */
  const armOnly = () => { const k = Object.entries(S.amp || {}).filter(([, v]) => v).map(([x]) => x); return k.length > 0 && k.every(x => /-arm$/.test(x)); };
  const kindOf = d => d === 'p' && armOnly() ? 'prosthesis-arm' : KIND[d];
  const qHead = (n, done, tag, c) => `<div class="qb-qh"><span class="qb-ico" aria-hidden="true">${done ? '✓' : n}</span>
    ${tag ? `<span class="qb-tag td-dir"${c ? ` style="--c:${c}"` : ''}>${esc(tag)}</span>` : ''}<span class="qb-xp">${done ? 'Выполнено' : '+1 к пути'}</span></div>`;
  /* строка задания: иконка направления, заголовок, подпись, стрелка; нажатие открывает задание.
     Вторичные действия («Сделано», «Всё хорошо») — маленькой кнопкой под строкой, отмена — в уведомлении. */
  const qRow = ({ quest, kind, done, urgent, open, title, sub, tag, extra }) => `<section class="card td-block qb-quest td-row${done ? ' is-done' : ''}${urgent ? ' is-urgent' : ''}" data-quest="${quest}" data-kind="${kind}">
      ${open.replace('%C', `class="td-row-main"`)}<span class="td-ic" aria-hidden="true"></span><span class="td-row-tx"><span class="sr-only">${esc(tag)}${done ? ', выполнено' : ''}: </span><b>${title}</b><span class="td-row-s">${sub}</span></span><span class="td-chev" aria-hidden="true"></span>${open.startsWith('<a') ? '</a>' : '</button>'}
      <div class="qb-qh td-row-sub">${extra || ''}</div></section>`;
  const btnOpen = attr => `<button type="button" %C ${attr}>`;
  function renderToday() {
    const q = quests(), m = q.m, name = (S.account.name || '').split(' ')[0];
    const ex = EXS, done = ex.filter(e => S.practiceDone.includes(e.id)).length, next = ex.find(e => !S.practiceDone.includes(e.id));
    const appt = F.upcoming()[0];
    const date = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }), wd = new Date().toLocaleDateString('ru-RU', { weekday: 'long' });
    const list = ['route', 'ex', 'feel'].filter(k => q[k].on), nDone = list.filter(k => q[k].done).length, all = list.length && nDone === list.length;
    const lastDone = q.doneToday.length ? F.C[q.doneToday[q.doneToday.length - 1][0].split('@')[0]] : null;
    const first = t => esc(t.split('. ')[0].replace(/\.$/, '')) + '.';
    const routeQ = !q.route.on ? '' : q.route.done
      ? qRow({ quest: 'route', kind: kindOf(lastDone.dir) || 'health', done: 1, tag: 'Шаг пути', title: `Шаг сделан: ${esc(lastDone.t)}`,
          sub: m ? `Хотите ещё? Следующий шаг: ${esc(m.c.t)}.` : 'На сегодня по маршруту всё.', open: m ? btnOpen(`data-fl-card="${esc(m.key)}" aria-label="Следующий шаг: ${esc(m.c.t)}"`) : btnOpen('data-td-go="route"') })
      : qRow({ quest: 'route', kind: kindOf(m.c.dir) || 'health', urgent: q.urgent, tag: F.DIRS[m.c.dir], title: esc(m.c.t), sub: first(m.c.text),
          open: m.c.id === 'H01' ? '<a %C href="tel:112" aria-label="Позвонить 112">' : btnOpen(`data-fl-card="${esc(m.key)}"`),
          extra: `${m.c.id === 'H01' ? `<button type="button" class="td-mini" data-fl-card="${esc(m.key)}">Что делать</button>` : ''}<button type="button" class="td-mini td-mini-ok" data-quick-done="${esc(m.key)}">${svg(ic.check, 'ck')} Сделано</button>` });
    const xp = typeof xpState === 'function' ? xpState() : { state: 'none', next: [] }, dm = d => d.slice(8, 10) + '.' + d.slice(5, 7);
    const exQ = !ex.length
      ? qRow({ quest: 'ex', kind: 'exercise', tag: 'Упражнения',
          title: xp.state === 'ended' ? 'План упражнений закончился' : xp.state === 'rest' ? 'Сегодня по плану отдых' : xp.state === 'future' ? 'План упражнений начнётся ' + dm(xp.from) : 'План упражнений ещё не назначен',
          sub: xp.state === 'ended' ? 'Куратор назначит следующий план — или свяжитесь с ним сами.' : xp.state === 'rest' || xp.state === 'future' ? (xp.next.length ? `Следующие упражнения: ${dm(xp.next[0].d)}.` : `План до ${dm(xp.to)}.`) : 'Врач и куратор назначат план на 2 недели. Пока можно ознакомиться с упражнениями.', open: btnOpen('data-td-go="practice"') })
      : qRow({ quest: 'ex', kind: 'exercise', done: q.ex.done, tag: 'Упражнения', title: q.ex.done ? 'Упражнения на сегодня выполнены' : (xp.state === 'none' ? 'Упражнения на сегодня' : 'Упражнения на сегодня по плану'),
          sub: q.ex.done ? 'Персонаж стал сильнее. Следующие — по плану.' : `${done} из ${ex.length} упражнений${xp.state === 'active' ? ` · день ${xp.dayN} из ${xp.days}` : ''} · персонаж растёт`,
          open: next ? btnOpen(`data-td-ex="${esc(next.id)}" aria-label="${done ? 'Продолжить' : 'Начать'} упражнения на сегодня"`) : btnOpen('data-td-go="practice"') });
    const feelQ = qRow({ quest: 'feel', kind: 'diary', done: q.feel.done, tag: 'Самочувствие', title: q.feel.done ? 'Самочувствие отмечено' : 'Как вы сегодня?',
          sub: q.feel.done ? (q.feel.sym ? 'Записано в дневник. Изменилось — обновите.' : 'Вы отметили: всё хорошо.') : 'Отметьте, что беспокоит, — или что всё хорошо.',
          open: btnOpen('data-td-diary="1"'), extra: q.feel.done ? '' : '<button type="button" class="td-mini td-mini-ok" data-qb-ok="1">Всё хорошо</button>' });
    const rows = (q.urgent ? [[routeQ, 0], [feelQ, 1], [exQ, 2]] : [[routeQ, q.route.done ? 3 : 0], [feelQ, q.feel.done ? 4 : 1], [exQ, !ex.length ? 6 : q.ex.done ? 5 : 2]]).sort((a, b) => a[1] - b[1]).map(x => x[0]).join('');
    $('#scr-today').innerHTML = `
      <section class="card qb-prog td-hello td-hero" aria-live="polite">
        <div class="td-hero-tx"><h2>Сегодня</h2><div class="td-date"><span class="sr-only">${esc(wd)}, </span>${esc(date)}</div>
          <p class="td-hi">${hi}${name ? ', ' + esc(name) : ''}.${all ? ' <span class="qb-star" aria-hidden="true">★</span>' : ''}</p></div>
        <div class="qb-bar td-ring" role="progressbar" aria-label="Задания на сегодня: ${nDone} из ${list.length}" aria-valuemin="0" aria-valuemax="${list.length}" aria-valuenow="${nDone}">
          <span class="td-ring-in" aria-hidden="true"><b>${nDone} из ${list.length}</b><span>${list.length === 1 ? 'задания' : 'заданий'}</span></span></div>
        <p class="small td-hero-note">${all ? 'Все задания выполнены — отличный день!' : isCarer() ? 'Комфортный план на день для вашего близкого: несколько небольших дел из маршрута, упражнений и самочувствия. Понемногу каждый день — так подготовка к протезу начнётся как можно раньше.' : 'Комфортный план на день: несколько небольших дел из маршрута, упражнений и самочувствия. Понемногу каждый день — так вы подготовитесь к протезу как можно раньше.'}</p>
      </section>
      ${all || (S.hints || {}).plan ? '' : `<p class="td-plan hint-box"><button type="button" class="hint-x" data-hint-close="plan" aria-label="Закрыть пояснение">×</button><b>Ваш план на день.</b> ${isCarer() ? 'Несколько небольших дел для вашего близкого' : 'Несколько небольших дел'} из маршрута, упражнений и самочувствия. Понемногу каждый день — так ${isCarer() ? 'подготовка к протезу начнётся' : 'вы подготовитесь к протезу'} как можно раньше. Все шаги — в «Маршруте».</p>`}
      <div class="td-list">${rows}
      ${appt ? qRow({ quest: 'appt', kind: 'calendar', tag: 'Ближайший приём', title: esc(F.apptT(appt[0])), sub: esc(F.apptText(appt[1])), open: btnOpen(`data-fl-card="${esc(appt[0])}"`) }).replace('td-block qb-quest td-row', 'td-block qb-appt td-row') : ''}</div>
      <a class="td-sos" href="tel:112" aria-label="Экстренная помощь: позвонить 112. Также можно звонить 103"><span class="td-sos-ic" aria-hidden="true"></span><span class="td-sos-tx"><b>Экстренная помощь</b><span>112 / 103</span></span></a>
      <div class="td-links qb-links">
        <button type="button" class="td-link" data-kind="route" data-td-go="route"><b>Мой путь</b><span>Все шаги</span></button>
        <button type="button" class="td-link" data-kind="docs" data-td-go="docs"><b>Документы</b><span>МСЭ, ИПРА</span></button>
        <button type="button" class="td-link" data-kind="calendar" data-my-dates="1"><b>Мои даты</b><span>Приёмы</span></button>
      </div>`;
    // награда — только за задание, выполненное с прошлой отрисовки
    const now = { day: todayKey(), route: q.route.done, ex: q.ex.done, feel: q.feel.done };
    if (lastQ && lastQ.day === now.day) ['route', 'ex', 'feel'].forEach(k => { if (now[k] && !lastQ[k]) reward(k, nDone, list.length); });
    lastQ = now;
  }
  function reward(k, nDone, total) {
    const card = $(`#scr-today [data-quest="${k}"]`); if (!card) return;
    card.insertAdjacentHTML('beforeend', `<span class="qb-reward" role="status">${nDone === total ? '★ Все задания!' : '+1 к пути'}</span>`);
    card.classList.add('qb-pop');
    setTimeout(() => { const r = $('.qb-reward', card); if (r) r.remove(); card.classList.remove('qb-pop'); }, 1900);
  }
  window.renderToday = renderToday;

  /* ---------- Одна кнопка «Помощь» ---------- */
  function openHelpHub() {
    const A = window.OSNOVA_API, live = !!(A && A.on() && A.token);
    sheet(`<div class="sheet-head"><div style="flex:1"><div class="eyebrow">Помощь</div><h2 id="sheetTitle" style="margin-top:6px">Чем помочь?</h2></div>
      <button class="icon-btn" data-close="1" aria-label="Закрыть">${svg(ic.close)}</button></div>
      <div class="help-hub">
        <div class="hh-sos"><b>Экстренная помощь · 112 / 103</b><p class="small" style="margin:4px 0 0">Сильное кровотечение, высокая температура с ознобом, потеря сознания — не ждите ответа куратора.</p>
          <div class="td-acts"><a class="btn" href="tel:112">Позвонить 112</a><a class="btn" href="tel:103">Позвонить 103</a></div>
          <p class="hh-sos-note"><b>112</b> — единый номер экстренных служб: скорая, полиция, пожарные. Работает с любого телефона, даже без SIM-карты и денег на счёте.<br><b>103</b> — сразу скорая медицинская помощь.</p></div>
        <a class="hh-row" href="tel:${PHONE}"><span class="hh-ic" aria-hidden="true"><img src="img/icp/phone.svg" alt="" aria-hidden="true" draggable="false"></span><span><b>Позвонить в службу «Основа»</b><span class="small" style="white-space:nowrap">${PHONE_T}</span></span></a>
        <button type="button" class="hh-row" data-hh="ai"><span class="hh-ic" aria-hidden="true"><img src="img/icp/spark.svg" alt="" aria-hidden="true" draggable="false"></span><span><b>Спросить консультанта</b><span class="small">Ответ на вопрос о протезе, документах, уходе</span></span></button>
        <button type="button" class="hh-row" data-hh="cur"><span class="hh-ic" aria-hidden="true"><img src="img/icp/chat.svg" alt="" aria-hidden="true" draggable="false"></span><span><b>${live ? 'Написать куратору' : 'Куратор'}</b><span class="small">${live ? 'Ответит в рабочее время' : 'Переписка пока не подключена — звоните в службу'}</span></span></button>
        <button type="button" class="hh-row" data-hh="urgent"><span class="hh-ic" aria-hidden="true"><img src="img/icp/doctor.svg" alt="" aria-hidden="true" draggable="false"></span><span><b>Когда срочно к врачу</b><span class="small">Признаки, при которых не ждать</span></span></button>
        <p class="small muted" style="margin:4px 0 10px">Служба и куратор отвечают в рабочее время. В другое время: угроза жизни — 112 или 103; ухудшение раны или температура — неотложная помощь или поликлиника.</p>
        <button type="button" class="hh-row" data-hh="help"><span class="hh-ic" aria-hidden="true"><img src="img/icp/community.svg" alt="" aria-hidden="true" draggable="false"></span><span><b>Специалисты и сообщество</b><span class="small">Юрист, психолог, встречи, протезные предприятия</span></span></button>
      </div>`);
    $$('[data-hh]', $('#sheet')).forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.hh; closeSheet();
      setTimeout(() => ({ ai: () => openAI(), cur: () => openCurator(), urgent: () => openUrgent(), help: () => go('help') }[k])(), 320);
    }));
  }
  window.openHelpHub = openHelpHub;
  /* ---------- Связь с куратором из шапки: чат или звонок ---------- */
  function openCuratorContact() {
    const A = window.OSNOVA_API, live = !!(A && A.on() && A.token);
    sheet(`<div class="sheet-head"><div style="flex:1"><div class="eyebrow">Ваш куратор</div><h2 id="sheetTitle" style="margin-top:6px">Связь с куратором</h2></div>
      <button class="icon-btn" data-close="1" aria-label="Закрыть">${svg(ic.close)}</button></div>
      <div class="cc-who"><span class="cc-ava" aria-hidden="true">ИС</span><span><b>Игорь Сергеевич</b><span class="small muted" style="display:block">На связи в будни 09:00–18:00</span></span></div>
      <div class="help-hub">
        <button type="button" class="hh-row" data-cc="chat"><span class="hh-ic"><img src="img/icp/chat.svg" alt="" aria-hidden="true"></span><span><b>Написать в чат</b><span class="small">${live ? 'Куратор ответит в рабочее время' : 'Переписка заработает после подключения службы — пока удобнее позвонить'}</span></span></button>
        <button type="button" class="hh-row" data-cc="ai"><span class="hh-ic"><img src="img/icp/spark.svg" alt="" aria-hidden="true"></span><span><b>Спросить ИИ-консультанта</b><span class="small">Ответит сразу, в любое время: о протезе, документах, уходе</span></span></button>
        <a class="hh-row" href="tel:${PHONE}" data-cc="call"><span class="hh-ic"><img src="img/icp/phone.svg" alt="" aria-hidden="true"></span><span><b>Позвонить</b><span class="small" style="white-space:nowrap">${PHONE_T}</span></span></a>
      </div>
      <p class="small muted" style="margin:6px 0 4px">Если состояние угрожает жизни — не ждите куратора: кнопка «Помощь», там 112 и 103.</p>`);
    const c = document.querySelector('#sheet [data-cc="chat"]'); if (c) c.addEventListener('click', () => { closeSheet(); setTimeout(() => window.openCurator && window.openCurator(), 320); });
    const ai = document.querySelector('#sheet [data-cc="ai"]'); if (ai) ai.addEventListener('click', () => { closeSheet(); setTimeout(() => openAI(), 320); });
  }
  window.openCuratorContact = openCuratorContact;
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
    const hx = e.target.closest('[data-hint-close]');
    if (hx) { S.hints = S.hints || {}; S.hints[hx.dataset.hintClose] = 1; const box = hx.closest('.hint-box'); if (box) box.remove(); return toast('Пояснение скрыто'); }
    const g = e.target.closest('[data-td-go]'); if (g) return go(g.dataset.tdGo);
    const x = e.target.closest('[data-td-ex]'); if (x) return (window.openTrainer || openEx)(); // упражнения на сегодня — пошаговый тренер с первого невыполненного
    if (e.target.closest('[data-td-diary]')) return openDiary();
    if (e.target.closest('[data-qb-ok]')) { const d = okDays(), k = todayKey(); if (!d.includes(k)) d.push(k); refreshAll();
      return toast('Отмечено: всё хорошо', [{ t: 'Отменить', fn: () => { const i = okDays().indexOf(k); if (i > -1) okDays().splice(i, 1); refreshAll(); toast('Отметка снята'); } }]); }
    if (e.target.closest('[data-help-hub]')) return openHelpHub();
    if (e.target.closest('[data-goto-docs]')) return go('docs');
    if (e.target.closest('[data-me-edit]') && window.openProfileEdit) return openProfileEdit();
  });

  /* ---------- «Я»: быстрые ссылки на документы и сообщество ---------- */
  const _renderMe = window.renderMe;
  window.renderMe = renderMe = function () {
    _renderMe.apply(this, arguments);
    const hero = $('#scr-me .cabinet-hero');
    const av = hero && $('.cabinet-avatar', hero), ini = (S.account.name || '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
    if (av && ini) av.innerHTML = `<span class="cabinet-ini" aria-hidden="true">${esc(ini)}</span>`;
    const P = F.progress ? F.progress() : { done: 0, total: 0 }, pc = P.total ? Math.round(P.done / P.total * 100) : 0;
    const prog = `<section class="card me-prog" aria-label="Мой прогресс"><div style="flex:1;min-width:0"><b class="me-prog-h">Мой прогресс</b>
      <span class="small muted">Пройдено ${P.done} из ${P.total} шагов маршрута</span></div>
      <div class="me-ring" role="progressbar" aria-label="Маршрут пройден на ${pc}%" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}" style="--p:${pc}"><b aria-hidden="true">${pc}%</b></div></section>`;
    const links = `<div class="td-links me-tiles" style="margin:0 0 14px">
      <button type="button" class="td-link" data-kind="me" data-me-edit="1"><b>Мои данные</b><span>Имя, телефон, город</span></button>
      <button type="button" class="td-link" data-kind="docs" data-td-go="docs"><b>Мои документы</b><span>МСЭ, ИПРА, сертификат</span></button>
      <button type="button" class="td-link" data-kind="people" data-td-go="help"><b>Сообщество</b><span>Специалисты, встречи, предприятия</span></button></div>`;
    if (hero) hero.insertAdjacentHTML('afterend', prog + links); else $('#scr-me').insertAdjacentHTML('afterbegin', prog + links);
  };

  /* шапка: колокольчик уведомлений — как в референсе (то же окно, что в «Я») */
  const hdr = $('#topbar'), tts = $('#ttsBtn');
  if (hdr && tts && window.openNotifSheet) {
    const bell = document.createElement('button'); bell.type = 'button'; bell.className = 'icon-btn hdr-bell'; bell.id = 'hdrBell'; bell.setAttribute('aria-label', 'Уведомления');
    bell.addEventListener('click', () => window.openNotifSheet()); tts.before(bell);
    const cur = document.createElement('button'); cur.type = 'button'; cur.className = 'icon-btn hdr-cur'; cur.id = 'hdrCur'; cur.setAttribute('aria-label', 'Связь с куратором: чат, звонок или ИИ-консультант');
    cur.addEventListener('click', () => window.openCuratorContact()); bell.before(cur);
    const _und = window.updateNotifDot;
    if (_und) window.updateNotifDot = updateNotifDot = function () { const r = _und.apply(this, arguments); bell.classList.toggle('has-notif', !!(S.notifs && S.notifs.length && !S.notifSeen)); return r; };
  }

  /* боковая панель на «Сегодня»: «Главное сейчас» уже в центре экрана — не дублируем */
  const _renderAside = window.renderAside;
  window.renderAside = renderAside = function () { _renderAside.apply(this, arguments); const b = $('#aside [data-aside-route]'); if (b && b.parentElement) b.parentElement.style.display = S.tab === 'today' ? 'none' : ''; };

  /* закрыли дневник или карточку — задания дня обновляются (награда, если что-то выполнено) */
  const _closeSheet = window.closeSheet;
  window.closeSheet = closeSheet = function () { const r = _closeSheet.apply(this, arguments); if (S.tab === 'today' && window.renderToday) window.renderToday(); return r; };
  /* после выполнения упражнения с экрана «Сегодня» — вернуть обновлённый экран */
  const _complete = window.complete;
  window.complete = complete = function () { const r = _complete.apply(this, arguments); if (S.tab === 'today') window.renderToday(); return r; };
})();
