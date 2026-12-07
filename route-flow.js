/* ============================================================
   «Основа» — этапы маршрута без жёсткой очереди (route-flow.js)
   Подключается ПОСЛЕ основного скрипта index.html и ДО app-live.js.

   Тексты этапов, планы, литература, упражнения — прежние, из базы приложения
   (STAGES_BASE / STAGES_ARM / STAGES_SECONDARY, STAGE_ARTICLES*, EXS_*, BOOK_COMPLEXES, DOCUMENT_FLOW, SEC_DOCS).
   Новых медицинских и юридических утверждений этот файл не добавляет.

   Что меняется (заключение врача по макету, декабрь 2026):
   - 11 этапов первичного и 7 этапов повторного маршрута разложены по направлениям
     Здоровье · Документы · Протез (+ Поддержка — постоянные инструменты). Этапы не блокируют друг друга:
     вход с любого этапа, подсказка «обычно после…».
   - У этапа 4 статуса: не начато / в процессе / сделано / не актуально; источник и дата статуса.
   - Стартовая точка — из анкеты маршрута и документов, а не из даты операции.
   - «Сейчас актуально» — ближайший незавершённый этап каждого направления (3–4 карточки).
   - Готовность к изготовлению (этап 5) фиксирует специалист по очной оценке.
   - Документ закрывает только свой этап, не все предыдущие.
   - Изготовление: события и позиции заказа по каждой конечности; акт привязан к заказу.
   - Повторное обращение: «Что вас сейчас беспокоит?» — 5 причин.
   - Задачи куратору: локально + обращение на сервер (channel: 'route').
   Состояние — в S.flow (сохраняется вместе с S через app-live.js).
   ============================================================ */
