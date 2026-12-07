/* ============================================================
   «Основа» — карточки маршрута (route-flow.js), версия по документу врача
   «Основа — карточки маршрута v1.0» и таблице «карточки для разработки v1.0» (07.12.2026).
   Подключается ПОСЛЕ основного скрипта index.html и ДО app-live.js.

   - 27 карточек H01–H06, D01–D08, P01–P08, S01–S05 в 4 направлениях. Тексты, «Куда обратиться»,
     «Что подготовить», кнопки и источники — дословно из таблицы врача (DATA ниже).
   - Анкета: «С чем вы обратились?» (один повод), «Что вы уже сделали?» («не знаю» ≠ «нет»),
     что беспокоит сейчас, конечность и изделие (несколько, без ноги по умолчанию).
   - Главный экран: одно ближайшее действие → «Сейчас актуально» (3–5) → «Ждём ответа».
     Порядок: H03, P06 (H01 — по кнопке «Угроза жизни?», она всегда на экране), затем подтверждённое
     по времени, затем по поводу обращения. Нет «Этап N из M», баллов и наград.
   - Статус: не начато / в процессе / сделано / не актуально; за кем ход; «пациент сообщил» отдельно
     от «подтверждено источником». Нет общего блокирования.
   - «Нужна помощь» на каждой карточке; «отправлено» — только после ответа сервера.
   - «Практика»: нагрузку открывает только согласованный план (уровень задаёт специалист).
   Состояние — в S.flow (сохраняется вместе с S через app-live.js).
   ============================================================ */
