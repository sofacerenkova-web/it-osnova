/* ============================================================
   «Основа» — рабочий слой тестовой версии (app-live.js)
   Подключается ПОСЛЕ основного скрипта index.html и переопределяет его функции.
   1) Сохранение данных: на устройстве (localStorage) и, если задан OSNOVA_CONFIG.apiBase, на сервере.
   2) Связь с сервером: регистрация, состояние пациента, обращения, сообщения куратору, напоминания, отзывы.
   3) Функции ТЗ ОСНОВА.ТЗ.02: «Ответ помог / Нужен куратор» в чате, «Напомнить» о замене протеза,
      кабинет службы «Сегодня / Обращения / Пациенты / Как работать / Календарь / Профиль».
   Без сервера всё работает на устройстве, а там, где нужен живой куратор, приложение честно предлагает позвонить.
   Контракт API — в документе «Основа — ТЗ на серверную часть».
   ============================================================ */
(function () {
  'use strict';
  const CFG = Object.assign({ apiBase: '', pollSeconds: 30 }, window.OSNOVA_CONFIG || {});
  const PHONE_TXT = '8 800 201-55-04';
  const LS_STATE = 'osnova.state.v1', LS_TOKEN = 'osnova.token', LS_STAFF = 'osnova.staffToken';
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* приватный режим */ } };

  /* ---------- Эпоха данных пациента ----------
     Если сохранённое состояние из прежней версии (нет S.epoch или он другой) — всё прохождение пациента обнуляется:
     анкета, маршрут (S.flow), дневник, отметки «Практики», напоминания и уведомления (всё это внутри osnova.state.v1)
     и токен пациента (иначе состояние вернулось бы с сервера). Человек начинает со входа по телефону и разговора с координатором (coord.js).
     Сохраняются: настройки доступности и отображения (osnova-a11y — отдельный ключ; из состояния переносим simpleAsked),
     данные службы — osnova.videos.v1, osnova.staffToken. */
  const STATE_EPOCH = '2026-12-24-coord'; // новое приложение: разговор с координатором (прототип директора) — все начинают заново
  window.OSNOVA_STATE_EPOCH = STATE_EPOCH;
  (function epochReset() {
    const saved = lsGet(LS_STATE); if (!saved) return;
    let old = null; try { old = JSON.parse(saved); } catch (e) { /* повреждено — тоже обнуляем */ }
    if (old && old.epoch === STATE_EPOCH) return;
    const KEEP = ['osnova-a11y', 'osnova.videos.v1', LS_STAFF];
    try {
      Object.keys(localStorage).filter(k => /^osnova[.\-]/.test(k) && !KEEP.includes(k)).forEach(k => localStorage.removeItem(k));
    } catch (e) { lsSet(LS_STATE, null); lsSet(LS_TOKEN, null); }
    if (old && old.simpleAsked) S.simpleAsked = old.simpleAsked; // пользователь уже ответил про простой режим
    window.__osnovaEpochReset = true;
  })();

  /* ---------- API ---------- */
  const API = {
    on: () => !!CFG.apiBase,
    token: lsGet(LS_TOKEN), staff: lsGet(LS_STAFF),
    async req(method, path, body, staff) {
      const tok = staff ? API.staff : API.token;
      const r = await fetch(CFG.apiBase.replace(/\/$/, '') + path, {
        method, credentials: 'include',
        headers: Object.assign({ 'Content-Type': 'application/json' }, tok ? { Authorization: 'Bearer ' + tok } : {}),
        body: body == null ? undefined : JSON.stringify(body)
      });
      if (r.status === 401) { if (staff) { API.staff = null; lsSet(LS_STAFF, null); } else { API.token = null; lsSet(LS_TOKEN, null); } }
      if (!r.ok) throw new Error('API ' + r.status);
      return r.status === 204 ? null : r.json();
    },
    get: (p, staff) => API.req('GET', p, null, staff),
    post: (p, b, staff) => API.req('POST', p, b, staff),
    put: (p, b, staff) => API.req('PUT', p, b, staff)
  };
  window.OSNOVA_API = API;
  const safe = p => p.catch(e => { console.warn('[Основа API]', e.message); return null; });

  /* ---------- Сериализация состояния ---------- */
  const TRANSIENT = new Set(['_mcalOpen', '_mcalYear', '_prosView', 'stageOpen', '_regPopupShown', '_routeAll']);
  const ser = () => JSON.stringify(S, (k, v) => TRANSIENT.has(k) ? undefined : v instanceof Set ? { __set: [...v] } : v);
  const deser = txt => {
    const o = JSON.parse(txt, (k, v) => v && typeof v === 'object' && Array.isArray(v.__set) ? new Set(v.__set) : v);
    Object.keys(o).forEach(k => { S[k] = o[k]; });
  };
  window.osnovaSerialize = ser;

  /* ---------- Автосохранение ---------- */
  let last = '', pushTimer = null, viewingOther = false;
  function save(force) {
    if (viewingOther) return; // в кабинете службы S временно содержит данные другого пациента
    S.regDone = S.regDone || (typeof registrationDone !== 'undefined' && registrationDone);
    S.epoch = STATE_EPOCH;
    const t = ser();
    if (!force && t === last) return;
    last = t; lsSet(LS_STATE, t);
    if (API.on() && API.token) { clearTimeout(pushTimer); pushTimer = setTimeout(() => safe(API.put('/me/state', { state: JSON.parse(t), savedAt: new Date().toISOString() })), 1200); }
    if (API.on() && S.regDone && !API.token && S.account && S.account.phone && !save._registering) registerPatient();
  }
  setInterval(save, 1500);
  window.osnovaSaveNow = () => save(true); // coord.js: сохранить сразу (например, «На сегодня хватит»)
  addEventListener('pagehide', () => save(true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(true); });

  async function registerPatient() {
    save._registering = true;
    const r = await safe(API.post('/auth/patient/register', { name: S.account.name, phone: S.account.phone, city: S.account.city, consent: !!S.account.consent, role: S.role }));
    save._registering = false;
    if (r && r.token) { API.token = r.token; lsSet(LS_TOKEN, r.token); save(true); }
  }

  /* ---------- Вход в приложение после перезагрузки ---------- */
  function enterApp() {
    registrationDone = true;
    try { applyHandFromAmp(); } catch (e) { /* без ампутации руки */ }
    $('#onb').hidden = true; $('#app').hidden = false;
    achAbsorb(); buildNav(); go(S.tab && S.tab !== 'curator' ? S.tab : 'today');
  }
  const _finishOnb = window.finishOnb;
  window.finishOnb = function () { S.onbDone = true; _finishOnb(); save(true); };

  /* Кнопка «Пройти опрос заново» и выход: очищаем сохранённое */
  window.osnovaResetLocal = () => { lsSet(LS_STATE, null); lsSet(LS_TOKEN, null); location.reload(); };

  /* ---------- Дневник, этапы — события на сервер ---------- */
  window.osnovaSymptomSync = (id, lvl, mode) => {
    const s = symById(id);
    if (!API.on() || !API.token) return;
    safe(API.post('/me/diary', { date: todayKey(), symptom: id, level: lvl, present: true }));
    // в кабинете службы медицинское ухудшение и техническая поломка — разные обращения
    if (mode === 'select' && s && (s.alarm || id === 'broken'))
      safe(API.post('/me/appeals', { channel: 'diary', kind: s.alarm ? 'medical' : 'technical', hot: !!s.alarm, text: `Дневник: ${s.t}` }));
  };
  window.bridgeStageComplete = n => { if (API.on() && API.token) safe(API.post('/me/events', { type: 'stage_done', stage: n })); };

  /* ---------- Консультант: «Ответ помог / Нужен куратор» (ТЗ P2.3, P5.1) ---------- */
  window.openAI = function (preset) {
    sheet(`
    <div class="sheet-head">
      <div class="ex-ic" style="width:44px;height:44px">${svg(ic.spark)}</div>
      <div style="flex:1"><h2 id="sheetTitle" style="font-size:1.15rem">Консультант «Основа»</h2>
        <span class="small muted">Отвечает по материалам службы · если ответ не помог — передадим куратору</span></div>
      <button class="icon-btn" data-close="1" aria-label="Закрыть">${svg(ic.close)}</button>
    </div>
    <div id="chat" style="min-height:120px;max-height:44dvh;overflow-y:auto;padding:4px 0" aria-live="polite">
      <div class="msg ai"><p>${S.secondary ? 'Здравствуйте! Что сейчас важнее всего — протез и его ремонт, замена на новый или документы?' : 'Здравствуйте! Спрошу коротко и по делу: что сейчас беспокоит больше всего — уход за культёй, документы или подготовка к протезу?'}</p></div>
    </div>
    <div class="chips" id="sugg" style="margin-top:6px">${(S.secondary ? suggestSecondary() : suggestFor()).map(s => `<button class="chip small" data-q="${esc(s)}" style="min-height:40px;padding:8px 14px;font-size:.82rem">${esc(s)}</button>`).join('')}</div>
    <div class="ask-row">
      <input class="ask-in" id="askIn" placeholder="Спросите своими словами…" aria-label="Ваш вопрос">
      <button class="btn btn-primary" id="askGo" style="padding:0 20px" aria-label="Отправить">→</button>
    </div>
    <p class="small muted" style="margin:14px 0 0">Консультант даёт справочную информацию и не заменяет врача. Под каждым ответом есть кнопка «Нужен куратор».</p>`);
    const chat = $('#chat'), log = [];
    const add = (who, html) => { const d = document.createElement('div'); d.className = 'msg ' + who; d.innerHTML = html; chat.appendChild(d); chat.scrollTop = chat.scrollHeight; return d; };
    const para = t => t.split('\n\n').map(p => `<p>${esc(p)}</p>`).join('');
    let unanswered = 0, passed = false;
    const escalate = async reason => {
      if (passed) return; passed = true;
      $$('.chat-rate', chat).forEach(r => r.remove());
      if (API.on() && API.token) {
        const r = await safe(API.post('/me/appeals', { channel: 'ai_escalation', hot: false, text: reason, transcript: log }));
        add('sys', r ? 'Передали куратору вместе с перепиской. Ответ придёт в «Открытую линию» в рабочее время 9:00–18:00.' : 'Не удалось связаться с сервером. Позвоните: ' + PHONE_TXT);
        if (r) pushNotif({ k: 'care', t: 'Вопрос передан куратору', d: 'Ответ придёт в «Открытую линию»', w: 'сейчас' });
      } else {
        add('sys', `Связь с куратором через приложение пока не подключена. Позвоните в службу: <a href="tel:${CURATOR_PHONE}">${PHONE_TXT}</a>, 9:00–18:00.`);
      }
    };
    const rate = after => {
      const r = document.createElement('div'); r.className = 'chat-rate';
      r.innerHTML = '<button type="button" data-ok="1">Ответ помог</button><button type="button" class="esc" data-esc="1">Нужен куратор</button>';
      after.insertAdjacentElement('afterend', r);
      r.querySelector('[data-ok]').addEventListener('click', () => {
        r.innerHTML = '<span class="small muted">Спасибо за оценку</span>'; unanswered = 0;
        if (API.on() && API.token) safe(API.post('/me/feedback', { kind: 'ai_answer', helpful: true, question: log[log.length - 1] && log[log.length - 1].q }));
      });
      r.querySelector('[data-esc]').addEventListener('click', () => {
        if (API.on() && API.token) safe(API.post('/me/feedback', { kind: 'ai_answer', helpful: false, question: log[log.length - 1] && log[log.length - 1].q }));
        escalate('Ответ консультанта не помог.');
      });
      chat.scrollTop = chat.scrollHeight;
    };
    const ask = async q => {
      if (!q.trim()) return;
      add('me', esc(q)); $('#askIn').value = '';
      const think = add('ai', '<span class="dots"><i></i><i></i><i></i></span>');
      const kw = KB_KEYWORDS.find(([re]) => re.test(q));
      let local = KB[q] || (kw && KB[kw[1]]) || (/мсэ|документ|инвалидност/i.test(q) ? 'Для МСЭ понадобятся: медицинские документы о состоянии здоровья, направление на МСЭ от вашей медицинской организации, паспорт и СНИЛС.\n\nНаправление выдаёт та организация, где вы проходите лечение. Заявление подаётся через Госуслуги, МФЦ или бюро МСЭ. По результатам вы получите справку об инвалидности и ИПРА — в ней будет перечень положенных вам технических средств реабилитации.\n\nОтметьте пройденные пункты в разделе «Документы» — маршрут подскажет следующий шаг.' : null);
      if (!local && API.on()) { const r = await safe(API.post('/ai/answer', { question: q, branch: routeBranchSafe(), secondary: !!S.secondary })); if (r && r.answer) local = r.answer; }
      await new Promise(r => setTimeout(r, 450));
      if (!document.body.contains(chat)) return;
      think.innerHTML = para(local || 'По этому вопросу у меня нет точного ответа в материалах службы. Нажмите «Нужен куратор» — передадим вопрос.');
      log.push({ q, a: local || null });
      rate(think);
      if (local) unanswered = 0; else if (++unanswered >= 2) escalate('Консультант дважды не смог ответить.');
    };
    $('#sugg').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) ask(b.dataset.q); });
    $('#askGo').addEventListener('click', () => ask($('#askIn').value));
    $('#askIn').addEventListener('keydown', e => { if (e.key === 'Enter') ask($('#askIn').value); });
    if (preset) ask(preset);
  };

  /* ---------- Открытая линия: настоящая переписка с куратором через сервер ---------- */
  window.openCurator = function () {
    const live = API.on() && API.token;
    sheet(`
    <div class="sheet-head">
      <div class="ex-ic" style="width:44px;height:44px">${svg(ic.help)}</div>
      <div style="flex:1"><h2 id="sheetTitle" style="font-size:1.15rem">Открытая линия</h2>
        <span class="small muted">${live ? 'Сообщения получает ваш куратор' : 'Связь с куратором — по телефону'}</span></div>
      <button class="icon-btn" data-close="1" aria-label="Закрыть">${svg(ic.close)}</button>
    </div>
    <div class="curator-contact">
      <div class="ava" aria-hidden="true">ИС</div>
      <div style="flex:1;min-width:0"><b style="display:block">Куратор службы «Основа»</b><span class="small muted">9:00–18:00, будни</span></div>
      <a class="btn btn-ghost" href="tel:${CURATOR_PHONE}" aria-label="Позвонить в службу: ${PHONE_TXT}">${svg(ic.phone, 'ck')} <span>${PHONE_TXT}</span></a>
    </div>
    ${live ? `<div id="curatorChat" style="min-height:150px;max-height:38dvh;overflow-y:auto;padding:4px 0" aria-live="polite"><div class="msg sys">Загружаем переписку…</div></div>
    <form class="ask-row" id="curatorForm">
      <input class="ask-in" id="curatorIn" placeholder="Сообщение куратору…" aria-label="Сообщение куратору" autocomplete="off">
      <button class="btn btn-primary" type="submit" style="padding:0 20px" aria-label="Отправить куратору">→</button>
    </form>
    <div class="delivery" id="curatorDelivery" role="status">Куратор отвечает в рабочее время. Если плохо — звоните 103.</div>`
    : `<div class="card accent-card" style="margin-top:12px"><b>Переписка через приложение пока не подключена</b>
      <p class="small muted" style="margin:6px 0 0">Позвоните в службу — куратор ответит и поможет. При угрозе жизни звоните 103.</p></div>`}`);
    if (!live) return;
    const chat = $('#curatorChat');
    const render = list => {
      chat.innerHTML = list.length ? '' : '<div class="msg ai"><p>Здравствуйте! Напишите вопрос или сообщите, если самочувствие изменилось.</p></div>';
      list.forEach(m => { const d = document.createElement('div'); d.className = 'msg ' + (m.from === 'curator' ? 'ai curator' : 'me'); d.innerHTML = (m.from === 'curator' ? `<span class="who">${esc(m.author || 'Куратор')}</span>` : '') + `<p>${esc(m.text)}</p>`; chat.appendChild(d); });
      chat.scrollTop = chat.scrollHeight;
    };
    const load = async () => { const r = await safe(API.get('/me/messages')); if (r && document.body.contains(chat)) render(r.items || []); };
    load();
    const timer = setInterval(() => { if (!document.body.contains(chat)) return clearInterval(timer); load(); }, CFG.pollSeconds * 1000);
    $('#curatorForm').addEventListener('submit', async e => {
      e.preventDefault();
      const input = $('#curatorIn'), q = input.value.trim(); if (!q) return;
      input.value = '';
      const r = await safe(API.post('/me/messages', { text: q }));
      $('#curatorDelivery').textContent = r ? `Отправлено · ${new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}` : 'Не отправлено: нет связи с сервером. Позвоните ' + PHONE_TXT;
      load();
    });
  };

  /* ---------- «Мой протез»: кнопка «Напомнить» о замене (ТЗ P4.1) ---------- */
  const _bindProsCard = window.bindProsCard;
  window.bindProsCard = function (root) {
    $$('.pros-card .pros-actions', root).forEach(a => {
      if (a.querySelector('[data-pros-remind]')) return;
      const pi = (a.querySelector('[data-pros-break]') || {}).dataset ? a.querySelector('[data-pros-break]').dataset.prosBreak : 0;
      a.insertAdjacentHTML('beforeend', `<button class="btn btn-ghost" data-pros-remind="${pi}">Напомнить</button>`);
    });
    _bindProsCard(root);
    $$('[data-pros-remind]', root).forEach(b => b.addEventListener('click', async () => {
      const pr = S.pros[+b.dataset.prosRemind] || S.pros[0], d = prosDates(pr);
      if (!d || !d.due) { toast('Укажите дату получения и срок пользования из документов о выдаче'); return; }
      const when = new Date(d.due); when.setMonth(when.getMonth() - 3);
      if (API.on() && API.token) {
        const r = await safe(API.post('/me/reminders', { type: 'prosthesis_replacement', prosthesis: prosLabel(pr), due: d.due.toISOString(), remindAt: when.toISOString(), channels: ['sms', 'email'] }));
        toast(r ? `Напомним SMS в ${fmtMonth(when)} — за 3 месяца до срока` : 'Не удалось сохранить напоминание — нет связи с сервером');
      } else toast(`Напоминание в приложении: ${fmtMonth(when).replace(/ г\.$/, '')}. SMS заработают после подключения сервера`);
      pushNotif({ k: 'care', t: `Пора готовить замену: ${prosLabel(pr)}`, d: `Срок пользования заканчивается в ${fmtMonth(d.due)}. Заранее проверьте ИПРА и уточните в СФР, нужна ли медико-техническая комиссия.`, w: fmtMonth(when) });
    }));
  };

  /* ============================================================
     КАБИНЕТ СЛУЖБЫ (ТЗ P2): Сегодня · Обращения · Пациенты · Как работать · Календарь · Профиль
     С сервером — живые данные, без сервера — демонстрационные с пометкой.
     ============================================================ */
  const DEMO_INBOX = [
    { id: 'a1', pid: 'p2', ch: 'Дневник симптомов', when: '08:12', text: 'Отметила температуру и боль в ране. Автосигнал: срочно.', hot: true, open: true },
    { id: 'a2', pid: 'p6', ch: 'Чат · ИИ → куратор', when: '08:40', text: 'Кисть перестала слушаться, сама сжимается. Консультант не ответил — нужен куратор.', hot: true, open: true },
    { id: 'a3', pid: 'p1', ch: 'Открытая линия', when: '09:05', text: 'Отёк не спадает уже неделю. Это нормально или нужно к врачу?', hot: false, open: true },
    { id: 'a4', pid: 'p5', ch: 'Документы', when: 'вчера', text: 'Пришёл отказ МСЭ. Что делать дальше?', hot: false, open: true },
    { id: 'a5', pid: 'p3', ch: 'Автонапоминание', when: 'вчера', text: 'Срок пользования протезом заканчивается через месяц. Пациент ещё не записан на МТК.', hot: false, open: true },
    { id: 'a6', pid: 'p8', ch: 'Чат · ИИ → куратор', when: '3 дня', text: 'Ответ консультанта помог, вопрос закрыт.', hot: false, open: false }
  ];
  const DEMO_CAL = [
    { d: '+1', t: '10:00', who: 'p2', what: 'Контрольный звонок после обращения к хирургу' },
    { d: '+3', t: '11:30', who: 'p7', what: 'Примерка гильзы — сопровождение' },
    { d: '+5', t: '14:00', who: 'p5', what: 'Встреча с юристом: обжалование отказа МСЭ' },
    { d: '+30', t: '—', who: 'p1', what: 'Контроль через 30 дней: отёк, повторный звонок' }
  ];
  const INBOX = [], CAL = [];
  let liveCur = false;
  const dayLabel = d => { if (/^\+\d+$/.test(d)) { const x = new Date(); x.setDate(x.getDate() + +d.slice(1)); return x.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }); } return d; };
  async function loadCuratorData() {
    INBOX.length = 0; CAL.length = 0;
    if (API.on() && API.staff) {
      const [p, a, c] = await Promise.all([safe(API.get('/curator/patients', true)), safe(API.get('/curator/appeals', true)), safe(API.get('/curator/calendar', true))]);
      if (p && p.items) { CUR_PATIENTS.length = 0; p.items.forEach(x => CUR_PATIENTS.push(x)); liveCur = true; }
      (a && a.items || []).forEach(x => INBOX.push(x)); (c && c.items || []).forEach(x => CAL.push(x));
      return;
    }
    liveCur = false; DEMO_INBOX.forEach(x => INBOX.push(Object.assign({}, x))); DEMO_CAL.forEach(x => CAL.push(Object.assign({}, x)));
  }
  const demoNote = () => liveCur ? '' : '<div class="card" style="border-left:5px solid #E08A2E"><b class="small">Демо-данные</b><p class="small muted" style="margin:4px 0 0">Сервер службы не подключён: пациенты и обращения вымышленные. После подключения здесь появятся реальные данные.</p></div>';
  const ptName = id => (curP(id) || { name: 'Пациент' }).name;
  /* ---------- Согласование упражнений: отдельная задача куратору по каждому пациенту ----------
     Причины: пациент попросил назначить; нет плана; план заканчивается (≤2 дня) или закончился.
     Тестовая версия: пациент этого устройства + демо-пациенты (поле ex); с сервером — поля exReq/exPlan пациента. */
  const LS_EXDONE = 'osnova.curExDone.v1';
  const exDone = () => { try { return JSON.parse(localStorage.getItem(LS_EXDONE) || '{}') || {}; } catch (e) { return {}; } };
  const exDoneSet = pid => { const d = exDone(); d[pid] = new Date().toISOString().slice(0, 10); try { localStorage.setItem(LS_EXDONE, JSON.stringify(d)); } catch (e) { /* приватный режим */ } };
  const DEMO_EX = { p2: { r: 'req', at: 'сегодня' }, p1: { r: 'ending', n: 2 }, p5: { r: 'ended', at: '09.12' } };
  const EX_R = { req: 'Пациент просит назначить упражнения', none: 'Нет плана упражнений', ending: 'План заканчивается', ended: 'План закончился' };
  const EX_ORD = { req: 0, ended: 1, ending: 2, none: 3 };
  function exTasks() {
    const out = [], done = exDone();
    // пациент на этом устройстве (тестовая версия)
    const selfHas = S.account && S.account.name && S.flow && (Object.values(S.amp || {}).some(Boolean) || (S.secondary && (S.pros || []).length));
    if (!liveCur && selfHas) {
      const x = typeof xpState === 'function' ? xpState() : { state: 'none' }, req = S.flow && S.flow.exReq;
      let r = null, note = '';
      if (req && !req.closed) { r = 'req'; note = 'запрос от ' + req.at.split('-').reverse().slice(0, 2).join('.'); }
      else if (x.state === 'ended') r = 'ended';
      else if (x.state !== 'none' && x.state !== 'future' && x.left <= 2) { r = 'ending'; note = x.left ? `через ${x.left} дн.` : 'сегодня'; }
      // «Нет плана» больше не задача: без плана упражнения подбирает координатор по этапу и уровню ампутации
      if (r) out.push({ pid: 'self', name: S.account.name + ' (это устройство)', kind: (typeof ampList === 'function' ? ampList().join(', ') : ''), r, note });
    }
    CUR_PATIENTS.forEach(p => {
      let t = null;
      if (liveCur) {
        if (p.exReq && !p.exReq.closed) t = { r: 'req', note: p.exReq.at || '' };
        else if (p.exPlan && typeof xpState === 'function') { const x = xpState(null, p.exPlan); if (x.state === 'ended') t = { r: 'ended' }; else if (x.state !== 'future' && x.left <= 2) t = { r: 'ending', note: x.left ? `через ${x.left} дн.` : 'сегодня' }; }
      } else if (DEMO_EX[p.id] && !done[p.id]) { const d = DEMO_EX[p.id]; t = { r: d.r, note: d.n ? `через ${d.n} дн.` : (d.at || '') }; }
      if (t) out.push({ pid: p.id, name: p.name, kind: p.kind, r: t.r, note: t.note });
    });
    return out.sort((a, b) => EX_ORD[a.r] - EX_ORD[b.r]);
  }
  window.osnovaExTasks = exTasks;
  const exRow = (t, i) => `<button class="cur-item" type="button" data-cur-ex="${esc(t.pid)}">
      <span class="cur-ava ${curAvaCls(i || 0)}">${curInitials(t.name)}</span>
      <span style="flex:1;min-width:0"><span class="ttl"><b>${esc(t.name)}</b><span class="when">${esc(t.note || '')}</span></span>
        <span class="msg-prev">${esc(t.kind || '')}</span>
        <span class="cur-tags"><span class="cur-tag ${t.r === 'req' || t.r === 'ended' ? 'hot' : 'warn'}">${esc(EX_R[t.r])}</span></span></span></button>`;
  function openExTask(pid) {
    if (pid === 'self') { window.__exTaskPid = 'self'; window.openExPlanEditor && window.openExPlanEditor(); onSheetClose = () => { window.__exTaskPid = null; if (curTabLive === 'today') setTimeout(() => curGo('today'), 60); }; return; }
    window.__exTaskPid = pid; (window.osnovaOpenPatient || curOpenPatient)(pid);
    setTimeout(() => { const b = document.getElementById('curEx'); if (b) b.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 450);
  }
  // план сохранён в кабинете → задача по этому пациенту закрыта
  addEventListener('osnova:explan-saved', () => {
    const pid = window.__exTaskPid || window.__flowPid;
    if (pid === 'self' && S.flow && S.flow.exReq) S.flow.exReq.closed = new Date().toISOString().slice(0, 10);
    if (pid && pid !== 'self') exDoneSet(pid);
    if (liveCur && pid && pid !== 'self') { const p = curP(pid); if (p) { if (p.exReq) p.exReq.closed = 1; p.exPlan = (S.flow || {}).exPlan; } }
    exDot();
  });
  function exDot() { const n = exTasks().length + coTasks().length, b = document.querySelector('#curTabbar [data-cur="today"] .tabdot'); if (b) b.classList.toggle('on', n > 0); }
  window.osnovaExDot = exDot;
  /* Пациент: «Назначить упражнения с куратором» — отдельная задача куратору, не только сообщение в чат */
  window.requestExPlan = function () {
    const f = S.flow || (S.flow = {}), at = new Date().toISOString().slice(0, 10);
    const again = f.exReq && !f.exReq.closed;
    f.exReq = { at: again ? f.exReq.at : at };
    if (API.on() && API.token) safe(API.post('/me/exercise-request', { at }));
    try { save(true); } catch (e) { /* сохранится автоматически */ }
    sheet(`<div class="sheet-head"><div style="flex:1"><div class="eyebrow">Упражнения</div><h2 id="sheetTitle" style="margin-top:6px">${again ? 'Запрос уже у куратора' : 'Запрос отправлен куратору'}</h2></div>
      <button class="icon-btn" data-close="1" aria-label="Закрыть">${svg(ic.close)}</button></div>
      <p>Куратор получил отдельную задачу: согласовать с врачом план упражнений для вас на 2 недели — какие упражнения, подходы и нагрузку. План появится в «Практике», мы пришлём уведомление.</p>
      <p class="small muted">Запрос от ${at.split('-').reverse().join('.')}. Если есть вопросы или жалобы — напишите куратору.</p>
      <button type="button" class="btn btn-primary btn-block" id="exReqChat">Написать куратору</button>
      <button type="button" class="btn btn-ghost btn-block" data-close="1" style="margin-top:8px">Понятно</button>`);
    const b = document.getElementById('exReqChat'); if (b) b.addEventListener('click', () => { closeSheet(); setTimeout(() => window.openCuratorAbout && window.openCuratorAbout('По плану упражнений: '), 250); });
    if (S.tab === 'practice' && typeof renderPractice === 'function') renderPractice();
  };


  /* ---------- Задачи от координатора (coord.js): «Передала куратору» в разговоре — настоящая задача ----------
     Пациент этого устройства — S.co.tasks; с сервером — поле coTasks пациента (POST /me/coordinator-task).
     Поля: { id, d (дата), at, kind: help|urgent|question|order, reason (что ответил человек), step (шаг маршрута), text, open } */
  const CO_K = { urgent: 'Срочно', help: 'Нужна помощь', question: 'Вопрос без ответа', order: 'Заявка' };
  function coTasks() {
    const out = [];
    if (!liveCur && S.co && Array.isArray(S.co.tasks)) S.co.tasks.filter(t => t && t.open).forEach(t => out.push(Object.assign({ pid: 'self', name: (S.account && S.account.name ? S.account.name : 'Пациент') + ' (это устройство)' }, t)));
    CUR_PATIENTS.forEach(p => (p.coTasks || []).filter(t => t && t.open).forEach(t => out.push(Object.assign({ pid: p.id, name: p.name }, t))));
    return out.sort((a, b) => (a.kind === 'urgent' ? 0 : 1) - (b.kind === 'urgent' ? 0 : 1) || String(b.at || '').localeCompare(String(a.at || '')));
  }
  window.osnovaCoTasks = coTasks;
  const coRow = (t, i) => `<button class="cur-item" type="button" data-cur-co="${esc(t.pid)}|${esc(t.id)}">
      <span class="cur-ava ${curAvaCls(i || 0)}">${curInitials(t.name)}</span>
      <span style="flex:1;min-width:0"><span class="ttl"><b>${esc(t.name)}</b><span class="when">${esc((t.d || '').split('-').reverse().slice(0, 2).join('.'))}</span></span>
        <span class="msg-prev">${esc(t.reason ? '«' + t.reason + '»' : '')}${t.step ? ' · шаг «' + esc(t.step) + '»' : ''}</span>
        <span class="cur-tags"><span class="cur-tag ${t.kind === 'urgent' ? 'hot' : 'warn'}">${esc(CO_K[t.kind] || 'Нужна помощь')}</span></span></span></button>`;
  function openCoTask(pid, id) {
    const t = coTasks().find(x => x.pid === pid && x.id === id); if (!t) return;
    sheet(`<div class="sheet-head"><div style="flex:1"><div class="eyebrow">Задача от координатора · ${esc(CO_K[t.kind] || 'Нужна помощь')}</div><h2 id="sheetTitle" style="margin-top:6px">${esc(t.name)}</h2></div>
      <button class="icon-btn" data-close="1" aria-label="Закрыть">${svg(ic.close)}</button></div>
      <div class="card"><div class="pc-row"><span class="small muted">Шаг маршрута</span><b class="small">${esc(t.step || '—')}</b></div>
        <div class="pc-row"><span class="small muted">Что ответил человек</span><b class="small">${esc(t.reason || '—')}</b></div>
        <div class="pc-row"><span class="small muted">Что пообещал координатор</span><b class="small">${esc(t.text || '—')}</b></div>
        <div class="pc-row"><span class="small muted">Когда</span><b class="small">${esc((t.d || '').split('-').reverse().join('.'))}</b></div></div>
      <p class="small muted">Свяжитесь с человеком и решите вопрос. Ответ можно написать в «Открытую линию» или позвонить.</p>
      <button type="button" class="btn btn-primary btn-block" id="coClose">Задача выполнена</button>
      ${pid !== 'self' ? '<button type="button" class="btn btn-ghost btn-block" id="coOpen" style="margin-top:8px">Открыть карточку пациента</button>' : ''}`);
    $('#coClose').addEventListener('click', async () => {
      if (pid === 'self') { const x = (S.co.tasks || []).find(z => z.id === id); if (x) { x.open = 0; x.closed = new Date().toISOString().slice(0, 10); } save(true); }
      else { if (liveCur) await safe(API.post(`/curator/patients/${encodeURIComponent(pid)}/coordinator-tasks/${encodeURIComponent(id)}/close`, {}, true)); const p = curP(pid); if (p) (p.coTasks || []).forEach(z => { if (z.id === id) z.open = 0; }); }
      toast('Задача закрыта'); closeSheet(); setTimeout(() => curGo('today'), 300);
    });
    const o = $('#coOpen'); if (o) o.addEventListener('click', () => { closeSheet(); setTimeout(() => openLivePatient(pid), 300); });
  }

  function curToday() {
    const hot = INBOX.filter(m => m.open && m.hot), open = INBOX.filter(m => m.open);
    const exT = exTasks(), coT = coTasks();
    const attention = CUR_PATIENTS.filter(p => /дн(я|ей) назад/.test(p.last || '') || (p.flags || []).some(f => /Срок замены|Отказ/.test(f)));
    $('#cur-today').innerHTML = `
      <div style="margin:6px 0 14px"><div class="eyebrow">${new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
        <h2 style="font-size:1.5rem;margin-top:6px">Сегодня</h2>
        <p class="small muted" style="margin:6px 0 0">${hot.length ? `Срочных обращений: ${hot.length} — начните с них.` : 'Срочных обращений нет.'} На сопровождении: ${CUR_PATIENTS.length}.</p></div>
      ${demoNote()}
      <div class="cur-kpis">
        <button class="cur-kpi hot" data-cur-go="inbox"><b>${hot.length}</b><span>срочных</span></button>
        <button class="cur-kpi" data-cur-go="inbox"><b>${open.length}</b><span>открытых обращений</span></button>
        <button class="cur-kpi warn" data-cur-go="patients"><b>${attention.length}</b><span>требуют внимания</span></button>
        <button class="cur-kpi hot" type="button" data-cur-cojump="1"><b>${coT.length}</b><span>задач от координатора</span></button>
        <button class="cur-kpi warn" type="button" data-cur-exjump="1"><b>${exT.length}</b><span>согласовать упражнения</span></button>
      </div>
      ${hot.length ? `<div class="card"><div class="eyebrow" style="margin-bottom:6px">Срочно</div>${hot.map(inboxRow).join('')}</div>` : ''}
      <div class="card" id="curCoTasks"><div class="eyebrow" style="margin-bottom:4px">Задачи от координатора · ${coT.length}</div><p class="small muted" style="margin:0 0 6px">Приложение ведёт человека само. Сюда попадает только то, где нужен человек: «Помогите», отказ, поломка протеза, ухудшение, вопрос без ответа, заявка.</p>${coT.length ? coT.map(coRow).join('') : '<div class="directory-empty">Задач нет</div>'}</div>
      <div class="card" id="curExTasks"><div class="eyebrow" style="margin-bottom:4px">Согласовать упражнения · ${exT.length}</div><p class="small muted" style="margin:0 0 6px">Отдельная задача по каждому пациенту: составьте с врачом план на 2 недели. Задача закроется, когда план сохранён.</p>${exT.length ? exT.map(exRow).join('') : '<div class="directory-empty">Все пациенты с планом упражнений</div>'}</div>
      ${attention.length ? `<div class="card"><div class="eyebrow" style="margin-bottom:6px">Требуют внимания</div>${attention.map((p, i) => curPatientRow(p, i + 1)).join('')}</div>` : ''}
      <div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px"><div class="eyebrow">Ближайшие дела</div><button class="community-link" data-cur-go="calendar">Календарь →</button></div>
        ${CAL.slice(0, 3).map(calRow).join('') || '<div class="directory-empty">Дел нет</div>'}</div>`;
    bindCur($('#cur-today'));
    $$('[data-cur-ex]', $('#cur-today')).forEach(b => b.addEventListener('click', () => openExTask(b.dataset.curEx)));
    $$('[data-cur-co]', $('#cur-today')).forEach(b => b.addEventListener('click', () => { const [pid, id] = b.dataset.curCo.split('|'); openCoTask(pid, id); }));
    const cj = $('[data-cur-cojump]', $('#cur-today')); if (cj) cj.addEventListener('click', () => $('#curCoTasks').scrollIntoView({ behavior: 'smooth', block: 'start' }));
    const j = $('[data-cur-exjump]', $('#cur-today')); if (j) j.addEventListener('click', () => $('#curExTasks').scrollIntoView({ behavior: 'smooth', block: 'start' }));
    exDot();
  }
  const inboxRow = (m, i) => `<button class="cur-item" type="button" data-cur-appeal="${esc(m.id)}">
      <span class="cur-ava ${curAvaCls(i || 0)}">${curInitials(ptName(m.pid))}</span>
      <span style="flex:1;min-width:0"><span class="ttl"><b>${esc(ptName(m.pid))}</b><span class="when">${esc(m.when || '')}</span></span>
        <span class="msg-prev">${esc(m.text)}</span>
        <span class="cur-tags"><span class="cur-tag ${m.hot ? 'hot' : ''}">${esc(m.ch)}</span>${m.open ? '' : '<span class="cur-tag ok">закрыто</span>'}</span></span></button>`;
  const calRow = c => `<div class="cur-day"><time>${esc(dayLabel(c.d))}</time><div style="flex:1;min-width:0">
      ${c.who ? `<button class="community-link" style="padding:0;min-height:0;font-size:.95rem" data-cur-patient="${esc(c.who)}">${esc(ptName(c.who))}</button>` : '<b class="small">Сообщество</b>'}
      <div class="small muted">${esc(c.what)}${c.t && c.t !== '—' ? ' · ' + esc(c.t) : ''}</div></div></div>`;
  let inboxFilter = 'open';
  function curInbox() {
    const list = INBOX.filter(m => inboxFilter === 'open' ? m.open : inboxFilter === 'hot' ? m.open && m.hot : inboxFilter === 'ai' ? /ИИ/.test(m.ch) : !m.open);
    $('#cur-inbox').innerHTML = `
      <div style="margin:6px 0 12px"><div class="eyebrow">Входящие</div><h2 style="font-size:1.5rem;margin-top:6px">Обращения</h2>
        <p class="small muted" style="margin:6px 0 0">Открытая линия, тревожные отметки дневника, вопросы, переданные консультантом, автонапоминания по срокам.</p></div>
      ${demoNote()}
      <div class="cur-filters">${[['open', 'Открытые'], ['hot', 'Срочные'], ['ai', 'От консультанта'], ['closed', 'Закрытые']].map(([k, t]) => `<button class="chip" aria-pressed="${inboxFilter === k}" data-inbox-filter="${k}">${t}</button>`).join('')}</div>
      <div class="card">${list.map(inboxRow).join('') || '<div class="directory-empty">Пусто</div>'}</div>`;
    $$('[data-inbox-filter]', $('#cur-inbox')).forEach(b => b.addEventListener('click', () => { inboxFilter = b.dataset.inboxFilter; curInbox(); }));
    bindCur($('#cur-inbox'));
  }
  function curCalendar() {
    $('#cur-calendar').innerHTML = `
      <div style="margin:6px 0 12px"><div class="eyebrow">Дела куратора</div><h2 style="font-size:1.5rem;margin-top:6px">Календарь</h2>
        <p class="small muted" style="margin:6px 0 0">Звонки, сопровождение на примерки, контроль через 30 дней после обращения, сроки замены протезов.</p></div>
      ${demoNote()}
      <div class="card">${CAL.map(calRow).join('') || '<div class="directory-empty">Дел нет</div>'}</div>`;
    bindCur($('#cur-calendar'));
  }
  function bindCur(root) {
    $$('[data-cur-patient]', root).forEach(b => b.addEventListener('click', () => openLivePatient(b.dataset.curPatient)));
    $$('[data-cur-appeal]', root).forEach(b => b.addEventListener('click', () => { const m = INBOX.find(x => x.id === b.dataset.curAppeal); if (m) openLivePatient(m.pid, m); }));
    $$('[data-cur-go]', root).forEach(b => b.addEventListener('click', () => curGo(b.dataset.curGo)));
  }
  window.osnovaOpenPatient = (pid, appeal) => openLivePatient(pid, appeal);
  /* Карточка пациента: с сервером — его настоящее состояние, без сервера — демо (как в прототипе) */
  async function openLivePatient(pid, appeal) {
    if (viewingOther) return; // карточка уже открыта (двойное нажатие)
    if (liveCur) {
      const st = await safe(API.get(`/curator/patients/${encodeURIComponent(pid)}/state`, true));
      if (!st || !st.state) { toast('Не удалось загрузить данные пациента'); return; }
      const keep = ser(); viewingOther = true; window.__flowPid = pid; window.__exTaskPid = pid; // route-flow.js: подтверждение переходов
      Object.keys(st.state).forEach(k => { S[k] = st.state[k]; });
      ['digits', 'toes', 'stageDone'].forEach(k => { if (Array.isArray(S[k])) S[k] = new Set(S[k]); else if (S[k] && S[k].__set) S[k] = new Set(S[k].__set); });
      openPatientCard();
      onSheetClose = () => { deser(keep); viewingOther = false; window.__exTaskPid = null; if (curTabLive === 'today') setTimeout(() => curGo('today'), 60); };
    } else { // демо-карточка: данные владельца устройства не трогаем и не сохраняем, пока она открыта
      const keep = ser(); viewingOther = true; window.__flowPid = null; window.__exTaskPid = pid;
      S.flow = { v4: 1, q: { reasonOk: 0, done: {}, now: [], items: [] }, st: {}, ev: [], tasks: [] };
      curOpenPatient(pid);
      onSheetClose = () => { deser(keep); viewingOther = false; window.__exTaskPid = null; if (curTabLive === 'today') setTimeout(() => curGo('today'), 60); };
    }
    if (appeal) appealCard(appeal);
  }
  function appealCard(m) {
    const host = $('#sheet .card'); if (!host) return;
    host.insertAdjacentHTML('beforebegin', `<div class="card" style="border-left:5px solid ${m.hot ? '#D94848' : 'var(--indigo)'}">
      <div class="eyebrow">${esc(m.ch)} · ${esc(m.when || '')}</div><p style="margin:6px 0 10px">${esc(m.text)}</p>
      ${m.open ? `<textarea id="apReply" class="registration-input" rows="3" style="width:100%;resize:vertical" placeholder="Ответ пациенту (придёт в «Открытую линию»)"></textarea>
      <div class="pc-actions" style="margin-top:10px">
        <button class="btn btn-primary" data-ap="reply">Ответить</button>
        <button class="btn btn-ghost" data-ap="control">Контроль через 30 дней</button>
        <button class="btn btn-ghost" data-ap="close">Закрыть обращение</button>
      </div>` : '<span class="cur-tag ok">закрыто</span>'}</div>`);
    $$('#sheet [data-ap]').forEach(b => b.addEventListener('click', async () => {
      const act = b.dataset.ap;
      if (act === 'reply') {
        const t = ($('#apReply').value || '').trim(); if (!t) { toast('Напишите ответ'); return; }
        if (liveCur) { const r = await safe(API.post(`/curator/appeals/${encodeURIComponent(m.id)}/reply`, { text: t }, true)); toast(r ? 'Ответ отправлен пациенту' : 'Не отправлено — нет связи с сервером'); }
        else toast('Демо: в рабочей версии ответ придёт пациенту в «Открытую линию»');
        $('#apReply').value = '';
      }
      if (act === 'control') {
        const due = new Date(); due.setDate(due.getDate() + 30);
        if (liveCur) await safe(API.post('/curator/calendar', { patientId: m.pid, date: due.toISOString(), what: 'Контроль через 30 дней после обращения', appealId: m.id }, true));
        CAL.push({ d: due.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }), t: '—', who: m.pid, what: 'Контроль через 30 дней после обращения' });
        toast(`Контроль назначен на ${due.toLocaleDateString('ru-RU')}`);
      }
      if (act === 'close') {
        if (liveCur) await safe(API.post(`/curator/appeals/${encodeURIComponent(m.id)}/close`, {}, true));
        m.open = false; toast('Обращение закрыто'); closeSheet(); setTimeout(() => curGo(curTabLive), 300);
      }
    }));
  }

  const LIVE_TABS = [
    { id: 'today', t: 'Сегодня', i: ic.route }, { id: 'inbox', t: 'Обращения', i: ic.help }, { id: 'patients', t: 'Пациенты', i: ic.community },
    { id: 'guide', t: 'Как работать', i: ic.book }, { id: 'calendar', t: 'Календарь', i: ic.clock }, { id: 'profile', t: 'Профиль', i: ic.me }
  ];
  let curTabLive = 'today';
  window.curGo = function (id) {
    curTabLive = id;
    $$('#curator .screen').forEach(s => s.classList.toggle('on', s.id === 'cur-' + id));
    $$('#curTabbar [data-cur]').forEach(b => b.dataset.cur === id ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    ({ today: curToday, inbox: curInbox, patients: curPatients, guide: curGuide, calendar: curCalendar, profile: curProfile }[id])();
    window.scrollTo({ top: 0, behavior: 'auto' });
  };
  function staffLogin() {
    document.body.classList.add('cur-mode');
    $('#app').hidden = true; $('#onb').hidden = true; $('#curator').hidden = false;
    $('#curTabbar').innerHTML = '';
    const scr = $('#cur-patients'); $$('#curator .screen').forEach(s => s.classList.toggle('on', s === scr));
    scr.innerHTML = `<div style="max-width:420px;margin:30px auto"><div class="eyebrow">Кабинет службы</div><h2 style="font-size:1.5rem;margin:6px 0 14px">Вход для сотрудников</h2>
      <form id="staffForm" class="card"><label class="registration-field" style="display:block;margin-bottom:12px"><span>Логин</span><input class="registration-input" id="staffLogin" autocomplete="username" required></label>
      <label class="registration-field" style="display:block;margin-bottom:14px"><span>Пароль</span><input class="registration-input" id="staffPass" type="password" autocomplete="current-password" required></label>
      <button class="btn btn-primary btn-block" type="submit">Войти</button><p class="small muted" id="staffErr" style="margin:10px 0 0"></p></form></div>`;
    $('#staffForm').addEventListener('submit', async e => {
      e.preventDefault();
      const r = await safe(API.post('/auth/staff/login', { login: $('#staffLogin').value.trim(), password: $('#staffPass').value }));
      if (r && r.token) { API.staff = r.token; lsSet(LS_STAFF, r.token); openCuratorMode(); } else $('#staffErr').textContent = 'Неверный логин или пароль, или сервер недоступен';
    });
  }
  window.openCuratorMode = async function () {
    document.body.classList.add('cur-mode'); // интерфейс пациента (coord.js) скрыт
    if (API.on() && !API.staff) return staffLogin();
    ['today', 'inbox', 'calendar'].forEach(id => { if (!$('#cur-' + id)) $('#cur-patients').insertAdjacentHTML('beforebegin', `<section class="screen" id="cur-${id}" aria-label="${id}"></section>`); });
    $('#app').hidden = true; $('#onb').hidden = true; $('#curator').hidden = false;
    $('#curTabbar').innerHTML = LIVE_TABS.map(t => `<button class="tab" data-cur="${t.id}" aria-label="${t.t}">${svg(t.i)}<span>${t.t}</span><i class="tabdot"></i></button>`).join('');
    $$('#curTabbar [data-cur]').forEach(b => b.addEventListener('click', () => curGo(b.dataset.cur)));
    const ex = $('#curExit'); ex.innerHTML = svg(ic.me); ex.title = 'Выйти'; ex.onclick = () => { if (API.staff) { API.staff = null; lsSet(LS_STAFF, null); } location.hash = ''; location.reload(); };
    $('#a11yFab').style.display = 'none';
    await loadCuratorData();
    curGo('today');
  };

  /* ---------- Старт ---------- */
  try { removeEventListener('hashchange', designerScreen); } catch (e) { /* нет демо-меню */ }
  const nav = document.getElementById('designerNav'); if (nav) nav.remove();
  addEventListener('hashchange', () => { if (location.hash === '#curator') openCuratorMode(); else if (!$('#curator').hidden) location.reload(); }); // «Открыть приложение пациента» из кабинета службы

  async function boot() {
    const saved = lsGet(LS_STATE);
    if (saved) { try { deser(saved); last = saved; } catch (e) { console.warn('Сохранённые данные повреждены', e); } }
    if (API.on() && API.token) {
      const r = await safe(API.get('/me/state'));
      if (r && r.state && r.state.epoch === STATE_EPOCH) { Object.keys(r.state).forEach(k => { S[k] = r.state[k]; }); ['digits', 'toes', 'stageDone'].forEach(k => { const v = S[k]; S[k] = new Set(Array.isArray(v) ? v : v && v.__set ? v.__set : []); }); }
    }
    const done = () => { try { dispatchEvent(new CustomEvent('osnova:booted')); } catch (e) { /* старый браузер */ } };
    if (location.hash === '#curator') { done(); return openCuratorMode(); }
    if (S.onbDone) enterApp();
    else if (S.regDone) { registrationDone = true; step = 0; renderStep(); }
    done(); // coord.js: состояние загружено — показать вход или разговор с координатором
  }
  boot();

  /* ---------- Установка на экран телефона (PWA) ---------- */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    const hadSW = !!navigator.serviceWorker.controller; let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadSW && !reloaded) { reloaded = true; location.reload(); } }); // пришла новая версия — показать её сразу
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {});
  }
})();