'use strict';
(function () {
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = () => iso(new Date());
  const plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  const fd = s => { if (!s) return ''; const a = String(s).split('-'); return a.length === 3 ? a[2] + '.' + a[1] : String(s); };
  const MON = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  let UID = 0; const uid = p => (p || 'f') + Date.now().toString(36) + (UID++);
  /* ---------- Стили ---------- */
  const st = document.createElement('style');
  st.textContent = `
  :root{--fl-h:#17756f;--fl-m:#4d8a26;--fl-d:#3e54c4;--fl-p:#a85a17;--fl-s:#a13a74;--fl-amb:#a66a00;--fl-warn:#c13f27;--fl-ok:#2f7d3a}
  .fl-h{color:var(--fl-h)}.fl-m{color:var(--fl-m)}.fl-d{color:var(--fl-d)}.fl-p{color:var(--fl-p)}.fl-s{color:var(--fl-s)}
  .fl-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
  .fl-chip{display:inline-flex;align-items:center;gap:5px;font-size:.76rem;font-weight:600;padding:2px 9px;border-radius:99px;background:var(--blue-50,#eef2ff);white-space:nowrap}
  .fl-chip i{width:8px;height:8px;border-radius:50%;background:currentColor}
  .fl-st{font-size:.76rem;padding:2px 8px;border-radius:7px;border:1px solid var(--line);white-space:nowrap;color:var(--slate)}
  .fl-st.doing{border-color:var(--fl-amb);color:var(--fl-amb)}.fl-st.done{border-color:var(--fl-ok);color:var(--fl-ok)}.fl-st.na{opacity:.55;text-decoration:line-through}
  .fl-card{display:block;width:100%;text-align:left;cursor:pointer;font:inherit;color:inherit}
  .fl-card:hover{border-color:var(--sky-2,#9bb)}
  .fl-t{display:block;font-size:1.02rem;margin:8px 0 3px}
  .fl-who{font-size:.88rem;font-weight:600}.fl-who.you{color:var(--fl-h)}.fl-who.wait{color:var(--fl-amb)}
  .fl-alert{border:1px solid rgba(193,63,39,.45);background:rgba(193,63,39,.08)}.fl-alert>b{color:var(--fl-warn)}
  .fl-ev{display:grid;grid-template-columns:56px minmax(0,1fr);gap:10px;padding:9px 0;border-top:1px solid var(--line)}.fl-ev:first-child{border-top:0}
  .fl-bar{display:grid;grid-template-columns:92px minmax(0,1fr) auto;gap:10px;align-items:center;margin:6px 0;font-size:.9rem}
  .fl-track{height:8px;border-radius:9px;background:var(--line);overflow:hidden;display:flex}.fl-track i{display:block;height:100%}
  .fl-tabs{display:flex;gap:8px;overflow-x:auto;padding:4px 0 8px;margin:6px 0}.fl-tabs .chip{flex:none}
  .fl-seg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1px solid var(--line);border-radius:12px;overflow:hidden;margin-top:6px}
  .fl-seg button{border:0;background:var(--surface,#fff);padding:10px 4px;min-height:46px;font:inherit;font-size:.84rem;color:inherit;cursor:pointer}
  .fl-seg button[aria-pressed=true]{background:var(--ink);color:#fff;font-weight:600}
  .fl-blk{border-top:1px solid var(--line);padding:12px 0}.fl-blk>span{display:block;font-size:.78rem;color:var(--slate);font-weight:600;margin-bottom:5px}
  .fl-cond{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:6px 0;font-size:.92rem}
  .fl-v-yes{color:var(--fl-ok)}.fl-v-no{color:var(--fl-amb)}.fl-v-unk{color:var(--slate)}
  .fl-order{border:1px solid var(--line);border-radius:14px;padding:10px 12px;margin:8px 0}
  .fl-sel{min-height:44px;font-size:16px;padding:6px 10px;width:auto;max-width:100%}
  .fl-mat{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;text-align:left;background:none;border:0;border-top:1px dashed var(--line);padding:10px 0;font:inherit;color:inherit;cursor:pointer;min-height:44px}
  .fl-mat:first-of-type{border-top:0}
  .fl-q{margin:14px 0}
  @media(max-width:420px){.fl-bar{grid-template-columns:78px minmax(0,1fr) auto}}
  .fl-hero{padding:20px 20px 18px}.fl-hero h2{font-size:1.5rem;margin:6px 0 4px}.fl-hero p{margin:0;color:#CBD6FF}
  .fl-hero-b{display:flex;gap:10px;margin-top:14px}.fl-hero-b .btn{flex:1;min-height:46px;padding:0 14px;font-size:.92rem;background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.4);border-radius:14px}
  .fl-hero-b .btn:first-child{background:#fff;color:var(--ink);border-color:#fff;flex:1.4}
  .fl-badge{display:inline-grid;place-items:center;min-width:22px;height:22px;border-radius:11px;background:var(--fl-warn);color:#fff;font-size:.75rem;margin-left:6px;padding:0 6px}
  .fl-alert p{margin:4px 0 10px;font-size:.92rem}
  .fl-list{padding:4px 14px}.fl-list.fl-plain{padding:0}
  .fl-li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:12px;align-items:center;width:100%;text-align:left;background:none;border:0;border-top:1px solid var(--line);padding:13px 0;font:inherit;color:inherit;cursor:pointer;min-height:56px}
  .fl-li:first-child{border-top:0}
  .fl-dot{width:24px;height:24px;border-radius:50%;border:2px solid var(--c);display:grid;place-items:center;flex:none;color:#fff}
  .fl-li.doing .fl-dot{background:linear-gradient(90deg,var(--c) 50%,transparent 50%)}.fl-li.wait .fl-dot{border-style:dashed}
  .fl-li.ok .fl-dot{background:var(--c)}.fl-li.ok .fl-dot svg{width:14px;height:14px}.fl-li.na{opacity:.55}
  .fl-li-b{display:flex;flex-direction:column;gap:2px;min-width:0}.fl-li-b b{font-size:.97rem;line-height:1.3}
  .fl-li-k{font-size:.74rem;font-weight:700;color:var(--c);letter-spacing:.01em}
  .fl-li-w{font-size:.82rem;color:var(--fl-h)}.fl-li.wait .fl-li-w,.fl-li-w.wait{color:var(--fl-amb)}.fl-li.ok .fl-li-w,.fl-li-w.ok{color:var(--fl-ok)}.fl-li.na .fl-li-w{color:var(--slate)}
  .fl-li.doing .fl-li-w{color:var(--fl-amb)}
  .fl-chev{font-size:1.5rem;color:var(--slate);line-height:1}
  .fl-date{display:flex;flex-direction:column;align-items:center;width:44px;font-size:.72rem;color:var(--slate)}.fl-date b{font-size:1.2rem;color:var(--ink);line-height:1.1}
  .fl-h2{font-size:.78rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--slate);margin:22px 4px 8px}
  .fl-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:14px}
  .fl-tile{display:flex;flex-direction:column;gap:8px;text-align:left;background:var(--surface,#fff);border:1px solid var(--line);border-top:4px solid var(--c);border-radius:18px;padding:14px;font:inherit;color:inherit;cursor:pointer;min-height:118px;box-shadow:var(--shadow-sm,none)}
  .fl-tile-h{display:flex;justify-content:space-between;align-items:baseline;gap:6px}.fl-tile-h b{color:var(--c);font-size:1rem}.fl-tile-h .num{font-size:.85rem;color:var(--slate)}
  .fl-tile .fl-track i:first-child,.fl-big i:first-child{background:var(--c)}.fl-tile .fl-track i,.fl-big i{background:var(--c)}
  .fl-tile-n{font-size:.84rem;line-height:1.3;color:var(--ink);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
  .fl-big{height:10px}
  .fl-more{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 12px}
  .fl-link{background:var(--surface,#fff);border:1px solid var(--line);border-radius:12px;padding:10px 14px;min-height:44px;font:inherit;font-size:.88rem;color:var(--blue);font-weight:600;cursor:pointer}
  .fl-back{background:none;border:0;padding:0 0 6px;font:inherit;font-size:.88rem;color:var(--blue);font-weight:600;cursor:pointer;min-height:32px}
  .fl-next{border-left:4px solid var(--c);background:var(--blue-50,#f3f5ff);border-radius:14px;padding:12px 14px;margin:14px 0 6px;font-size:.97rem;line-height:1.45}
  .fl-next>span{display:block;font-size:.76rem;font-weight:700;color:var(--slate);margin-bottom:4px;text-transform:uppercase;letter-spacing:.04em}
  .fl-who-l{margin-top:8px;font-weight:600;font-size:.9rem;color:var(--fl-h)}.fl-who-l.wait{color:var(--fl-amb)}.fl-who-l.ok{color:var(--fl-ok)}
  .fl-acts{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:6px;margin-top:10px}.fl-acts .btn{min-height:42px;padding:0 6px;font-size:.82rem}
  .fl-mat{display:grid;grid-template-columns:36px minmax(0,1fr);gap:10px;align-items:center;width:100%;text-align:left;background:none;border:0;border-top:1px solid var(--line);padding:10px 0;font:inherit;color:inherit;cursor:pointer;min-height:52px}
  .fl-mat:first-of-type{border-top:0}.fl-mat b{display:block;font-size:.93rem}
  .fl-mi{width:36px;height:36px;border-radius:12px;background:var(--grad-soft,#eef);display:grid;place-items:center;color:var(--blue);font-weight:700}
  .fl-org{display:flex;gap:12px;align-items:center}
  .fl-det{border-top:1px solid var(--line);padding:10px 0}.fl-det>summary{cursor:pointer;font-weight:600;min-height:40px;display:flex;align-items:center;color:var(--blue)}
  .fl-mblk{padding:8px 0;border-top:1px dashed var(--line)}
  .fl-form{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}.fl-form label{display:flex;flex-direction:column;gap:4px}.fl-chk{flex-direction:row!important;align-items:center;gap:6px!important}
  .fl-qg{font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--slate);margin:20px 0 2px;padding-top:12px;border-top:1px solid var(--line)}
  .fl-q{margin:12px 0}.fl-ql{display:flex;justify-content:space-between;gap:8px;align-items:baseline}.fl-ql b{font-size:.95rem}
  .fl-unk{font-size:.74rem;color:var(--slate);background:var(--line);border-radius:99px;padding:1px 8px;white-space:nowrap}
  .fl-opts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
  .fl-opt{border:1px solid var(--line);background:var(--surface,#fff);border-radius:12px;padding:8px 12px;min-height:42px;font:inherit;font-size:.88rem;color:inherit;cursor:pointer}
  .fl-opt[aria-pressed=true]{background:var(--ink);border-color:var(--ink);color:#fff;font-weight:600}
  .fl-seg{grid-template-columns:repeat(4,minmax(0,1fr))!important}.fl-seg button{font-size:.78rem;padding:8px 2px;min-height:44px;line-height:1.15}
  @media(max-width:340px){.fl-seg{grid-template-columns:repeat(2,minmax(0,1fr))!important}.fl-grid{grid-template-columns:1fr}}  .fl-num{width:30px;height:30px;border-radius:50%;border:2px solid var(--c);display:grid;place-items:center;flex:none;font-weight:700;font-size:.85rem;color:var(--c);background:var(--surface,#fff)}
  .fl-li.doing .fl-num{background:color-mix(in srgb,var(--c) 14%,#fff)}.fl-li.wait .fl-num{border-style:dashed}
  .fl-li.ok .fl-num{background:var(--c);color:#fff}.fl-li.ok .fl-num svg{width:15px;height:15px}
  .fl-li-s{font-size:.84rem;color:var(--slate);line-height:1.35}
  .fl-li-m{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;margin-top:2px}
  .fl-who{font-size:.82rem;font-weight:600;color:var(--fl-h)}.fl-who.wait{color:var(--fl-amb)}.fl-who.ok{color:var(--fl-ok)}.fl-who.na{color:var(--slate)}.fl-who.you{color:var(--fl-h)}
  .fl-pp{font-size:.78rem;color:var(--slate)}
  .fl-cur{display:block;font-size:.8rem;color:var(--fl-s);margin-top:2px}
  .fl-dir{padding:16px 16px 6px}.fl-dir-h{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}.fl-dir-h b{display:block;font-size:1.08rem;color:var(--c)}
  .fl-dir-c{font-size:.9rem;color:var(--slate)}.fl-dir .fl-track{margin:10px 0 4px}.fl-dir .fl-track i{background:var(--c)}
  .fl-tools{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0 10px}
  .fl-tool{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;background:var(--surface,#fff);border:1px solid var(--line);border-radius:14px;padding:12px;font:inherit;color:inherit;cursor:pointer;min-height:96px}
  .fl-tool .ex-ic{width:36px;height:36px;border-radius:12px;margin-bottom:4px}.fl-tool b{font-size:.92rem}
  .fl-meta{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;margin-top:8px}
  .fl-box{margin-top:12px}.fl-bh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:6px}.fl-bt{display:block;font-size:.95rem;margin-bottom:4px}
  .fl-plan{display:flex;gap:12px;padding:11px 0;width:100%;background:none;border:0;border-top:1px solid var(--line);text-align:left;cursor:pointer;font:inherit;color:inherit;align-items:flex-start;min-height:44px}
  .fl-plan:first-of-type{border-top:0}.fl-plan[aria-pressed=true]>span:last-child{opacity:.55;text-decoration:line-through}
  .fl-inl{background:none;border:0;padding:0;font:inherit;color:var(--blue);text-decoration:underline;cursor:pointer}
  .fl-box .fl-cond{border-top:1px solid var(--line)}.fl-box .fl-cond:first-of-type{border-top:0}
`;
  document.head.appendChild(st);
  /* ---------- Направления и этапы ---------- */
  const DIRS = { h: 'Здоровье', d: 'Документы', p: 'Протез', s: 'Поддержка' };
  const DIR_INFO = {
    h: 'Заживление, уход за культёй, упражнения',
    d: 'МСЭ, ИПРА, заявление в СФР',
    p: 'Протезист, изготовление, жизнь с протезом',
    s: 'Куратор, дневник, сообщество'
  };
  const PRIM = { dir: { 1: 'h', 2: 'h', 3: 'h', 4: 'h', 5: 'p', 6: 'd', 7: 'd', 8: 'd', 9: 'p', 10: 'p', 11: 'p' },
    after: { 2: [1], 3: [2], 4: [3], 5: [4], 7: [6], 8: [6], 9: [8], 10: [5, 9], 11: [10] },
    spec: [5], wait: { 6: 'бюро МСЭ', 7: 'протезного предприятия', 8: 'СФР', 10: 'протезного предприятия' },
    org: { 1: ['surg'], 2: ['surg', 'lfk'], 3: ['surg'], 4: ['lfk'], 5: ['surg', 'pp'], 6: ['poly', 'mse'], 7: ['pp'], 8: ['sfr'], 9: ['pp'], 10: ['pp'], 11: ['pp'] },
    key: { 5: /Консультация протезиста/, 6: /Консультация протезиста/ } };
  const SEC = { dir: { 1: 'p', 2: 'd', 3: 'd', 4: 'd', 5: 'p', 6: 'p', 7: 'h' },
    after: { 2: [1], 3: [2], 4: [3], 5: [4], 6: [5] }, // этап 7 нужен и с нынешним протезом
    spec: [], wait: { 3: 'протезного предприятия', 4: 'СФР', 6: 'протезного предприятия' },
    org: { 1: ['pp'], 2: ['mse', 'sfr'], 3: ['pp'], 4: ['sfr'], 5: ['pp'], 6: ['pp', 'svc'], 7: ['pp', 'lfk'] }, key: {} };
  const M = () => S.secondary ? SEC : PRIM;
  /* Роли организаций — по заключению врача */
  const ORG = {
    surg: ['Лечащий врач, хирург', 'Шов, перевязки, обезболивание, разрешение на нагрузку'],
    lfk: ['Врач или специалист ЛФК', 'Нагрузка и упражнения'],
    poly: ['Поликлиника', 'Вопрос направления на медико-социальную экспертизу (МСЭ)'],
    mse: ['Бюро МСЭ', 'Решение и ИПРА'],
    pp: ['Протезное предприятие', 'Консультация протезиста и заключение медико-технической комиссии (МТК) по ситуации'],
    sfr: ['Социальный фонд России (СФР)', 'Заявление на обеспечение протезом'],
    svc: ['Сервис предприятия, выдавшего изделие', 'Гарантийный ремонт']
  };
  const SFR_URL = 'https://sfr.gov.ru/grazhdanam/invalidam/tsr/kak_oformit_tsr/';
  /* Документы этапа: те же отметки, что в разделе «Документы». done — когда этап считается завершённым */
  const DOCS_PRIM = { 6: { ids: ['msye-1', 'msye-2', 'msye-5', 'ipra-formed', 'ipra-1'], done: d => d.includes('ipra-formed') && d.includes('ipra-1') },
    8: { ids: ['ipra-2', 'ipra-3', 'ipra-referral'], done: d => d.includes('ipra-3') || d.includes('ipra-referral'), note: 'Для протеза достаточно одного из двух: сертификата или направления.' },
    9: { ids: ['go-1', 'go-2', 'go-3', 'go-4', 'go-5'], done: null } };
  const DOCS_SEC = { 2: { ids: ['ipra', 'term'] }, 3: { ids: ['mtk'] }, 4: { ids: ['way', 'apply'] }, 6: { ids: ['comp'] } };
  const ST = { todo: 'Не начато', doing: 'В процессе', done: 'Сделано', na: 'Не актуально' };
  const SRC = { patient: 'со слов пациента', doc: 'по документу', org: 'по сообщению организации', spec: 'подтверждено специалистом', anketa: 'по анкете маршрута' };
  const MAKE = [['book', 'Запись к протезисту'], ['measure', 'Снятие мерок, слепок'], ['fit', 'Примерка гильзы'], ['adj', 'Корректировка'], ['refit', 'Повторная примерка — обычное событие'], ['issue', 'Выдача протеза'], ['ctrl', 'Контрольный визит']];
  const ITEM_ST = ['не начато', 'в изготовлении', 'готово к выдаче', 'выдано', 'не положено'];
  /* Причины повторного обращения — формулировки врача; действия — тексты этапов и чек-листа приложения */
  const REASONS = [
    { id: 'rub', t: 'Протез натирает', stage: 1, items: ['Посадка и гильза — к протезисту: запишите, что беспокоит, сфотографируйте проблемные места.', 'Покраснение не проходит после отдыха без протеза — снять протез, осмотреть кожу, связаться со специалистом; при повреждении кожи не носить до осмотра.'], split: 1 },
    { id: 'broke', t: 'Протез сломался', stage: 6, items: ['Гарантийный ремонт при поломке — не чинить самостоятельно.', 'Акт приёма-передачи и гарантия нужны для гарантийного ремонта.'], service: 1 },
    { id: 'term', t: 'Подходит срок замены', stage: 2, items: ['Замена: истёк срок пользования или протез признан непригодным → МТК на предприятии → заявление в СФР.', 'Срок пользования считается с даты выдачи или приобретения изделия; дата — в акте выдачи или сертификате.'] },
    { id: 'needs', t: 'Изменились мои потребности', stage: 3, items: ['Записать, что не получается с нынешним протезом: работа, транспорт, лестницы, склоны, спорт.', 'Нужен протез другого вида или с другим уровнем активности, чем в ИПРА, — направление на МСЭ и новая ИПРА.'] },
    { id: 'learn', t: 'Нужна помощь в освоении', stage: 7, items: null } // пункты — из плана этапа 7 для вашей конечности
  ];
  const ISSUE2REASON = { 'Натирает': 'rub', 'Гильза стала свободной': 'rub', 'Протез неисправен': 'broke', 'Срок пользования истёк': 'term', 'Хочу более функциональный': 'needs' };

  /* ---------- Состояние ---------- */
  function F() {
    if (!S.flow || typeof S.flow !== 'object') S.flow = {};
    const f = S.flow; f.q = f.q || {}; f.st = f.st || {}; f.ev = f.ev || []; f.tasks = f.tasks || []; f.orders = f.orders || [];
    return f;
  }
  const Q = () => F().q;
  const N = () => STAGES.length;
  const stg = n => STAGES[n - 1];
  const dirOf = n => M().dir[n];
  const isSpec = n => M().spec.includes(n);
  function limbs() {
    const set = onbLimbs(), L = [];
    if (set.has('leg')) L.push({ id: 'leg', kind: 'leg', n: S.amp['R-leg'] && S.amp['L-leg'] ? 'Обе ноги' : 'Нога' });
    if (set.has('arm')) L.push({ id: 'arm', kind: 'arm', n: S.amp['R-arm'] && S.amp['L-arm'] ? 'Обе руки' : 'Рука' });
    return L;
  }
  const hasKind = k => limbs().some(l => l.kind === k);
  const reasons = () => S.secondary ? (Q().reasons || []) : [];
  const docsOf = n => (S.secondary ? DOCS_SEC : DOCS_PRIM)[n];
  const docList = () => S.secondary ? SEC_DOCS.map(i => ({ id: i.id, t: i.t, d: i.d })) : DOCS.flatMap(g => g.items).map(i => ({ id: i.id, t: i.t, d: i.d, code: i.code }));
  const docDone = id => (S.secondary ? S.secDocs : S.docsDone).includes(id);
  function docsComplete(n) {
    const D = docsOf(n); if (!D) return false;
    if (S.secondary) return D.ids.every(docDone);
    return D.done ? D.done(S.docsDone) : false;
  }
  const docsAny = n => { const D = docsOf(n); return !!D && D.ids.some(docDone); };

  /* Статус этапа */
  function status(n) {
    const f = F().st[n] || {};
    if (S.stageDone.has(n)) return Object.assign({ src: 'patient' }, f, { st: 'done', conf: isSpec(n) ? (f.conf ?? 1) : 0 });
    if (f.st === 'na') return f;
    if (docsComplete(n)) return Object.assign({}, f, { st: 'done', src: 'doc' });
    if (f.st === 'done' && isSpec(n)) return Object.assign({}, f, { st: 'done', conf: 0 });
    if (f.st === 'doing' || stageActCount(n) > 0 || docsAny(n)) return Object.assign({}, f, { st: 'doing' });
    return Object.assign({}, f, { st: 'todo' });
  }
  const isFinished = n => ['done', 'na'].includes(status(n).st);
  function setStatus(n, st, src, extra) {
    const f = F(), asSpec = !!window.__flowCuratorView || src === 'spec';
    f.st[n] = Object.assign({}, f.st[n] || {}, extra || {}, { st, src: asSpec ? 'spec' : (src || 'patient'), date: today(), touched: 1 });
    if (st === 'done') {
      if (isSpec(n) && !asSpec) { f.st[n].conf = 0; addTask('org', `Подтвердить по очной оценке: этап ${n} «${stg(n).title}»`, n); toast('Отметка отправлена специалисту на подтверждение'); }
      else { if (isSpec(n)) f.st[n].conf = 1; markStageDone(n); }
    } else S.stageDone.delete(n);
    afterChange();
  }
  function afterChange() { const f = F(); f.maxH = Math.max(f.maxH || 1, healthStage(true)); }

  /* «Обычно после» — подсказка, не блокирует */
  const prereq = n => (M().after[n] || []).map(k => ({ n: k, t: stg(k).title, done: isFinished(k) }));

  /* ---------- Внутренний этап для «Практики»: только по здоровью ---------- */
  function anketaStage() {
    const q = Q(), ws = [hasKind('leg') ? q.woundL : null, hasKind('arm') ? q.woundA : null].filter(x => x !== null);
    const mv = ['Д1', 'Д2', 'Д3', 'Д4', 'Д5'].indexOf(q.move) + 1, legs = hasKind('leg');
    const healed = ws.length && ws.every(w => w === 'З3');
    let h = 1;
    if (mv >= 2) h = 2;
    if (ws.some(w => w === 'З2' || w === 'З3')) h = Math.max(h, 3);
    if (healed && (!legs || mv >= 3)) h = 4;
    return h;
  }
  function healthStage(raw) {
    if (S.secondary) return null;
    let h = anketaStage();
    [1, 2, 3, 4].forEach(n => { const s = status(n).st; if (s === 'done') h = Math.max(h, n + 1); else if (s === 'doing') h = Math.max(h, n); });
    if (status(5).st === 'done' && status(5).conf) h = Math.max(h, 5);
    if (status(11).st === 'done' || S.stageDone.has(10)) h = Math.max(h, 11);
    if (!raw) h = Math.max(h, F().maxH || 1); // достигнутое не теряется
    return Math.min(h, N());
  }
  const _currentStage = window.currentStage;
  window.currentStage = currentStage = function () { return S.secondary ? _currentStage() : healthStage(); };

  /* Выпускной — только когда все этапы завершены, а не при отметке последнего по номеру */
  const _markStageDone = window.markStageDone;
  window.markStageDone = markStageDone = function (n) {
    if (S.stageDone.has(n)) return;
    if (window.__flowTest) { S.stageDone.add(n); return; } // самопроверка — без побочных эффектов
    const others = STAGES.every(s => s.n === n || isFinished(s.n));
    if (n >= N() && !others) { S.stageDone.add(n); if (window.bridgeStageComplete) window.bridgeStageComplete(n); checkAchievements(); toast('Этап отмечен пройденным'); return; }
    if (n < N() && others && !S.routeDone) { S.stageDone.add(n); if (window.bridgeStageComplete) window.bridgeStageComplete(n); checkAchievements(); setTimeout(openGraduation, 450); return; }
    _markStageDone(n);
  };

  /* ---------- Тревожные сигналы ---------- */
  function alarms() {
    const out = [], q = Q();
    if (hasKind('leg') && q.woundL === 'З!') out.push({ k: 'wound-leg', stage: 1, t: 'Проблема со швом на ноге — свяжитесь с лечащим врачом. Остальные этапы и назначенные события сохраняются.' });
    if (hasKind('arm') && q.woundA === 'З!') out.push({ k: 'wound-arm', stage: 1, t: 'Проблема со швом на руке — свяжитесь с лечащим врачом. Остальные этапы и назначенные события сохраняются.' });
    try {
      const list = symList();
      [today(), plus(-1)].forEach(k => { const day = S.diary && S.diary[k]; if (!day || !day.sym) return;
        Object.entries(day.sym).forEach(([id, lvl]) => { const s = list.find(x => x.id === id); if (s && s.alarm && lvl != null && !out.some(o => o.k === 'diary-' + id)) out.push({ k: 'diary-' + id, urgent: 1, t: `Отметка в дневнике: «${s.t}». Куратор получил сигнал.` }); }); });
    } catch (e) { /* дневник пуст */ }
    F().ev.filter(e => e.kind === 'warn' && e.open).forEach(e => out.push({ k: e.id, stage: e.stage, t: e.t, ev: e.id }));
    return out;
  }

  /* ---------- «Сейчас актуально» ---------- */
  function keyItem(n) {
    const s = stg(n), acts = S.stageActs[n], re = M().key[n];
    if (re) { const i = s.plan.findIndex(p => re.test(p)); if (i > -1 && !(acts && acts.has(i))) return s.plan[i]; }
    const i = s.plan.findIndex((p, k) => !(acts && acts.has(k)) && !/^Календарь этапа/.test(p));
    return i > -1 ? s.plan[i] : '';
  }
  function nowList() {
    const out = [];
    reasons().forEach(r => { const R = REASONS.find(x => x.id === r); if (R && !(F().st['r-' + r] || {}).closed) out.push({ reason: R }); });
    ['h', 'd', 'p'].forEach(k => {
      const list = STAGES.filter(s => dirOf(s.n) === k && !isFinished(s.n));
      const pick = list.find(s => status(s.n).st === 'doing') || list[0];
      if (pick) out.push({ n: pick.n });
    });
    // первичный пациент без записи к протезисту: этап 5 с пунктом «Консультация протезиста» — с первого дня (заключение врача)
    if (!S.secondary && !out.some(x => x.n === 5) && !isFinished(5)) out.push({ n: 5 });
    return out.slice(0, 5);
  }
  const plans = () => F().ev.filter(e => e.kind === 'plan' && e.d >= today()).sort((a, b) => a.d < b.d ? -1 : 1);

  /* ---------- Анкета маршрута: стартовая точка ---------- */
  function prefill() {
    const f = F(); if (f.prefilled) return; f.prefilled = 1;
    if (S.symptoms.includes('Отёк культи')) f.q.oedema = 'есть';
    if (S.secondary) { const rs = new Set(); S.pros.forEach(pr => (pr.issues || []).forEach(x => ISSUE2REASON[x] && rs.add(ISSUE2REASON[x]))); f.q.reasons = [...rs]; }
    seed();
  }
  function seed() {
    const f = F(), q = f.q;
    const touched = n => f.st[n] && f.st[n].touched;
    const put = (n, st) => { if (touched(n) || S.stageDone.has(n)) return; const cur = status(n).st; const r = { todo: 0, doing: 1, done: 2, na: 2 }; if (r[st] <= r[cur]) return;
      f.st[n] = { st, src: 'anketa', date: today() }; if (st === 'done' && !isSpec(n)) S.stageDone.add(n); };
    if (!S.secondary) {
      const h = anketaStage();
      if (q.woundL || q.woundA || q.move) { for (let n = 1; n < h; n++) put(n, 'done'); put(h, 'doing'); }
      // консультация протезиста — отмечаем этот пункт плана в этапах 5 и 6
      if (q.consulted === 'да') [5, 6].forEach(n => { const i = stg(n).plan.findIndex(p => /Консультация протезиста/.test(p)); if (i > -1) { (S.stageActs[n] = S.stageActs[n] || new Set()).add(i); } });
      if (q.booked === 'да' || q.consulted === 'да') put(5, 'doing');
      if (conditionsMet()) put(5, 'doing');
      (q.woundL === 'З!' || q.woundA === 'З!') && addTask('med', 'Жалоба на шов: связаться с пациентом, дать контакт лечащего врача', 1);
      if (!limbs().length) addTask('org', 'Уточнить уровень ампутации: в анкете он не указан', 0);
    } else {
      put(1, 'doing');
    }
    if (q.travel === 'да') addTask('org', 'Подобрать помощь с поездкой к протезисту', 's');
    ensureOrders(); afterChange();
  }
  const conditionsMet = () => limbs().length && limbs().every(l => conds(l.kind).every(c => c[1] === 'yes'));
  /* Три состояния условия */
  function conds(kind) {
    const q = Q(), w = kind === 'arm' ? q.woundA : q.woundL, v = (y, n) => y ? 'yes' : n ? 'no' : 'unk';
    const c = [['Шов зажил', v(w === 'З3', !!w)], ['Отёка нет', v(q.oedema === 'нет', q.oedema === 'есть')]];
    if (kind === 'leg') c.push(['Суставы разгибаются полностью', v(q.joint === 'K0', !!q.joint)]);
    return c;
  }
  const VAL = { yes: 'подтверждено', no: 'не подтверждено', unk: 'неизвестно' };
  /* Три вопроса о документах — отметки раздела «Документы» */
  const DQ = S_ => ({
    ipra: S.secondary ? ['ipra'] : ['ipra-formed'], ipraType: S.secondary ? ['ipra'] : ['ipra-1'], applied: S.secondary ? ['apply'] : ['ipra-2']
  });
  const docAns = k => DQ()[k].every(docDone) ? 'да' : (Q()[k] || '');
  function setDoc(id, on) {
    if (S.secondary) { const i = S.secDocs.indexOf(id); if (on && i < 0) S.secDocs.push(id); if (!on && i > -1) S.secDocs.splice(i, 1); }
    else {
      const items = DOCS.flatMap(g => g.items), item = items.find(i => i.id === id); if (!item || on === S.docsDone.includes(id)) return;
      const completed = toggleDocumentCodes(items.filter(i => S.docsDone.includes(i.id)).map(i => i.code), item.code, on);
      S.docsDone = items.filter(i => completed.includes(i.code)).map(i => i.id);
    }
    STAGES.forEach(s => { if (docsOf(s.n) && docsComplete(s.n) && !isSpec(s.n)) { if (!S.stageDone.has(s.n)) markStageDone(s.n); } else if (docsOf(s.n) && docsOf(s.n).done !== null && S.stageDone.has(s.n) && !(F().st[s.n] || {}).touched) S.stageDone.delete(s.n); });
  }

  /* ---------- Заказы ---------- */
  function ensureOrders() {
    const f = F();
    if (S.secondary) {
      S.pros.forEach((pr, ix) => { const id = 'old@' + ix; if (!f.orders.some(o => o.id === id)) f.orders.push({ id, limb: prosLimb(pr), t: prosLabel(pr), act: pr.issued || '', old: 1, items: [{ n: prosLabel(pr), st: 'выдано' }] }); });
      if (reasons().some(r => r === 'term' || r === 'needs')) limbs().forEach(newOrder);
      return;
    }
    limbs().forEach(newOrder);
  }
  function newOrder(l) {
    const f = F(), id = 'new@' + l.id; if (f.orders.some(o => o.id === id)) return;
    f.orders.push({ id, limb: l.id, t: 'Новый протез · ' + l.n.toLowerCase(), act: '', items: (l.kind === 'leg' ? ['Основной протез', 'Протез для купания (если указан в заключении МТК)', 'Принадлежности: чехлы'] : ['Основной протез', 'Принадлежности']).map(n => ({ n, st: 'не начато' })) });
  }
  function signAct(oid) {
    const o = F().orders.find(x => x.id === oid); if (!o) return;
    o.act = today(); o.items.forEach(it => { if (it.st === 'готово к выдаче') it.st = 'выдано'; });
    if (!o.old && S.secondary) setDoc('comp', true);
  }

  /* ---------- Задачи куратору ---------- */
  function addTask(kind, t, ref) {
    const f = F(); if (f.tasks.some(x => x.t === t && x.open)) return;
    f.tasks.push({ id: uid('t'), kind, t, ref, resp: 'Куратор', next: plus(2), res: '', open: 1, at: today() });
    const API = window.OSNOVA_API;
    if (!window.__flowTest && API && API.on() && API.token) API.post('/me/appeals', { channel: 'route', hot: kind === 'med', text: t, step: String(ref) }).catch(() => {});
  }
  const addTaskOnce = addTask;
  const curNote = ref => { const t = F().tasks.find(x => String(x.ref) === String(ref) && x.open); return t ? `<span class="fl-cur">Куратор: ${esc(t.t.charAt(0).toLowerCase() + t.t.slice(1))} · связь ${fd(t.next)}${t.res ? ' · ' + esc(t.res) : ''}</span>` : ''; };
  /* ---------- Отрисовка: общие куски ---------- */
  const head = (eyebrow, title, extra) => `<div class="sheet-head"><div style="flex:1"><div class="node-meta"><span class="eyebrow">${eyebrow}</span>${extra || ''}</div><h2 id="sheetTitle" style="margin-top:8px">${title}</h2></div>
    <button class="icon-btn" data-close="1" aria-label="Закрыть">${svg(ic.close)}</button></div>`;
  function whoText(n) {
    const g = status(n), w = M().wait[n];
    if (g.st === 'done') return isSpec(n) && !g.conf ? ['wait', 'Ждёт подтверждения специалиста'] : ['ok', 'Этап завершён'];
    if (g.st === 'na') return ['na', 'Не актуально'];
    if (g.wait && w) return ['wait', 'Документы переданы — ждём ответа ' + w];
    return ['you', isCarer() ? 'Действие за вами и близким' : 'Действие за вами'];
  }
  function progress(n) {
    const s = stg(n), D = docsOf(n), a = stageActCount(n);
    if (D && D.done !== null) { const d = D.ids.filter(docDone).length; return { x: d, of: D.ids.length, w: 'документов' }; }
    return { x: a, of: s.plan.length, w: 'пунктов' };
  }
  function stageRow(n, opt) {
    const s = stg(n), g = status(n), k = dirOf(n), [wc, wt] = whoText(n), p = progress(n), pr = prereq(n).filter(x => !x.done);
    const ki = keyItem(n), sub = opt && opt.now ? (M().key[n] && ki ? 'Дальше: ' + ki : g.st === 'todo' && pr.length ? `Можно начать сейчас · обычно после этапа ${pr[0].n}` : ki ? 'Дальше: ' + ki : wt) : `${s.phase} · ${s.dur}`;
    return `<button type="button" class="fl-li ${g.st === 'done' ? (wc === 'wait' ? 'wait' : 'ok') : g.st === 'na' ? 'na' : g.wait ? 'wait' : g.st}" data-fl-stage="${n}" style="--c:var(--fl-${k})">
      <span class="fl-num" aria-hidden="true">${g.st === 'done' && wc !== 'wait' ? svg(ic.check) : n}</span>
      <span class="fl-li-b">${opt && opt.now ? `<span class="fl-li-k">${DIRS[k]} · этап ${n}</span>` : ''}<b>${esc(s.title)}</b>
        <span class="fl-li-s">${esc(sub)}</span>
        <span class="fl-li-m"><span class="fl-who ${wc}">${opt && opt.now ? wt : ST[g.st] + (g.st === 'done' && wc === 'wait' ? ' · ждёт подтверждения' : '')}</span>${g.st === 'done' && !p.x ? `<span class="fl-pp">${g.src === 'anketa' ? 'по анкете' : g.src === 'doc' ? 'по документам' : ''}</span>` : g.st !== 'na' && p.of ? `<span class="fl-pp">${p.x} из ${p.of} ${p.w}</span>` : ''}</span>
        ${opt && opt.now ? curNote(n) : ''}</span>
      <span class="fl-chev" aria-hidden="true">›</span></button>`;
  }
  const rItems = R => R.items || stg(R.stage).plan.slice(0, 2);
  function reasonRow(R) {
    return `<button type="button" class="fl-li doing" data-fl-reason="${R.id}" style="--c:var(--fl-p)"><span class="fl-num" aria-hidden="true">!</span>
      <span class="fl-li-b"><span class="fl-li-k">Что вас беспокоит</span><b>${esc(R.t)}</b><span class="fl-li-s">${esc(rItems(R)[0])}</span>${curNote('r-' + R.id)}</span><span class="fl-chev" aria-hidden="true">›</span></button>`;
  }
  function unknownCount() {
    const q = Q(); let n = 0;
    if (!S.secondary) { if (hasKind('leg') && !q.woundL) n++; if (hasKind('arm') && !q.woundA) n++; if (!q.oedema) n++; if (hasKind('leg') && !q.joint) n++; if (!q.move) n++; if (!q.booked && !q.consulted) n++; }
    else if (!reasons().length) n++;
    if (!docAns('ipra')) n++;
    if (!limbs().length) n++;
    return n;
  }

  /* ---------- Экран «Маршрут» ---------- */
  window.renderRoute = renderRoute = function () {
    prefill();
    const f = F(), al = alarms(), now = nowList(), pl = plans(), unk = unknownCount();
    const doneAll = STAGES.filter(s => isFinished(s.n)).length;
    const section = k => { const list = STAGES.filter(s => dirOf(s.n) === k); if (!list.length) return '';
      const dn = list.filter(s => isFinished(s.n)).length;
      return `<section class="card fl-dir" style="--c:var(--fl-${k})"><div class="fl-dir-h"><div><b>${DIRS[k]}</b><span class="small muted">${S.secondary && k === 'h' ? 'Школа ходьбы, уход за культёй и протезом' : DIR_INFO[k]}</span></div><span class="fl-dir-c num">${dn}/${list.length}</span></div>
        <div class="fl-track"><i style="width:${dn / list.length * 100}%"></i></div>
        ${S.secondary && k === 'p' && reasons().length ? reasons().map(r => reasonRow(REASONS.find(x => x.id === r))).join('') : ''}
        ${list.map(s => stageRow(s.n)).join('')}</section>`; };
    $('#scr-route').innerHTML = `
    <div class="card hero fl-hero">
      <div class="eyebrow" style="background:none;-webkit-text-fill-color:#CBD6FF">${routeDay()}-й день · ${S.secondary ? 'протез уже есть' : 'первичное протезирование'} · пройдено ${doneAll} из ${N()} этапов</div>
      <h2>Сейчас актуально</h2>
      <p class="small">${S.secondary ? 'Этапы идут параллельно: начните с того, что сейчас важнее, — порядок не обязателен.' : 'Этапы идут параллельно: документы и консультацию протезиста можно начинать, не дожидаясь заживления.'}</p>
      <div class="fl-hero-b"><button class="btn" data-fl-anketa="1">Анкета маршрута${unk ? ` <span class="fl-badge">${unk}</span>` : ''}</button><button class="btn" data-diary="1">Дневник</button></div>
    </div>
    ${al.map(a => `<div class="card fl-alert"><b>Важно сейчас</b><p>${esc(a.t)}</p><div class="fl-row">${a.urgent ? '<button class="btn btn-ghost" data-fl-urgent="1">Когда срочно к врачу</button>' : ''}${a.stage ? `<button class="btn btn-ghost" data-fl-stage="${a.stage}">Открыть этап ${a.stage}</button>` : ''}<a class="btn btn-ghost" href="tel:88002015504">8 800 201-55-04</a>${a.ev ? `<button class="btn btn-ghost" data-fl-closeev="${esc(a.ev)}">Решено</button>` : ''}</div></div>`).join('')}
    ${!limbs().length ? '<div class="card fl-alert"><b>Уровень ампутации не указан</b><p>Уточните его в «Кабинете» → «Пройти опрос заново» или спросите куратора: от уровня зависят упражнения и материалы.</p></div>' : ''}
    <div class="card fl-list">${now.map(x => x.reason ? reasonRow(x.reason) : stageRow(x.n, { now: 1 })).join('') || '<p class="small muted" style="margin:0">Все этапы завершены.</p>'}</div>
    ${pl.length ? `<div class="fl-h2">Ближайшие события</div><div class="card fl-list">${pl.slice(0, 4).map(e => `<button type="button" class="fl-li" data-fl-stage="${e.stage}" style="--c:var(--fl-p)">
      <span class="fl-date"><b>${+e.d.split('-')[2]}</b>${MON[+e.d.split('-')[1] - 1]}</span>
      <span class="fl-li-b"><b>${esc(e.t)}</b><span class="fl-li-m"><span class="fl-who ${e.conf ? 'ok' : 'wait'}">${e.conf ? 'Дата подтверждена предприятием' : 'Дата не подтверждена'}</span></span>${curNote('ev-' + e.id)}</span><span class="fl-chev" aria-hidden="true">›</span></button>`).join('')}</div>` : ''}
    <div class="fl-h2">Этапы по направлениям</div>
    <p class="small muted" style="margin:-2px 4px 10px">Этапы не блокируют друг друга: можно открыть любой и отметить, что уже сделано. Порядок внутри направления — рекомендуемый.</p>
    ${section('h')}${section('d')}${section('p')}
    <section class="card fl-dir" style="--c:var(--fl-s)"><div class="fl-dir-h"><div><b>${DIRS.s}</b><span class="small muted">${DIR_INFO.s} — на любом этапе</span></div></div>
      <div class="fl-tools">
        <button type="button" class="fl-tool" data-fl-tool="curator"><span class="ex-ic">${svg(ic.help)}</span><b>Куратор</b><span class="small muted">Открытая линия · 9:00–18:00</span></button>
        <button type="button" class="fl-tool" data-diary="1"><span class="ex-ic">${svg(ic.target)}</span><b>Дневник</b><span class="small muted">Самочувствие и культя</span></button>
        <button type="button" class="fl-tool" data-fl-tool="community"><span class="ex-ic">${svg(ic.help)}</span><b>Сообщество</b><span class="small muted">Чат, специалисты, предприятия рядом</span></button>
        <button type="button" class="fl-tool" data-fl-tool="travel"><span class="ex-ic">${svg(ic.help)}</span><b>Помощь с поездкой</b><span class="small muted">${F().tasks.some(t => t.ref === 's' && t.open) ? 'Куратор уже подбирает' : 'Куратор подберёт вариант'}</span></button>
      </div></section>
    <div class="card accent-card" style="display:flex;gap:14px;align-items:center">
      <div class="ex-ic" style="background:rgba(255,255,255,.72);width:46px;height:46px">${svg(ic.target)}</div>
      <div style="flex:1;min-width:0"><b style="display:block;font-size:.98rem">${esc(S.goal || defaultGoal())}</b><span class="small muted">Цель маршрута</span></div>
      <div style="text-align:right;flex:none"><b class="num grad-text" style="font-size:1.5rem;font-weight:400">${S.streak}</b><div class="small muted" style="font-size:.7rem">дней подряд</div></div>
    </div>
    ${S.secondary ? myProsthesisCard() : ''}
    <div class="fl-more">${F().orders.length ? '<button type="button" class="fl-link" data-fl-orders="1">Заказы и выдача</button>' : ''}${f.ev.length ? `<button type="button" class="fl-link" data-fl-history="1">История событий · ${f.ev.length}</button>` : ''}</div>
    ${documentGlossary()}
    ${S.routeDone ? `<div class="card grad-done"><div class="eyebrow">Маршрут пройден</div><h3 style="font-size:1.1rem;margin:6px 0 6px">Вы прошли весь путь</h3>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-ghost" data-grad-open="1">Посмотреть итоги</button><button class="btn btn-ghost" data-aftercare="1">Нужна помощь</button></div></div>` : ''}`;
    const R = $('#scr-route');
    $$('[data-diary]', R).forEach(b => b.addEventListener('click', () => openDiary()));
    $$('[data-grad-open]', R).forEach(b => b.addEventListener('click', openGraduation));
    $$('[data-aftercare]', R).forEach(b => b.addEventListener('click', openAfterCare));
    bindProsCard(R);
  };

  /* ---------- Карточка этапа (заменяет прежнюю openStage: без замка) ---------- */
  function stageExercises(n) {
    if (S.secondary || n > 4) return [];
    const out = [], br = routeBranch();
    const take = (list, limb) => list.forEach(e => { const from = (EX_FROM[limb] || {})[e.id] || 1; if (from === n && !out.some(x => x.e.id === e.id && x.limb === limb)) out.push({ e, limb, on: EXS.some(x => x.id === e.id) }); });
    if (br !== 'arm') take(EXS_BASE, 'leg');
    if (br !== 'leg') take(EXS_ARM, 'arm');
    return out;
  }
  function openStageFlow(n) {
    n = +n; if (!stg(n)) return;
    const s = stg(n), g = status(n), k = dirOf(n), [wc, wt] = whoText(n), w = M().wait[n], pr = prereq(n), arts = stageArticles(n).filter(id => artById(id)), D = docsOf(n);
    const exs = stageExercises(n), cx = !S.secondary ? (n === 4 ? complexesFor().pre : n >= 10 ? complexesFor().post : []) : (n === 7 ? complexesFor().post : []);
    const orgs = (M().org[n] || []).map(o => ORG[o]);
    let h = `${head(`${DIRS[k]} · этап ${n} из ${N()}`, esc(s.title), `<span class="tag">${svg(ic.clock, 'ck')} ${esc(s.dur)}</span>`)}
      <p class="muted" style="margin:0 0 14px">${esc(s.goal)}</p>
      <div class="fl-seg" role="group" aria-label="Статус этапа">${Object.entries(ST).map(([v, t]) => `<button type="button" data-fl-st="${v}" aria-pressed="${g.st === v}">${t}</button>`).join('')}</div>
      <div class="fl-meta"><span class="fl-who ${wc}">${wt}</span><span class="small muted">${g.src ? SRC[g.src] || '' : ''}${g.date ? ' · ' + fd(g.date) : ''}</span></div>
      ${isSpec(n) ? '<p class="small" style="margin:6px 0 0;color:var(--fl-amb)">Готовность оценивают врач и протезист очно. Ваша отметка уйдёт специалисту на подтверждение.</p>' : ''}
      <div class="fl-acts">${w && !['done', 'na'].includes(g.st) ? `<button class="btn btn-ghost" data-fl-wait="1">${g.wait ? 'Ответа нет' : 'Документы отданы'}</button><button class="btn btn-ghost" data-fl-answer="1">Ответ пришёл</button>` : ''}<button class="btn btn-ghost" data-fl-problem="1">Проблема</button></div>
      ${curNote(n) ? `<p class="small" style="margin:8px 0 0">${curNote(n)}</p>` : ''}
      ${pr.some(p => !p.done) ? `<p class="small muted" style="margin:10px 0 0">Обычно после: ${pr.map(p => `<button type="button" class="fl-inl" data-fl-stage="${p.n}">этап ${p.n} «${esc(p.t)}»</button>${p.done ? ' ✓' : ''}`).join(', ')}. Это подсказка, а не условие.</p>` : ''}`;
    if (isSpec(n)) h += `<div class="card fl-box"><b class="fl-bt">Условия, которые проверит специалист</b>${limbs().map(l => `${limbs().length > 1 ? `<div class="small" style="font-weight:700;margin-top:6px">${esc(l.n)}</div>` : ''}${conds(l.kind).map(([c, v]) => `<div class="fl-cond"><span>${c}</span><b class="fl-v-${v}">${VAL[v]}</b></div>`).join('')}`).join('')}
      <p class="small muted" style="margin:6px 0 0">Из анкеты маршрута, со слов пациента. Пустой ответ — «неизвестно». Условия не мешают консультации и документам.</p><button class="btn btn-ghost" style="margin-top:8px" data-fl-anketa="1">Уточнить ответы</button></div>`;
    h += `<div class="card fl-box"><div class="fl-bh"><b class="fl-bt">План этапа</b><span class="tag" data-plancount="1">${stageActCount(n)} из ${s.plan.length}</span></div>
      <div class="plan-bar" aria-hidden="true"><i data-planbar="1" style="width:${Math.round(stageActCount(n) / s.plan.length * 100)}%"></i></div>
      ${s.plan.map((p, i) => { const on = S.stageActs[n] && S.stageActs[n].has(i); return `<button type="button" class="fl-plan" data-fl-plan="${i}" aria-pressed="${!!on}"><span class="plan-box${on ? ' on' : ''}" aria-hidden="true">${on ? '✓' : ''}</span><span class="small">${esc(p)}</span></button>`; }).join('')}
      <p class="small muted" style="margin:8px 0 0">Отмечайте сделанное. Когда отмечены все пункты, этап станет «Сделано»${isSpec(n) ? ' после подтверждения специалиста' : ''}.</p></div>`;
    if (D) { const all = docList(); h += `<div class="card fl-box"><b class="fl-bt">Документы этапа</b>${D.ids.map(id => { const it = all.find(x => x.id === id); if (!it) return ''; const on = docDone(id);
        return `<button type="button" class="fl-plan" data-fl-doc="${id}" aria-pressed="${on}"><span class="plan-box${on ? ' on' : ''}" aria-hidden="true">${on ? '✓' : ''}</span><span><b class="small" style="display:block">${esc(it.t)}</b><span class="small muted">${esc(it.d || '')}</span></span></button>`; }).join('')}
      <p class="small muted" style="margin:8px 0 0">${D.note ? esc(D.note) + ' ' : ''}${D.done === null ? 'Список того, что взять с собой.' : `Когда документы отмечены, этап ${n} завершён${(PRIM.after && Object.entries(M().after).filter(([, a]) => a.includes(n)).length) ? '; дальше обычно: ' + Object.entries(M().after).filter(([, a]) => a.includes(n)).map(([m]) => `этап ${m} «${esc(stg(+m).title)}»`).join(', ') : ''}.`} Отметки те же, что в разделе «Документы».</p></div>`; }
    if ((!S.secondary && n === 8) || (S.secondary && n === 4)) h += `<div class="card fl-box"><b class="fl-bt">Способы получения</b>
      <div class="fl-cond"><span><b>Направление фонда</b> (госконтракт): Социальный фонд направляет к поставщику.</span></div>
      <div class="fl-cond"><span><b>Электронный сертификат</b>: им можно оплатить протез.</span></div>
      <div class="fl-cond"><span><b>Покупка</b> — оплата собственными средствами. Если протез указан в ИПРА, СФР выплачивает компенсацию — не больше стоимости такого же изделия, которое предоставляет фонд.</span></div>
      <div class="fl-row" style="margin-top:8px"><button class="btn btn-ghost" data-fl-sfr="1">Расчёт суммы сертификата</button><a class="btn btn-ghost" href="${SFR_URL}" target="_blank" rel="noopener">СФР: как подать заявление</a></div></div>`;
    if ((!S.secondary && n === 10) || (S.secondary && n === 6)) {
      const evs = F().ev.filter(e => e.stage === n && (e.mk || e.kind === 'plan')).sort((a, b) => a.d < b.d ? -1 : 1), L = limbs();
      h += `<div class="card fl-box"><b class="fl-bt">События изготовления</b>${evs.map(e => `<div class="fl-ev"><b class="num">${fd(e.d)}</b><div>${esc(e.t)}<div class="small muted">${e.kind === 'plan' ? (e.conf ? 'дата подтверждена предприятием' : 'дата пока не подтверждена') : 'состоялось'}</div>${curNote('ev-' + e.id)}</div></div>`).join('') || '<p class="small muted" style="margin:4px 0">Событий пока нет. Добавьте запись, мерки, примерки — так куратор увидит, где задержка.</p>'}
        <div class="fl-form">${L.length > 1 ? `<select class="registration-input fl-sel" id="flMl" aria-label="Конечность">${L.map(l => `<option value="${l.id}">${esc(l.n)}</option>`).join('')}</select>` : ''}<select class="registration-input fl-sel" id="flMk" aria-label="Событие">${MAKE.map(m => `<option value="${m[0]}">${m[1]}</option>`).join('')}</select><input type="date" class="registration-input fl-sel" id="flMkd" value="${plus(7)}" aria-label="Дата">
        <label class="small fl-chk"><input type="checkbox" id="flMkc"> дату подтвердило предприятие</label><button class="btn btn-primary" data-fl-mk="1">Добавить</button></div>
        <p class="small muted" style="margin:6px 0 0">Дату сообщает предприятие. Если дата не подтверждена, куратор уточнит её у предприятия.</p></div>`;
      const ords = F().orders.filter(o => !o.old); if (ords.length) h += `<div class="card fl-box"><b class="fl-bt">Выдача по позициям</b>${ords.map(o => orderHtml(o, 1)).join('')}</div>`;
    }
    if (exs.length || cx.length) h += `<div class="card fl-box"><div class="fl-bh"><b class="fl-bt">Упражнения этапа</b><span class="tag">${exs.length + cx.length}</span></div>
      ${exs.map(x => `<button type="button" class="fl-mat" data-fl-ex="${esc(x.e.id)}"><span class="fl-mi">▶</span><span><b>${esc(x.e.t)}${hasKind('leg') && hasKind('arm') ? ` · ${x.limb === 'arm' ? 'рука' : 'нога'}` : ''}</b><span class="small muted">${esc(x.e.d || '')}${x.e.video ? ' · видео' : ''}</span></span></button>`).join('')}
      ${cx.map(c => `<button type="button" class="fl-mat" data-fl-cx="${esc(c.id)}"><span class="fl-mi">≡</span><span><b>${esc(c.t)}</b><span class="small muted">${esc(c.d)}</span></span></button>`).join('')}
      <p class="small muted" style="margin:6px 0 0">Нагрузку и разрешение на упражнения даёт врач или специалист ЛФК.</p></div>`;
    h += n === currentStage() ? surveyNotesCard(isCarer() ? 'По анкете на этом этапе' : 'Для вас на этом этапе') : '';
    h += carerCard(n);
    if (arts.length) h += `<div class="card fl-box"><div class="fl-bh"><b class="fl-bt">Литература к этапу</b><span class="tag">${arts.length}</span></div>${arts.map(id => artRow(id)).join('')}</div>`;
    if (orgs.length) h += `<div class="card fl-box"><b class="fl-bt">Куда обращаться</b>${orgs.map(o => `<div class="fl-cond"><span><b>${o[0]}</b><span class="small muted" style="display:block">${o[1]}</span></span></div>`).join('')}
      <div class="fl-row" style="margin-top:8px">${(M().org[n] || []).some(o => o === 'pp' || o === 'svc') ? '<button class="btn btn-ghost" data-go2="help">Найти предприятие</button>' : ''}<button class="btn btn-ghost" data-fl-ask="1">Куратор подберёт контакт</button><a class="btn btn-ghost" href="tel:88002015504">8 800 201-55-04</a></div></div>`;
    h += `<details class="fl-det"><summary>Источник статуса и связь</summary><div class="fl-form"><label class="small">Откуда статус <select class="registration-input fl-sel" id="flSrc">${['patient', 'doc', 'org'].map(v => `<option value="${v}" ${g.src === v ? 'selected' : ''}>${SRC[v]}</option>`).join('')}</select></label>
      <label class="small">Договорились созвониться <input type="date" class="registration-input fl-sel" id="flContact" value="${esc(g.contact || '')}"></label></div></details>`;
    if (window.__flowCuratorView && isSpec(n)) h += `<button class="btn btn-primary btn-block" style="margin-top:12px" data-fl-confirm="1">Подтвердить по очной оценке</button>`;
    h += `<p class="small muted" style="margin:16px 0 0">Материалы носят справочный характер. Следуйте назначениям вашей медицинской команды.</p>`;
    sheet(h);
    const R = $('#sheetContent'); R.dataset.flStage = n; R.dataset.flReason = '';
    $$('[data-art]', R).forEach(b => b.addEventListener('click', () => { const id = b.dataset.art; closeSheet(); setTimeout(() => openArticle(id, () => { go('route'); openStageFlow(n); }), 300); }));
  }
  window.openStage = openStage = openStageFlow;

  function orderHtml(o, edit) {
    return `<div class="fl-order"><b>${esc(o.t)}</b><div class="small muted">${o.act ? (o.old ? 'Выдан: ' + esc(fd(o.act)) + '. Акт относится только к этому изделию.' : 'Акт приёма-передачи от ' + fd(o.act) + ' — относится только к этому заказу.') : 'Акт ещё не подписан.'}</div>
      ${o.items.map((it, ix) => `<div class="fl-cond"><span>${esc(it.n)}</span>${edit && !o.old ? `<select class="registration-input fl-sel" data-fl-item="${esc(o.id)}|${ix}" aria-label="Статус: ${esc(it.n)}">${ITEM_ST.map(v => `<option ${v === it.st ? 'selected' : ''}>${v}</option>`).join('')}</select>` : `<b class="small">${esc(it.st)}</b>`}</div>`).join('')}
      ${edit && !o.old && !o.act ? `<button class="btn btn-ghost" style="margin-top:8px" data-fl-act="${esc(o.id)}">Подписан акт приёма-передачи</button>` : ''}</div>`;
  }
  function openReason(id) {
    const R = REASONS.find(x => x.id === id); if (!R) return;
    const olds = F().orders.filter(o => o.old), st = F().st['r-' + id] || {};
    let h = `${head('Что вас беспокоит', esc(R.t))}<div class="card fl-box"><b class="fl-bt">Что сделать</b>${rItems(R).map(t => `<div class="fl-cond"><span>${esc(t)}</span></div>`).join('')}</div>`;
    if (R.split) h += `<div class="card fl-box"><b class="fl-bt">Что именно</b><div class="fl-row"><button class="btn btn-ghost" data-fl-kind="device">Посадка изделия — к протезисту</button><button class="btn btn-ghost" data-fl-kind="med">Кожа, боль — к врачу</button></div></div>`;
    if (R.service) h += `<div class="card fl-box"><b class="fl-bt">Какое изделие сломалось</b><div class="chips">${olds.map((o, ix) => `<button class="chip" data-fl-broke="${ix}" aria-pressed="${st.item === o.t}">${esc(o.t)}</button>`).join('') || '<span class="small muted">Добавьте протез в «Кабинете» → «Мои протезы».</span>'}</div>
      ${st.item ? `<div class="fl-order" style="margin-top:10px"><b>Сервис: предприятие, выдавшее «${esc(st.item)}»</b><div class="small">Контакт — в акте выдачи или гарантийном талоне. Не нашли — куратор подберёт.</div></div>` : ''}</div>`;
    h += `<div class="fl-row" style="margin:12px 0"><button class="btn btn-ghost" data-fl-stage="${R.stage}">Этап ${R.stage}: ${esc(stg(R.stage).title)}</button>${id === 'learn' ? '<button class="btn btn-ghost" data-go2="practice">Практика</button>' : ''}<button class="btn btn-ghost" data-fl-ask="1">Написать куратору</button><button class="btn btn-primary" data-fl-rclose="1">Вопрос решён</button></div>${curNote('r-' + id) ? `<p class="small">${curNote('r-' + id)}</p>` : ''}`;
    sheet(h);
    const C = $('#sheetContent'); C.dataset.flReason = id; C.dataset.flStage = '';
  }
  function openHistory() {
    sheet(`${head('Маршрут', 'История событий')}<p class="small muted" style="margin:0 0 8px">Хранится отдельно от самочувствия: жалоба не отменяет назначенную примерку.</p>
      ${F().ev.slice().sort((a, b) => a.d < b.d ? 1 : -1).map(e => `<div class="fl-ev"><b class="num">${fd(e.d)}</b><div>${esc(e.t)}<div class="small muted">${SRC[e.src] || ''}${e.kind === 'plan' ? ' · запланировано' : ''}${e.kind === 'warn' && !e.open ? ' · решено' : ''}</div></div></div>`).join('')}`);
  }
  function openOrders() { sheet(`${head('Протез', 'Заказы и выдача')}${F().orders.map(o => orderHtml(o)).join('')}`); }

  /* ---------- Анкета маршрута ---------- */
  function questions() {
    const Qs = [], G = (g, k, l, opts, multi, doc) => Qs.push({ g, k, l, opts, multi, doc });
    const yn = [['да', 'да'], ['нет', 'нет']];
    if (!S.secondary) {
      if (hasKind('leg')) G('Состояние', 'woundL', 'Шов на ноге', [['З1', 'швы не сняты'], ['З2', 'заживает'], ['З3', 'зажил'], ['З!', 'проблема']]);
      if (hasKind('arm')) G('Состояние', 'woundA', 'Шов на руке', [['З1', 'швы не сняты'], ['З2', 'заживает'], ['З3', 'зажил'], ['З!', 'проблема']]);
      G('Состояние', 'oedema', 'Отёк культи', [['нет', 'нет'], ['есть', 'есть']]);
      if (hasKind('leg')) G('Состояние', 'joint', 'Сохранённые суставы ноги разгибаются', [['K0', 'полностью'], ['K1', 'не до конца'], ['K2', 'врач сказал — контрактура']]);
      G('Передвижение', 'move', 'Как вы сейчас передвигаетесь', [['Д1', 'лежу'], ['Д2', 'коляска'], ['Д3', 'учусь вставать'], ['Д4', 'дома с опорой'], ['Д5', 'на улице']]);
      if (['Д1', 'Д2'].includes(Q().move)) G('Передвижение', 'transfer', 'Как пересаживаетесь', [['сам(а)', 'сам(а)'], ['с помощью', 'с помощью']]);
    }
    G('Передвижение', 'travel', 'Нужна помощь с поездкой к протезисту', yn);
    if (hasKind('arm')) G('Протез', 'armGoal', 'Главная цель для руки', [['Самообслуживание', 'самообслуживание'], ['Работа', 'работа'], ['Освоение управления', 'освоение управления'], ['Проблема с изделием', 'проблема с изделием']]);
    if (S.secondary) G('Протез', 'reasons', 'Что вас сейчас беспокоит — можно несколько', REASONS.map(r => [r.id, r.t]), 1);
    else { G('Протез', 'booked', 'Записаны к протезисту', yn); G('Протез', 'consulted', 'Консультация протезиста уже была', yn); }
    G('Документы', 'ipra', 'Есть ИПРА', yn, 0, 1);
    if (docAns('ipra') === 'да') { G('Документы', 'ipraType', 'В ИПРА указан нужный вид протеза', yn, 0, 1); G('Документы', 'applied', 'Заявление на обеспечение подано', yn, 0, 1); }
    return Qs;
  }
  function openAnketa() {
    const q = Q(), qs = questions(), val = x => x.multi ? (q[x.k] || []).length : x.doc ? docAns(x.k) : q[x.k];
    const answered = qs.filter(val).length; let grp = '';
    sheet(`${head('Стартовая точка', 'Анкета маршрута')}
      <p class="small muted" style="margin:0 0 10px">Маршрут начинается с того, что уже сделано, а не с даты операции. Не знаете — пропустите: ответ останется «неизвестно».</p>
      <div class="fl-track fl-big" style="--c:var(--fl-h)"><i style="width:${qs.length ? answered / qs.length * 100 : 0}%"></i></div>
      <p class="small muted" style="margin:6px 0 4px">Отвечено ${answered} из ${qs.length}</p>
      ${qs.map(x => { const v = x.multi ? null : x.doc ? docAns(x.k) : q[x.k]; const hdr = x.g !== grp ? (grp = x.g, `<div class="fl-qg">${x.g}</div>`) : '';
        return `${hdr}<div class="fl-q"><div class="fl-ql"><b>${x.l}</b>${val(x) ? '' : '<span class="fl-unk">неизвестно</span>'}</div><div class="fl-opts">${x.opts.map(([ov, t]) => `<button type="button" class="fl-opt" data-fl-q="${x.k}" data-fl-v="${esc(ov)}" data-fl-m="${x.multi ? 1 : ''}" data-fl-d="${x.doc ? 1 : ''}" aria-pressed="${x.multi ? (q[x.k] || []).includes(ov) : v === ov}">${esc(t)}</button>`).join('')}</div></div>`; }).join('')}
      <button class="btn btn-primary btn-block" style="margin-top:16px;position:sticky;bottom:8px" data-fl-rebuild="1">Готово — обновить маршрут</button>
      <p class="small muted" style="margin:8px 0 0">Отмеченные этапы и история событий сохраняются. Ответы о документах — те же отметки, что в разделе «Документы».</p>`);
    $('#sheetContent').dataset.flStage = ''; $('#sheetContent').dataset.flReason = '';
  }

  /* ---------- Обработка нажатий ---------- */
  const keepScroll = fn => { const a = $('#sheet').scrollTop, b = $('#sheetContent').scrollTop; fn(); $('#sheet').scrollTop = a; $('#sheetContent').scrollTop = b; };
  const refresh = () => { if (S.tab === 'route') renderRoute(); renderAside(); const C = $('#sheetContent'); if ($('#sheet').hidden) return;
    if (C.dataset.flStage) keepScroll(() => openStageFlow(+C.dataset.flStage)); else if (C.dataset.flReason) keepScroll(() => openReason(C.dataset.flReason)); };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-fl-stage],[data-fl-reason],[data-fl-anketa],[data-fl-closeev],[data-fl-st],[data-fl-wait],[data-fl-answer],[data-fl-problem],[data-fl-ask],[data-fl-mk],[data-fl-act],[data-fl-broke],[data-fl-kind],[data-fl-confirm],[data-fl-ex],[data-fl-cx],[data-fl-q],[data-fl-rebuild],[data-fl-sfr],[data-fl-history],[data-fl-orders],[data-fl-plan],[data-fl-doc],[data-fl-tool],[data-fl-rclose],[data-fl-urgent]');
    if (!t) return;
    const ds = t.dataset, C = $('#sheetContent'), n = +C.dataset.flStage || 0, rid = C.dataset.flReason;
    if (ds.flStage) return openStageFlow(+ds.flStage);
    if (ds.flReason) return openReason(ds.flReason);
    if (ds.flAnketa) return openAnketa();
    if (ds.flHistory) return openHistory();
    if (ds.flOrders) return openOrders();
    if (ds.flSfr) return openSfrCalc();
    if (ds.flUrgent) return openUrgent();
    if (ds.flTool) { if (ds.flTool === 'curator') return openCurator(); if (ds.flTool === 'community') return go('help');
      if (ds.flTool === 'travel') { addTask('org', 'Подобрать помощь с поездкой к протезисту', 's'); Q().travel = 'да'; toast('Куратор подберёт вариант поездки'); return refresh(); } }
    if (ds.flCloseev) { const ev = F().ev.find(x => x.id === ds.flCloseev); if (ev) { ev.open = 0; ev.kind = 'info'; } return refresh(); }
    if (ds.flQ) { const q = Q(), k = ds.flQ, v = ds.flV;
      if (ds.flM) { const a = q[k] = q[k] || []; const i = a.indexOf(v); i > -1 ? a.splice(i, 1) : a.push(v); }
      else if (ds.flD) { const nv = docAns(k) === v ? '' : v; q[k] = nv; DQ()[k].forEach(id => setDoc(id, nv === 'да')); }
      else q[k] = q[k] === v ? '' : v;
      return keepScroll(openAnketa); }
    if (ds.flRebuild) { seed(); closeSheet(); refresh(); return toast('Маршрут обновлён, отмеченное сохранено'); }
    if (ds.flAsk) { const what = rid ? REASONS.find(r => r.id === rid).t : `этап ${n} «${stg(n).title}»`; addTask('org', 'Подобрать контакт: ' + what, rid ? 'r-' + rid : n); toast('Куратор подберёт контакт'); return refresh(); }
    if (ds.flKind) { addTask(ds.flKind, ds.flKind === 'med' ? 'Медицинская жалоба при ношении протеза: дать контакт врача' : 'Записать на корректировку гильзы к протезисту', 'r-' + rid); toast('Куратор получил задачу'); return refresh(); }
    if (ds.flBroke !== undefined && t.hasAttribute('data-fl-broke')) { const o = F().orders.filter(x => x.old)[+ds.flBroke]; if (!o) return; F().st['r-broke'] = Object.assign({}, F().st['r-broke'], { item: o.t });
      addTask('device', `Проверить, принято ли обращение в сервис по изделию «${o.t}», и сообщить пациенту`, 'r-broke'); return refresh(); }
    if (ds.flRclose) { F().st['r-' + rid] = Object.assign({}, F().st['r-' + rid], { closed: 1, date: today() }); Q().reasons = (Q().reasons || []).filter(x => x !== rid); F().ev.push({ id: uid('e'), kind: 'info', d: today(), src: 'patient', t: 'Вопрос решён: ' + REASONS.find(r => r.id === rid).t }); closeSheet(); return refresh(); }
    if (!n) return;
    if (ds.flSt) { setStatus(n, ds.flSt, $('#flSrc') ? $('#flSrc').value : 'patient'); if (ds.flSt === 'done' && !isSpec(n)) toast('Этап отмечен'); return refresh(); }
    if (ds.flPlan !== undefined && t.hasAttribute('data-fl-plan')) { const i = +ds.flPlan; const set = S.stageActs[n] = S.stageActs[n] || new Set(); set.has(i) ? set.delete(i) : set.add(i);
      if (set.size >= stg(n).plan.length && status(n).st !== 'done') setStatus(n, 'done', 'patient'); else if (set.size < stg(n).plan.length && S.stageDone.has(n) && !docsOf(n)) { S.stageDone.delete(n); }
      if (set.size === stg(n).plan.length - 1) toast('Остался один пункт'); return refresh(); }
    if (ds.flDoc) { setDoc(ds.flDoc, !docDone(ds.flDoc)); return refresh(); }
    if (ds.flWait) { const cur = status(n); F().st[n] = Object.assign({}, F().st[n], { wait: cur.wait ? 0 : 1, st: cur.st === 'todo' ? 'doing' : (F().st[n] || {}).st || 'doing', date: today() }); return refresh(); }
    if (ds.flAnswer) { F().st[n] = Object.assign({}, F().st[n], { wait: 0, src: 'org', date: today() }); F().ev.push({ id: uid('e'), kind: 'info', d: today(), src: 'org', stage: n, t: `Пришёл ответ по этапу ${n} «${stg(n).title}»` }); toast('Отметьте полученные документы или пункты плана'); return refresh(); }
    if (ds.flProblem) { F().ev.push({ id: uid('e'), kind: 'warn', open: 1, d: today(), src: 'patient', stage: n, t: `Возникла проблема на этапе ${n} «${stg(n).title}». Куратор свяжется с вами.` }); addTask(dirOf(n) === 'h' ? 'med' : 'org', `Разобраться с проблемой: этап ${n} «${stg(n).title}»`, n); toast('Куратор получил задачу'); return refresh(); }
    if (ds.flMk) { const m = MAKE.find(x => x[0] === $('#flMk').value), dt = $('#flMkd').value || today(), past = dt < today(), c = $('#flMkc').checked, L = limbs(), lid = $('#flMl') ? $('#flMl').value : (L[0] || {}).id, ln = (L.find(l => l.id === lid) || {}).n;
      const ev = { id: uid('e'), kind: past ? 'info' : 'plan', d: dt, src: c ? 'org' : 'patient', conf: c ? 1 : 0, stage: n, mk: m[0], limb: lid, t: m[1] + (L.length > 1 && ln ? ' · ' + ln.toLowerCase() : '') };
      F().ev.push(ev); if (!past && !c) addTask('org', `Уточнить у предприятия дату: ${m[1].toLowerCase()} (${fd(dt)}) и сообщить пациенту`, 'ev-' + ev.id);
      if (status(n).st === 'todo') F().st[n] = Object.assign({}, F().st[n], { st: 'doing', src: c ? 'org' : 'patient', date: today() }); afterChange(); return refresh(); }
    if (ds.flAct) { signAct(ds.flAct); toast('Акт привязан к этому заказу'); return refresh(); }
    if (ds.flConfirm) { setStatus(n, 'done', 'spec'); F().tasks.filter(x => String(x.ref) === String(n) && x.open && /^Подтвердить/.test(x.t)).forEach(x => { x.open = 0; x.res = 'Подтверждено по очной оценке'; }); toast('Подтверждено'); return refresh(); }
    if (ds.flEx) { const id = ds.flEx; if (EXS.some(x => x.id === id)) return openEx(id); closeSheet(); go('practice'); return toast('Упражнение — в разделе «Практика»'); }
    if (ds.flCx) return openComplex(ds.flCx);
  });
  document.addEventListener('change', e => {
    const t = e.target, C = $('#sheetContent'), n = C ? +C.dataset.flStage : 0;
    if (t.id === 'flSrc' && n) { F().st[n] = Object.assign({}, F().st[n], { src: t.value, date: today() }); refresh(); }
    if (t.id === 'flContact' && n) F().st[n] = Object.assign({}, F().st[n], { contact: t.value });
    if (t.dataset && t.dataset.flItem) { const [oid, ix] = t.dataset.flItem.split('|'); const o = F().orders.find(x => x.id === oid); if (o) { o.items[+ix].st = t.value; refresh(); } }
  });

  /* ---------- Кабинет службы: карточка пациента ---------- */
  const _openPatientCard = window.openPatientCard;
  window.openPatientCard = openPatientCard = function () {
    _openPatientCard();
    const host = $('#sheetContent'); if (!host || !S.flow) return;
    const pend = STAGES.filter(s => isSpec(s.n) && (status(s.n).st === 'doing' || (status(s.n).st === 'done' && !status(s.n).conf)));
    const open = F().tasks.filter(x => x.open), K = { med: 'Медицинские жалобы', device: 'Неисправность изделия', org: 'Документы и организации' };
    host.insertAdjacentHTML('beforeend', `<div class="card"><div class="eyebrow">Маршрут по направлениям</div>
      <p class="small muted" style="margin:6px 0 10px">Сейчас актуально: ${nowList().map(x => x.reason ? esc(x.reason.t) : 'этап ' + x.n + ' «' + esc(stg(x.n).title) + '»').join(' · ') || '—'}</p>
      ${['med', 'device', 'org'].map(k => { const a = open.filter(x => x.kind === k); return a.length ? `<b class="small">${K[k]} · ${a.length}</b>${a.map(x => `<div class="fl-cond"><span>${esc(x.t)}</span><span class="small muted">${esc(x.resp)} · связь ${fd(x.next)}</span></div>`).join('')}` : ''; }).join('') || '<p class="small muted">Открытых задач по маршруту нет.</p>'}
      <b class="small" style="display:block;margin-top:10px">Ждут решения специалиста · ${pend.length}</b>
      ${pend.map(s => `<div class="fl-cond"><span>Этап ${s.n} «${esc(s.title)}»</span><button class="btn btn-ghost" data-fl-cconfirm="${s.n}">Подтвердить</button></div>`).join('') || '<p class="small muted" style="margin:0">Нет.</p>'}</div>`);
    $$('[data-fl-cconfirm]', host).forEach(b => b.addEventListener('click', () => {
      const n = +b.dataset.flCconfirm; setStatus(n, 'done', 'spec');
      F().tasks.filter(x => String(x.ref) === String(n) && x.open && /^Подтвердить/.test(x.t)).forEach(x => { x.open = 0; x.res = 'Подтверждено по очной оценке'; });
      const API = window.OSNOVA_API; // сервер: POST /curator/patients/{id}/route — см. ПРОЧИТАЙТЕ.txt
      if (API && API.on() && API.staff && window.__flowPid) API.post(`/curator/patients/${encodeURIComponent(window.__flowPid)}/route`, { stage: n, status: 'done', source: 'spec', confirmed: true }, true).catch(() => {});
      b.replaceWith(Object.assign(document.createElement('b'), { className: 'small fl-v-yes', textContent: 'подтверждено' }));
      toast('Переход подтверждён специалистом');
    }));
  };

  /* ---------- Проверки (консоль: osnovaFlowSelfTest()) ---------- */
  window.osnovaFlow = { status, nowList, alarms, conds, healthStage, seed, signAct, openStage: openStageFlow, openAnketa, dirOf };
  window.osnovaFlowSelfTest = function () {
    const keep = JSON.stringify({ flow: S.flow || {}, docsDone: S.docsDone, secDocs: S.secDocs, stageDone: [...S.stageDone], acts: Object.fromEntries(Object.entries(S.stageActs).map(([k, v]) => [k, [...v]])) }), res = [];
    window.__flowTest = 1;
    const restore = () => { const k = JSON.parse(keep); S.flow = k.flow; S.docsDone = k.docsDone; S.secDocs = k.secDocs; S.stageDone = new Set(k.stageDone); S.stageActs = Object.fromEntries(Object.entries(k.acts).map(([a, b]) => [a, new Set(b)])); window.__flowTest = 0; };
    try {
      S.flow = { prefilled: 1, q: {} }; S.stageDone = new Set(); S.stageActs = {}; S.docsDone = []; S.secDocs = [];
      res.push(['Пустой ответ остаётся «неизвестно»', limbs().every(l => conds(l.kind).every(c => c[1] === 'unk')) && !isFinished(1)]);
      if (!S.secondary) {
        const n = nowList().map(x => x.n); res.push(['С первого входа — документы (этап 6) и протезист (этап 5)', n.includes(6) && n.includes(5)]);
        setDoc('ipra-3', true); res.push(['Документ закрывает только свой этап', isFinished(8) && !isFinished(1) && !isFinished(7)]);
      }
      S.flow = { prefilled: 1, q: { woundL: 'З3', woundA: 'З3', move: 'Д4' }, ev: [{ id: 'x', kind: 'plan', d: plus(5), stage: 10, t: 'Примерка' }] }; seed(); Q().woundL = 'З!'; Q().woundA = 'З!'; seed();
      res.push(['Жалоба на шов не стирает примерку', alarms().length > 0 && plans().length > 0]);
      S.flow = { prefilled: 1, q: {}, orders: [{ id: 'old@0', limb: 'leg', old: 1, act: '', items: [{ n: 'старый', st: 'готово к выдаче' }] }, { id: 'new@leg', limb: 'leg', act: '', items: [{ n: 'новый', st: 'не начато' }] }] };
      const before = JSON.stringify(F().orders[1]); signAct('old@0'); res.push(['Акт на старый протез не меняет новый заказ', JSON.stringify(F().orders[1]) === before]);
    } finally { restore(); }
    console.table(res.map(([t, ok]) => ({ проверка: t, результат: ok ? 'проходит' : 'НЕ проходит' })));
    return res;
  };
})();