'use strict';
(function () {
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = () => iso(new Date());
  const fd = s => { if (!s) return ''; const a = String(s).split('-'); return a.length === 3 ? a[2] + '.' + a[1] : String(s); };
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
  .fl-sos{display:block;background:#fdecea;border:1px solid rgba(193,63,39,.45);color:var(--fl-warn);border-radius:14px;padding:10px 14px;margin:0 0 12px;font-size:.9rem;text-decoration:none}.fl-sos b{margin-right:4px}
  .fl-top{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;margin:4px 2px 10px;flex-wrap:wrap}.fl-top .btn{min-height:42px;font-size:.88rem}
  .fl-main{border-top:5px solid var(--c);padding:18px}.fl-main h2{font-size:1.3rem;margin:6px 0 8px;line-height:1.2}.fl-main>p{margin:0 0 10px;font-size:.98rem;line-height:1.5}
  .fl-kv{padding:8px 0;border-top:1px solid var(--line);font-size:.93rem;line-height:1.45}.fl-kv>span{display:block;font-size:.76rem;font-weight:700;color:var(--slate);text-transform:uppercase;letter-spacing:.03em;margin-bottom:2px}
  .fl-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.fl-btns .btn{flex:1 1 140px;min-height:46px;font-size:.92rem;padding:6px 12px;line-height:1.2;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}
  .fl-w{color:var(--fl-amb)!important;font-weight:600}.fl-lab{display:flex;flex-direction:column;gap:4px;margin-top:10px}
  .fl-main .fl-inl{margin-top:10px;display:inline-block}
`;
  document.head.appendChild(st);
  /* Данные врача: лист «Карточки» и «Источники» — без правок */
  const DATA = {"cards": [{"id": "H01", "dir": "h", "t": "Вызвать скорую", "when": "Пользователь открыл срочную помощь или сообщил о признаке непосредственной угрозы", "text": "Сильное кровотечение, трудно дышать, человек потерял сознание или есть другая угроза жизни? Звоните 112 или 103. Не ждите ответа куратора.", "where": "Скорая помощь: 112 или 103", "prep": "Ничего. Не откладывайте звонок ради документов.", "btn": "Позвонить 112", "done": "Не отмечается как задача; 112 и 103 доступны без входа. Если связь в приложении недоступна, набрать номер на телефоне.", "src": "M1"}, {"id": "H02", "dir": "h", "t": "Уточнить дату осмотра после выписки", "when": "Недавняя операция; осмотр не назначен или дата неизвестна", "text": "Посмотрите, когда и куда прийти на осмотр. Если в выписке нет даты, позвоните в отделение, где вас оперировали, или в свою поликлинику.", "where": "Отделение, где вас оперировали, или хирург поликлиники", "prep": "Выписка и список лекарств, если есть.", "btn": "Уточнить дату осмотра", "done": "Пациент отмечает запись; место и дату указывают, если они подтверждены. Допуск к нагрузке отдельно.", "src": "M2"}, {"id": "H03", "dir": "h", "t": "Связаться с врачом сегодня", "when": "Нарастают покраснение, боль, отёк; выделения из раны или температура", "text": "Если усилились боль, покраснение или отёк, появились выделения из раны или температура, обратитесь за медпомощью сегодня. Если протез давит на рану, снимите его. При угрозе жизни звоните 112 или 103.", "where": "Хирург. Если быстро связаться не получается, неотложная помощь.", "prep": "Выписка, если под рукой. Не откладывайте обращение ради неё.", "btn": "Связаться с врачом", "done": "Пациент отмечает обращение. Это не означает, что состояние улучшилось или можно снова пользоваться протезом.", "src": "M1 M2 M3"}, {"id": "H04", "dir": "h", "t": "Обсудить боль с врачом", "when": "Пациент отмечает боль, фантомные ощущения или нарушения сна; H01/H03 не приоритетны", "text": "Болит область операции или ощущается боль в отсутствующей части руки или ноги? Запишите, когда это бывает и мешает ли спать или пользоваться протезом. Расскажите врачу. Не меняйте лекарства самостоятельно.", "where": "Лечащий врач", "prep": "Назначения, список лекарств и короткие записи о боли.", "btn": "Записаться к врачу", "done": "Пациент отмечает визит. При ухудшении раны H03 имеет приоритет.", "src": "M2"}, {"id": "H05", "dir": "h", "t": "Составить план восстановления", "when": "Хочет вернуться к бытовым действиям, пересаживаться, ходить или освоить протез", "text": "Выберите, что хотите делать сами: пересаживаться, ходить, одеваться или пользоваться протезом руки. Спросите специалиста, что безопасно уже сейчас. Во вкладке «Практика» начните с занятий, которые вам рекомендовали.", "where": "Лечащий врач или специалист по реабилитации", "prep": "Выписка и план реабилитации, если уже есть.", "btn": "Обсудить план", "done": "Пациент отмечает визит. Новую нагрузку разрешает специалист; анкета не выдаёт допуск.", "src": "M2"}, {"id": "H06", "dir": "h", "t": "Уточнить уход за кожей и раной", "when": "Нужна повседневная памятка; нет сообщения об ухудшении", "text": "Ухаживайте за раной по выписке. Если неясно, как осматривать кожу, менять повязку или пользоваться компрессионным чехлом, попросите специалиста показать. Не массируйте незажившую область и не начинайте компрессию без рекомендации.", "where": "Хирург или специалист по реабилитации; по посадке протеза — протезист", "prep": "Выписка и назначения по уходу.", "btn": "Уточнить уход", "done": "Пациент отмечает, что получил понятную инструкцию. При ухудшении показать H03.", "src": "M2 M3"}, {"id": "D01", "dir": "d", "t": "Начать оформление инвалидности", "when": "Нет инвалидности или ИПРА / человек не знает, с чего начать", "text": "Спросите лечащего врача, как оформить направление на медико-социальную экспертизу (МСЭ) и какие обследования нужны. Если вы ещё в стационаре после ампутации, спросите об этом там. Уже можно записаться и на консультацию протезиста.", "where": "Лечащий врач в стационаре или медорганизации, где вы наблюдаетесь", "prep": "Паспорт, выписки и результаты обследований, которые уже есть. Точный список скажет медорганизация.", "btn": "Узнать про направление", "done": "Пациент отмечает обращение. Направление оформляет медорганизация по решению врачебной комиссии, а не приложение.", "src": "R1"}, {"id": "D02", "dir": "d", "t": "Проверить, дошло ли направление до МСЭ", "when": "Направление оформляется, отправлено или возвращено на доработку", "text": "Спросите в медорганизации, отправили ли направление. Если бюро вернуло документы, уточните, что нужно дополнить и кто с вами свяжется. После регистрации следите за уведомлением бюро.", "where": "До регистрации — направившая медорганизация; после регистрации — бюро МСЭ", "prep": "Дата отправки или номер направления, если известны; уведомление бюро.", "btn": "Проверить статус", "done": "Отправлено и зарегистрировано — разные события. Регистрацию подтверждает уведомление или бюро.", "src": "R1"}, {"id": "D03", "dir": "d", "t": "Проверить, что написано о протезе в ИПРА", "when": "ИПРА получена либо человек пришёл с уже действующей ИПРА", "text": "Откройте ИПРА, вашу индивидуальную программу реабилитации и абилитации. Найдите раздел «Технические средства реабилитации». Если непонятно, тот ли протез указан, покажите запись протезисту.", "where": "Бюро МСЭ — за программой; протезист — чтобы сверить запись", "prep": "ИПРА или выписка с нужным разделом; не отправляйте её в общий чат.", "btn": "Сверить запись о протезе", "done": "Пациент отмечает наличие ИПРА. Заявление на обеспечение предложить, если нужное изделие предусмотрено; если неясно, D04.", "src": "R1 R2 R3"}, {"id": "D04", "dir": "d", "t": "Исправить или уточнить ИПРА", "when": "Нужного изделия нет, характеристики не подходят или обнаружена ошибка", "text": "Если в ИПРА ошибка или нужно уточнить параметры уже указанного протеза, начните с бюро МСЭ: в некоторых случаях новое направление не нужно. Если изменилось здоровье или нужен другой вид протеза, уточните в бюро, нужно ли новое направление от врача.", "where": "Бюро МСЭ; при новом направлении — лечащий врач", "prep": "ИПРА, что именно нужно изменить. Выписка или рекомендация протезиста, если есть.", "btn": "Узнать, как изменить ИПРА", "done": "Запрос зарегистрирован или дан ответ; изменённую ИПРА подтверждает только бюро. Новое изделие не считать исправлением ошибки.", "src": "R1 R2"}, {"id": "D05", "dir": "d", "t": "Получить заключение о том, какой протез нужен", "when": "Специалист/организация попросили обоснование либо нужна оценка конструкции", "text": "Если у вас попросили обоснование для ИПРА или протезист предложил заключение МТК, запишитесь на осмотр. Уточните, что взять и куда передать заключение. Оно помогает описать нужный протез, но само не меняет ИПРА.", "where": "Протезно-ортопедическая организация, которая проводит медико-техническую комиссию (МТК)", "prep": "ИПРА, выписка и прежний протез с документами, если есть. Спросите, что нужно именно для вашего случая.", "btn": "Уточнить запись на МТК", "done": "Пациент отмечает осмотр; наличие заключения подтверждается отдельно. Карточка не обязательна всем и не заменяет экспертизу изделия.", "src": "R2 R9 LOCAL"}, {"id": "D06", "dir": "d", "t": "Подать заявление на протез", "when": "Нужное изделие указано в ИПРА; заявление ещё не подано", "text": "Если нужный протез указан в ИПРА, подайте заявление в Социальный фонд России (СФР). Выберите: получить протез по направлению или купить его по электронному сертификату. Сохраните номер заявления.", "where": "Госуслуги, клиентская служба СФР или МФЦ", "prep": "При личной подаче — паспорт; представителю нужны документы о себе и полномочиях. Для сертификата — данные действующей карты «Мир» в официальной форме. Если ИПРА оформлена до 2016 года, подготовьте её.", "btn": "Открыть инструкцию СФР", "done": "Пациент отмечает подачу; это не подтверждает принятие заявления или выдачу. Не обещать возмещение новой самостоятельной покупки.", "src": "R3 R4 R9"}, {"id": "D07", "dir": "d", "t": "Проверить, что ответил СФР", "when": "Заявление подано либо направление или сертификат получены", "text": "Проверьте уведомления. Есть направление? Позвоните в указанную организацию. Есть сертификат? До заказа проверьте, подходит ли он на нужный протез, принимает ли его поставщик, хватит ли суммы и нужна ли доплата.", "where": "Госуслуги или СФР — статус; поставщик — заказ и условия оплаты", "prep": "Номер заявления и сведения из уведомления. Не отправляйте данные карты или коды из СМС в приложение.", "btn": "Проверить статус заявления", "done": "Ждём ответ СФР или подтверждение записи поставщиком; это разные статусы. Срок/сумму показывать только из подтверждённого источника.", "src": "R3 R4"}, {"id": "D08", "dir": "d", "t": "Получить письменное решение при отказе", "when": "Сообщил об отказе или не согласен с результатом", "text": "Попросите письменное решение и сохраните дату получения. Если не согласны с решением бюро МСЭ, его можно обжаловать в главное бюро в течение месяца со дня получения. Если не направила медорганизация или отказал СФР, порядок другой.", "where": "Организация, принявшая решение; при необходимости куратор поможет найти адресата", "prep": "Решение или заключение, дата получения, номер обращения.", "btn": "Уточнить, куда подать жалобу", "done": "ВК: запросить заключение; уточнить обжалование учредителю и в Росздравнадзор. Решение бюро: главное бюро. СФР: не переносить месячный срок МСЭ автоматически.", "src": "R1 R3"}, {"id": "P01", "dir": "p", "t": "Записаться к протезисту", "when": "Первый протез, новый вид изделия, возвращение спустя годы либо неясно, с чего начать", "text": "Расскажите, что вам важно делать с протезом и что сейчас мешает. Первичную консультацию можно обсудить, пока заживает рана или оформляются документы. Когда можно начать изготовление, специалист скажет после оценки.", "where": "Протезно-ортопедическая организация", "prep": "Выписка и ИПРА, если есть. При повторном обращении — прежний протез и его документы, если сохранились.", "btn": "Записаться на консультацию", "done": "Пациент отмечает запись. Готовность к изготовлению и примерке не следует из даты операции.", "src": "M2 LOCAL"}, {"id": "P02", "dir": "p", "t": "Подготовиться к примерке", "when": "Консультация состоялась и примерка назначена", "text": "Уточните время и что взять. На примерке сразу скажите, если давит, болит или неудобно. Если нужна помощь с дорогой или входом, предупредите заранее.", "where": "Организация, которая делает протез", "prep": "То, что попросили взять. Для протеза ноги могут попросить привычную обувь и чехлы.", "btn": "Подтвердить примерку", "done": "Пациент отмечает визит. Посадку и безопасность оценивает специалист.", "src": "LOCAL"}, {"id": "P03", "dir": "p", "t": "Проверить протез при выдаче", "when": "Изделие готово к выдаче", "text": "Попросите показать, как надевать, снимать и проверять протез. Уточните, сколько его носить вначале и куда обращаться с проблемой. Если изделие не соответствует согласованному, скажите об этом до подписания документов о выдаче.", "where": "Организация, которая выдаёт протез", "prep": "Что попросили принести. Заберите инструкцию, документы о выдаче и гарантийные контакты, если они предусмотрены.", "btn": "Получить протез и инструкцию", "done": "Получение, обучение и замечание к изделию — отдельные состояния. При споре не считать изделие принятым автоматически.", "src": "M2 M3 R10 LOCAL"}, {"id": "P04", "dir": "p", "t": "Записаться на обучение с протезом", "when": "Протез выдан, нужен навык или контроль посадки", "text": "Согласуйте обучение под ваши задачи: ходьба, пересаживание, бытовые действия или управление протезом руки. Уточните дату контроля и к кому обратиться, если протез стал сидеть или работать иначе.", "where": "Протезист и специалист по реабилитации", "prep": "Протез, инструкция и план обучения, если есть.", "btn": "Записаться на обучение", "done": "Пациент отмечает визит; допуск к новой нагрузке подтверждает специалист.", "src": "M2 M3 LOCAL"}, {"id": "P05", "dir": "p", "t": "Обратиться, если протез давит или натирает", "when": "Новая боль, натирание, изменение посадки", "text": "Если появилась боль, стойкое покраснение, волдырь или рана, снимите протез и свяжитесь с протезистом. Не меняйте гильзу самостоятельно. Если кожа повреждена, свяжитесь и с врачом. При ухудшении откройте «Связаться с врачом сегодня».", "where": "Протезист; если кожа повреждена или состояние ухудшается — также врач", "prep": "Протез, чехлы и короткое описание: где и когда натирает.", "btn": "Записаться на проверку посадки", "done": "Пациент сообщает об обращении. Не возобновлять пользование по отметке в приложении.", "src": "M2 M3"}, {"id": "P06", "dir": "p", "t": "Перестать пользоваться неисправным протезом", "when": "Поломка, люфт, неожиданная работа модуля, трещина или риск падения", "text": "Если протез треснул, шатается или модуль срабатывает неожиданно, не пользуйтесь им и не разбирайте. Позвоните в сервис из документов на изделие. Если документов нет, начните с организации, которая его выдала. При травме обратитесь за медпомощью.", "where": "Гарантийный сервис или организация, выдавшая протез", "prep": "Паспорт изделия, гарантийный талон или акт выдачи, если есть; что случилось.", "btn": "Связаться с сервисом", "done": "Запрос в сервис и подтверждение исправности — разные события. При угрозе жизни H01 выше P06.", "src": "M1 M3 R5 LOCAL"}, {"id": "P07", "dir": "p", "t": "Уточнить ремонт или досрочную замену", "when": "Сервис сообщил, что гарантия истекла, ремонт неясен или нужна досрочная замена ТСР, полученного через СФР", "text": "Если протез получили через СФР и гарантия закончилась или сервис не может решить вопрос, обратитесь в СФР. Спросите, как подать заявление и нужен ли осмотр изделия для экспертизы. Если покупали сами, начните с продавца. Не оплачивайте ремонт в расчёте на возмещение без уточнения условий.", "where": "СФР — для протеза по госпрограмме; продавец или изготовитель — для купленного самостоятельно", "prep": "Документы на изделие и ответ сервиса, если есть. Уточните, как представить протез на осмотр.", "btn": "Уточнить ремонт в СФР", "done": "Ждём СФР или сервис в зависимости от основания. МТЭ — экспертиза изделия; заключение МТК её не заменяет. Предусмотрены исключения из МТЭ; не автоматизировать решение.", "src": "R5 R6 R9"}, {"id": "P08", "dir": "p", "t": "Проверить, когда подать на плановую замену", "when": "Срок пользования истекает или пациент спрашивает о замене", "text": "Если протез получен через СФР, проверьте дату выдачи и срок пользования именно этим изделием. Заявление на плановую замену можно подать не раньше чем за 60 календарных дней до конца срока. Если протез сломался, не ждите этой даты: откройте карточку ремонта.", "where": "СФР; при изменении потребности — протезист и бюро МСЭ", "prep": "ИПРА и сведения о выдаче протеза, если сохранились.", "btn": "Уточнить дату замены", "done": "60 дней — окно подачи, не срок изготовления и не срок гарантии. Не вычислять дату без подтверждённых данных об изделии и выдаче.", "src": "R2 R3 R7 R9"}, {"id": "S01", "dir": "s", "t": "Попросить помощи у куратора", "when": "Всегда доступно; отдельная карточка для непредвиденной ситуации", "text": "Напишите, где вы остановились: запись, документы, протез или другая помощь. Не добавляйте паспорт, данные карты или коды из СМС. Если нужна срочная медпомощь, не ждите ответа в чате.", "where": "Куратор «Основы» через кнопку «Нужна помощь»", "prep": "Для первого сообщения документы не нужны.", "btn": "Написать куратору", "done": "Показывать «отправлено» только после приёма сервером. Время ответа — из подтверждённого графика.", "src": "M1 LOCAL"}, {"id": "S02", "dir": "s", "t": "Попросить помощи с дорогой или визитом", "when": "Нужен транспорт, сопровождение или доступный вход", "text": "Спросите, есть ли доступный вход и где удобнее высадиться. Если нужно сопровождение, напишите куратору. Возможность бесплатного проезда уточните в СФР по вашему направлению.", "where": "Место приёма или куратор; по льготному проезду — СФР", "prep": "Адрес и дата визита; направление, если есть.", "btn": "Обсудить сопровождение", "done": "Пациент отмечает, что поездка организована. Не обещать бесплатный проезд по умолчанию.", "src": "R3 LOCAL"}, {"id": "S03", "dir": "s", "t": "Найти, с кем поговорить", "when": "Пациент просит поговорить или отмечает, что ему тяжело", "text": "Если тяжело справляться с тревогой, настроением или сном, можно поговорить с врачом или психологом. Если не знаете, куда обратиться, попросите контакт у куратора. При непосредственной опасности звоните 112 или 103.", "where": "Лечащий врач, психолог или куратор", "prep": "Для первого запроса документы не нужны.", "btn": "Попросить контакт", "done": "Пациент сам решает, обращаться ли. При непосредственной опасности H01, без ожидания куратора.", "src": "M1 M2 LOCAL"}, {"id": "S04", "dir": "s", "t": "Подключить близкого человека", "when": "Человек хочет помощь близкого либо сам выступает в роли близкого", "text": "Договоритесь, чем близкий может помочь: звонками, поездкой, документами или дома. Если он подаёт заявление за вас, уточните, чем подтвердить его полномочия.", "where": "Пациент и близкий; по заявлению — принимающая организация", "prep": "Для бытовой помощи ничего не нужно. Для подачи заявления уточните комплект.", "btn": "Договориться о помощи", "done": "Помощь близкого не даёт ему автоматический доступ к медицинским данным.", "src": "R3 LOCAL"}, {"id": "S05", "dir": "s", "t": "Выбрать дело, к которому хочется вернуться", "when": "Цель — учёба, работа, быт, общение или активность", "text": "Выберите одну задачу: выйти из дома, приготовить еду, вернуться к учёбе или работе. Если неясно, с чего начать, обсудите её с куратором и специалистом по реабилитации.", "where": "Куратор и специалист по реабилитации", "prep": "Документы не нужны, чтобы обсудить цель.", "btn": "Выбрать ближайшую цель", "done": "Пациент отмечает свою цель. Новый уровень нагрузки — отдельное решение специалиста.", "src": "M2 LOCAL"}], "src": {"M1": {"t": "МЧС по Красноярскому краю: вызов скорой", "url": "https://24.mchs.gov.ru/rekomendacii-naseleniyu/kak-pravilno-vyzvat-skoruyu", "use": "112 и 103; экстренное действие вне чата."}, "M2": {"t": "NHS: восстановление после ампутации", "url": "https://www.nhsinform.scot/tests-and-treatments/surgical-procedures/amputation/recovering-from-an-amputation/", "use": "Общие принципы ухода, восстановления и обращения при ухудшении. Местный маршрут утверждает врач."}, "M3": {"t": "Leeds Teaching Hospitals NHS Trust: кожа при пользовании протезом", "url": "https://www.leedsth.nhs.uk/patients/resources/skin-management-and-general-care-advice-for-prosthetic-users/", "use": "Когда прервать использование и обратиться за оценкой."}, "R1": {"t": "Постановление Правительства РФ № 588: порядок МСЭ", "url": "https://www.consultant.ru/document/cons_doc_LAW_413991/", "use": "Разделы III, IV и VI: направление, решение, обжалование."}, "R2": {"t": "Приказ Минтруда № 466н от 18.09.2024: ИПРА", "url": "https://www.consultant.ru/document/cons_doc_LAW_497933/2804fdd9f53729a954811433ea22b2c44b050d55/", "use": "Приложение 1, пп. 3–9: консультация, полномочия МСЭ и основания изменения."}, "R3": {"t": "СФР: как подать заявление на обеспечение ТСР", "url": "https://sfr.gov.ru/grazhdanam/invalidam/tsr/kak_oformit_tsr", "use": "Каналы подачи, документы, способ обеспечения и результат. Включая ИПРА до 2016 года, если применимо."}, "R4": {"t": "Минтруд: электронный сертификат на ТСР", "url": "https://mintrud.gov.ru/elektronnyi_sertifikat/", "use": "Каталог, принимающий продавец и использование сертификата."}, "R5": {"t": "СФР: гарантийный ремонт и досрочная замена", "url": "https://sfr.gov.ru/branches/nizhnynovgorod/info/~2026/12/03/15927?info_category=1", "use": "Гарантийный контакт; СФР и МТЭ для соответствующего случая. Региональная страница не задаёт контакты для Красноярска."}, "R6": {"t": "СФР: ремонт и замена ТСР", "url": "https://sfr.gov.ru/grazhdanam/invalidam/tsr/Chasto_zadavaemie_voprosi/~10006", "use": "Применимость экспертизы уточняет СФР; нет обещания покрытия самостоятельных расходов."}, "R7": {"t": "Минтруд: сроки пользования ТСР, приказ № 438н", "url": "https://mintrud.gov.ru/docs/mintrud/orders/3158", "use": "Срок зависит от вида изделия; дату выдачи и срок подачи уточняют в СФР."}, "R9": {"t": "Постановление Правительства РФ № 240: правила обеспечения ТСР", "url": "https://sudact.ru/law/postanovlenie-pravitelstva-rf-ot-07042008-n-240/", "use": "Пункты 8 и 10: ремонт и плановая/досрочная замена. 60 календарных дней — окно подачи заявления на плановую замену, не обещание выдачи."}, "R10": {"t": "СФР: полученное ТСР не соответствует характеристикам", "url": "https://ktsr.sfr.gov.ru/ru-RU/life/default/view/7", "use": "Обращение по несоответствующему изделию; сверяйте комплект и фиксируйте замечания."}, "R8": {"t": "Отделение СФР по Красноярскому краю", "url": "https://sfr.gov.ru/branches/krasnoyarsk/", "use": "Единый контакт-центр 8 800 100-00-01."}, "LOCAL": {"t": "КИБ-ОРТО / «Основа»: локальное подтверждение", "url": "", "use": "Сервисные контакты, порядок МТК, ведение заявок, часы и срок ответа куратора. Не публиковать непроверенные адреса или обещания."}, "SPEC": {"t": "Исходный макет «Маршрут пациента Основы (1).html»", "url": "https://chatgpt.com/library?file_id=libfile_5a2a23b5d3b08191a4400ba581335c99", "use": "Изучен исходный макет: 11 первичных и 7 повторных этапов, материалы для руки и ноги. Решения от 07.12 заменяют сквозную нумерацию и жёсткие переходы. Это не проверка развёрнутого osnova-app-test_6."}}};
  /* ---------- Справочники ---------- */
  const DIRS = { h: 'Здоровье', d: 'Документы', p: 'Протез', s: 'Поддержка' };
  const DIR_INFO = { h: 'Осмотр после операции, ухудшение, боль, уход и восстановление', d: 'Направление на МСЭ, ИПРА, заключение МТК при необходимости и заявление в СФР', p: 'Консультация, примерка, выдача, обучение, проблемы с посадкой, ремонт и замена', s: 'Куратор, доступность визита, помощь близких и психологическая поддержка' };
  const ST = { todo: 'Не начато', doing: 'В процессе', done: 'Сделано', na: 'Не актуально' };
  const WHO = { patient: 'вы', doctor: 'врач', mse: 'бюро МСЭ', sfr: 'СФР', org: 'протезная организация', curator: 'куратор' };
  const SRC = { patient: 'пациент сообщил', doc: 'подтверждено документом', org: 'подтверждено организацией', spec: 'подтверждено специалистом' };
  const PHONE = '88002015504', PHONE_T = '8 800 201-55-04';
  const C = {}; DATA.cards.forEach(c => { C[c.id] = c; });
  /* Мета карточек: perItem — по каждому изделию; who — за кем ход после нажатия основной кнопки; act — что делает кнопка */
  const META = {
    H01: { act: 'tel' }, H02: { who: 'patient' }, H03: { who: 'doctor' }, H04: { who: 'doctor' }, H05: { who: 'doctor', practice: 1 }, H06: { who: 'patient' },
    D01: { who: 'doctor' }, D02: { who: 'mse' }, D03: { who: 'patient' }, D04: { who: 'mse' }, D05: { who: 'org' }, D06: { who: 'sfr', url: 'R3' }, D07: { who: 'sfr' }, D08: { who: 'patient' },
    P01: { item: 1, who: 'org', act: 'org' }, P02: { item: 1, who: 'org' }, P03: { item: 1, who: 'org' }, P04: { item: 1, who: 'org', practice: 1 }, P05: { item: 1, who: 'org' }, P06: { item: 1, who: 'org' }, P07: { item: 1, who: 'sfr' }, P08: { item: 1, who: 'sfr' },
    S01: { act: 'curator' }, S02: { who: 'curator' }, S03: { who: 'patient' }, S04: { who: 'patient' }, S05: { who: 'patient', practice: 1 }
  };
  const REASONS = [['post_op', 'после операции'], ['first', 'первый протез'], ['pain', 'неудобно или болит'], ['broken', 'протез сломался'], ['replace', 'плановая замена'], ['docs', 'документы'], ['support', 'нужна поддержка'], ['other', 'другое / не знаю']];
  const DONE_Q = [['checkup', 'послеоперационный осмотр'], ['booked', 'запись к протезисту'], ['mse_ref', 'направление на МСЭ'], ['ipra', 'ИПРА'], ['applied', 'заявление в СФР'], ['cert', 'направление или сертификат от СФР'], ['issued', 'выданный протез'], ['service', 'обращение в сервис']];
  const NOW_Q = [['wound', 'усилились боль, покраснение или отёк, выделения из раны, температура'], ['pain', 'боль или фантомные ощущения'], ['rub', 'протез давит или натирает'], ['broken', 'протез треснул, шатается, модуль срабатывает сам'], ['warranty', 'сервис сказал: гарантия закончилась или не может решить'], ['mtk', 'попросили обоснование или заключение МТК'], ['refusal', 'получили отказ или не согласны с решением'], ['travel', 'нужна помощь с дорогой или входом'], ['hard', 'тяжело: тревога, настроение, сон'], ['close', 'хочу подключить близкого'], ['goal', 'хочу вернуться к делу: учёба, работа, быт'], ['plan', 'хочу план восстановления'], ['care', 'нужна памятка по уходу за кожей и раной']];
  const ITEM_ST = [['', 'ещё не обращались'], ['consult', 'консультация была или записан'], ['fitting', 'назначена примерка'], ['ready', 'готов к выдаче'], ['issued', 'протез выдан']];
  /* Порядок по поводу обращения — после срочных карточек */
  const BY_REASON = {
    post_op: ['H02', 'D01', 'P01', 'H06', 'H05'], first: ['P01', 'D01', 'D02', 'D03', 'D04', 'D06', 'D07', 'P02', 'P03', 'P04'],
    pain: ['P05', 'H04'], broken: ['P06', 'P07'], replace: ['P08', 'D03', 'D04', 'D06', 'D07'],
    docs: ['D01', 'D02', 'D03', 'D04', 'D06', 'D07', 'D08', 'D05'], support: ['S01', 'S03', 'S02', 'S04', 'S05'], other: ['D03', 'D06', 'P01', 'D01', 'S01']
  };
  const ORDER = ['H03', 'P06', 'P05', 'H04', 'H02', 'D04', 'D06', 'D07', 'D02', 'D01', 'D03', 'P02', 'P03', 'P01', 'P04', 'P07', 'P08', 'D05', 'D08', 'H05', 'H06', 'S02', 'S03', 'S04', 'S05'];

  /* ---------- Состояние ---------- */
  function F() {
    if (!S.flow || typeof S.flow !== 'object') S.flow = {};
    const f = S.flow; f.q = f.q || {}; f.q.done = f.q.done || {}; f.q.now = f.q.now || []; f.q.items = f.q.items || []; f.st = f.st || {}; f.ev = f.ev || []; f.tasks = f.tasks || [];
    return f;
  }
  const Q = () => F().q;
  const itemName = it => (it.limb === 'arm' ? 'Протез руки' : it.limb === 'leg' ? 'Протез ноги' : 'Протез') + (it.side === 'R' ? ', справа' : it.side === 'L' ? ', слева' : '');
  function prefill() {
    const f = F(); if (f.v3) return; f.v3 = 1;
    const q = f.q;
    // конечности — только то, что человек указал в анкете приложения; без ноги по умолчанию
    if (!q.items.length) {
      const add = (limb, side, level) => q.items.push({ id: 'i' + (q.items.length + 1), limb, side, level: level || '', state: S.secondary ? 'issued' : '' });
      Object.entries(S.amp || {}).forEach(([k, v]) => { if (!v) return; const [side, l] = k.split('-'); add(l === 'arm' ? 'arm' : 'leg', side === 'R' ? 'R' : 'L', String(v)); });
      if (!q.items.length) add('', '', '');
    }
    const docs = S.docsDone || [];
    const yes = c => c ? 'да' : '';
    if (!q.reason) {
      const issues = (S.pros || []).flatMap(p => p.issues || []);
      q.reason = S.secondary ? (issues.includes('Протез неисправен') ? 'broken' : issues.some(x => /Натирает|свободной/.test(x)) ? 'pain' : issues.includes('Срок пользования истёк') ? 'replace' : 'other')
        : (S.opDate && (Date.now() - S.opDate) / 864e5 < 120 ? 'post_op' : 'first');
    }
    q.done.mse_ref = q.done.mse_ref || yes(docs.includes('msye-2'));
    q.done.ipra = q.done.ipra || yes(docs.includes('ipra-formed') || (S.secDocs || []).includes('ipra'));
    q.done.applied = q.done.applied || yes(docs.includes('ipra-2') || (S.secDocs || []).includes('apply'));
    q.done.cert = q.done.cert || yes(docs.includes('ipra-3') || docs.includes('ipra-referral'));
    if (S.secondary) q.done.issued = 'да';
    if (docs.includes('ipra-1') && !q.ipraMatch) q.ipraMatch = 'да';
    if ((S.pros || []).some(p => (p.issues || []).includes('Протез неисправен')) && !q.now.includes('broken')) q.now.push('broken');
  }
  const recentOp = () => Q().reason === 'post_op';
  const has = k => Q().now.includes(k);
  const dn = k => Q().done[k] === 'да';

  /* ---------- Когда показать (столбец «Когда показать» в Excel врача) ---------- */
  function shows(id, it) {
    const q = Q(), r = q.reason;
    switch (id) {
      case 'H01': return false; // только по кнопке срочной помощи — она всегда на экране
      case 'H02': return recentOp() && !dn('checkup');
      case 'H03': return has('wound');
      case 'H04': return has('pain');
      case 'H05': return has('plan');
      case 'H06': return has('care') || (recentOp() && !has('wound'));
      case 'D01': return !dn('ipra') && !dn('mse_ref') && ['post_op', 'first', 'docs', 'other'].includes(r);
      case 'D02': return dn('mse_ref') && !dn('ipra');
      case 'D03': return dn('ipra') && !q.ipraMatch && ['first', 'docs', 'replace', 'other', 'post_op'].includes(r);
      case 'D04': return dn('ipra') && (q.ipraMatch === 'нет' || q.ipraMatch === 'ошибка');
      case 'D05': return has('mtk');
      case 'D06': return dn('ipra') && q.ipraMatch === 'да' && !dn('applied') && ['first', 'docs', 'replace', 'other', 'post_op'].includes(r);
      case 'D07': return dn('applied') && !dn('issued');
      case 'D08': return has('refusal');
      case 'P01': return it.state === '' && !['broken', 'pain', 'support'].includes(r) && !(r === 'replace' && dn('issued'));
      case 'P02': return it.state === 'fitting';
      case 'P03': return it.state === 'ready';
      case 'P04': return it.state === 'issued' && ['first', 'post_op', 'other'].includes(r);
      case 'P05': return has('rub');
      case 'P06': return has('broken') || r === 'broken';
      case 'P07': return has('warranty');
      case 'P08': return r === 'replace';
      case 'S01': return r === 'support' || r === 'other';
      case 'S02': return has('travel');
      case 'S03': return has('hard');
      case 'S04': return has('close') || isCarer();
      case 'S05': return has('goal');
    }
    return false;
  }
  /* Изделие для карточек P: если изделий несколько, P05–P08 — для каждого выданного */
  function instances(all) {
    const out = [], items = Q().items;
    DATA.cards.forEach(c => {
      if (META[c.id].item) items.forEach(it => { if (all || shows(c.id, it)) out.push({ key: items.length > 1 ? c.id + '@' + it.id : c.id, c, it }); });
      else if (all || shows(c.id)) out.push({ key: c.id, c, it: null });
    });
    // одна общая лента: P05–P08 без дублей, если изделие не уточнено
    const seen = new Set(); return out.filter(x => { const k = x.key; if (seen.has(k)) return false; seen.add(k); return true; });
  }
  const get = key => F().st[key] || { st: 'todo' };
  const isOpen = x => ['todo', 'doing'].includes(get(x.key).st);
  const waiting = x => get(x.key).st === 'doing' && get(x.key).who && get(x.key).who !== 'patient';

  /* ---------- Главный экран: одно ближайшее действие + «Сейчас актуально» + «Ждём ответа» ---------- */
  function feed() {
    const list = instances().filter(isOpen), act = list.filter(x => !waiting(x));
    const rank = x => {
      const id = x.c.id, g = get(x.key), r = BY_REASON[Q().reason] || [];
      if (id === 'H03') return 0; if (id === 'P06') return 1;
      if (id === 'P03') return 12; if (id === 'P02') return 13; if (id === 'D04') return 15; // событие по изделию и несоответствие ИПРА — раньше общего порядка
      let n = 10;
      if (g.date && g.dateConf && g.date >= today()) n = 5 + (Date.parse(g.date) - Date.now()) / 864e8; // подтверждённое по времени
      else if (r.includes(id)) n = 20 + r.indexOf(id);
      else n = 60 + ORDER.indexOf(id);
      return n;
    };
    act.sort((a, b) => rank(a) - rank(b));
    return { main: act[0] || null, now: act.slice(1, 6), wait: list.filter(waiting) };
  }
  /* ---------- Отрисовка ---------- */
  const head = (eyebrow, title) => `<div class="sheet-head"><div style="flex:1"><div class="eyebrow">${eyebrow}</div><h2 id="sheetTitle" style="margin-top:8px">${title}</h2></div>
    <button class="icon-btn" data-close="1" aria-label="Закрыть">${svg(ic.close)}</button></div>`;
  function waitLine(g) {
    if (g.st !== 'doing' || !g.who || g.who === 'patient') return '';
    return `Ждём: ${WHO[g.who]}${g.date ? ' · ' + fd(g.date) + (g.dateConf ? ' (подтверждено)' : ' (не подтверждено)') : ''}`;
  }
  function row(x, opt) {
    const g = get(x.key), k = x.c.dir, w = waitLine(g);
    const sub = w || (g.st === 'doing' ? 'В процессе — ход за вами' : g.st === 'done' ? 'Сделано' + (g.conf ? ' · ' + SRC[g.src] : ' · пациент сообщил') : g.st === 'na' ? 'Не актуально' : '');
    return `<button type="button" class="fl-li ${g.st === 'done' ? 'ok' : g.st === 'na' ? 'na' : w ? 'wait' : g.st}" data-fl-card="${esc(x.key)}" style="--c:var(--fl-${k})">
      <span class="fl-num" aria-hidden="true">${g.st === 'done' ? svg(ic.check) : ''}</span>
      <span class="fl-li-b">${opt && opt.inDir ? (x.it && Q().items.length > 1 ? `<span class="fl-li-k">${esc(itemName(x.it))}</span>` : '') : `<span class="fl-li-k">${DIRS[k]}${x.it && Q().items.length > 1 ? ' · ' + esc(itemName(x.it)) : ''}</span>`}<b>${esc(x.c.t)}</b>
        ${sub ? `<span class="fl-li-s ${w ? 'fl-w' : ''}">${esc(sub)}</span>` : opt && opt.lead ? `<span class="fl-li-s">${esc(x.c.text.split('. ')[0])}.</span>` : ''}${curNote(x.key)}</span>
      <span class="fl-chev" aria-hidden="true">›</span></button>`;
  }
  function mainCard(x) {
    const g = get(x.key), k = x.c.dir;
    return `<section class="card fl-main" style="--c:var(--fl-${k})">
      <div class="fl-li-k">Главное сейчас · ${DIRS[k]}${x.it && Q().items.length > 1 ? ' · ' + esc(itemName(x.it)) : ''}</div>
      <h2>${esc(x.c.t)}</h2>
      <p>${esc(x.c.text)}</p>
      <div class="fl-kv"><span>Куда обратиться</span>${esc(x.c.where)}</div>
      <div class="fl-kv"><span>Что подготовить</span>${esc(x.c.prep)}</div>
      ${g.st === 'doing' ? '<p class="small" style="margin:8px 0 0;color:var(--fl-amb);font-weight:600">В процессе — ход за вами</p>' : ''}
      <div class="fl-btns">${mainBtn(x)}<button class="btn btn-ghost" data-fl-help="${esc(x.key)}">Нужна помощь</button></div>
      <button type="button" class="fl-inl" data-fl-card="${esc(x.key)}">Отметить статус и подробнее</button>
    </section>`;
  }
  function mainBtn(x) {
    const id = x.c.id, m = META[id];
    if (m.act === 'tel') return `<a class="btn btn-primary" href="tel:112">Позвонить 112</a><a class="btn btn-ghost" href="tel:103">103</a>`;
    if (m.url) return `<a class="btn btn-primary" href="${esc(DATA.src[m.url].url)}" target="_blank" rel="noopener" data-fl-go="${esc(x.key)}">${esc(x.c.btn)}</a>`;
    return `<button class="btn btn-primary" data-fl-go="${esc(x.key)}">${esc(x.c.btn)}</button>`;
  }
  const curNote = key => { const t = F().tasks.find(x => x.ref === key && x.open); return t ? `<span class="fl-cur">Куратор: ${esc(t.t)}${t.res ? ' · ' + esc(t.res) : ''}</span>` : ''; };

  window.renderRoute = renderRoute = function () {
    prefill();
    const { main, now, wait } = feed(), all = instances(), f = F();
    const unk = Q().items.some(it => !it.limb) ? 1 : 0;
    const section = k => {
      const list = all.filter(x => x.c.dir === k), others = instances(true).filter(x => x.c.dir === k && !list.some(y => y.key === x.key) && x.c.id !== 'H01');
      const uniqOthers = [...new Map(others.map(x => [x.c.id, x])).values()];
      return `<section class="card fl-dir" style="--c:var(--fl-${k})"><div class="fl-dir-h"><div><b>${DIRS[k]}</b><span class="small muted">${DIR_INFO[k]}</span></div></div>
        ${list.length ? `<div class="fl-list fl-plain">${list.map(x => row(x, { inDir: 1 })).join('')}</div>` : '<p class="small muted" style="margin:8px 0">Сейчас здесь для вас ничего нет.</p>'}
        ${uniqOthers.length ? `<details class="fl-det"><summary>Другие карточки · ${uniqOthers.length}</summary><div class="fl-list fl-plain">${uniqOthers.map(x => row(Object.assign({}, x, { key: x.c.id, it: null }), { lead: 1, inDir: 1 })).join('')}</div></details>` : ''}</section>`;
    };
    $('#scr-route').innerHTML = `
    <a class="fl-sos" href="tel:112" data-fl-sos="1"><b>Угроза жизни?</b> Звоните 112 или 103 — не ждите ответа куратора</a>
    <div class="fl-top"><div><div class="eyebrow">${isCarer() ? 'Маршрут близкого' : 'Ваш маршрут'}</div><h2 style="font-size:1.35rem;margin:4px 0 0">Ближайший шаг</h2></div>
      <button class="btn btn-ghost" data-fl-anketa="1">С чем вы обратились${unk ? ' <span class="fl-badge">!</span>' : ''}</button></div>
    ${main ? mainCard(main) : `<section class="card fl-main" style="--c:var(--fl-s)"><h2>Сейчас от вас ничего не нужно</h2><p>Если появились вопросы — напишите куратору или позвоните в службу: ${PHONE_T}.</p><div class="fl-btns"><button class="btn btn-primary" data-fl-cur="1">Написать куратору</button><a class="btn btn-ghost" href="tel:${PHONE}">${PHONE_T}</a></div></section>`}
    ${now.length ? `<div class="fl-h2">Сейчас актуально</div><div class="card fl-list">${now.map(x => row(x, { lead: 1 })).join('')}</div>` : ''}
    ${wait.length ? `<div class="fl-h2">Ждём ответа</div><div class="card fl-list">${wait.map(x => row(x)).join('')}</div>` : ''}
    <div class="fl-h2">Все карточки по направлениям</div>
    ${['h', 'd', 'p', 's'].map(section).join('')}
    ${S.secondary ? myProsthesisCard() : ''}
    ${f.ev.length ? `<button type="button" class="fl-link" data-fl-history="1">История · ${f.ev.length}</button>` : ''}
    ${documentGlossary()}`;
    bindProsCard($('#scr-route'));
  };

  /* ---------- Карточка ---------- */
  function openCard(key) {
    const x = instances(true).find(y => y.key === key) || instances(true).find(y => y.c.id === key.split('@')[0]); if (!x) return;
    const g = get(key), c = x.c, m = META[c.id];
    const srcs = String(c.src || '').split(/\s+/).filter(s => DATA.src[s] && DATA.src[s].url && !['SPEC', 'LOCAL'].includes(s));
    sheet(`${head(DIRS[c.dir] + (x.it && Q().items.length > 1 ? ' · ' + esc(itemName(x.it)) : ''), esc(c.t))}
      <p style="margin:0 0 12px">${esc(c.text)}</p>
      <div class="fl-kv"><span>Куда обратиться</span>${esc(c.where)}</div>
      <div class="fl-kv"><span>Что подготовить</span>${esc(c.prep)}</div>
      <div class="fl-btns">${mainBtn(x)}<button class="btn btn-ghost" data-fl-help="${esc(key)}">Нужна помощь</button></div>
      ${m.practice && F().planLevel ? '<button class="btn btn-ghost btn-block" style="margin-top:8px" data-go2="practice">Открыть «Практику» — согласованный план</button>' : ''}
      ${c.id === 'P01' || c.id === 'P06' ? '<button class="btn btn-ghost btn-block" style="margin-top:8px" data-go2="help">Протезные предприятия рядом</button>' : ''}
      ${c.id === 'S01' || c.id === 'H01' ? '' : `<div class="fl-box card"><b class="fl-bt">Ваша отметка</b>
        <div class="fl-seg" role="group" aria-label="Статус">${Object.entries(ST).map(([v, t]) => `<button type="button" data-fl-st="${v}" aria-pressed="${g.st === v}">${t}</button>`).join('')}</div>
        ${g.st === 'doing' ? `<label class="small fl-lab">За кем ход <select class="registration-input fl-sel" id="flWho">${Object.entries(WHO).map(([v, t]) => `<option value="${v}" ${(g.who || 'patient') === v ? 'selected' : ''}>${v === 'patient' ? 'за мной' : t}</option>`).join('')}</select></label>
        <div class="fl-form"><label class="small fl-lab">Дата визита или ответа <input type="date" class="registration-input fl-sel" id="flDate" value="${esc(g.date || '')}"></label><label class="small fl-chk"><input type="checkbox" id="flDateConf" ${g.dateConf ? 'checked' : ''}> дату подтвердили</label></div>` : ''}
        <p class="small muted" style="margin:8px 0 0">${g.st === 'todo' ? 'Отметку можно исправить в любой момент.' : (g.conf ? SRC[g.src] : 'Пациент сообщил') + (g.upd ? ' · ' + fd(g.upd) : '') + '. Отметку можно исправить.'}</p></div>`}
      ${srcs.length ? `<details class="fl-det"><summary>Источники</summary>${srcs.map(s => `<a class="small" style="display:block;margin:6px 0" href="${esc(DATA.src[s].url)}" target="_blank" rel="noopener">${esc(DATA.src[s].t)}</a>`).join('')}</details>` : ''}
      ${window.__flowCuratorView ? `<button class="btn btn-primary btn-block" style="margin-top:10px" data-fl-confirm="1">Подтвердить источником</button>` : ''}`);
    $('#sheetContent').dataset.flCard = key;
  }

  /* ---------- Анкета: два вопроса + поля уточнения ---------- */
  function openAnketa() {
    const q = Q(), yn = k => [['да', 'да'], ['нет', 'нет'], ['', 'не знаю']].map(([v, t]) => `<button type="button" class="fl-opt" data-fl-done="${k}" data-fl-v="${v}" aria-pressed="${(q.done[k] || '') === v}">${t}</button>`).join('');
    sheet(`${head('Анкета маршрута', 'С чем вы обратились?')}
      <p class="small muted" style="margin:0 0 6px">Выберите один основной повод. Остальное можно добавить позже.</p>
      <div class="fl-opts">${REASONS.map(([v, t]) => `<button type="button" class="fl-opt" data-fl-reason="${v}" aria-pressed="${q.reason === v}">${t}</button>`).join('')}</div>
      <div class="fl-qg">Что вы уже сделали?</div><p class="small muted" style="margin:0">«Не знаю» не считается «нет».</p>
      ${DONE_Q.map(([k, t]) => `<div class="fl-q"><div class="fl-ql"><b>${t}</b></div><div class="fl-opts">${yn(k)}</div></div>`).join('')}
      ${q.done.ipra === 'да' ? `<div class="fl-q"><div class="fl-ql"><b>Нужный протез указан в ИПРА?</b></div><div class="fl-opts">${[['да', 'да, указан'], ['нет', 'нет или параметры не совпали'], ['ошибка', 'в ИПРА ошибка'], ['', 'не знаю']].map(([v, t]) => `<button type="button" class="fl-opt" data-fl-ipra="${v}" aria-pressed="${(q.ipraMatch || '') === v}">${t}</button>`).join('')}</div></div>` : ''}
      <div class="fl-qg">Что сейчас беспокоит или нужно</div><p class="small muted" style="margin:0">Можно несколько.</p>
      <div class="fl-opts" style="margin-top:8px">${NOW_Q.map(([v, t]) => `<button type="button" class="fl-opt" data-fl-now="${v}" aria-pressed="${q.now.includes(v)}">${t}</button>`).join('')}</div>
      <div class="fl-qg">Конечность и изделие</div><p class="small muted" style="margin:0">Можно несколько. Для каждого изделия — своё состояние.</p>
      ${q.items.map((it, i) => `<div class="card fl-box"><b class="fl-bt">${esc(itemName(it))}</b>
        <div class="fl-opts">${[['leg', 'нога'], ['arm', 'рука'], ['', 'не знаю']].map(([v, t]) => `<button type="button" class="fl-opt" data-fl-it="${i}|limb|${v}" aria-pressed="${it.limb === v}">${t}</button>`).join('')}</div>
        <div class="fl-opts" style="margin-top:6px">${[['R', 'справа'], ['L', 'слева'], ['', 'не знаю']].map(([v, t]) => `<button type="button" class="fl-opt" data-fl-it="${i}|side|${v}" aria-pressed="${it.side === v}">${t}</button>`).join('')}</div>
        <div class="fl-opts" style="margin-top:6px">${ITEM_ST.map(([v, t]) => `<button type="button" class="fl-opt" data-fl-it="${i}|state|${v}" aria-pressed="${it.state === v}">${t}</button>`).join('')}</div>
        ${q.items.length > 1 ? `<button type="button" class="fl-inl" data-fl-itdel="${i}">Убрать это изделие</button>` : ''}</div>`).join('')}
      <button type="button" class="btn btn-ghost btn-block" data-fl-itadd="1">Добавить изделие</button>
      <button class="btn btn-primary btn-block" style="margin-top:14px;position:sticky;bottom:8px" data-fl-save="1">Готово</button>`);
    $('#sheetContent').dataset.flCard = '';
  }
  function openHistory() {
    sheet(`${head('Маршрут', 'История')}${F().ev.slice().reverse().map(e => `<div class="fl-ev"><b class="num">${fd(e.d)}</b><div>${esc(e.t)}</div></div>`).join('')}`);
  }

  /* ---------- «Нужна помощь»: «отправлено» — только после ответа сервера ---------- */
  async function needHelp(key) {
    const x = instances(true).find(y => y.key === key) || { c: C[key.split('@')[0]] };
    const API = window.OSNOVA_API;
    if (API && API.on() && API.token) {
      try {
        await API.post('/me/appeals', { channel: 'card', card: key, text: 'Нужна помощь: ' + x.c.t });
        F().tasks.push({ id: uid('t'), ref: key, t: 'получил ваш запрос «' + x.c.t + '»', open: 1, d: today() });
        log('Запрос куратору: ' + x.c.t); toast('Отправлено куратору'); return refresh();
      } catch (e) { /* ниже — запасной контакт */ }
    }
    sheet(`${head('Нужна помощь', esc(x.c.t))}<p><b>Сообщение не отправлено</b> — сейчас нет связи с сервером службы.</p>
      <p>Позвоните в службу «Основа»: <a href="tel:${PHONE}"><b>${PHONE_T}</b></a>. Назовите карточку: «${esc(x.c.t)}».</p>
      <p class="small muted">При угрозе жизни звоните 112 или 103, не ждите ответа.</p>
      <a class="btn btn-primary btn-block" href="tel:${PHONE}">Позвонить ${PHONE_T}</a>`);
  }

  /* ---------- Обработка ---------- */
  const log = t => F().ev.push({ d: today(), t });
  const refresh = () => { if (S.tab === 'route') renderRoute(); renderAside(); const k = $('#sheetContent').dataset.flCard; if (k && !$('#sheet').hidden) { const sc = $('#sheet').scrollTop; openCard(k); $('#sheet').scrollTop = sc; } };
  const setSt = (key, patch) => { F().st[key] = Object.assign({}, get(key), patch, { upd: today() }); };
  const keepAnketa = () => { const a = $('#sheet').scrollTop, b = $('#sheetContent').scrollTop; openAnketa(); $('#sheet').scrollTop = a; $('#sheetContent').scrollTop = b; };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-fl-card],[data-fl-anketa],[data-fl-go],[data-fl-help],[data-fl-st],[data-fl-cur],[data-fl-history],[data-fl-reason],[data-fl-done],[data-fl-ipra],[data-fl-now],[data-fl-it],[data-fl-itadd],[data-fl-itdel],[data-fl-save],[data-fl-confirm],[data-fl-sos]');
    if (!t) return;
    const d = t.dataset, key = $('#sheetContent').dataset.flCard;
    if (d.flSos) { e.preventDefault(); return openCard('H01'); }
    if (d.flCard !== undefined && t.hasAttribute('data-fl-card')) return openCard(d.flCard);
    if (d.flAnketa) return openAnketa();
    if (d.flHistory) return openHistory();
    if (d.flCur) return openCurator();
    if (d.flHelp) return needHelp(d.flHelp);
    if (d.flGo) { const k = d.flGo, id = k.split('@')[0], m = META[id];
      if (m.act === 'curator') return openCurator();
      if (get(k).st === 'todo') { setSt(k, { st: 'doing', who: m.who || 'patient', src: 'patient' }); log('В процессе: ' + C[id].t); }
      if (!m.url) toast('Отмечено: в процессе. Укажите, за кем ход и дату, если её назначили'); refresh(); if (!m.url) openCard(k); return; }
    if (d.flSt && key) { const was = get(key).st; setSt(key, { st: d.flSt, src: window.__flowCuratorView ? 'spec' : 'patient', conf: window.__flowCuratorView ? 1 : 0, who: d.flSt === 'doing' ? (get(key).who || 'patient') : get(key).who });
      if (was !== d.flSt) log(ST[d.flSt] + ': ' + C[key.split('@')[0]].t); return refresh(); }
    if (d.flConfirm && key) { setSt(key, { conf: 1, src: 'spec' }); if (/^P03/.test(key) && get(key).st === 'done') S.stageDone.add(10); log('Подтверждено специалистом: ' + C[key.split('@')[0]].t); toast('Подтверждено'); return refresh(); }
    const q = Q();
    if (d.flReason) { q.reason = d.flReason; return keepAnketa(); }
    if (d.flDone) { q.done[d.flDone] = d.flV; if (d.flDone === 'ipra' && d.flV !== 'да') q.ipraMatch = ''; return keepAnketa(); }
    if (d.flIpra !== undefined && t.hasAttribute('data-fl-ipra')) { q.ipraMatch = d.flIpra; return keepAnketa(); }
    if (d.flNow) { const i = q.now.indexOf(d.flNow); i > -1 ? q.now.splice(i, 1) : q.now.push(d.flNow); return keepAnketa(); }
    if (d.flIt) { const [i, f, v] = d.flIt.split('|'); q.items[+i][f] = v; return keepAnketa(); }
    if (d.flItadd) { q.items.push({ id: uid('i'), limb: '', side: '', level: '', state: '' }); return keepAnketa(); }
    if (d.flItdel) { q.items.splice(+d.flItdel, 1); return keepAnketa(); }
    if (d.flSave) { log('Обновлена анкета маршрута'); closeSheet(); toast('Маршрут обновлён'); return refresh(); }
  });
  document.addEventListener('change', e => {
    const t = e.target, key = $('#sheetContent') && $('#sheetContent').dataset.flCard; if (!key) return;
    if (t.id === 'flWho') { setSt(key, { who: t.value }); refresh(); }
    if (t.id === 'flDate') { setSt(key, { date: t.value }); refresh(); }
    if (t.id === 'flDateConf') { setSt(key, { dateConf: t.checked ? 1 : 0 }); refresh(); }
  });

  /* ---------- «Практика»: только согласованный план; нагрузку не открывает отметка пациента ---------- */
  const _currentStage = window.currentStage;
  window.currentStage = currentStage = function () { return S.secondary ? _currentStage() : Math.min(F().planLevel || 1, STAGES.length); };
  /* Без баллов и наград */
  window.checkAchievements = checkAchievements = function () {};

  /* ---------- Кабинет службы ---------- */
  const _openPatientCard = window.openPatientCard;
  window.openPatientCard = openPatientCard = function () {
    _openPatientCard();
    const host = $('#sheetContent'); if (!host || !S.flow) return;
    prefill();
    const { main, now, wait } = feed(), marked = Object.entries(F().st).filter(([, v]) => v.st !== 'todo');
    host.insertAdjacentHTML('beforeend', `<div class="card"><div class="eyebrow">Маршрут — карточки</div>
      <p class="small" style="margin:6px 0"><b>Главное:</b> ${main ? esc(main.c.t) : 'действий нет'}${now.length ? ' · далее: ' + now.map(x => esc(x.c.t)).join(' · ') : ''}</p>
      ${wait.length ? `<p class="small muted" style="margin:0 0 6px">Ждём: ${wait.map(x => esc(x.c.t) + ' — ' + WHO[get(x.key).who]).join(' · ')}</p>` : ''}
      ${marked.map(([k, v]) => `<div class="fl-cond"><span>${esc(C[k.split('@')[0]].t)} · ${ST[v.st]}${v.conf ? ' · подтверждено' : ' · со слов пациента'}</span>${v.conf ? '' : `<button class="btn btn-ghost" data-fl-cc="${esc(k)}">Подтвердить</button>`}</div>`).join('') || '<p class="small muted">Отметок пока нет.</p>'}
      <label class="small fl-lab" style="margin-top:10px">Согласованный план «Практики» (уровень нагрузки) <select class="registration-input fl-sel" id="flPlan">${[0, 1, 2, 3, 4, 5].map(n => `<option value="${n}" ${(F().planLevel || 0) === n ? 'selected' : ''}>${n ? 'уровень ' + n + ' — ' + esc(STAGES[n - 1].title) : 'не согласован'}</option>`).join('')}</select></label>
      <p class="small muted" style="margin:4px 0 0">Нагрузку в «Практике» открывает только специалист.</p></div>`);
    $$('[data-fl-cc]', host).forEach(b => b.addEventListener('click', () => { const k = b.dataset.flCc; setSt(k, { conf: 1, src: 'spec' }); if (/^P03/.test(k) && get(k).st === 'done') S.stageDone.add(10);
      const API = window.OSNOVA_API; if (API && API.on() && API.staff && window.__flowPid) API.post(`/curator/patients/${encodeURIComponent(window.__flowPid)}/route`, { card: k, confirmed: true }, true).catch(() => {});
      b.replaceWith(Object.assign(document.createElement('b'), { className: 'small fl-v-yes', textContent: 'подтверждено' })); }));
    const sel = $('#flPlan'); if (sel) sel.addEventListener('change', () => { F().planLevel = +sel.value || 0; toast('План «Практики» сохранён'); });
  };

  /* ---------- Проверки из Excel врача (консоль: osnovaFlowSelfTest()) ---------- */
  window.osnovaFlow = { feed, instances, shows, prefill, openCard, openAnketa, C };
  window.osnovaFlowSelfTest = function () {
    const keep = JSON.stringify(S.flow || {}), res = [];
    const run = (name, q, check) => { S.flow = { v3: 1, q: Object.assign({ done: {}, now: [], items: [{ id: 'i1', limb: 'leg', side: 'R', state: '' }] }, q), st: {}, ev: [], tasks: [] };
      const fd_ = feed(), ids = [fd_.main && fd_.main.c.id, ...fd_.now.map(x => x.c.id)].filter(Boolean), all = instances().map(x => x.key); let ok = false; try { ok = check(fd_, ids, all); } catch (e) { ok = false; } res.push([name, ok, ids.join(' ')]); };
    try {
      run('После выписки, ИПРА нет → H02, D01, P01', { reason: 'post_op' }, (f, ids) => ids[0] === 'H02' && ids.includes('D01') && ids.includes('P01'));
      run('Модуль ненадёжный → P06, без МТК/МСЭ/замены', { reason: 'broken', done: { issued: 'да' }, items: [{ id: 'i1', limb: 'leg', state: 'issued' }] }, (f, ids) => ids[0] === 'P06' && !ids.some(i => ['D05', 'D01', 'P08'].includes(i)));
      run('… сервис не решил → P07', { reason: 'broken', now: ['warranty'], done: { issued: 'да' }, items: [{ id: 'i1', limb: 'leg', state: 'issued' }] }, (f, ids) => ids[0] === 'P06' && ids.includes('P07'));
      run('ИПРА есть, изделия нет → D04, без D06', { reason: 'first', done: { ipra: 'да' }, ipraMatch: 'нет' }, (f, ids) => ids[0] === 'D04' && !ids.includes('D06'));
      run('Рана ухудшается, ждёт примерку → H03 выше P02', { reason: 'first', now: ['wound'], items: [{ id: 'i1', limb: 'leg', state: 'fitting' }] }, (f, ids) => ids[0] === 'H03' && ids.includes('P02'));
      run('Нога — примерка, рука — консультация', { reason: 'first', items: [{ id: 'i1', limb: 'leg', state: 'fitting' }, { id: 'i2', limb: 'arm', state: '' }] }, (f, ids, all) => all.includes('P02@i1') && all.includes('P01@i2') && !all.includes('P01@i1'));
      run('Заявление подано → D07', { reason: 'docs', done: { ipra: 'да', applied: 'да' }, ipraMatch: 'да' }, (f, ids) => ids.includes('D07') && !ids.includes('D06'));
      run('Позднее обращение с ИПРА → D03, P01, без послеоперационных', { reason: 'other', done: { ipra: 'да' } }, (f, ids, all) => ids[0] === 'D03' && all.includes('P01') && !all.some(k => /^H0[26]/.test(k)));
      run('Опечатка в ИПРА → D04', { reason: 'docs', done: { ipra: 'да' }, ipraMatch: 'ошибка' }, (f, ids) => ids.includes('D04'));
      run('Срок подходит, протез исправен → P08', { reason: 'replace', done: { issued: 'да' }, items: [{ id: 'i1', limb: 'leg', state: 'issued' }] }, (f, ids) => ids[0] === 'P08');
      run('Изделие отличается → P03', { reason: 'first', items: [{ id: 'i1', limb: 'leg', state: 'ready' }] }, (f, ids) => ids[0] === 'P03');
      run('Помощь с визитом → S02', { reason: 'support', now: ['travel'] }, (f, ids) => ids.includes('S02'));
      run('Нет «Этап N из M»', {}, () => !/Этап \d+ из/.test(document.querySelector('#scr-route').textContent));
    } finally { S.flow = JSON.parse(keep); }
    console.table(res.map(([t, ok, ids]) => ({ сценарий: t, результат: ok ? 'проходит' : 'НЕ проходит', карточки: ids })));
    return res;
  };
})();
