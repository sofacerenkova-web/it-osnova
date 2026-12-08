/* «Основа» — понятный интерфейс, часть 2:
   простой режим (меньше на экране, крупнее) и озвучка карточек; «Мои даты»; карта пути в «Маршруте»;
   подсказки поверх интерфейса при первом входе; переключатель «Мой маршрут / маршрут близкого». */
(function () {
  'use strict';
  const FL = window.osnovaFlow;
  const simple = () => H.dataset.simple === 'on';

  /* ---------- Озвучка: «Прочитать вслух» ---------- */
  let speakingBtn = null;
  function speakText(text, btn) {
    if (!('speechSynthesis' in window)) return toast('Озвучивание недоступно в этом браузере');
    const was = speakingBtn; speechSynthesis.cancel(); if (was) { was.setAttribute('aria-pressed', 'false'); was.querySelector('.tts-l').textContent = 'Прочитать вслух'; }
    speakingBtn = null; if (was && was === btn) return; // повторное нажатие — остановить
    const u = new SpeechSynthesisUtterance(String(text).replace(/\s+/g, ' ').slice(0, 3000));
    u.lang = 'ru-RU'; u.rate = simple() ? 0.9 : 1;
    const v = speechSynthesis.getVoices().find(x => /^ru/i.test(x.lang)); if (v) u.voice = v;
    u.onend = u.onerror = () => { if (btn) { btn.setAttribute('aria-pressed', 'false'); const l = btn.querySelector('.tts-l'); if (l) l.textContent = 'Прочитать вслух'; } speakingBtn = null; };
    if (btn) { btn.setAttribute('aria-pressed', 'true'); btn.querySelector('.tts-l').textContent = 'Остановить'; speakingBtn = btn; }
    speechSynthesis.speak(u);
  }
  window.osnovaSpeak = speakText;
  const ttsBtn = sel => `<button type="button" class="tts-btn" data-tts="${sel}" aria-pressed="false"><span aria-hidden="true">🔊</span><span class="tts-l">Прочитать вслух</span></button>`;

  /* ---------- Стили ---------- */
  const st = document.createElement('style');
  st.textContent = `
  .tts-btn{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);background:var(--surface,#fff);color:var(--ink);border-radius:99px;padding:6px 12px;font:inherit;font-size:.84rem;font-weight:600;cursor:pointer;min-height:36px}
  .tts-btn[aria-pressed=true]{background:#2E9E8F;color:#fff;border-color:#2E9E8F}
  html[data-targets=large] .tts-btn{min-height:var(--tap);padding:10px 16px}
  html[data-targets=large] .pm-dot{width:64px!important;height:64px!important;font-size:1.2rem}html[data-targets=large] .pm-dot.pm-cur{transform:none}html[data-targets=large] .pm-row{grid-template-columns:1fr;gap:6px}
  html[data-simple=on] .tts-btn{font-size:1rem;padding:10px 16px;min-height:var(--tap)}
  html[data-contrast=high] .tts-btn[aria-pressed=true]{background:#FFE100;color:#000}
  .simple-offer{border:2px solid #2E9E8F}
  /* простой режим: только главное, крупнее */
  html[data-simple=on] body{font-size:1.06em}
  html[data-simple=on] #scr-today .td-hello p,html[data-simple=on] #scr-today .td-block .td-dir{display:none}
  html[data-simple=on] #scr-route .fl-simple-hide{display:none!important}
  html[data-simple=on] #scr-practice .cx-card,html[data-simple=on] #scr-practice details.day-repeat{display:none}
  html[data-simple=on] .td-acts .btn,html[data-simple=on] .fl-btns .btn{flex-basis:100%;font-size:1.05rem}
  /* карта пути */
  .path-map{padding:14px 16px}
  .pm-row{display:grid;grid-template-columns:92px 1fr auto;gap:10px;align-items:center;padding:7px 0;border-top:1px solid var(--line)}
  .pm-row:first-of-type{border-top:0}
  .pm-row b{font-size:.86rem;color:var(--c)}
  .pm-dots{display:flex;flex-wrap:wrap;gap:6px}
  .pm-dot{flex:none;width:22px!important;height:22px!important;min-width:0!important;min-height:0!important;border-radius:50%;border:2px solid var(--c);background:transparent;display:grid;place-items:center;font-size:.7rem;color:#fff;cursor:pointer;padding:0}
  .pm-dot.done{background:var(--c)}.pm-dot.doing{background:repeating-linear-gradient(45deg,var(--c) 0 4px,transparent 4px 8px)}
  .pm-dot.pm-cur{box-shadow:0 0 0 4px rgba(62,82,200,.25);transform:scale(1.15)}
  .pm-dot.na{opacity:.35;border-style:dashed}
  .pm-n{font-size:.78rem;color:var(--slate);white-space:nowrap}
  .pm-legend{display:flex;flex-wrap:wrap;gap:12px;font-size:.76rem;color:var(--slate);margin-top:8px}
  .pm-legend i{display:inline-block;width:10px;height:10px;border-radius:50%;border:2px solid #7A879B;margin-right:4px;vertical-align:-1px}
  /* «Мои даты» */
  .dt-row{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid var(--line)}
  .dt-row:first-child{border-top:0}
  .dt-day{flex:none;width:58px;text-align:center;border-radius:14px;background:rgba(62,82,200,.08);padding:6px 0}
  .dt-day b{display:block;font-size:1.3rem;line-height:1}.dt-day span{font-size:.72rem;color:var(--slate)}
  .dt-row.past{opacity:.6}
  /* переключатель роли */
  .role-sw{display:flex;gap:6px;background:rgba(13,19,50,.06);border-radius:99px;padding:4px}
  .role-sw button{flex:1;border:0;border-radius:99px;background:transparent;font:inherit;font-weight:600;padding:10px 12px;cursor:pointer;min-height:44px;color:var(--ink)}
  .role-sw button[aria-pressed=true]{background:var(--surface,#fff);box-shadow:0 2px 8px rgba(13,19,50,.12);color:var(--blue)}
  html[data-contrast=high] .role-sw button[aria-pressed=true]{background:#FFE100;color:#000}
  /* подсказки при первом входе */
  .coach{position:fixed;inset:0;z-index:300;pointer-events:auto}
  .coach-ring{position:fixed;border-radius:20px;box-shadow:0 0 0 4px #FFE100,0 0 0 9999px rgba(13,19,50,.62);transition:all .35s ease;pointer-events:none}
  .coach-tip{position:fixed;left:16px;right:16px;max-width:380px;margin:0 auto;background:var(--surface,#fff);color:var(--ink);border-radius:20px;padding:16px;box-shadow:0 18px 40px rgba(0,0,0,.3)}
  .coach-tip h3{margin:2px 0 6px;font-size:1.1rem}.coach-tip p{margin:0;font-size:.95rem;line-height:1.45}
  .coach-tip .td-acts{margin-top:12px}
  html[data-motion=off] .coach-ring{transition:none}`;
  document.head.appendChild(st);

  /* ---------- Настройка «Простой режим» в «Доступности» ---------- */
  const _openA11y = window.openA11y;
  window.openA11y = openA11y = function () {
    _openA11y.apply(this, arguments);
    const first = $('#sheet .a11y-block'); if (!first) return;
    first.insertAdjacentHTML('beforebegin', `<div class="a11y-block"><h3>Простой режим</h3><p>Только главное на экране, крупные кнопки, медленная озвучка. Всё остальное — по кнопке «Показать всё».</p>
      <div class="opt-row" role="radiogroup" aria-label="Простой режим">
        <button class="opt" role="radio" data-simple-set="off" aria-checked="${!simple()}">Обычный</button><button class="opt" role="radio" data-simple-set="on" aria-checked="${simple()}">Простой</button></div></div>`);
    $$('[data-simple-set]', $('#sheet')).forEach(b => b.addEventListener('click', () => { setSimple(b.dataset.simpleSet === 'on'); $$('[data-simple-set]', $('#sheet')).forEach(x => x.setAttribute('aria-checked', x === b)); }));
  };
  function setSimple(on) {
    H.dataset.simple = on ? 'on' : 'off'; S.simpleAsked = 1;
    if (on && (!H.dataset.targets || H.dataset.targets === 'normal')) H.dataset.targets = 'large';
    toast(on ? 'Простой режим включён. Выключить — в «Доступности»' : 'Обычный режим');
    ({ today: window.renderToday, route: renderRoute, practice: renderPractice, me: renderMe }[S.tab] || (() => {}))();
  }

  /* ---------- «Сегодня»: озвучка блоков, «Мои даты», предложение простого режима, роль ---------- */
  const _renderToday = window.renderToday;
  window.renderToday = function () {
    _renderToday.apply(this, arguments);
    const root = $('#scr-today'); if (!root) return;
    $$('.td-block', root).forEach((b, i) => { b.dataset.ttsId = 'td' + i; const acts = $('.td-acts', b); if (acts) acts.insertAdjacentHTML('afterend', `<div style="margin-top:10px">${ttsBtn('[data-tts-id=td' + i + ']')}</div>`); });
    const help = $('[data-help-hub].td-link', root);
    if (help) help.outerHTML = `<button type="button" class="td-link" data-my-dates="1"><b>Мои даты</b><span>Приёмы, сроки, напоминания</span></button>`;
    const hello = $('.td-hello', root);
    if (hello && !S.simpleAsked && H.dataset.simple !== 'on' && (S.ageGroup === 'senior' || +(H.dataset.scale || 1) >= 1.5))
      hello.insertAdjacentHTML('afterend', `<section class="card simple-offer"><b>Включить простой режим?</b><p class="small muted" style="margin:4px 0 0">На экране останется только главное, кнопки станут крупнее, карточки можно слушать.</p>
        <div class="td-acts"><button type="button" class="btn btn-primary" data-simple-yes="1">Включить</button><button type="button" class="btn btn-ghost" data-simple-no="1">Нет, спасибо</button></div></section>`);
    if (hello) hello.insertAdjacentHTML('beforeend', `<button type="button" class="fl-inl" data-role-sw-open="1" style="margin-top:6px">${isCarer() ? 'Вы ведёте маршрут близкого · сменить' : 'Это ваш маршрут · помогаете близкому? сменить'}</button>`);
    if (!S.coachSeen && !$('#onb:not([hidden])') && !document.querySelector('.coach')) setTimeout(startCoach, 700);
  };
  window.renderToday && (window.renderToday.__ux2 = 1);

  /* ---------- «Маршрут»: карта пути, озвучка, простой режим ---------- */
  function pathMap() {
    FL.prefill();
    const all = FL.instances(), main = FL.feed().main;
    const rows = ['h', 'd', 'p', 's'].map(k => {
      const list = all.filter(x => x.c.dir === k), done = list.filter(x => FL.get(x.key).st === 'done').length;
      return `<div class="pm-row" style="--c:var(--fl-${k})"><b>${FL.DIRS[k]}</b>
        <div class="pm-dots">${list.length ? list.map(x => { const s = FL.get(x.key).st; return `<button type="button" class="pm-dot ${s === 'done' ? 'done' : s === 'doing' ? 'doing' : s === 'na' ? 'na' : ''} ${main && main.key === x.key ? 'pm-cur' : ''}" data-fl-card="${esc(x.key)}" aria-label="${esc(x.c.t)}: ${s === 'done' ? 'сделано' : s === 'doing' ? 'в процессе' : s === 'na' ? 'не актуально' : 'впереди'}" title="${esc(x.c.t)}">${s === 'done' ? '✓' : ''}</button>`; }).join('') : '<span class="small muted">сейчас нет шагов</span>'}</div>
        <span class="pm-n">${list.length ? `${done} из ${list.length}` : ''}</span></div>`;
    }).join('');
    return `<section class="card path-map" aria-label="Карта пути"><div class="eyebrow" style="margin-bottom:6px">Ваш путь по направлениям</div>${rows}
      <div class="pm-legend"><span><i style="background:#7A879B"></i>сделано</span><span><i style="background:repeating-linear-gradient(45deg,#7A879B 0 3px,transparent 3px 6px)"></i>в процессе</span><span><i></i>впереди</span><span><i style="box-shadow:0 0 0 3px rgba(62,82,200,.3)"></i>главное сейчас</span></div>
      <p class="small muted" style="margin:6px 0 0">Порядок не обязательный: делайте то, что актуально. Нажмите на кружок, чтобы открыть шаг.</p></section>`;
  }
  const _renderRoute = window.renderRoute;
  window.renderRoute = renderRoute = function () {
    _renderRoute.apply(this, arguments);
    const root = $('#scr-route'); if (!root) return;
    const main = $('.fl-main', root);
    if (main) { main.dataset.ttsId = 'rmain'; const b = $('.fl-btns', main); if (b) b.insertAdjacentHTML('afterend', `<div style="margin-top:10px">${ttsBtn('[data-tts-id=rmain]')}</div>`); main.insertAdjacentHTML('afterend', pathMap()); }
    if (simple()) { // только главное + «Показать всё»
      let after = false;
      [...root.children].forEach(el => { if (el.classList.contains('path-map')) { after = true; return; } if (after) el.classList.add('fl-simple-hide'); });
      if (!S._routeAll) root.insertAdjacentHTML('beforeend', `<button type="button" class="btn btn-ghost btn-block" data-route-all="1" style="margin-top:6px">Показать весь маршрут</button>`);
      else $$('.fl-simple-hide', root).forEach(el => el.classList.remove('fl-simple-hide'));
    }
  };
  /* озвучка открытой карточки маршрута — кнопка в шапке карточки */
  const _openCard = FL.openCard;
  const addCardTts = () => { const sc = $('#sheetContent'); if (!sc || $('.tts-btn', sc)) return; const h = $('.sheet-head', sc); if (h) { sc.dataset.ttsId = 'card'; h.insertAdjacentHTML('afterend', `<div style="margin:-4px 0 12px">${ttsBtn('[data-tts-id=card]')}</div>`); } };
  new MutationObserver(() => { if ($('#sheet') && !$('#sheet').hidden && $('#sheetContent .fl-kv')) addCardTts(); }).observe($('#sheetContent') || document.body, { childList: true });

  /* ---------- «Мои даты» ---------- */
  function openMyDates() {
    const F = FL.F(), t = todayKey(), rows = [];
    Object.entries(F.st || {}).forEach(([k, g]) => { if (g.date && FL.C[k.split('@')[0]] && g.st !== 'na') rows.push({ d: g.date, t: FL.apptT(k), s: FL.apptText(g), key: k, kind: 'appt', done: g.st === 'done' }); });
    (S.pros || []).forEach(pr => { try { const d = prosDates(pr); if (d && d.due) rows.push({ d: dkey(d.due), t: 'Срок пользования протезом заканчивается', s: (pr.type || 'Протез') + ' · уточните в СФР порядок замены заранее', kind: 'pros' }); } catch (e) { /* без даты */ } });
    const fut = rows.filter(r => r.d >= t).sort((a, b) => a.d.localeCompare(b.d)), past = rows.filter(r => r.d < t).sort((a, b) => b.d.localeCompare(a.d)).slice(0, 5);
    const mon = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
    const row = (r, p) => { const [y, m, d] = r.d.split('-'); return `<div class="dt-row ${p ? 'past' : ''}"><div class="dt-day"><b>${+d}</b><span>${mon[+m - 1]}${y !== t.slice(0, 4) ? ' ' + y : ''}</span></div>
      <div style="flex:1;min-width:0"><b>${esc(r.t)}</b><span class="small muted" style="display:block">${esc(r.s)}${r.done ? ' · сделано' : ''}</span>
      ${r.key ? `<div class="td-acts" style="margin-top:8px"><button type="button" class="btn btn-ghost" data-fl-card="${esc(r.key)}">Открыть</button>${p ? '' : `<button type="button" class="btn btn-ghost" data-dt-ics="${esc(r.key)}">В календарь телефона</button>`}</div>` : ''}</div></div>`; };
    sheet(`<div class="sheet-head"><div style="flex:1"><div class="eyebrow">Календарь</div><h2 id="sheetTitle" style="margin-top:6px">Мои даты</h2></div>
      <button class="icon-btn" data-close="1" aria-label="Закрыть">${svg(ic.close)}</button></div>
      ${fut.length ? fut.map(r => row(r)).join('') : '<p class="muted">Впереди дат нет. Дату приёма можно записать в любой карточке маршрута — приложение напомнит.</p>'}
      ${past.length ? `<div class="eyebrow" style="margin:16px 0 4px">Прошедшие</div>${past.map(r => row(r, 1)).join('')}` : ''}
      <button type="button" class="btn btn-primary btn-block" style="margin-top:14px" data-close-go-route="1">Записать дату приёма</button>`);
  }
  window.openMyDates = openMyDates;

  /* ---------- «Я»: переключатель «мой маршрут / маршрут близкого», «Мои даты» ---------- */
  const roleSw = () => `<section class="card" id="roleSw"><b style="display:block;margin-bottom:8px">Чей это маршрут?</b>
    <div class="role-sw" role="group" aria-label="Чей маршрут"><button type="button" data-role-set="Я прохожу восстановление" aria-pressed="${!isCarer()}">Мой</button><button type="button" data-role-set="Я близкий человек и помогаю" aria-pressed="${isCarer()}">Моего близкого</button></div>
    <p class="small muted" style="margin:8px 0 0">Меняются только формулировки: «вы» или «ваш близкий». Ответы и отметки сохраняются.</p></section>`;
  const _renderMe = window.renderMe;
  window.renderMe = renderMe = function () {
    _renderMe.apply(this, arguments);
    const links = $('#scr-me .td-links'); const html = roleSw();
    if (links) { links.insertAdjacentHTML('beforeend', `<button type="button" class="td-link" data-my-dates="1"><b>Мои даты</b><span>Приёмы и сроки</span></button><button type="button" class="td-link" data-a11y-open="1"><b>Доступность</b><span>Простой режим, шрифт, озвучка</span></button><button type="button" class="td-link" data-coach-again="1"><b>Подсказки</b><span>Показать, что где находится</span></button>`); links.insertAdjacentHTML('afterend', html); }
    else $('#scr-me').insertAdjacentHTML('afterbegin', html);
  };
  function openRoleSheet() {
    sheet(`<div class="sheet-head"><div style="flex:1"><div class="eyebrow">Настройка</div><h2 id="sheetTitle" style="margin-top:6px">Чей это маршрут?</h2></div>
      <button class="icon-btn" data-close="1" aria-label="Закрыть">${svg(ic.close)}</button></div>${roleSw().replace('<section class="card" id="roleSw">', '<section>')}`);
  }

  /* ---------- Подсказки при первом входе ---------- */
  function startCoach() {
    if (S.coachSeen || S.tab !== 'today' || document.querySelector('.coach') || !$('#sheet').hidden) return;
    const mob = innerWidth < 900;
    const steps = [
      { el: '#scr-today .td-block', h: 'Главное дело', p: 'Здесь всегда одно самое важное дело на сегодня. Сделали — нажмите «Сделано». Ошиблись — «Отменить».' },
      { el: '#scr-today .td-block:nth-of-type(2), #scr-today .td-ex', h: 'Комплекс дня', p: 'Упражнения на сегодня. Персонаж становится сильнее с каждым выполненным комплексом.' },
      { el: '#a11yFab', h: 'Помощь всегда здесь', p: 'Красная кнопка: 112 и 103, телефон службы и ответы на вопросы. Она есть на каждом экране.' },
      { el: mob ? '#tabbar' : '#snavList', h: 'Разделы', p: '«Сегодня» — главное, «Маршрут» — все шаги, «Практика» — упражнения, «Я» — документы, даты и настройки.' }
    ];
    let i = 0;
    const box = document.createElement('div'); box.className = 'coach'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Подсказки');
    box.innerHTML = '<div class="coach-ring"></div><div class="coach-tip"><div class="eyebrow" id="coachN"></div><h3 id="coachH"></h3><p id="coachP"></p><div class="td-acts"><button type="button" class="btn btn-ghost" data-coach-skip="1">Пропустить</button><button type="button" class="btn btn-primary" data-coach-next="1">Дальше</button></div></div>';
    document.body.appendChild(box);
    const end = () => { S.coachSeen = 1; box.remove(); };
    const show = () => {
      const s = steps[i], el = document.querySelector(s.el);
      if (!el) { i++; return i < steps.length ? show() : end(); }
      el.scrollIntoView({ block: 'center', behavior: 'auto' });
      const r = el.getBoundingClientRect(), ring = $('.coach-ring', box), tip = $('.coach-tip', box);
      Object.assign(ring.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' });
      $('#coachN').textContent = `Подсказка ${i + 1} из ${steps.length}`; $('#coachH').textContent = s.h; $('#coachP').textContent = s.p;
      $('[data-coach-next]', box).textContent = i === steps.length - 1 ? 'Понятно' : 'Дальше';
      const below = r.bottom + 16 + 190 < innerHeight;
      tip.style.top = below ? r.bottom + 16 + 'px' : ''; tip.style.bottom = below ? '' : (innerHeight - r.top + 16) + 'px';
      if (!below && r.top < 220) { tip.style.bottom = ''; tip.style.top = '16px'; }
      $('[data-coach-next]', box).focus();
    };
    box.addEventListener('click', e => { if (e.target.closest('[data-coach-skip]')) return end(); if (e.target.closest('[data-coach-next]')) { i++; return i < steps.length ? show() : end(); } });
    box.addEventListener('keydown', e => { if (e.key === 'Escape') end(); });
    show();
  }
  const _goC = window.go; window.go = go = function () { const c = document.querySelector('.coach'); if (c) { S.coachSeen = 1; c.remove(); } return _goC.apply(this, arguments); };
  window.osnovaCoach = () => { go('today'); S.coachSeen = 0; setTimeout(startCoach, 300); };
  const _finishOnb = window.finishOnb;
  window.finishOnb = finishOnb = function () { if (!S.guideSeen) S.guideSeen = true; return _finishOnb.apply(this, arguments); }; // вместо длинного гида — короткие подсказки на экране

  /* ---------- Нажатия ---------- */
  document.addEventListener('click', e => {
    const t = e.target;
    const tts = t.closest('[data-tts]'); if (tts) { const el = document.querySelector(tts.dataset.tts); if (el) { const c = el.cloneNode(true); $$('button,.tts-btn,.td-num', c).forEach(x => x.remove()); speakText(c.innerText, tts); } return; }
    if (t.closest('[data-my-dates]')) return openMyDates();
    if (t.closest('[data-coach-again]')) return window.osnovaCoach();
    if (t.closest('[data-a11y-open]')) return openA11y();
    if (t.closest('[data-simple-yes]')) return setSimple(true);
    if (t.closest('[data-simple-no]')) { S.simpleAsked = 1; return window.renderToday(); }
    if (t.closest('[data-route-all]')) { S._routeAll = 1; return renderRoute(); }
    if (t.closest('[data-role-sw-open]')) return openRoleSheet();
    const rs = t.closest('[data-role-set]'); if (rs) { S.role = rs.dataset.roleSet; if (!$('#sheet').hidden) closeSheet(); toast(isCarer() ? 'Теперь это маршрут вашего близкого' : 'Теперь это ваш маршрут'); return ({ today: window.renderToday, route: renderRoute, practice: renderPractice, me: renderMe }[S.tab] || (() => {}))(); }
    const ics = t.closest('[data-dt-ics]'); if (ics) return FL.icsFor(ics.dataset.dtIcs);
    if (t.closest('[data-close-go-route]')) { closeSheet(); return setTimeout(() => go('route'), 320); }
  });
})();
