/* ============================================================
   «Основа» — карточки маршрута (route-flow.js), версия по документу врача
   «Основа — карточки маршрута v1.0» и таблице «карточки для разработки v1.0» (07.12.2026).
   Подключается ПОСЛЕ основного скрипта index.html и ДО app-live.js.

   - 27 карточек H01–H06, D01–D08, P01–P08, S01–S05 в 4 направлениях. Тексты, «Куда обратиться»,
     «Что подготовить», кнопки и источники — дословно из таблицы врача (DATA ниже).
   - Анкета: «С чем вы обратились?» (один повод), «Что вы уже сделали?» («не знаю» ≠ «нет»),
     что беспокоит сейчас, конечность и изделие (несколько, без ноги по умолчанию).
   - Главный экран: одно ближайшее действие → «Сейчас актуально» (3–5) → «Ждём ответа».
     Порядок: H03, P06 (H01 — по кнопке «Экстренная помощь», она всегда на экране), затем подтверждённое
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
  .fl-top{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;margin:4px 2px 10px;flex-wrap:wrap}.fl-top .btn{min-height:42px;font-size:.88rem}
  .fl-main{border-top:5px solid var(--c);padding:18px}.fl-main h2{font-size:1.3rem;margin:6px 0 8px;line-height:1.2}.fl-main>p{margin:0 0 10px;font-size:.98rem;line-height:1.5}
  .fl-kv{padding:8px 0;border-top:1px solid var(--line);font-size:.93rem;line-height:1.45}.fl-kv>span{display:block;font-size:.76rem;font-weight:700;color:var(--slate);text-transform:uppercase;letter-spacing:.03em;margin-bottom:2px}
  .fl-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.fl-btns .btn{flex:1 1 140px;min-height:46px;font-size:.92rem;padding:6px 12px;line-height:1.2;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}
  .fl-w{color:var(--fl-amb)!important;font-weight:600}.fl-lab{display:flex;flex-direction:column;gap:4px;margin-top:10px}
  .fl-main .fl-inl{margin-top:10px;display:inline-block}
  .fl-sos{display:flex;align-items:stretch;gap:0;background:#fdecea;border:1px solid rgba(193,63,39,.45);border-radius:14px;margin:0 0 12px;overflow:hidden}
  .fl-sos a{flex:1;color:var(--fl-warn);padding:10px 14px;font-size:.9rem;text-decoration:none}.fl-sos a b{margin-right:4px}
  .fl-sos-i{border:0;border-left:1px solid rgba(193,63,39,.3);background:transparent;color:var(--fl-warn);font:inherit;font-weight:700;min-width:48px;cursor:pointer}
  .cx-h{font-size:1.15rem;margin:6px 0 6px}
  .cx-tools{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px}
  .cx-tools .btn{flex:1 1 140px;min-height:44px}
  .cx-g{margin:12px 0 4px}
  .cx-gh{font-weight:700;margin:0 0 6px}
  .cx-gh span{font-weight:500;color:var(--slate)}
  .cx-row{display:flex;gap:12px;align-items:flex-start;padding:12px 4px;border-top:1px solid var(--line);cursor:pointer}
  .vid-row{padding:12px 0;border-top:1px solid var(--line)}.vid-row-h{display:flex;flex-direction:column;gap:2px;margin:0 0 8px}
  .vid-row-f{display:flex;gap:8px;flex-wrap:wrap}.vid-row-f .vid-in{flex:1 1 200px;min-width:0;min-height:44px}.vid-row-f .btn{min-height:44px}
  .vid-msg{margin:6px 0 0;color:#1f6a3c}.vid-msg.cx-err{color:#B3123A}
  .vid-on{color:var(--green,#1f8a4c);font-weight:700}.vid-q{width:100%;margin:0 0 10px}
  .cx-cb{flex:none;width:24px;height:24px;margin:2px 0 0;accent-color:#2F5BEA}
  .cx-tx{display:flex;flex-direction:column;gap:2px;min-width:0}
  .cx-tx b{font-size:1rem;line-height:1.3}
  .cx-d{font-size:.9rem;color:var(--slate)}
  .cx-more summary{cursor:pointer;color:#2F5BEA;font-weight:600;font-size:.9rem;margin-top:4px}
  .cx-more p,.cx-more ol{font-size:.92rem;line-height:1.45;margin:6px 0 0}
  .cx-more ol{padding-left:20px}
  .cx-warn{color:#9A5B00}
  .cx-save{margin-top:14px;min-height:52px}
  .cx-done{margin:10px 0 0;padding:10px 12px;border-radius:14px;background:#E6F8F1;color:#0B5E47;font-weight:600}
  .cx-done.cx-err{background:#FDE8EC;color:#B3123A}
  .cx-last{color:#0B5E47;font-weight:600;margin:0 0 8px}
  html[data-contrast="high"] .cx-done{background:#000;color:#FFE100;border:2px solid #FFE100}
  .fl-apptsave{margin-top:14px;min-height:52px}
  .fl-err{color:#B3123A;font-weight:600;margin:8px 0 0}
  .fl-saved{display:flex;flex-direction:column;gap:3px;margin-top:12px;padding:12px 14px;border-radius:16px;background:#E6F8F1;color:#0B5E47;font-size:.95rem;line-height:1.4}
  .fl-saved b{font-size:1rem}
  html[data-contrast="high"] .fl-saved{background:#000;color:#FFE100;border:2px solid #FFE100}
  .fl-sos-pre{position:fixed;left:50%;transform:translateX(-50%);top:8px;z-index:9999;background:#c13f27;color:#fff;font-weight:700;font-size:14px;padding:8px 14px;border-radius:99px;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.2);white-space:nowrap}
  .fl-sos-pre[hidden]{display:none}
  .fl-ask{display:flex;flex-direction:column;gap:4px;width:100%;text-align:left;border:2px dashed var(--fl-d);background:rgba(62,84,196,.06);font:inherit;color:inherit;cursor:pointer}
  .fl-ok{color:var(--fl-ok)!important;font-weight:600}.fl-nw{white-space:nowrap}
  .fl-sub{font-size:.76rem;color:var(--slate);font-weight:600;margin:8px 0 2px}
  .fl-sticky{position:sticky;bottom:0;padding:12px 0 6px;margin-top:14px;background:linear-gradient(to top,var(--surface,#fff) 70%,transparent)}
  #scr-route :is(h2,b),#sheetContent :is(h2,b){hyphens:manual;-webkit-hyphens:manual}
  /* путь (игровая карта шагов) — только раскладка, цвета из темы */
  .pg-prog{margin:10px 0 0}.pg-prog-t{font-size:.86rem;color:var(--slate)}.pg-prog-t b{color:var(--ink)}
  .pg-bar{height:10px;border-radius:99px;background:var(--line);overflow:hidden;margin-top:6px}.pg-bar i{display:block;height:100%;border-radius:inherit;background:var(--grad)}
  .pg-dirs{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:8px}.pg-dir{font-size:.78rem;color:var(--slate);display:inline-flex;align-items:center;gap:5px}.pg-dir i{width:8px;height:8px;border-radius:50%;background:var(--c)}
  .pg-path{position:relative;padding:4px 0 4px 0;margin:6px 0 18px}
  .pg-path::before{content:"";position:absolute;left:21px;top:8px;bottom:8px;width:3px;border-radius:3px;background:var(--line)}
  .pg-node{position:relative;display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:none;border:0;padding:8px 4px 8px 6px;font:inherit;color:inherit;cursor:pointer;min-height:48px}
  .pg-dot{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;border:3px solid var(--c,var(--slate));background:var(--surface,#fff);font-weight:800;font-size:.85rem;position:relative;z-index:1}
  .pg-node.is-done .pg-dot{background:var(--c);color:#fff}.pg-node.is-done b{opacity:.7}
  .pg-node.is-wait .pg-dot{border-style:dashed}
  .pg-node.is-cur{cursor:default;padding-bottom:4px}.pg-node.is-cur .pg-dot{width:36px;height:36px;margin-left:-2px;border:0;background:var(--grad);color:#fff;font-size:1rem}
  .pg-here{font-size:.78rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;padding:4px 10px;border-radius:99px;background:var(--grad);color:#fff}
  .pg-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.pg-tx b{font-size:.95rem;line-height:1.3}
  .pg-k{font-size:.74rem;font-weight:700;color:var(--c)}.pg-s{font-size:.82rem;color:var(--slate)}
  .pg-path .fl-main{position:relative;z-index:1;margin:4px 0 10px 0}
  .pg-lbl{position:relative;z-index:1;margin:6px 0 0 48px;font-size:.76rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--slate)}
  .pg-more{position:relative;z-index:1;margin:4px 0 4px 48px;font-size:.82rem;color:var(--slate)}
  .pg-foot{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center}
  .sr-only{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
  @media(max-width:480px){.fl-seg{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
  html[data-scale="1.5"] .fl-seg,html[data-scale="1.75"] .fl-seg{grid-template-columns:repeat(2,minmax(0,1fr))!important}
  html[data-scale="1.5"] .fl-btns .btn,html[data-scale="1.75"] .fl-btns .btn{flex-basis:100%}
  html[data-scale="1.5"] .fl-sel,html[data-scale="1.75"] .fl-sel{font-size:1rem}
  html[data-contrast="high"]{--fl-h:#5eead4;--fl-d:#a5b4fc;--fl-p:#fdba74;--fl-s:#f9a8d4;--fl-amb:#FFE100;--fl-ok:#86efac;--fl-warn:#ff8a80}
  html[data-contrast="high"] .fl-seg button[aria-pressed=true],html[data-contrast="high"] .fl-opt[aria-pressed=true]{background:#FFE100!important;color:#000!important;border-color:#FFE100!important}
  html[data-contrast="high"] .fl-sos{background:#000;border:2px solid #ff8a80}html[data-contrast="high"] .fl-sos a,html[data-contrast="high"] .fl-sos-i{color:#fff}
  html[data-contrast="high"] .fl-ask{background:#000;border-color:#FFE100}
  @media(max-width:600px){#a11yFab .fab-sub{display:none}}
  .fl-appts{padding:12px 14px;border-left:5px solid var(--fl-ok)}
  .fl-due,.fl-up{display:flex;flex-direction:column;gap:2px;width:100%;text-align:left;background:none;border:0;padding:8px 0;font:inherit;color:inherit;cursor:pointer}
  .fl-due b{color:var(--fl-ok);font-size:1rem}.fl-up{flex-direction:row;gap:10px;border-top:1px solid var(--line)}.fl-up b{flex:none;min-width:92px}
  #flAppt .fl-form{display:grid;grid-template-columns:1fr 1fr;gap:8px}@media(max-width:360px){#flAppt .fl-form{grid-template-columns:1fr}}
  html[data-scale="1.5"] #flAppt .fl-form,html[data-scale="1.75"] #flAppt .fl-form{grid-template-columns:1fr}
  /* крупный шрифт: пункты бокового меню и подпись логотипа переносятся, а не обрезаются */
  html[data-scale] .snav span{white-space:normal;overflow-wrap:normal;hyphens:none;line-height:1.15;text-align:left}
  html[data-scale="1.5"] .snav span,html[data-scale="1.75"] .snav span{font-size:.86em}
  html[data-scale] .brand,html[data-scale] .brand-sub{overflow:visible;white-space:normal}
  /* крупные кнопки: все нажимаемые элементы маршрута не меньше выбранного размера */
  html[data-targets="large"] :is(#scr-route,#sheet,#scr-practice,#scr-docs,#scr-help,#scr-me,#aside) :is(.btn,.fl-opt,.fl-seg button,.fl-li,.fl-inl,.fl-kbn,.fl-link,.fl-art,.chip,.fl-due,.fl-up,.doc){min-height:var(--tap)}
  html[data-targets="large"] .fl-inl,html[data-targets="large"] .fl-kbn{display:inline-flex;align-items:center}
  .fl-age{margin:0 0 12px;padding:10px 12px;border-radius:12px;background:rgba(90,107,224,.09);font-size:.9rem;line-height:1.4}
  .fl-age b{display:block;font-size:.78rem;text-transform:uppercase;letter-spacing:.04em;color:var(--fl-d);margin-bottom:2px}
  html[data-contrast="high"] .fl-age{background:#000;border:1px solid #FFE100}
  .fl-kb{margin-top:14px}.fl-kb-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:0 0 8px}
  .fl-art{display:flex;gap:12px;align-items:center;width:100%;text-align:left;background:var(--surface,#fff);border:1px solid var(--line);border-radius:16px;padding:8px;margin:0 0 8px;font:inherit;color:inherit;cursor:pointer}
  .fl-art img{width:96px;height:64px;object-fit:cover;border-radius:11px;flex:none;background:#eef0f7}
  .fl-art b{display:block;font-size:.92rem;line-height:1.3}.fl-art span.small{display:block;margin-top:3px}
  .fl-art:focus-visible{outline:3px solid var(--blue);outline-offset:2px}
  .fl-kbn{display:inline-flex;align-items:center;gap:6px;margin-top:10px;font-size:.84rem;color:var(--fl-d);font-weight:600;background:none;border:0;padding:6px 0;cursor:pointer;font-family:inherit}
  .fl-kbn img{width:34px;height:24px;object-fit:cover;border-radius:6px}
  html[data-contrast="high"] .fl-art{background:#000;border-color:#FFE100}
  @media(max-width:360px){.fl-art img{width:72px;height:50px}}
  #curTabbar{grid-template-columns:repeat(6,minmax(0,1fr))!important}#curTabbar .tab span{font-size:.62rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
  @media(max-width:899px){.fl-sos-pre{top:auto;bottom:calc(104px + env(safe-area-inset-bottom));left:auto;right:12px;transform:none;font-size:13px;padding:7px 12px}}
  @media(min-width:900px){.fl-sos-pre{top:auto;bottom:16px;left:16px;transform:none}}
  html[data-scale] .community-head-side{flex-wrap:wrap;min-width:0;max-width:100%}html[data-scale] .community-head-side>*{min-width:0;max-width:100%;white-space:normal}
  html[data-scale] #scr-help{overflow-x:clip}
  /* дополнения из прототипа «параллельный маршрут» */
  .fl-after{color:var(--fl-d);font-size:.8rem;font-weight:600;margin-top:2px}
  .fl-happened{border-top:0;padding-top:0;margin-bottom:6px}
  .fl-way{padding:8px 0;border-top:1px solid var(--line);font-size:.92rem;line-height:1.45}.fl-way:first-of-type{border-top:0}.fl-way.on{border-left:4px solid var(--fl-d);padding-left:10px}
  .fl-mk{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px solid var(--line)}.fl-mk:first-of-type{border-top:0}.fl-mk>span:first-child{display:flex;flex-direction:column;gap:1px;min-width:0}.fl-mk b{font-size:.92rem}
  .fl-mkf{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}.fl-mkf .fl-sel{width:100%}
  @media(max-width:380px){.fl-mkf{grid-template-columns:1fr}}
  html[data-scale="1.5"] .fl-mkf,html[data-scale="1.75"] .fl-mkf{grid-template-columns:1fr}
  .fl-pos{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,170px);gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}.fl-pos:first-of-type{border-top:0}.fl-pos .fl-sel{width:100%}
  html[data-scale="1.5"] .fl-pos,html[data-scale="1.75"] .fl-pos{grid-template-columns:1fr}
  .fl-who-box .fl-btns .btn{flex-basis:100%}
  .fl-task{display:flex;flex-direction:column;gap:4px;padding:10px 0;border-top:1px solid var(--line)}.fl-task b{font-size:.95rem;line-height:1.3}
  .fl-alert p{margin:4px 0 6px}
  /* шаги не блокируют друг друга: вместо замка — обычная стрелка и пометка «обычно после…» */
  .pg-node.is-next .fl-chev{font-size:1.5rem!important;background:none!important;width:auto!important;height:auto!important;display:inline}.pg-node.is-next .fl-chev::after{content:none!important}
`;
  document.head.appendChild(st);
  /* Данные врача: лист «Карточки» и «Источники» — без правок */
  const DATA = {"cards": [{"id": "H01", "dir": "h", "t": "Вызвать скорую", "when": "Пользователь открыл срочную помощь или сообщил о признаке непосредственной угрозы", "text": "Сильное кровотечение, трудно дышать, человек потерял сознание или есть другая угроза жизни? Звоните 112 или 103. Не ждите ответа куратора.", "where": "Скорая помощь: 112 или 103", "prep": "Ничего. Не откладывайте звонок ради документов.", "btn": "Позвонить 112", "done": "Не отмечается как задача; 112 и 103 доступны без входа. Если связь в приложении недоступна, набрать номер на телефоне.", "src": "M1"}, {"id": "H02", "dir": "h", "t": "Уточнить дату осмотра после выписки", "when": "Недавняя операция; осмотр не назначен или дата неизвестна", "text": "Посмотрите, когда и куда прийти на осмотр. Если в выписке нет даты, позвоните в отделение, где вас оперировали, или в свою поликлинику.", "where": "Отделение, где вас оперировали, или хирург поликлиники", "prep": "Выписка и список лекарств, если есть.", "btn": "Уточнить дату осмотра", "done": "Пациент отмечает запись; место и дату указывают, если они подтверждены. Допуск к нагрузке отдельно.", "src": "M2"}, {"id": "H03", "dir": "h", "t": "Связаться с врачом сегодня", "when": "Нарастают покраснение, боль, отёк; выделения из раны или температура", "text": "Если усилились боль, покраснение или отёк, появились выделения из раны или температура, обратитесь за медпомощью сегодня. Если протез давит на рану, снимите его. При угрозе жизни звоните 112 или 103.", "where": "Хирург. Если быстро связаться не получается, неотложная помощь.", "prep": "Выписка, если под рукой. Не откладывайте обращение ради неё.", "btn": "Связаться с врачом", "done": "Пациент отмечает обращение. Это не означает, что состояние улучшилось или можно снова пользоваться протезом.", "src": "M1 M2 M3"}, {"id": "H04", "dir": "h", "t": "Обсудить боль с врачом", "when": "Пациент отмечает боль, фантомные ощущения или нарушения сна; H01/H03 не приоритетны", "text": "Болит область операции или ощущается боль в отсутствующей части руки или ноги? Запишите, когда это бывает и мешает ли спать или пользоваться протезом. Расскажите врачу. Не меняйте лекарства самостоятельно.", "where": "Лечащий врач", "prep": "Назначения, список лекарств и короткие записи о боли.", "btn": "Записаться к врачу", "done": "Пациент отмечает визит. При ухудшении раны H03 имеет приоритет.", "src": "M2"}, {"id": "H05", "dir": "h", "t": "Составить план восстановления", "when": "Хочет вернуться к бытовым действиям, пересаживаться, ходить или освоить протез", "text": "Выберите, что хотите делать сами: пересаживаться, ходить, одеваться или пользоваться протезом руки. Спросите специалиста, что безопасно уже сейчас. Во вкладке «Практика» начните с занятий, которые вам рекомендовали.", "where": "Лечащий врач или специалист по реабилитации", "prep": "Выписка и план реабилитации, если уже есть.", "btn": "Обсудить план", "done": "Пациент отмечает визит. Новую нагрузку разрешает специалист; анкета не выдаёт допуск.", "src": "M2"}, {"id": "H06", "dir": "h", "t": "Уточнить уход за кожей и раной", "when": "Нужна повседневная памятка; нет сообщения об ухудшении", "text": "Ухаживайте за раной по выписке. Если неясно, как осматривать кожу, менять повязку или пользоваться компрессионным чехлом, попросите специалиста показать. Не массируйте незажившую область и не начинайте компрессию без рекомендации.", "where": "Хирург или специалист по реабилитации; по посадке протеза — протезист", "prep": "Выписка и назначения по уходу.", "btn": "Уточнить уход", "done": "Пациент отмечает, что получил понятную инструкцию. При ухудшении показать H03.", "src": "M2 M3"}, {"id": "D01", "dir": "d", "t": "Начать оформление инвалидности", "when": "Нет инвалидности или ИПРА / человек не знает, с чего начать", "text": "Спросите лечащего врача, как оформить направление на медико-социальную экспертизу (МСЭ) и какие обследования нужны. Если вы ещё в стационаре после ампутации, спросите об этом там. Уже можно записаться и на консультацию протезиста.", "where": "Лечащий врач в стационаре или медорганизации, где вы наблюдаетесь", "prep": "Паспорт, выписки и результаты обследований, которые уже есть. Точный список скажет медорганизация.", "btn": "Узнать про направление", "done": "Пациент отмечает обращение. Направление оформляет медорганизация по решению врачебной комиссии, а не приложение.", "src": "R1"}, {"id": "D02", "dir": "d", "t": "Проверить, дошло ли направление до МСЭ", "when": "Направление оформляется, отправлено или возвращено на доработку", "text": "Спросите в медорганизации, отправили ли направление. Если бюро вернуло документы, уточните, что нужно дополнить и кто с вами свяжется. После регистрации следите за уведомлением бюро.", "where": "До регистрации — направившая медорганизация; после регистрации — бюро МСЭ", "prep": "Дата отправки или номер направления, если известны; уведомление бюро.", "btn": "Проверить статус", "done": "Отправлено и зарегистрировано — разные события. Регистрацию подтверждает уведомление или бюро.", "src": "R1"}, {"id": "D03", "dir": "d", "t": "Проверить, что написано о протезе в ИПРА", "when": "ИПРА получена либо человек пришёл с уже действующей ИПРА", "text": "Откройте ИПРА, вашу индивидуальную программу реабилитации и абилитации. Найдите раздел «Технические средства реабилитации». Если непонятно, тот ли протез указан, покажите запись протезисту.", "where": "Бюро МСЭ — за программой; протезист — чтобы сверить запись", "prep": "ИПРА или выписка с нужным разделом; не отправляйте её в общий чат.", "btn": "Сверить запись о протезе", "done": "Пациент отмечает наличие ИПРА. Заявление на обеспечение предложить, если нужное изделие предусмотрено; если неясно, D04.", "src": "R1 R2 R3"}, {"id": "D04", "dir": "d", "t": "Исправить или уточнить ИПРА", "when": "Нужного изделия нет, характеристики не подходят или обнаружена ошибка", "text": "Если в ИПРА ошибка или нужно уточнить параметры уже указанного протеза, начните с бюро МСЭ: в некоторых случаях новое направление не нужно. Если изменилось здоровье или нужен другой вид протеза, уточните в бюро, нужно ли новое направление от врача.", "where": "Бюро МСЭ; при новом направлении — лечащий врач", "prep": "ИПРА, что именно нужно изменить. Выписка или рекомендация протезиста, если есть.", "btn": "Узнать, как изменить ИПРА", "done": "Запрос зарегистрирован или дан ответ; изменённую ИПРА подтверждает только бюро. Новое изделие не считать исправлением ошибки.", "src": "R1 R2"}, {"id": "D05", "dir": "d", "t": "Получить заключение о том, какой протез нужен", "when": "Специалист/организация попросили обоснование либо нужна оценка конструкции", "text": "Если у вас попросили обоснование для ИПРА или протезист предложил заключение МТК, запишитесь на осмотр. Уточните, что взять и куда передать заключение. Оно помогает описать нужный протез, но само не меняет ИПРА.", "where": "Протезно-ортопедическая организация, которая проводит медико-техническую комиссию (МТК)", "prep": "ИПРА, выписка и прежний протез с документами, если есть. Спросите, что нужно именно для вашего случая.", "btn": "Уточнить запись на МТК", "done": "Пациент отмечает осмотр; наличие заключения подтверждается отдельно. Карточка не обязательна всем и не заменяет экспертизу изделия.", "src": "R2 R9 LOCAL"}, {"id": "D06", "dir": "d", "t": "Подать заявление на протез", "when": "Нужное изделие указано в ИПРА; заявление ещё не подано", "text": "Если нужный протез указан в ИПРА, подайте заявление в Социальный фонд России (СФР). Выберите: получить протез по направлению или купить его по электронному сертификату. Сохраните номер заявления.", "where": "Госуслуги, клиентская служба СФР или МФЦ", "prep": "При личной подаче — паспорт; представителю нужны документы о себе и полномочиях. Для сертификата — данные действующей карты «Мир» в официальной форме. Если ИПРА оформлена до 2016 года, подготовьте её.", "btn": "Открыть инструкцию СФР", "done": "Пациент отмечает подачу; это не подтверждает принятие заявления или выдачу. Не обещать возмещение новой самостоятельной покупки.", "src": "R3 R4 R9"}, {"id": "D07", "dir": "d", "t": "Проверить, что ответил СФР", "when": "Заявление подано либо направление или сертификат получены", "text": "Проверьте уведомления. Есть направление? Позвоните в указанную организацию. Есть сертификат? До заказа проверьте, подходит ли он на нужный протез, принимает ли его поставщик, хватит ли суммы и нужна ли доплата.", "where": "Госуслуги или СФР — статус; поставщик — заказ и условия оплаты", "prep": "Номер заявления и сведения из уведомления. Не отправляйте данные карты или коды из СМС в приложение.", "btn": "Проверить статус заявления", "done": "Ждём ответ СФР или подтверждение записи поставщиком; это разные статусы. Срок/сумму показывать только из подтверждённого источника.", "src": "R3 R4"}, {"id": "D08", "dir": "d", "t": "Получить письменное решение при отказе", "when": "Сообщил об отказе или не согласен с результатом", "text": "Попросите письменное решение и сохраните дату получения. Если не согласны с решением бюро МСЭ, его можно обжаловать в главное бюро в течение месяца со дня получения. Если не направила медорганизация или отказал СФР, порядок другой.", "where": "Организация, принявшая решение; при необходимости куратор поможет найти адресата", "prep": "Решение или заключение, дата получения, номер обращения.", "btn": "Уточнить, куда подать жалобу", "done": "ВК: запросить заключение; уточнить обжалование учредителю и в Росздравнадзор. Решение бюро: главное бюро. СФР: не переносить месячный срок МСЭ автоматически.", "src": "R1 R3"}, {"id": "P01", "dir": "p", "t": "Записаться к протезисту", "when": "Первый протез, новый вид изделия, возвращение спустя годы либо неясно, с чего начать", "text": "Расскажите, что вам важно делать с протезом и что сейчас мешает. Первичную консультацию можно обсудить, пока заживает рана или оформляются документы. Когда можно начать изготовление, специалист скажет после оценки.", "where": "Протезно-ортопедическая организация", "prep": "Выписка и ИПРА, если есть. При повторном обращении — прежний протез и его документы, если сохранились.", "btn": "Записаться на консультацию", "done": "Пациент отмечает запись. Готовность к изготовлению и примерке не следует из даты операции.", "src": "M2 LOCAL"}, {"id": "P02", "dir": "p", "t": "Подготовиться к примерке", "when": "Консультация состоялась и примерка назначена", "text": "Уточните время и что взять. На примерке сразу скажите, если давит, болит или неудобно. Если нужна помощь с дорогой или входом, предупредите заранее.", "where": "Организация, которая делает протез", "prep": "То, что попросили взять. Для протеза ноги могут попросить привычную обувь и чехлы.", "btn": "Подтвердить примерку", "done": "Пациент отмечает визит. Посадку и безопасность оценивает специалист.", "src": "LOCAL"}, {"id": "P03", "dir": "p", "t": "Проверить протез при выдаче", "when": "Изделие готово к выдаче", "text": "Попросите показать, как надевать, снимать и проверять протез. Уточните, сколько его носить вначале и куда обращаться с проблемой. Если изделие не соответствует согласованному, скажите об этом до подписания документов о выдаче.", "where": "Организация, которая выдаёт протез", "prep": "Что попросили принести. Заберите инструкцию, документы о выдаче и гарантийные контакты, если они предусмотрены.", "btn": "Получить протез и инструкцию", "done": "Получение, обучение и замечание к изделию — отдельные состояния. При споре не считать изделие принятым автоматически.", "src": "M2 M3 R10 LOCAL"}, {"id": "P04", "dir": "p", "t": "Записаться на обучение с протезом", "when": "Протез выдан, нужен навык или контроль посадки", "text": "Согласуйте обучение под ваши задачи: ходьба, пересаживание, бытовые действия или управление протезом руки. Уточните дату контроля и к кому обратиться, если протез стал сидеть или работать иначе.", "where": "Протезист и специалист по реабилитации", "prep": "Протез, инструкция и план обучения, если есть.", "btn": "Записаться на обучение", "done": "Пациент отмечает визит; допуск к новой нагрузке подтверждает специалист.", "src": "M2 M3 LOCAL"}, {"id": "P05", "dir": "p", "t": "Обратиться, если протез давит или натирает", "when": "Новая боль, натирание, изменение посадки", "text": "Если появилась боль, стойкое покраснение, волдырь или рана, снимите протез и свяжитесь с протезистом. Не меняйте гильзу самостоятельно. Если кожа повреждена, свяжитесь и с врачом. При ухудшении откройте «Связаться с врачом сегодня».", "where": "Протезист; если кожа повреждена или состояние ухудшается — также врач", "prep": "Протез, чехлы и короткое описание: где и когда натирает.", "btn": "Записаться на проверку посадки", "done": "Пациент сообщает об обращении. Не возобновлять пользование по отметке в приложении.", "src": "M2 M3"}, {"id": "P06", "dir": "p", "t": "Перестать пользоваться неисправным протезом", "when": "Поломка, люфт, неожиданная работа модуля, трещина или риск падения", "text": "Если протез треснул, шатается или модуль срабатывает неожиданно, не пользуйтесь им и не разбирайте. Позвоните в сервис из документов на изделие. Если документов нет, начните с организации, которая его выдала. При травме обратитесь за медпомощью.", "where": "Гарантийный сервис или организация, выдавшая протез", "prep": "Паспорт изделия, гарантийный талон или акт выдачи, если есть; что случилось.", "btn": "Связаться с сервисом", "done": "Запрос в сервис и подтверждение исправности — разные события. При угрозе жизни H01 выше P06.", "src": "M1 M3 R5 LOCAL"}, {"id": "P07", "dir": "p", "t": "Уточнить ремонт или досрочную замену", "when": "Сервис сообщил, что гарантия истекла, ремонт неясен или нужна досрочная замена ТСР, полученного через СФР", "text": "Если протез получили через СФР и гарантия закончилась или сервис не может решить вопрос, обратитесь в СФР. Спросите, как подать заявление и нужен ли осмотр изделия для экспертизы. Если покупали сами, начните с продавца. Не оплачивайте ремонт в расчёте на возмещение без уточнения условий.", "where": "СФР — для протеза по госпрограмме; продавец или изготовитель — для купленного самостоятельно", "prep": "Документы на изделие и ответ сервиса, если есть. Уточните, как представить протез на осмотр.", "btn": "Уточнить ремонт в СФР", "done": "Ждём СФР или сервис в зависимости от основания. МТЭ — экспертиза изделия; заключение МТК её не заменяет. Предусмотрены исключения из МТЭ; не автоматизировать решение.", "src": "R5 R6 R9"}, {"id": "P08", "dir": "p", "t": "Проверить, когда подать на плановую замену", "when": "Срок пользования истекает или пациент спрашивает о замене", "text": "Если протез получен через СФР, проверьте дату выдачи и срок пользования именно этим изделием. Заявление на плановую замену можно подать не раньше чем за 60 календарных дней до конца срока. Если протез сломался, не ждите этой даты: откройте карточку ремонта.", "where": "СФР; при изменении потребности — протезист и бюро МСЭ", "prep": "ИПРА и сведения о выдаче протеза, если сохранились.", "btn": "Уточнить дату замены", "done": "60 дней — окно подачи, не срок изготовления и не срок гарантии. Не вычислять дату без подтверждённых данных об изделии и выдаче.", "src": "R2 R3 R7 R9"}, {"id": "S01", "dir": "s", "t": "Попросить помощи у куратора", "when": "Всегда доступно; отдельная карточка для непредвиденной ситуации", "text": "Напишите, где вы остановились: запись, документы, протез или другая помощь. Не добавляйте паспорт, данные карты или коды из СМС. Если нужна срочная медпомощь, не ждите ответа в чате.", "where": "Куратор «Основы» через кнопку «Нужна помощь»", "prep": "Для первого сообщения документы не нужны.", "btn": "Написать куратору", "done": "Показывать «отправлено» только после приёма сервером. Время ответа — из подтверждённого графика.", "src": "M1 LOCAL"}, {"id": "S02", "dir": "s", "t": "Попросить помощи с дорогой или визитом", "when": "Нужен транспорт, сопровождение или доступный вход", "text": "Спросите, есть ли доступный вход и где удобнее высадиться. Если нужно сопровождение, напишите куратору. Возможность бесплатного проезда уточните в СФР по вашему направлению.", "where": "Место приёма или куратор; по льготному проезду — СФР", "prep": "Адрес и дата визита; направление, если есть.", "btn": "Обсудить сопровождение", "done": "Пациент отмечает, что поездка организована. Не обещать бесплатный проезд по умолчанию.", "src": "R3 LOCAL"}, {"id": "S03", "dir": "s", "t": "Найти, с кем поговорить", "when": "Пациент просит поговорить или отмечает, что ему тяжело", "text": "Если тяжело справляться с тревогой, настроением или сном, можно поговорить с врачом или психологом. Если не знаете, куда обратиться, попросите контакт у куратора. При непосредственной опасности звоните 112 или 103.", "where": "Лечащий врач, психолог или куратор", "prep": "Для первого запроса документы не нужны.", "btn": "Попросить контакт", "done": "Пациент сам решает, обращаться ли. При непосредственной опасности H01, без ожидания куратора.", "src": "M1 M2 LOCAL"}, {"id": "S04", "dir": "s", "t": "Подключить близкого человека", "when": "Человек хочет помощь близкого либо сам выступает в роли близкого", "text": "Договоритесь, чем близкий может помочь: звонками, поездкой, документами или дома. Если он подаёт заявление за вас, уточните, чем подтвердить его полномочия.", "where": "Пациент и близкий; по заявлению — принимающая организация", "prep": "Для бытовой помощи ничего не нужно. Для подачи заявления уточните комплект.", "btn": "Договориться о помощи", "done": "Помощь близкого не даёт ему автоматический доступ к медицинским данным.", "src": "R3 LOCAL"}, {"id": "S05", "dir": "s", "t": "Выбрать дело, к которому хочется вернуться", "when": "Цель — учёба, работа, быт, общение или активность", "text": "Выберите одну задачу: выйти из дома, приготовить еду, вернуться к учёбе или работе. Если неясно, с чего начать, обсудите её с куратором и специалистом по реабилитации.", "where": "Куратор и специалист по реабилитации", "prep": "Документы не нужны, чтобы обсудить цель.", "btn": "Выбрать ближайшую цель", "done": "Пациент отмечает свою цель. Новый уровень нагрузки — отдельное решение специалиста.", "src": "M2 LOCAL"}], "src": {"M1": {"t": "МЧС по Красноярскому краю: вызов скорой", "url": "https://24.mchs.gov.ru/rekomendacii-naseleniyu/kak-pravilno-vyzvat-skoruyu", "use": "112 и 103; экстренное действие вне чата."}, "M2": {"t": "NHS: восстановление после ампутации", "url": "https://www.nhsinform.scot/tests-and-treatments/surgical-procedures/amputation/recovering-from-an-amputation/", "use": "Общие принципы ухода, восстановления и обращения при ухудшении. Местный маршрут утверждает врач."}, "M3": {"t": "Leeds Teaching Hospitals NHS Trust: кожа при пользовании протезом", "url": "https://www.leedsth.nhs.uk/patients/resources/skin-management-and-general-care-advice-for-prosthetic-users/", "use": "Когда прервать использование и обратиться за оценкой."}, "R1": {"t": "Постановление Правительства РФ № 588: порядок МСЭ", "url": "https://www.consultant.ru/document/cons_doc_LAW_413991/", "use": "Разделы III, IV и VI: направление, решение, обжалование."}, "R2": {"t": "Приказ Минтруда № 466н от 18.09.2024: ИПРА", "url": "https://www.consultant.ru/document/cons_doc_LAW_497933/2804fdd9f53729a954811433ea22b2c44b050d55/", "use": "Приложение 1, пп. 3–9: консультация, полномочия МСЭ и основания изменения."}, "R3": {"t": "СФР: как подать заявление на обеспечение ТСР", "url": "https://sfr.gov.ru/grazhdanam/invalidam/tsr/kak_oformit_tsr", "use": "Каналы подачи, документы, способ обеспечения и результат. Включая ИПРА до 2016 года, если применимо."}, "R4": {"t": "Минтруд: электронный сертификат на ТСР", "url": "https://mintrud.gov.ru/elektronnyi_sertifikat/", "use": "Каталог, принимающий продавец и использование сертификата."}, "R5": {"t": "СФР: гарантийный ремонт и досрочная замена", "url": "https://sfr.gov.ru/branches/nizhnynovgorod/info/~2026/12/03/15927?info_category=1", "use": "Гарантийный контакт; СФР и МТЭ для соответствующего случая. Региональная страница не задаёт контакты для Красноярска."}, "R6": {"t": "СФР: ремонт и замена ТСР", "url": "https://sfr.gov.ru/grazhdanam/invalidam/tsr/Chasto_zadavaemie_voprosi/~10006", "use": "Применимость экспертизы уточняет СФР; нет обещания покрытия самостоятельных расходов."}, "R7": {"t": "Минтруд: сроки пользования ТСР, приказ № 438н", "url": "https://mintrud.gov.ru/docs/mintrud/orders/3158", "use": "Срок зависит от вида изделия; дату выдачи и срок подачи уточняют в СФР."}, "R9": {"t": "Постановление Правительства РФ № 240: правила обеспечения ТСР", "url": "https://sudact.ru/law/postanovlenie-pravitelstva-rf-ot-07042008-n-240/", "use": "Пункты 8 и 10: ремонт и плановая/досрочная замена. 60 календарных дней — окно подачи заявления на плановую замену, не обещание выдачи."}, "R10": {"t": "СФР: полученное ТСР не соответствует характеристикам", "url": "https://ktsr.sfr.gov.ru/ru-RU/life/default/view/7", "use": "Обращение по несоответствующему изделию; сверяйте комплект и фиксируйте замечания."}, "R8": {"t": "Отделение СФР по Красноярскому краю", "url": "https://sfr.gov.ru/branches/krasnoyarsk/", "use": "Единый контакт-центр 8 800 100-00-01."}, "LOCAL": {"t": "КИБ-ОРТО / «Основа»: локальное подтверждение", "url": "", "use": "Сервисные контакты, порядок МТК, ведение заявок, часы и срок ответа куратора. Не публиковать непроверенные адреса или обещания."}, "SPEC": {"t": "Исходный макет «Маршрут пациента Основы (1).html»", "url": "https://chatgpt.com/library?file_id=libfile_5a2a23b5d3b08191a4400ba581335c99", "use": "Изучен исходный макет: 11 первичных и 7 повторных этапов, материалы для руки и ноги. Решения от 07.12 заменяют сквозную нумерацию и жёсткие переходы. Это не проверка развёрнутого osnova-app-test_6."}}};
  /* ---------- Справочники ---------- */
  const DIRS = { h: 'Здоровье', d: 'Документы', p: 'Протез', s: 'Поддержка' };
  const DIR_INFO = { h: 'Осмотр после операции, ухудшение, боль, уход и восстановление', d: 'Направление на МСЭ, ИПРА, заключение МТК при необходимости и заявление в СФР', p: 'Консультация, примерка, выдача, обучение, проблемы с посадкой, ремонт и замена', s: 'Куратор, доступность визита, помощь близких и психологическая поддержка' };
  const ST = { todo: 'Не начато', doing: 'В процессе', done: 'Сделано', na: 'Не актуально' };
  const WHO = { patient: 'вы', doctor: 'врач', mse: 'бюро МСЭ', sfr: 'СФР', org: 'протезная организация', curator: 'куратор', svc: 'сервис', dec: 'организация, принявшая решение' };
  const SRC = { patient: 'пациент сообщил', doc: 'подтверждено документом', org: 'подтверждено организацией', spec: 'подтверждено специалистом' };
  const PHONE = '88002015504', PHONE_T = '8 800 201-55-04';
  const C = {}; DATA.cards.forEach(c => { C[c.id] = c; });
  /* Мета карточек: perItem — по каждому изделию; who — за кем ход после нажатия основной кнопки; act — что делает кнопка */
  /* act — что делает основная кнопка: tel — звонок 112, url — ссылка на источник (статус не меняет),
     curator — «Открытая линия», help — список предприятий; остальные: отметка «в процессе, ход за вами». */
  const META = {
    H01: { act: 'tel' }, H05: { practice: 1 }, D06: { act: 'url', url: 'R3' },
    P01: { item: 1, act: 'help' }, P02: { item: 1 }, P03: { item: 1 }, P04: { item: 1, practice: 1 }, P05: { item: 1 }, P06: { item: 1 }, P07: { item: 1 }, P08: { item: 1 },
    S01: { act: 'curator' }, S05: { practice: 1 }
  };
  const M = id => META[id] || {};
  const REASONS = [['post_op', 'после операции'], ['first', 'первый протез'], ['pain', 'неудобно или болит'], ['broken', 'протез сломался'], ['replace', 'плановая замена'], ['docs', 'документы'], ['support', 'нужна поддержка'], ['other', 'другое / не знаю']];
  const DONE_Q = [['checkup', 'послеоперационный осмотр'], ['booked', 'запись к протезисту'], ['mse_ref', 'направление на МСЭ'], ['ipra', 'ИПРА'], ['applied', 'заявление в СФР'], ['cert', 'направление или сертификат от СФР'], ['issued', 'выданный протез'], ['service', 'обращение в сервис']];
  const NOW_Q = [['danger', 'угроза жизни: сильное кровотечение, трудно дышать, потеря сознания'], ['wound', 'усилились боль, покраснение или отёк, выделения из раны, температура'], ['pain', 'боль, фантомные ощущения или нарушение сна'], ['rub', 'протез давит или натирает'], ['broken', 'протез треснул, шатается, модуль срабатывает сам'], ['warranty', 'сервис сказал: гарантия закончилась или не может решить'], ['term', 'подходит срок замены протеза'], ['mtk', 'попросили обоснование или заключение МТК'], ['refusal', 'получили отказ или не согласны с решением'], ['travel', 'нужна помощь с дорогой или входом'], ['hard', 'тяжело: тревога, настроение, сон'], ['close', 'хочу подключить близкого'], ['goal', 'хочу вернуться к делу: учёба, работа, быт'], ['plan', 'хочу план восстановления'], ['care', 'нужна памятка по уходу за кожей и раной'], ['needs', 'изменились мои потребности: нужен другой протез'], ['learn', 'нужна помощь в освоении протеза']];
  const ITEM_ST = [['', 'ещё не обращались'], ['booked', 'записан на консультацию'], ['consult', 'консультация была, примерку ещё не назначили'], ['fitting', 'назначена примерка'], ['ready', 'готов к выдаче'], ['remark', 'есть замечание к изделию'], ['refused', 'отказался от получения'], ['issued', 'протез выдан']];
  const ITEM_SRC = [['sfr', 'через СФР (направление или сертификат)'], ['self', 'купил сам'], ['', 'не знаю']];
  /* Явная просьба в «что беспокоит» — карточка поднимается выше общего порядка */
  const NOW_CARD = { pain: 'H04', rub: 'P05', travel: 'S02', hard: 'S03', close: 'S04', goal: 'S05', plan: 'H05', care: 'H06', refusal: 'D08', mtk: 'D05', warranty: 'P07', term: 'P08', needs: 'P01', learn: 'P04' };
  const BY_REASON = {
    post_op: ['H02', 'D01', 'P01', 'H06', 'H05'], first: ['D03', 'D06', 'P01', 'D01', 'D02', 'D04', 'D07', 'P02', 'P03', 'P04'],
    pain: ['P05', 'H04'], broken: ['P06', 'P07'], replace: ['P08', 'D03', 'D04', 'D06', 'D07'],
    docs: ['D03', 'D06', 'D01', 'D02', 'D04', 'D07', 'D08', 'D05'], support: ['S01', 'S03', 'S02', 'S04', 'S05'], other: ['D03', 'D06', 'P01', 'D01', 'S01']
  };
  const ORDER = ['H03', 'P06', 'P05', 'H04', 'H02', 'D04', 'D03', 'D06', 'D07', 'D02', 'D01', 'P02', 'P03', 'P01', 'P04', 'P07', 'P08', 'D05', 'D08', 'H05', 'H06', 'S02', 'S03', 'S04', 'S05', 'S01'];

  /* ---------- Состояние ---------- */
  function F() {
    if (!S.flow || typeof S.flow !== 'object') S.flow = {};
    const f = S.flow; f.q = f.q || {}; f.q.done = f.q.done || {}; f.q.now = f.q.now || []; f.q.items = f.q.items || []; f.st = f.st || {}; f.ev = f.ev || []; f.tasks = f.tasks || [];
    return f;
  }
  const Q = () => F().q;
  const itemName = it => (it.limb === 'arm' ? 'Протез руки' : it.limb === 'leg' ? 'Протез ноги' : 'Протез') + (it.side === 'R' ? ', справа' : it.side === 'L' ? ', слева' : '');
  const srcOf = pr => /сертиф|направ|СФР|фонд|госконтр/i.test(pr.source || '') ? 'sfr' : /сам|покуп|куп/i.test(pr.source || '') ? 'self' : '';
  function prefill() {
    const f = F(), q = f.q;
    if (S.secondary !== true && (S.pros || []).length && (document.getElementById('onb') || {}).hidden !== false) S.pros = []; // протез не отмечали — пустые черновики формы убираем
    if (!f.v4) {
      f.v4 = 1; f.sig = surveySig();
      if (!q.items.length) {
        const add = o => q.items.push(Object.assign({ id: 'i' + (q.items.length + 1), limb: '', side: '', level: '', state: '', src: '' }, o));
        if (S.secondary && realPros().length) realPros().forEach(pr => add({ limb: prosLimb(pr) === 'arm' ? 'arm' : 'leg', side: pr.side === 'R' ? 'R' : pr.side === 'L' ? 'L' : '', level: pr.type || '', state: 'issued', src: srcOf(pr) }));
        else Object.entries(S.amp || {}).forEach(([k, v]) => { if (!v) return; const [side, l] = k.split('-'); add({ limb: l === 'arm' ? 'arm' : 'leg', side: side === 'R' ? 'R' : 'L', level: String(v) }); });
        if (!q.items.length) add({});
      }
      q.items.forEach(it => { if (it.state === 'consult' && !it.v4) it.v4 = 1; });
      if (!q.reason) {
        const issues = (S.pros || []).flatMap(p => p.issues || []);
        q.reason = S.secondary ? (issues.includes('Протез неисправен') ? 'broken' : issues.some(x => /Натирает|свободной/.test(x)) ? 'pain' : issues.includes('Срок пользования истёк') ? 'replace' : 'other')
          : (S.opDate && (Date.now() - S.opDate) / 864e5 < 120 ? 'post_op' : 'first');
        q.reasonGuess = 1;
      }
      if ((S.pros || []).some(p => (p.issues || []).includes('Протез неисправен')) && !q.now.includes('broken')) q.now.push('broken');
      if (S.secondary) (S.pros || []).forEach((p, i) => { if (q.items[i] && (p.issues || []).includes('Протез неисправен')) q.items[i].broken = 1; }); // жалоба закреплена за изделием
      if (S.secondary) q.done.issued = q.done.issued || 'да';
      // старые ключи статусов P-карточек без изделия → первое изделие
      Object.keys(f.st).forEach(k => { if (/^P0\d$/.test(k) && q.items[0]) { f.st[k + '@' + q.items[0].id] = f.st[k]; delete f.st[k]; } });
    }
    normalizeItems();
    syncDocs();
  }
  /* Повторная анкета («Пройти опрос заново») меняет изделия, сторону или поломку — маршрут пересобирается по новым ответам */
  function surveySig() { return JSON.stringify([!!S.secondary, S.ageGroup || '', S.amp, (S.pros || []).map(p => [p.type, p.side, p.issues])]); }
  function resyncFromSurvey() {
    const f = F(); if (!f.v4 || f.sig === surveySig()) return;
    // отметки по изделиям не теряем: переносим на изделие той же конечности и стороны
    const oldIt = {}; (f.q.items || []).forEach(it => { oldIt[it.id] = it.limb + '|' + (it.side || ''); });
    const keep = {}; Object.keys(f.st).forEach(k => { if (k.includes('@')) { const [cid, iid] = k.split('@'); if (oldIt[iid]) keep[cid + '#' + oldIt[iid]] = f.st[k]; delete f.st[k]; } });
    Object.assign(f.q, { items: [], reason: '', reasonOk: 0 }); delete f.q.reasonGuess;
    f.q.now = f.q.now.filter(x => x !== 'broken'); f.v4 = 0;
    prefill();
    f.q.items.forEach(it => { const sig = it.limb + '|' + (it.side || ''); Object.keys(keep).forEach(kk => { const [cid, ks] = kk.split('#'); if (ks === sig && !f.st[cid + '@' + it.id]) f.st[cid + '@' + it.id] = keep[kk]; }); });
    if (['broken', 'pain', 'replace'].includes(f.q.reason)) { f.q.reasonOk = 1; delete f.q.reasonGuess; } // повод прямо назван в анкете
    f.ev.push({ d: today(), t: 'Маршрут пересобран по новой анкете' });
  }
  /* Отметки раздела «Документы» и анкета маршрута — один источник */
  function syncDocs() {
    const q = Q(), docs = S.docsDone || [], sec = S.secDocs || [];
    const up = (k, c) => { if (c && q.done[k] !== 'да') q.done[k] = 'да'; };
    up('mse_ref', docs.includes('msye-2')); up('ipra', docs.includes('ipra-formed') || sec.includes('ipra')); up('applied', docs.includes('ipra-2') || sec.includes('apply'));
    up('cert', docs.includes('ipra-3') || docs.includes('ipra-referral'));
    if (docs.includes('ipra-1') && !q.ipraMatch) q.ipraMatch = 'да';
  }
  function docToApp(k, v) {
    const map = S.secondary ? { ipra: 'ipra', applied: 'apply' } : { mse_ref: 'msye-2', ipra: 'ipra-formed', applied: 'ipra-2' };
    const id = map[k]; if (!id) return;
    if (S.secondary) { const i = S.secDocs.indexOf(id); if (v === 'да' && i < 0) S.secDocs.push(id); if (v !== 'да' && i > -1) S.secDocs.splice(i, 1); return; }
    const items = DOCS.flatMap(g => g.items), item = items.find(i => i.id === id); if (!item) return;
    const on = v === 'да'; if (on === S.docsDone.includes(id)) return;
    const done = toggleDocumentCodes(items.filter(i => S.docsDone.includes(i.id)).map(i => i.code), item.code, on);
    S.docsDone = items.filter(i => done.includes(i.code)).map(i => i.id);
  }
  const has = k => Q().now.includes(k);
  const dn = k => Q().done[k] === 'да';
  const stDone = k => Object.entries(F().st).some(([key, v]) => (key === k || key.startsWith(k + '@')) && v.st === 'done');
  const items = () => Q().items;
  const realPros = () => (S.pros || []).filter(p => p && p.type);
  function normalizeItems() {
    const q = Q(); if (!q.items || !q.items.length) return;
    const f = F(), drop = id => Object.keys(f.st).forEach(k => { if (k.endsWith('@' + id)) delete f.st[k]; });
    const withLimb = q.items.filter(it => it.limb);
    if (withLimb.length) q.items.filter(it => !it.limb).forEach(it => drop(it.id));
    let list = withLimb.length ? withLimb : q.items.slice(0, 1);
    const seen = {}; list = list.filter(it => { const k = it.limb + '|' + (it.side || ''); if (seen[k]) { drop(it.id); return false; } seen[k] = 1; return true; });
    // протез этой конечности уже есть (из анкеты) → изделие «выдано», запись к протезисту для него не нужна
    // только если в анкете отмечено «протез уже есть» и указан тип; пустая форма протеза (передумали в анкете) ничего не значит
    if (S.secondary === true) realPros().forEach(pr => { const l = prosLimb(pr) === 'arm' ? 'arm' : 'leg', sd = pr.side === 'R' ? 'R' : pr.side === 'L' ? 'L' : '';
      const it = list.find(x => x.limb === l && (!sd || !x.side || x.side === sd)); if (it && !it.state) { it.state = 'issued'; it.auto = 'pros'; it.src = it.src || srcOf(pr); } });
    // починка: раньше «протез выдан» ставился по пустой форме протеза — снимаем, если человек сам этого не отмечал
    if (S.secondary !== true) list.forEach(it => { if (it.state === 'issued' && !it.byUser && !Object.entries(f.st).some(([k, g]) => k.startsWith('P03') && k.endsWith('@' + it.id) && g.st === 'done')) { it.state = ''; delete it.auto; } });
    q.items = list;
  }
  const anyState = (...s) => items().some(it => s.includes(it.state));
  const issuedItems = () => items().filter(it => ['issued', 'remark'].includes(it.state));

  /* Какой протез неисправен: если отмечен — карточки только для него; несколько изделий без отметки — одна карточка с вопросом */
  const brokenItems = () => items().filter(x => x.broken);
  const brokenAsk = () => !brokenItems().length && issuedItems().length > 1;
  function brokenOwn(it) {
    if (!it) return false;
    if (brokenItems().length) return !!it.broken;
    const own = issuedItems(); if (!own.length) return it === items()[0];
    return it === own[0]; // одно обращение, пока не уточнили, какой протез
  }
  /* ---------- Из прототипа «Основа — параллельный маршрут» (дополнения к модели врача, ничего не блокируют) ---------- */
  /* «Обычно после…»: подсказка порядка, не замок — начать карточку можно в любой момент */
  const AFTER = { D02: ['D01'], D03: ['D02'], D04: ['D03'], D06: ['D03'], D07: ['D06'], D05: ['P01'], P02: ['P01'], P03: ['P02'], P04: ['P03'], P07: ['P06'], H06: ['H02'] };
  const PRED_DONE = { H02: () => dn('checkup'), D01: () => dn('mse_ref') || dn('ipra'), D02: () => dn('ipra'), D03: () => !!Q().ipraMatch, D06: () => dn('applied') || dn('cert'), P06: () => !!Q().svc || has('warranty') };
  const IT_PAST = { P01: ['consult', 'fitting', 'ready', 'remark', 'issued', 'refused'], P02: ['ready', 'remark', 'issued', 'refused'], P03: ['issued', 'refused'] };
  function predDone(pid, it) {
    if (PRED_DONE[pid] && PRED_DONE[pid]()) return true;
    if (IT_PAST[pid] && (it ? [it] : items()).some(i => IT_PAST[pid].includes(i.state))) return true;
    const ok = g => !!g && ['done', 'na'].includes(g.st);
    if (M(pid).item && it) return ok(F().st[keyOf(pid, it)]);
    return Object.entries(F().st).some(([k, g]) => (k === pid || k.startsWith(pid + '@')) && ok(g));
  }
  const afterList = x => get(x.key).st !== 'todo' ? [] : (AFTER[x.c.id] || []).filter(p => !predDone(p, x.it)).map(p => C[p].t);
  const afterHint = x => { const a = afterList(x); return a.length ? `Можно начать сейчас. Обычно после: «${a.map(esc).join('», «')}»` : ''; };
  /* Передвижение и поездка: пустой ответ — «неизвестно» */
  const MOVE = [['lie', 'лежу'], ['chair', 'коляска'], ['stand', 'учусь вставать'], ['home', 'дома с опорой'], ['out', 'на улице']];
  const TRANSFER = [['self', 'сам(а)'], ['help', 'с помощью']];
  const moveT = () => (MOVE.find(m => m[0] === Q().move) || ['', ''])[1];
  const moveHelp = () => ['lie', 'chair'].includes(Q().move) || Q().travel === 'да';
  /* Цель для руки — от неё зависит, что обсуждать на обучении (P04) */
  const ARM_GOAL = [['self', 'самообслуживание', 'Цель — самообслуживание: тренируем хват, одевание, еду с протезом.'], ['work', 'работа', 'Цель — работа: обсудите с инструктором рабочие задачи и подходящие насадки.'], ['control', 'освоение управления', 'Цель — освоить управление: занятия с инструктором по управлению протезом.'], ['problem', 'проблема с изделием', 'Проблема с изделием — сообщите протезисту и куратору.']];
  /* Три способа получить протез — описаны раздельно */
  const WAYS = [['gk', 'госконтракт', 'Госконтракт: СФР выдаёт направление на предприятие, с которым заключён контракт.'], ['cert', 'электронный сертификат', 'Электронный сертификат: средства на карте «Мир», протез выбираете и оплачиваете на предприятии.'], ['self', 'собственные средства', 'Покупка — оплата собственными средствами; возможность компенсации уточните в СФР.'], ['none', 'не решили', '']];
  /* События изготовления: кто и когда связывается */
  const MAKE = [['book', 'Запись к протезисту', 'Предприятие подтверждает дату по телефону'], ['measure', 'Снятие мерок', 'Дату назначает протезист на консультации'], ['fit', 'Примерка (пробная гильза)', 'Предприятие звонит, когда гильза готова'], ['adj', 'Корректировка', 'Делает протезист на примерке'], ['refit', 'Повторная примерка', 'Обычное событие, может быть несколько раз'], ['issue', 'Выдача', 'Предприятие сообщает дату выдачи'], ['ctrl', 'Контрольный контакт', 'Куратор связывается после выдачи']];
  /* Позиции выдачи: у каждой свой статус */
  const POS = { leg: ['Основной протез', 'Протез для купания (если указан в заключении МТК)', 'Принадлежности: чехлы, носки'], arm: ['Основной протез', 'Принадлежности'] };
  const POS_ST = ['не начато', 'в изготовлении', 'готово к выдаче', 'выдано', 'не положено'];
  /* Кто отвечает, когда пациент передал документы */
  const WAIT_ORG = { H02: 'doctor', H04: 'doctor', H05: 'doctor', H06: 'doctor', D01: 'doctor', D02: 'mse', D04: 'mse', D05: 'org', D06: 'sfr', D07: 'sfr', D08: 'dec', P01: 'org', P02: 'org', P03: 'org', P04: 'org', P05: 'org', P06: 'svc', P07: 'sfr', P08: 'sfr' };
  const TASK_K = { med: 'Медицинская жалоба', device: 'Неисправность изделия', org: 'Документы и организации' };
  const lc = s2 => s2 ? s2.charAt(0).toLowerCase() + s2.slice(1) : '';
  /* Уровень ампутации не указан или «уровень пока не знаю» */
  function levelUnknown() {
    if (S.secondary) return !(S.pros || []).some(p => p.type);
    const amp = Object.entries(S.amp || {}).filter(([, v]) => v);
    if (!amp.length && !(S.toes && S.toes.size) && !(S.digits && S.digits.size)) return true;
    return !!S._unknown && !amp.some(([k]) => k.endsWith(S._unknown));
  }
  /* Задачи куратора: вид (med/device/org), ответственный, дата связи, результат */
  function addTask(kind, ct, ref, sig) {
    const T = F().tasks; sig = sig || kind + '|' + ct + '|' + (ref || '');
    if (T.some(x => x.sig === sig && x.open)) return false;
    T.push({ id: uid('t'), ref: ref || '', t: ct, ct, kind: TASK_K[kind] ? kind : 'org', resp: 'Куратор', next: addDays(today(), 2), res: '', open: 1, d: today(), sig });
    return true;
  }
  function autoTasks() { // по ответам анкеты; закрытая куратором задача не создаётся заново
    const T = F().tasks, once = (sig, kind, ct, ref) => { if (!T.some(x => x.sig === sig)) addTask(kind, ct, ref, sig); };
    if (moveHelp()) once('auto:travel', 'org', 'Подобрать помощь с поездкой на консультацию протезиста', 'S02');
    const lv = T.find(x => x.sig === 'auto:level');
    if (levelUnknown()) once('auto:level', 'org', 'Уточнить уровень ампутации: в анкете он не указан', '');
    else if (lv && lv.open) { lv.open = 0; lv.res = 'Уровень указан в анкете'; lv.closed = today(); }
  }
  const taskSent = () => live() ? 'Куратор увидит задачу в кабинете' : 'Сохранено на этом устройстве — куратор увидит, когда приложение подключится к службе. Срочно — звоните ' + PHONE_T;

  /* ---------- Когда показать (столбец «Когда показать» таблицы врача) ---------- */
  function shows(id, it) {
    const q = Q(), r = q.reason, docsReason = ['post_op', 'first', 'docs', 'other', 'replace'].includes(r);
    // P05–P08 — только для изделия, которое у человека есть; если изделие не уточнено — для первого
    const own = () => it && (['issued', 'remark'].includes(it.state) || (!issuedItems().length && it === items()[0]));
    switch (id) {
      case 'H01': return has('danger');
      case 'H02': return r === 'post_op' && !dn('checkup');
      case 'H03': return has('wound');
      case 'H04': return has('pain') || (r === 'pain' && !issuedItems().length);
      case 'H05': return has('plan');
      case 'H06': return (has('care') || r === 'post_op') && !has('wound');
      case 'D01': return !dn('ipra') && !dn('mse_ref') && ['post_op', 'first', 'docs', 'other'].includes(r) && !anyState('fitting', 'ready', 'remark', 'issued');
      case 'D02': return (dn('mse_ref') || stDone('D01')) && !dn('ipra');
      case 'D03': return dn('ipra') && !q.ipraMatch && docsReason;
      case 'D04': return (dn('ipra') && (q.ipraMatch === 'нет' || q.ipraMatch === 'ошибка')) || (has('needs') && q.needsType === 'да'); // нужен другой вид протеза — изменить ИПРА
      case 'D05': return has('mtk');
      case 'D06': return dn('ipra') && q.ipraMatch === 'да' && !dn('applied') && !dn('cert') && docsReason;
      case 'D07': return (dn('applied') || dn('cert') || stDone('D06')) && (r === 'replace' || !items().every(x => x.state === 'issued'));
      case 'D08': return has('refusal');
      case 'P01': return (['', 'booked'].includes(it.state) && !['broken', 'pain', 'support'].includes(r) && !(r === 'replace' && dn('issued'))) || (has('needs') && own());
      case 'P02': return ['consult', 'fitting'].includes(it.state);
      case 'P03': return ['ready', 'remark'].includes(it.state);
      case 'P04': return (it.state === 'issued' && ['first', 'post_op', 'other'].includes(r) && !it.broken) || (has('learn') && own() && !it.broken); // на неисправном протезе — не тренироваться
      case 'P05': return (has('rub') || r === 'pain') && own();
      case 'P06': return (has('broken') || r === 'broken') && brokenOwn(it);
      case 'P07': return has('warranty') && brokenOwn(it);
      case 'P08': return (r === 'replace' || has('term')) && own();
      case 'S01': return r === 'support' || r === 'other';
      case 'S02': return has('travel') || S.ageGroup === 'senior' || moveHelp(); // старшему возрасту, в коляске или лёжа чаще нужна помощь с дорогой
      case 'S03': return has('hard');
      case 'S04': return has('close'); // только если человек сам отметил, что нужно подключить близкого
      case 'S05': return has('goal');
    }
    return false;
  }
  const keyOf = (id, it) => M(id).item ? id + '@' + (it || items()[0] || { id: 'i1' }).id : id;
  function instances(all) {
    const out = [];
    DATA.cards.forEach(c => {
      if (c.id === 'P01') { // одна запись к протезисту на все протезы — уточнить у сотрудников центра
        const need = items().filter(it => shows('P01', it) || get(keyOf('P01', it)).st === 'doing'), its = need.length ? need : (all ? items().slice(0, 1) : []);
        if (its.length) out.push({ key: keyOf('P01', its[0]), c, it: its[0], group: its.length > 1 ? its : null });
      }
      else if (M(c.id).item) items().forEach(it => { const key = keyOf(c.id, it); if (all || shows(c.id, it) || get(key).st === 'doing') out.push({ key, c, it }); });
      else if (all || shows(c.id) || get(c.id).st === 'doing') out.push({ key: c.id, c, it: null });
    });
    return out;
  }
  const get = key => F().st[key] || { st: 'todo' };
  const isOpen = x => ['todo', 'doing'].includes(get(x.key).st);
  const futureConf = g => g.date && g.date >= today() && g.st !== 'done' && g.st !== 'na';
  const waiting = x => { const g = get(x.key); return g.st === 'doing' && g.who && g.who !== 'patient' && !futureConf(g); };
  /* Item-состояние «консультация была» — ждём, когда назначат примерку */
  function autoStates() {
    items().forEach(it => { const k = keyOf('P02', it), g = F().st[k];
      if (it.state === 'consult' && !g) F().st[k] = { st: 'doing', who: 'org', src: 'patient', upd: today(), auto: 1 };
      if (it.state === 'booked' && !F().st[keyOf('P01', it)]) F().st[keyOf('P01', it)] = { st: 'doing', who: 'org', src: 'patient', upd: today(), auto: 1 };
    });
  }

  /* ---------- Главный экран ---------- */
  function rank(x) {
    const id = x.c.id, g = get(x.key), r = BY_REASON[Q().reason] || [];
    if (id === 'H01') return -1; if (id === 'H03') return 0; if (id === 'P06') return 1;
    if (futureConf(g)) return 3 + (Date.parse(g.date) - Date.now()) / 864e8;
    if (Object.entries(NOW_CARD).some(([k, c]) => c === id && has(k))) return 8;
    if (id === 'S02' || id === 'S04') return 95; // поддержка без явного запроса — в конце, не главной
    if (id === 'P03') return 12; if (id === 'P02' && x.it && x.it.state === 'fitting') return 13; if (id === 'D04') return 15;
    if (r.includes(id)) return 20 + r.indexOf(id);
    return 60 + ORDER.indexOf(id);
  }
  function feed() {
    ['danger', 'wound'].forEach(fl => { const c = fl === 'danger' ? 'H01' : 'H03'; if (has(fl) && F().st[c] && F().st[c].st === 'done') alarmEpisode(fl); }); // признак сохраняется — срочное действие снова доступно
    autoStates();
    const list = instances().filter(isOpen), act = list.filter(x => !waiting(x));
    act.sort((a, b) => rank(a) - rank(b));
    const firstOk = act.findIndex(x => rank(x) < 95); // главной не бывает карточка поддержки, о которой не просили
    if (firstOk > 0) act.unshift(act.splice(firstOk, 1)[0]);
    autoTasks();
    // в коляске или лёжа: «Помощь с дорогой» — в «Сейчас актуально», но главной остаётся по явной просьбе
    const s2 = act.findIndex(x => x.c.id === 'S02'); if (s2 > 1 && moveHelp() && !has('travel')) act.splice(1, 0, act.splice(s2, 1)[0]);
    return { main: act[0] || null, now: act.slice(1, 6), wait: list.filter(waiting) };
  }
  /* ---------- Возраст: что меняется в карточках ---------- */
  const AGE_NOTE = { // тексты — дословно из документа «Основа — возрастные группы» (10.12.2026)
    child: {
      H02: 'Посмотрите в выписке, когда и к какому врачу прийти с ребёнком. Если это не указано, уточните в отделении, где его лечили.',
      H04: 'Ребёнок не всегда может описать боль словами — замечайте, если он бережёт культю, плохо спит или отказывается от протеза.',
      H05: 'Попросите специалиста по реабилитации показать подходящие ребёнку упражнения и объяснить, когда нужна ваша помощь. С маленьким ребёнком их можно превратить в игру.',
      H06: 'Осматривайте кожу культи ребёнка ежедневно: сам он может не заметить натёртость.',
      D01: 'О направлении ребёнка на медико-социальную экспертизу (МСЭ) решает врачебная комиссия медицинской организации. Уточните, пройдёт ли экспертиза с личным присутствием или по документам.',
      D02: 'Направление и результаты обследований в бюро МСЭ передаёт медицинская организация. Спросите у врача, понадобятся ли выписки, которые есть у вас дома.',
      D06: 'Если протез указан в программе реабилитации ребёнка (ИПРА), родитель или другой законный представитель может подать заявление в Социальный фонд России (СФР). При подаче от имени ребёнка потребуется подтвердить свои полномочия.',
      P01: 'При записи уточните, кто должен прийти с ребёнком и какие документы взять. Если ребёнок уже пользуется протезом, возьмите его на консультацию.',
      P05: 'Ребёнок растёт: протез, который стал мал или жмёт, нужно показать протезисту, не дожидаясь срока.',
      P08: 'Если ребёнок вырос и протез давит, попросите протезиста проверить посадку. Если протез получен через СФР и пользоваться им дальше нельзя, обратитесь в фонд по вопросу досрочной замены.',
      S04: 'Спросите ребёнка, в чём ему нужна помощь. На приёме попросите показать, как помочь ему с протезом или занятиями дома.'
    },
    senior: {
      H03: 'Если покраснение вокруг раны нарастает, появились гнойные выделения, усилилась боль или поднялась температура, обратитесь за медицинской помощью сегодня. При диабете или нарушении кровообращения особенно внимательно следите за кожей.',
      H05: 'Если при нагрузке кружится голова, вы теряете равновесие или вас беспокоит сердце, скажите об этом специалисту по реабилитации. Попросите подобрать нагрузку и показать, как безопасно выполнять упражнения.',
      H06: 'Ежедневно осматривайте кожу культи, а труднодоступные места проверяйте с зеркалом. Если из-за зрения изменения трудно заметить, попросите близкого помочь.',
      P01: 'Расскажите протезисту о хронических болезнях, давлении и равновесии — от этого зависит выбор протеза и обучения.',
      P04: 'Осваивайте ходьбу с протезом ноги со специалистом, а при головокружении или непривычной одышке остановитесь и безопасно сядьте. При новой боли в груди или внезапной выраженной одышке сразу вызывайте скорую по номеру 103 или 112.',
      S02: 'Если до места приёма трудно добраться самостоятельно, попросите помощи с дорогой заранее.',
      S04: 'Близкий человек может помочь с поездками, документами и занятиями.'
    }
  };
  // P04 для старшего возраста — только при протезе ноги
  const legCard = x => x && x.it ? x.it.limb === 'leg' : items().some(it => it.limb === 'leg');
  // P05 и P08 для ребёнка — только когда у ребёнка уже есть протез
  const hasPros = x => (x && x.it ? ['issued', 'remark'].includes(x.it.state) : issuedItems().length > 0) || (S.secondary === true && realPros().length > 0);
  const CHILD_BANDAGE = 'Пока рана под послеоперационной повязкой, ухаживайте за ней по указаниям по перевязкам из выписки.';
  const ageNote = (id, x) => { const m = AGE_NOTE[S.ageGroup]; if (!m) return '';
    if (S.ageGroup === 'senior' && id === 'P04' && !legCard(x)) return '';
    if (S.ageGroup === 'child' && (id === 'P05' || id === 'P08') && !hasPros(x)) return '';
    if (S.ageGroup === 'child' && id === 'H06' && Q().childBandage === 'да') return CHILD_BANDAGE; // H06 — для доступной осмотру кожи; под повязкой — указания из выписки
    return m[id] || ''; };
  const ageBox = (id, x) => { const t = ageNote(id, x); if (!t) return '';
    const ask = S.ageGroup === 'child' && id === 'H06' ? `<div class="fl-opts" role="group" aria-label="Рана ещё под послеоперационной повязкой?" style="margin-top:8px"><span class="small" style="width:100%">Рана ещё под послеоперационной повязкой?</span>${['да', 'нет'].map(v => `<button type="button" class="fl-opt" data-fl-bandage="${v}" aria-pressed="${(Q().childBandage || 'нет') === v}">${v === 'да' ? 'Да' : 'Нет'}</button>`).join('')}</div>` : '';
    return `<div class="fl-age"><b>${S.ageGroup === 'child' ? 'Для ребёнка' : 'В старшем возрасте'}</b>${esc(t)}${ask}</div>`; };

  /* ---------- Дата приёма и напоминание ---------- */
  const REM = [['both', 'за день и в день приёма'], ['day', 'за день'], ['same', 'в день приёма'], ['off', 'не напоминать']];
  const NO_APPT = ['H01', 'S01', 'S03', 'S04', 'S05'];
  const APPT_T = { H02: 'Осмотр после выписки', H03: 'Визит к врачу', H04: 'Приём врача: боль', H05: 'Встреча со специалистом по реабилитации', H06: 'Осмотр кожи и раны',
    D01: 'Лечащий врач: направление на МСЭ', D02: 'Медорганизация: направление на МСЭ', D03: 'Проверка ИПРА', D04: 'Бюро МСЭ: уточнение ИПРА', D05: 'Осмотр: заключение о протезе',
    D06: 'СФР: заявление на протез', D07: 'Протезная организация по направлению СФР', D08: 'Бюро МСЭ или СФР: решение',
    P01: 'Консультация протезиста', P02: 'Примерка протеза', P03: 'Выдача протеза', P04: 'Обучение с протезом', P05: 'Протезист: посадка протеза',
    P06: 'Сервис: неисправный протез', P07: 'СФР: ремонт или замена', P08: 'СФР: плановая замена', S02: 'Визит с сопровождением' };
  const apptT = k => APPT_T[k.split('@')[0]] || C[k.split('@')[0]].t;
  const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return iso && d.toISOString ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : ''; };
  const apptText = g => `${fd(g.date)}${g.time ? ', ' + g.time : ''}${g.place ? ' · ' + g.place : ''}`;
  // Когда придёт напоминание — простыми словами, с датами
  function remWhen(g) {
    const rem = g.remind || 'both'; if (rem === 'off') return 'Напоминание выключено.';
    const parts = [];
    if (rem !== 'same') { const d = addDays(g.date, -1); if (d >= today()) parts.push('накануне, ' + fd(d)); }
    if (rem !== 'day') parts.push('утром в день приёма, ' + fd(g.date));
    if (!parts.length) parts.push('утром в день приёма, ' + fd(g.date));
    const live = window.OSNOVA_API && window.OSNOVA_API.on && window.OSNOVA_API.on() && window.OSNOVA_API.token;
    return 'Напомним ' + parts.join(' и ') + (live ? ' — SMS и уведомлением.' : ' — уведомлением в приложении. Чтобы напоминание пришло, даже если приложение закрыто, добавьте приём в календарь телефона.');
  }
  function apptHTML(x, key) {
    if (NO_APPT.includes(x.c.id)) return '';
    const g = get(key), rem = g.remind || 'both', past = g.date && g.date < today();
    return `<div class="fl-box card" id="flAppt"><b class="fl-bt">Дата приёма: ${esc(apptT(key))}</b>
      <p class="small muted" style="margin:0 0 8px">Запишите, когда и куда идти, — приложение напомнит.</p>
      <div class="fl-form"><label class="small fl-lab">Дата <input type="date" class="registration-input fl-sel" id="flDate" min="${today()}" value="${esc(g.date || '')}"></label>
        <label class="small fl-lab">Время <input type="time" class="registration-input fl-sel" id="flTime" value="${esc(g.time || '')}"></label></div>
      <label class="small fl-lab">Куда (кабинет, адрес) <input type="text" class="registration-input fl-sel" id="flPlace" maxlength="80" placeholder="Например: поликлиника, каб. 12" value="${esc(g.place || '')}"></label>
      <label class="small fl-lab">Напомнить <select class="registration-input fl-sel" id="flRemind">${REM.map(([v, t]) => `<option value="${v}" ${rem === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <button type="button" class="btn btn-primary btn-block fl-apptsave" data-fl-apptsave="${esc(key)}">Сохранить и напомнить</button>
      <p class="small fl-err" id="flApptErr" role="alert" hidden>Выберите дату приёма</p>
      ${g.date && !past ? `<div class="fl-saved" role="status"><b>Сохранено</b><span>Приём: ${esc(apptText(g))}</span><span>${esc(remWhen(g))}</span></div>
        <p class="small fl-ok" hidden>Приём: ${esc(apptText(g))}${rem !== 'off' ? ' · напомним ' + REM.find(r => r[0] === rem)[1] : ''}</p>
        <div class="fl-btns"><button type="button" class="btn btn-ghost" data-fl-ics="${esc(key)}">Добавить в календарь телефона</button><button type="button" class="btn btn-quiet" data-fl-apptdel="${esc(key)}">Убрать дату</button></div>` : ''}
      ${past ? `<p class="small fl-w" style="margin:8px 0 0">Приём ${esc(fd(g.date))} прошёл. Если он состоялся — отметьте «Сделано»; если перенесли — укажите новую дату.</p>` : ''}
    </div>`;
  }
  async function syncReminder(key) { // с сервером — SMS-напоминание; без сервера — в приложении и в календаре телефона
    const g = get(key), API = window.OSNOVA_API; if (!g.date || !API || !API.on() || !API.token) return false;
    const at = g.date + 'T' + (g.time || '09:00');
    const when = (g.remind === 'off') ? [] : [g.remind !== 'same' ? addDays(g.date, -1) + 'T10:00' : null, g.remind !== 'day' ? g.date + 'T' + (g.time && g.time > '10:00' ? '08:00' : '07:00') : null].filter(Boolean);
    try { await API.post('/me/reminders', { type: 'appointment', card: key, title: apptT(key), place: g.place || '', at, remindAt: when, channels: ['sms', 'push'] }); return true; } catch (e) { return false; }
  }
  function icsFor(key) {
    const g = get(key), c = C[key.split('@')[0]]; if (!g.date) return;
    const d = g.date.replace(/-/g, ''), t = (g.time || '09:00').replace(':', '') + '00';
    const endH = String(Math.min(23, +(g.time || '09:00').slice(0, 2) + 1)).padStart(2, '0');
    const alarms = [];
    if (g.remind !== 'off' && g.remind !== 'same') alarms.push('BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Завтра приём\r\nTRIGGER:-P1D\r\nEND:VALARM');
    if (g.remind !== 'off' && g.remind !== 'day') alarms.push('BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Сегодня приём\r\nTRIGGER:-PT2H\r\nEND:VALARM');
    const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Osnova//RU', 'BEGIN:VEVENT', 'UID:' + key.replace(/\W/g, '') + d + '@osnova',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', `DTSTART:${d}T${t}`, `DTEND:${d}T${endH}${t.slice(2)}`,
      'SUMMARY:' + apptT(key).replace(/[,;]/g, ' '), g.place ? 'LOCATION:' + g.place.replace(/[,;]/g, ' ') : '', 'DESCRIPTION:Основа: ' + (c.prep || '').replace(/[,;\n]/g, ' ').slice(0, 200),
      ...alarms, 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar;charset=utf-8' }));
    a.download = 'priem-' + g.date + '.ics'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  /* Напоминания в приложении: накануне и в день приёма — плашка на «Маршруте» и уведомление в колокольчике */
  function dueAppts() {
    const t = today(), tm = addDays(t, 1), out = [];
    Object.entries(F().st).forEach(([k, g]) => {
      if (!g.date || !C[k.split('@')[0]] || ['done', 'na'].includes(g.st) || g.remind === 'off') return;
      if (g.date === t && g.remind !== 'day') out.push({ k, g, when: 'Сегодня' });
      else if (g.date === tm && g.remind !== 'same') out.push({ k, g, when: 'Завтра' });
    });
    out.forEach(({ k, g, when }) => { const tag = when + g.date; if (g.notified === tag) return; g.notified = tag;
      if (typeof pushNotif === 'function') { S.notifs = (S.notifs || []).filter(n => !(n.k === 'appt' && n.card === k)); pushNotif({ k: 'appt', card: k, t: `${when}: ${apptT(k)}`, d: apptText(g), w: when.toLowerCase() }); } });
    return out;
  }
  function upcoming() {
    return Object.entries(F().st).filter(([k, g]) => g.date && g.date >= today() && C[k.split('@')[0]] && !['done', 'na'].includes(g.st))
      .sort((a, b) => (a[1].date + (a[1].time || '')).localeCompare(b[1].date + (b[1].time || ''))).slice(0, 3);
  }

  /* ---------- База знаний к каждой карточке: статьи справочника (с обложками) и пошаговые иллюстрации ---------- */
  const KB = { // [для ноги], [для руки]; статьи про документы, психологию и близких — общие
    H02: [['post-08', 'post-02'], ['arm-12', 'arm-02']],
    H03: [['post-02', 'post-03'], ['arm-04', 'arm-02']],
    H04: [['post-05', 'post-06', 'post-08'], ['arm-06', 'arm-12']],
    H05: [['post-07', 'post-04', 'move-03'], ['arm-05', 'arm-02']],
    H06: [['post-02', 'pros-02', 'post-04'], ['arm-04', 'arm-03']],
    D01: [['law-01'], ['law-01']],
    D02: [['law-01'], ['law-01']],
    D03: [['law-01', 'law-02'], ['law-01', 'arm-08']],
    D04: [['law-01', 'law-03'], ['law-01', 'law-03']],
    D05: [['sec-01', 'prep-03', 'law-03'], ['sec-02', 'arm-09']],
    D06: [['law-02', 'law-03'], ['arm-08', 'law-03']],
    D07: [['law-02', 'law-03'], ['arm-08', 'law-03']],
    D08: [['law-01'], ['law-01']],
    P01: [['prep-03', 'prep-02', 'prep-05', 'prep-04'], ['arm-09', 'arm-13', 'arm-01']],
    P02: [['pros-01', 'prep-01'], ['arm-10', 'arm-09']],
    P03: [['pros-03', 'pros-05', 'pros-07'], ['arm-11', 'arm-10']],
    P04: [['pros-04', 'pros-06', 'move-01', 'move-02'], ['arm-10', 'arm-05', 'arm-11']],
    P05: [['pros-04', 'post-03', 'pros-05'], ['arm-11', 'arm-04']],
    P06: [['pros-05'], ['arm-11']],
    P07: [['pros-05', 'law-02'], ['arm-11', 'arm-08']],
    P08: [['sec-01', 'move-06', 'law-02'], ['sec-02', 'arm-08']],
    S03: [['psy-01', 'psy-02'], ['arm-07', 'psy-02']],
    S04: [['psy-03'], ['psy-03']],
    S05: [['move-04', 'move-08', 'pros-08'], ['arm-07', 'arm-11']]
  };
  const limbOf = x => { const l = x.it && x.it.limb; if (l) return l; const b = typeof routeBranchSafe === 'function' ? routeBranchSafe() : 'leg'; return b; };
  function kbList(x) {
    const m = KB[x.c.id]; if (!m || typeof artById !== 'function') return [];
    const l = limbOf(x), ids = l === 'arm' ? m[1] : l === 'both' ? [...m[0], ...m[1]] : m[0];
    const out = [...new Set(ids)];
    if (x.c.id === 'D06' && S.svo) out.push('svo-rights');
    return out.map(id => artById(id)).filter(Boolean).slice(0, 4);
  }
  function kbGallery(x) {
    if (x.c.id !== 'H06' || typeof galleryHTML !== 'function') return '';
    const l = limbOf(x); // серия — по каждой стороне и уровню отдельно; для вычленения в плече и тазобедренном суставе серии нет
    return typeof bandageBySide === 'function' ? bandageBySide(l === 'arm' ? 'arm' : 'leg') : '';
  }
  function kbHTML(x, key) {
    const list = kbList(x), gal = kbGallery(x);
    if (!list.length && !gal) return '';
    return `<section class="fl-kb"><div class="fl-kb-h"><b>База знаний</b><span class="small muted">${list.length ? list.length + ' ' + (list.length === 1 ? 'статья' : list.length < 5 ? 'статьи' : 'статей') : ''}</span></div>
      ${gal ? `<div class="card" style="padding:12px">${gal}</div>` : ''}
      ${list.map(a => `<button type="button" class="fl-art" data-fl-art="${esc(a.id)}" data-fl-from="${esc(key)}">
        ${a.cover ? `<img src="${esc(a.cover)}" alt="" loading="lazy" onerror="this.remove()">` : ''}
        <span style="flex:1;min-width:0"><b>${esc(a.t)}</b>${a.l ? `<span class="small muted">${esc(a.l)}</span>` : ''}</span>
        <span aria-hidden="true" style="color:var(--blue);font-weight:700">→</span></button>`).join('')}
      <p class="small muted" style="margin:4px 0 0">Материалы справочные. Следуйте назначениям вашей медицинской команды.</p></section>`;
  }
  function kbTeaser(x) {
    const list = kbList(x); if (!list.length) return '';
    return `<button type="button" class="fl-kbn" data-fl-card="${esc(x.key)}">${list[0].cover ? `<img src="${esc(list[0].cover)}" alt="" loading="lazy" onerror="this.remove()">` : ''}База знаний · ${list.length} ${list.length === 1 ? 'статья' : list.length < 5 ? 'статьи' : 'статей'}</button>`;
  }

  /* ---------- Отрисовка ---------- */
  let OWN = null; // какая шторка открыта модулем маршрута: { type: 'card', key } | { type: 'anketa', snap }
  const head = (eyebrow, title) => `<div class="sheet-head"><div style="flex:1"><div class="eyebrow">${eyebrow}</div><h2 id="sheetTitle" style="margin-top:8px">${title}</h2></div>
    <button class="icon-btn" data-close="1" aria-label="Закрыть">${svg(ic.close)}</button></div>`;
  const grpName = x => x.group ? 'протезы: ' + x.group.map(it => (it.limb === 'arm' ? 'рука' : 'нога') + (it.side === 'R' ? ' справа' : it.side === 'L' ? ' слева' : '')).join(' и ') : '';
  const lbl = x => ['P06', 'P07'].includes(x.c.id) && brokenAsk() ? ' · уточните, какой протез' : x.group ? ' · ' + esc(grpName(x)) : x.it && items().length > 1 ? ' · ' + esc(itemName(x.it)) : '';
  function waitLine(g) {
    if (g.st !== 'doing' || !g.who || g.who === 'patient' || futureConf(g)) return '';
    return 'Ждём: ' + WHO[g.who] + (g.date && g.dateConf ? ' · ' + fd(g.date) : '');
  }
  function subLine(x) {
    const g = get(x.key), w = waitLine(g);
    if (w) return [w, 'fl-w'];
    if (futureConf(g)) return [`${apptT(x.key)}: ${apptText(g)}`, 'fl-ok'];
    if (g.st === 'doing') return ['В процессе — ход за вами', 'fl-w'];
    if (g.st === 'done') return ['Сделано · ' + (g.conf ? SRC[g.src] : 'пациент сообщил'), 'fl-ok'];
    if (g.st === 'na') return ['Не актуально', ''];
    return ['', ''];
  }
  function row(x, opt) {
    const g = get(x.key), k = x.c.dir, [sub, cls] = subLine(x), w = cls === 'fl-w' && sub.startsWith('Ждём');
    const label = opt && opt.inDir ? (x.it && items().length > 1 ? `<span class="fl-li-k">${esc(itemName(x.it))}</span>` : '') : `<span class="fl-li-k">${DIRS[k]}${lbl(x)}</span>`;
    return `<button type="button" class="fl-li ${g.st === 'done' ? 'ok' : g.st === 'na' ? 'na' : w ? 'wait' : g.st}" data-fl-card="${esc(x.key)}" style="--c:var(--fl-${k})">
      <span class="fl-num" aria-hidden="true">${g.st === 'done' ? svg(ic.check) : ''}</span>
      <span class="fl-li-b">${label}<b>${esc(x.c.t)}</b>${sub ? `<span class="fl-li-s ${cls}">${esc(sub)}</span>` : opt && opt.lead ? `<span class="fl-li-s">${esc(x.c.text.split('. ')[0])}.</span>` : ''}${afterHint(x) ? `<span class="fl-li-s fl-after">${afterHint(x)}</span>` : ''}${curNote(x.key)}</span>
      <span class="fl-chev" aria-hidden="true">›</span></button>`;
  }
  const live = () => { const A = window.OSNOVA_API; return !!(A && A.on() && A.token); }; // есть ли связь с сервером службы
  const helpBtn = key => live() ? `<button type="button" class="btn btn-ghost" data-fl-help="${esc(key)}">Нужна помощь</button>`
    : `<a class="btn btn-ghost fl-nw" href="tel:${PHONE}">Позвонить в службу</a>`; // переписка не подключена — сразу звонок
  function mainBtn(x, inCard) {
    const id = x.c.id, m = M(id);
    if (inCard && !['tel', 'url', 'help', 'curator'].includes(m.act)) { // внутри карточки — конкретное действие, а не повторное открытие
      if (!NO_APPT.includes(id)) return `<button type="button" class="btn btn-primary" data-fl-appt="1">Указать дату приёма</button>`;
      if (get(x.key).st === 'todo') return `<button type="button" class="btn btn-primary" data-fl-st="doing">Отметить: начато</button>`;
      return '';
    }
    if (m.act === 'tel') return `<a class="btn btn-primary" href="tel:112">Позвонить 112</a><a class="btn btn-ghost" href="tel:103">Позвонить 103</a>`;
    if (m.act === 'url') return `<a class="btn btn-primary" href="${esc(DATA.src[m.url].url)}" target="_blank" rel="noopener">${esc(x.c.btn)}</a>`;
    return `<button type="button" class="btn btn-primary" data-fl-go="${esc(x.key)}">${esc(x.c.btn)}</button>`;
  }
  function mainCard(x) {
    const k = x.c.dir, [sub, cls] = subLine(x);
    return `<section class="card fl-main" style="--c:var(--fl-${k})">
      <div class="fl-li-k">Главное сейчас · ${DIRS[k]}${lbl(x)}</div>
      <h2>${esc(x.c.t)}</h2>
      <p>${esc(x.c.text)}</p>
      ${ageBox(x.c.id, x)}
      <div class="fl-kv"><span>Куда обратиться</span>${esc(x.c.where)}</div>
      <div class="fl-kv"><span>Что подготовить</span>${esc(x.c.prep)}</div>
      ${sub ? `<p class="small ${cls}" style="margin:8px 0 0">${esc(sub)}</p>` : ''}
      <div class="fl-btns">${mainBtn(x)}<button type="button" class="btn btn-ghost" data-quick-done="${esc(x.key)}">${svg(ic.check, 'ck')} Сделано</button>${helpBtn(x.key)}</div>
      <button type="button" class="fl-inl" data-fl-card="${esc(x.key)}">Отметить статус и подробнее</button>
      ${kbTeaser(x)}
    </section>`;
  }
  const curNote = key => { const t = F().tasks.find(x => x.ref === key && x.open); if (!t) return '';
    if (!t.ct) return `<span class="fl-cur">Куратор: ${esc(t.t)}</span>`; // запрос, принятый сервером
    return `<span class="fl-cur">${live() ? 'Куратор' : 'Для куратора'}: ${esc(lc(t.ct))}${live() && t.next ? ' · связь до ' + fd(t.next) : ''}${live() ? '' : ' (передастся при подключении к службе)'}</span>`; };
  const curResult = key => { const t = F().tasks.filter(x => x.ref === key && !x.open && x.res && x.ct).slice(-1)[0]; return t ? `<p class="small fl-ok" style="margin:6px 0 0">Куратор сообщил${t.closed ? ' ' + fd(t.closed) : ''}: ${esc(t.res)}</p>` : ''; };

  /* узел пути: пройденный шаг, следующий или ожидание ответа */
  function pgNode(x, kind) {
    const [sub, cls] = subLine(x), k = x.c.dir;
    return `<button type="button" class="pg-node is-${kind}" data-fl-card="${esc(x.key)}" style="--c:var(--fl-${k})">
      <span class="pg-dot" aria-hidden="true">${kind === 'done' ? '✓' : kind === 'wait' ? '…' : ''}</span>
      <span class="pg-tx"><span class="pg-k">${DIRS[k]}${lbl(x)}</span><b>${esc(x.c.t)}</b>${sub && kind !== 'done' ? `<span class="pg-s ${cls}">${esc(sub)}</span>` : ''}${kind === 'next' && afterHint(x) ? `<span class="pg-s fl-after">${afterHint(x)}</span>` : ''}</span>
      <span class="sr-only">${kind === 'done' ? ' — пройдено' : kind === 'wait' ? ' — ждём ответа' : ' — следующий шаг'}</span><span class="fl-chev" aria-hidden="true">›</span></button>`;
  }
  /* «Почему такой маршрут»: на каких ответах анкеты он построен — чтобы было видно и легко исправить */
  function basisHTML() {
    const q = Q(), st = it => it.state === 'issued' ? (it.auto === 'pros' || (!it.byUser && S.secondary === true) ? 'протез есть (из анкеты)' : 'протез получен') : ((ITEM_ST.find(x => x[0] === (it.state || '')) || ['', ''])[1] || 'протеза пока нет');
    const lvl = it => { const L = (typeof LEVEL !== 'undefined' && LEVEL[it.level]) || null; return L ? L.name.replace(/\s*—\s*точно не знаю/, '') : (it.level && !/^Протез/.test(it.level) ? it.level : ''); };
    const rows = items().map(it => `<li><b>${esc(itemName(it).replace(/^Протез /, '').replace(/^ноги/, 'Нога').replace(/^руки/, 'Рука').replace(/^Протез$/, 'Конечность не указана'))}</b>${lvl(it) ? ' · ' + esc(lvl(it)) : ''}<span>${esc(st(it) === 'ещё не обращались' ? 'протеза пока нет, к протезисту ещё не обращались' : st(it))}</span></li>`).join('');
    const why = (REASONS.find(r => r[0] === q.reason) || ['', 'не указан'])[1];
    return `<details class="card fl-basis"><summary><b>Почему такие шаги</b><span class="small muted">Маршрут собран по вашим ответам. Если что-то не так — исправьте.</span></summary>
      <ul class="fl-basis-l">${rows}</ul>
      <p class="small" style="margin:6px 0 0">Повод обращения: <b>${esc(why)}</b>${q.reasonOk ? '' : ' (предположение)'}.</p>
      <p class="small muted" style="margin:6px 0 0">Здоровье, документы, протез и поддержка идут параллельно: не нужно ждать, пока закончится одно, чтобы начать другое. Внутри направления шаги идут по порядку — когда вы отмечаете шаг выполненным, открывается следующий. Сами по себе шаги не переходят — решение принимаете вы и специалист.</p>
      <button type="button" class="btn btn-ghost btn-block" data-fl-anketa="1" style="margin-top:10px">Исправить ответы</button></details>`;
  }
  window.renderRoute = renderRoute = function () {
    prefill();
    const openDet = new Set($$('#scr-route details[open]').map(d => d.dataset.k));
    const { main, now, wait } = feed(), shown = instances(), f = F();
    const unk = !Q().reasonOk || !S.ageGroup || items().some(it => !it.limb) ? 1 : 0;
    const openList = instances().filter(isOpen);
    const doneKeys = Object.entries(f.st || {}).filter(([k, g]) => g.st === 'done' && C[k.split('@')[0]]).sort((a, b) => String(a[1].upd || '').localeCompare(String(b[1].upd || '')));
    const section = k => {
      const list = shown.filter(x => x.c.dir === k);
      const others = DATA.cards.filter(c => c.dir === k && c.id !== 'H01' && !list.some(y => y.c.id === c.id)).map(c => ({ key: keyOf(c.id, issuedItems()[0] || items()[0]), c, it: M(c.id).item ? (issuedItems()[0] || items()[0]) : null }));
      return `<section class="card fl-dir" style="--c:var(--fl-${k})"><div class="fl-dir-h"><div><b>${DIRS[k]}</b><span class="small muted">${DIR_INFO[k]}</span></div></div>
        ${k === 'd' ? '<button type="button" class="fl-inl" data-goto-docs="1">Мои документы — чек-листы МСЭ, ИПРА и сертификата →</button>' : ''}
        ${list.length ? `<div class="fl-list fl-plain">${list.map(x => row(x, { inDir: 1 })).join('')}</div>` : '<p class="small muted" style="margin:8px 0">Сейчас здесь для вас ничего нет.</p>'}
        ${others.length ? `<details class="fl-det" data-k="${k}"${openDet.has(k) ? ' open' : ''}><summary>Другие карточки · ${others.length}</summary><div class="fl-list fl-plain">${others.map(x => row(x, { lead: 1, inDir: 1 })).join('')}</div></details>` : ''}</section>`;
    };
    $('#scr-route').innerHTML = `
    <div class="fl-sos"><a href="tel:112" aria-label="Экстренная помощь: позвонить 112. Также можно звонить 103"><b>Экстренная помощь</b> 112 / 103</a><button type="button" class="fl-sos-i" data-fl-card="H01" aria-label="Что делать при угрозе жизни">?</button></div>
    <div class="fl-top pg-top"><div class="pg-art" aria-hidden="true"></div><div style="flex:1;min-width:0"><div class="eyebrow">${isCarer() ? 'Путь близкого' : 'Ваш путь'}</div><h2 style="font-size:1.35rem;margin:4px 0 0">Шаги восстановления</h2>
      <div class="pg-prog"><span class="pg-prog-t">Пройдено <b>${doneKeys.length}</b> из <b>${doneKeys.length + openList.length}</b> шагов</span>
        <div class="pg-bar" role="progressbar" aria-label="Пройдено шагов" aria-valuemin="0" aria-valuemax="${doneKeys.length + openList.length}" aria-valuenow="${doneKeys.length}"><i style="width:${doneKeys.length + openList.length ? Math.round(doneKeys.length / (doneKeys.length + openList.length) * 100) : 0}%"></i></div></div>
      <div class="pg-dirs">${['h', 'd', 'p', 's'].map(k => { const o = openList.filter(x => x.c.dir === k).length, d = doneKeys.filter(([kk]) => C[kk.split('@')[0]].dir === k).length; return o + d ? `<span class="pg-dir" style="--c:var(--fl-${k})"><i></i>${DIRS[k]} ${d}/${o + d}</span>` : ''; }).join('')}</div></div></div>
    ${(() => { const due = dueAppts(), up = upcoming(); if (!due.length && !up.length) return '';
      return `<section class="card fl-appts">${due.map(({ k, g, when }) => `<button type="button" class="fl-due" data-fl-card="${esc(k)}"><b>${when}: ${esc(apptT(k))}</b><span>${esc(apptText(g))}</span></button>`).join('')}
        ${up.filter(([k]) => !due.some(d => d.k === k)).length ? `<div class="eyebrow" style="margin:${due.length ? '10px' : '0'} 0 4px">Ближайшие приёмы</div>${up.filter(([k]) => !due.some(d => d.k === k)).map(([k, g]) => `<button type="button" class="fl-up" data-fl-card="${esc(k)}"><b class="num">${esc(fd(g.date))}${g.time ? ' · ' + esc(g.time) : ''}</b><span>${esc(apptT(k))}</span></button>`).join('')}` : ''}</section>`; })()}
    ${basisHTML()}
    ${levelUnknown() ? `<section class="card fl-alert" style="padding:14px 16px;margin-bottom:12px"><b>Уровень ампутации не указан.</b><p>Уточните его в анкете или попросите куратора — без этого не подобрать упражнения и материалы.</p><div class="fl-btns" style="margin-top:4px"><button type="button" class="btn btn-primary" data-fl-redo="1">Уточнить в анкете</button></div></section>` : ''}
    ${isCarer() ? '<p class="small muted" style="margin:0 0 10px">Карточки написаны от лица пациента: «вас» — это ваш близкий. Отмечайте то, что сделано вместе с ним.</p>' : ''}
    ${!Q().reasonOk ? `<button type="button" class="card fl-ask" data-fl-anketa="1"><b>Уточните, с чем вы обратились <span class="fl-badge">!</span></b><span class="small">Сейчас маршрут собран по предположению: «${esc((REASONS.find(r => r[0] === Q().reason) || ['', 'не знаю'])[1])}». Два коротких вопроса — и шаги будут точнее.</span></button>`
      : unk ? `<button type="button" class="card fl-ask" data-fl-anketa="1"><b>Ответьте на пару вопросов <span class="fl-badge">!</span></b><span class="small">Не хватает ответа о возрасте или уровне ампутации — шаги будут точнее.</span></button>` : ''}
    ${(S.hints || {}).how ? '' : `<section class="card fl-how hint-box" aria-label="Как устроен путь"><button type="button" class="hint-x" data-hint-close="how" aria-label="Закрыть пояснение">×</button><b>Двигайтесь сразу по всем направлениям</b>
      <div class="fl-how-d">${['h', 'd', 'p', 's'].map(k => `<span class="pg-dir" style="--c:var(--fl-${k})"><i></i>${DIRS[k]}</span>`).join('')}</div>
      <p>Направления идут параллельно. Например, документы можно оформлять и консультацию протезиста обсуждать, пока заживает рана, — так протез получится раньше.</p>
      <p>${isCarer() ? 'На экране «Сегодня» — комфортный план на день для вашего близкого из этих шагов.' : 'На экране «Сегодня» — комфортный план на день из этих шагов.'} <button type="button" class="fl-inl" data-td-go="today">Открыть «Сегодня» →</button></p></section>`}
    <section class="path-map pg-path" aria-label="Путь: пройденные и следующие шаги">
      ${doneKeys.length > 2 ? `<div class="pg-more">Пройдено раньше: ${doneKeys.length - 2}</div>` : ''}
      ${doneKeys.slice(-2).map(([k]) => findX(k)).filter(Boolean).map(x => pgNode(x, 'done')).join('')}
      <div class="pg-node is-cur" aria-hidden="true"><span class="pg-dot">★</span><span class="pg-here">Вы здесь</span></div>
      ${main ? mainCard(main) : `<section class="card fl-main" style="--c:var(--fl-s)"><h2>Сейчас от вас ничего не нужно</h2><p>${live() ? "Если появились вопросы — напишите куратору или позвоните в службу" : "Если появились вопросы — позвоните в службу"}: <span class="fl-nw">${PHONE_T}</span>.</p><div class="fl-btns">${live() ? '<button type="button" class="btn btn-primary" data-fl-cur="1">Написать куратору</button>' : ''}<a class="btn ${live() ? 'btn-ghost' : 'btn-primary'} fl-nw" href="tel:${PHONE}">Позвонить ${PHONE_T}</a></div></section>`}
      ${now.length ? `<div class="pg-lbl">Дальше</div>${now.map(x => pgNode(x, 'next')).join('')}` : ''}
      ${wait.length ? `<div class="pg-lbl">Ждём ответа</div>${wait.map(x => pgNode(x, 'wait')).join('')}` : ''}
      ${openList.length - (main ? 1 : 0) - now.length - wait.length > 0 ? `<div class="pg-more">И ещё шагов: ${openList.length - (main ? 1 : 0) - now.length - wait.length} — в разделах ниже</div>` : ''}
    </section>
    <div class="fl-h2">Все шаги по разделам</div>
    ${['h', 'd', 'p', 's'].map(section).join('')}
    <div class="pg-foot"><button type="button" class="fl-link" data-fl-anketa="1">Изменить ответы о себе</button>
    ${f.ev.length ? `<button type="button" class="fl-link" data-fl-history="1">История · ${f.ev.length}</button>` : ''}</div>
    ${documentGlossary()}`;
  };

  /* ---------- Карточка ---------- */
  function findX(key) { const [id, iid] = key.split('@'); if (id === 'P01') { const g = instances(true).find(x => x.c.id === 'P01'); if (g) return g; } const it = iid ? items().find(i => i.id === iid) || items()[0] : null; return C[id] ? { key, c: C[id], it } : null; }
  function inlineQ(x) {
    const id = x.c.id, q = Q(), b = (attr, v, t, on) => `<button type="button" class="fl-opt" ${attr}="${esc(v)}" aria-pressed="${!!on}">${t}</button>`;
    if (id === 'D03') return `<div class="fl-box card"><b class="fl-bt">Нужный протез указан в ИПРА?</b><div class="fl-opts">${b('data-fl-ipra', 'да', 'да, указан', q.ipraMatch === 'да')}${b('data-fl-ipra', 'нет', 'нет или параметры не совпали', q.ipraMatch === 'нет')}${b('data-fl-ipra', 'ошибка', 'в ИПРА ошибка', q.ipraMatch === 'ошибка')}${b('data-fl-ipra', '', 'не знаю', !q.ipraMatch)}</div></div>`;
    if (id === 'P06' && brokenAsk()) return `<div class="fl-box card"><b class="fl-bt">Какой протез неисправен?</b><div class="fl-opts">${issuedItems().map(it2 => b('data-fl-broken', it2.id, esc(itemName(it2)), !!it2.broken)).join('')}${b('data-fl-broken', '*', 'оба', false)}</div>
      <p class="small muted" style="margin:6px 0 0">Отметка относится только к выбранному протезу — статус исправного не меняется.</p></div>`;
    if (id === 'P06') return `<div class="fl-box card"><b class="fl-bt">Что ответил сервис?</b><div class="fl-opts">${b('data-fl-svc', 'ok', 'вопрос решён', q.svc === 'ok')}${b('data-fl-svc', 'no', 'гарантия закончилась или не может решить', has('warranty'))}${b('data-fl-svc', '', 'ещё не обращался', !q.svc && !has('warranty'))}</div></div>`;
    if (id === 'P01' && x.it) return `<div class="fl-box card"><b class="fl-bt">Что уже произошло?</b><div class="fl-opts">${b('data-fl-ev', 'booked', 'записался(-ась) на консультацию', x.it.state === 'booked')}${b('data-fl-ev', 'consult', 'консультация прошла', x.it.state === 'consult')}</div>
      <p class="small muted" style="margin:6px 0 0">Открытие карточки статус не меняет — отметьте, что было на самом деле.</p></div>`;
    if (id === 'P03' && x.it) return `<div class="fl-box card"><b class="fl-bt">Получение протеза</b><div class="fl-opts">${b('data-fl-ev', 'issued', 'получил(а), изделие соответствует', x.it.state === 'issued')}${b('data-fl-ev', 'remark', 'есть замечание к посадке или виду', x.it.state === 'remark')}${b('data-fl-ev', 'refused', 'отказался(-ась) от получения', x.it.state === 'refused')}</div>${x.it.state === 'remark' ? '<p class="small" style="margin:8px 0 0">Скажите об отличии до подписания документов о выдаче. Изделие не считается принятым, пока вы не подтвердите.</p>' : ''}${x.it.state === 'refused' ? '<p class="small" style="margin:8px 0 0">Отказ сохранён отдельно. Сообщите о нём в СФР или протезную организацию, чтобы решить, что дальше.</p>' : ''}</div>`;
    if (id === 'P03_OLD' && x.it) return `<div class="fl-box card"><b class="fl-bt">Изделие соответствует согласованному?</b><div class="fl-opts">${b('data-fl-match', 'yes', 'да', x.it.state === 'issued')}${b('data-fl-match', 'no', 'нет, есть замечание', x.it.state === 'remark')}</div>${x.it.state === 'remark' ? '<p class="small" style="margin:8px 0 0">Скажите об отличии до подписания документов о выдаче. Изделие не считается принятым, пока вы не подтвердите.</p>' : ''}</div>`;
    return '';
  }
  /* ---------- Карточка: дополнения из прототипа «параллельный маршрут» ---------- */
  const optB = (attr, v, t, on) => `<button type="button" class="fl-opt" ${attr}="${esc(v)}" aria-pressed="${!!on}">${esc(t)}</button>`;
  function happenedHTML(x, key) { // «Что произошло»: последнее событие по карточке — дата и источник
    const g = get(key), e = F().ev.filter(v => v.key === key).slice(-1)[0];
    const txt = e ? `${esc(e.t)} <span class="muted">· ${esc(fd(e.d))}${e.src ? ', ' + esc(SRC_EV[e.src] || '') : ''}</span>`
      : g.st !== 'todo' ? `${ST[g.st]} <span class="muted">· ${g.conf ? SRC[g.src] : 'пациент сообщил'}${g.upd ? ', ' + fd(g.upd) : ''}</span>` : 'Пока ничего не отмечено.';
    return `<div class="fl-kv fl-happened"><span>Что произошло</span>${txt}</div>`;
  }
  function whoHTML(x, key) { // «Кто действует» и «Подтверждение и связь»
    const id = x.c.id; if (['H01', 'H03', 'S01'].includes(id)) return '';
    const g = get(key), w = WAIT_ORG[id], isW = g.st === 'doing' && g.who && g.who !== 'patient', fin = ['done', 'na'].includes(g.st);
    const st = g.st === 'todo' ? ST.todo : ST[g.st] + ' · ' + (g.conf ? SRC[g.src] : g.src === 'org' ? 'пациент сообщил об ответе организации' : 'пациент сообщил') + (g.upd ? ' · обновлено ' + fd(g.upd) : '');
    return `<div class="fl-box card fl-who-box">
      ${w ? `<b class="fl-bt">Кто действует</b><p class="small" style="margin:0">${fin ? 'Шаг завершён.' : isW ? 'Документы переданы. Ждём ответа: ' + esc(WHO[g.who] || 'организация') + '.' : 'Сейчас действие за вами.'}</p>
        ${fin ? '' : `<div class="fl-btns"><button type="button" class="btn btn-ghost" data-fl-wait="${isW ? 'me' : w}">${isW ? 'Ответа ещё нет — действие снова за мной' : 'Я передал(а) документы — жду ответа'}</button></div>`}` : ''}
      <b class="fl-bt"${w ? ' style="margin-top:14px"' : ''}>Подтверждение и связь</b>
      <p class="small muted" style="margin:0">Статус: ${esc(st)}</p>${curNote(key) ? `<p class="small" style="margin:6px 0 0">${curNote(key)}</p>` : ''}${curResult(key)}
      <div class="fl-btns">${w && g.st !== 'done' ? '<button type="button" class="btn btn-ghost" data-fl-answer="1">Ответ уже пришёл</button>' : ''}<button type="button" class="btn btn-ghost" data-fl-problem="1">Возникла проблема</button><button type="button" class="btn btn-ghost" data-fl-askc="1">Попросить куратора подобрать контакт</button></div>
      <p class="small muted" style="margin:8px 0 0">Ваша отметка — «пациент сообщил». Переход подтверждает специалист.</p></div>`;
  }
  function waysHTML() { // три способа получить протез
    const w = Q().way || '';
    return `<div class="fl-box card"><b class="fl-bt">Три способа получить протез</b>
      ${WAYS.filter(v => v[2]).map(v => `<div class="fl-way${w === v[0] ? ' on' : ''}">${esc(v[2])}${w === v[0] ? ' <b class="fl-ok">— ваш выбор</b>' : ''}</div>`).join('')}
      <div class="fl-sub">Способ получения</div><div class="fl-opts">${WAYS.map(v => optB('data-fl-way', v[0], v[1], w === v[0])).join('')}</div>
      ${w ? '' : '<p class="small muted" style="margin:6px 0 0">Неизвестно — выберите, когда решите.</p>'}</div>`;
  }
  function makeHTML(x, key) { // P02: события изготовления
    const evs = F().ev.filter(e => e.key === key && e.mk);
    return `<div class="fl-box card" id="flMake"><b class="fl-bt">Как идёт изготовление</b>
      <p class="small muted" style="margin:0 0 4px">Повторная примерка — обычное дело. Кто и когда с вами связывается:</p>
      ${MAKE.map(([k, n, w]) => { const last = evs.filter(e => e.mk === k).slice(-1)[0];
        return `<div class="fl-mk"><span><b>${esc(n)}</b><span class="small muted">${esc(w)}</span></span>${last ? `<span class="small ${last.conf ? 'fl-ok' : 'fl-w'} fl-nw">${esc(fd(last.d))}${last.conf ? ' ✓<span class="sr-only"> дата подтверждена</span>' : ' · не подтв.<span class="sr-only"> дата не подтверждена</span>'}</span>` : ''}</div>`; }).join('')}
      <div class="fl-sub" style="margin-top:12px">Отметить событие</div>
      <div class="fl-mkf"><label class="small fl-lab">Событие <select class="registration-input fl-sel" id="flMk">${MAKE.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select></label>
        <label class="small fl-lab">Дата <input type="date" class="registration-input fl-sel" id="flMkD" value="${today()}"></label></div>
      <label class="small fl-lab fl-chk" style="margin-top:8px"><input type="checkbox" id="flMkC"> дата подтверждена предприятием</label>
      <p class="small muted" id="flMkWho" style="margin:6px 0 0">${esc(MAKE[0][2])}</p>
      <button type="button" class="btn btn-ghost btn-block" style="margin-top:8px" data-fl-mkadd="1">Добавить событие</button>
      ${evs.length ? `<div class="fl-sub" style="margin-top:12px">Ваши события</div>${evs.slice().sort((a, b) => a.d < b.d ? -1 : 1).map(e => `<div class="fl-ev"><b class="num">${esc(fd(e.d))}</b><div>${esc(e.t)}<span class="small muted" style="display:block">${e.conf ? 'дата подтверждена' : 'дата пока не подтверждена'}${e.d >= today() ? ' · запланировано' : ''}</span></div></div>`).join('')}` : ''}</div>`;
  }
  function posHTML(x, key) { // P03: статус по каждой позиции заказа
    const pos = get(key).pos || {}, list = POS[x.it && x.it.limb === 'arm' ? 'arm' : 'leg'];
    return `<div class="fl-box card"><b class="fl-bt">Позиции заказа</b>
      ${list.map((n, i) => `<label class="fl-pos"><span class="small">${esc(n)}</span><select class="registration-input fl-sel" data-fl-pos="${i}">${POS_ST.map(v => `<option ${(pos[i] || POS_ST[0]) === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`).join('')}
      <p class="small muted" style="margin:8px 0 0">Акт приёма-передачи относится только к этому заказу. Статусы позиций — ваши отметки; они не меняют шаг сами.</p></div>`;
  }
  function rubHTML() { // P05: посадка изделия или медицинская жалоба
    return `<div class="fl-box card"><b class="fl-bt">Что именно?</b><div class="fl-btns">
      <button type="button" class="btn btn-ghost" data-fl-rub="device">Посадка изделия — к протезисту</button>
      <button type="button" class="btn btn-ghost" data-fl-rub="med">Рана, воспаление, боль — к врачу</button></div>
      <button type="button" class="fl-inl" data-fl-h03="1">Рана ухудшается, выделения или температура — «Связаться с врачом сегодня»</button></div>`;
  }
  function extraKV(x) { // P01: как передвигаетесь; P04: цель для руки; P01 при «изменились потребности»
    const id = x.c.id, q = Q(); let h = '';
    if (id === 'P01') {
      if (x.group) h += `<div class="fl-kv"><span>Несколько протезов</span>Достаточно одной записи. Уточните у сотрудников центра, примут ли вас по ${esc(grpName(x).replace('протезы: ', ''))} за один визит и что взять с собой.</div>`;
      const tr = (TRANSFER.find(v => v[0] === q.transfer) || ['', ''])[1];
      h += `<div class="fl-kv"><span>При записи</span>${q.move ? `При записи скажите, как вы передвигаетесь: ${esc(moveT())}${tr ? ', пересаживаетесь ' + esc(tr) : ''}, и уточните, доступен ли вход.` : 'При записи скажите, как вы передвигаетесь, и уточните, доступен ли вход. <button type="button" class="fl-inl" data-fl-anketa="1">Ответить в анкете</button>'}</div>`;
      if (has('needs')) h += `<div class="fl-box card"><b class="fl-bt">Нужен другой вид протеза?</b><div class="fl-opts">${[['да', 'да'], ['нет', 'нет'], ['', 'не знаю']].map(([v, t]) => optB('data-fl-needs', v, t, (q.needsType || '') === v)).join('')}</div>
        <p class="small muted" style="margin:6px 0 0">Если нужен другой вид протеза — потребуется изменить ИПРА: появится карточка «${esc(C.D04.t)}».</p></div>`;
    }
    if (id === 'P04' && limbOf(x) === 'arm') { const gl = ARM_GOAL.find(v => v[0] === q.armGoal);
      h += `<div class="fl-kv"><span>Ваша цель для руки</span>${gl ? esc(gl[2]) : 'Укажите цель в анкете: самообслуживание, работа, освоение управления. <button type="button" class="fl-inl" data-fl-anketa="1">Ответить в анкете</button>'}</div>`; }
    return h;
  }
  function openCard(key) {
    const x = findX(key); if (!x) return;
    const g = get(key), c = x.c, m = M(c.id);
    const srcs = String(c.src || '').split(/\s+/).filter(s => DATA.src[s] && DATA.src[s].url && !['SPEC', 'LOCAL'].includes(s));
    sheet(`${head(DIRS[c.dir] + lbl(x), esc(c.t))}
      ${c.id === 'H01' ? '' : happenedHTML(x, key)}
      <p style="margin:0 0 12px">${esc(c.text)}</p>
      ${ageBox(c.id, x)}
      <div class="fl-kv"><span>Куда обратиться</span>${esc(c.where)}</div>
      <div class="fl-kv"><span>Что подготовить</span>${esc(c.prep)}</div>
      ${extraKV(x)}
      ${afterList(x).length ? `<div class="fl-kv"><span>Обычно после — не блокирует</span>${afterHint(x)}</div>` : ''}
      <div class="fl-btns">${mainBtn(x, 1)}${c.id === 'S01' ? '' : helpBtn(key)}</div>
      ${live() ? '' : '<p class="small muted" style="margin:8px 0 0">Переписка с куратором пока не подключена: ваши отметки сохраняются на этом устройстве. По вопросам звоните в службу.</p>'}
      ${m.practice && typeof planFor === 'function' && planFor(limbOf(x) === 'arm' ? 'arm' : 'leg') > 0 ? '<button type="button" class="btn btn-ghost btn-block" style="margin-top:8px" data-fl-goto="practice">Открыть «Практику» — согласованный план</button>' : ''}
      ${inlineQ(x)}
      ${['D06', 'D07'].includes(c.id) ? waysHTML() : ''}${c.id === 'P02' ? makeHTML(x, key) : ''}${c.id === 'P03' ? posHTML(x, key) : ''}${c.id === 'P05' ? rubHTML() : ''}
      ${apptHTML(x, key)}
      ${kbHTML(x, key)}
      ${['S01', 'H01'].includes(c.id) ? '' : `<div class="fl-box card"><b class="fl-bt">Ваша отметка</b>
        <div class="fl-seg" role="group" aria-label="Статус">${Object.entries(ST).map(([v, t]) => `<button type="button" data-fl-st="${v}" aria-pressed="${g.st === v}">${t}</button>`).join('')}</div>
        <p class="small muted" style="margin:8px 0 0">${g.st === 'todo' ? 'Отметку можно исправить в любой момент.' : (g.conf ? SRC[g.src] : 'Пациент сообщил') + (g.upd ? ' · ' + fd(g.upd) : '') + '. Отметку можно исправить.'}</p></div>`}
      ${whoHTML(x, key)}
      ${srcs.length ? `<details class="fl-det"><summary>Источники</summary>${srcs.map(s => `<a class="small" style="display:block;margin:6px 0" href="${esc(DATA.src[s].url)}" target="_blank" rel="noopener">${esc(DATA.src[s].t)}</a>`).join('')}</details>` : ''}
      ${window.__flowCuratorView ? '<button type="button" class="btn btn-primary btn-block" style="margin-top:10px" data-fl-confirm="1">Подтвердить источником</button>' : ''}`);
    OWN = { type: 'card', key };
  }

  /* ---------- Анкета ---------- */
  function openAnketa() {
    const q = Q(), yn = k => [['да', 'да'], ['нет', 'нет'], ['', 'не знаю']].map(([v, t]) => `<button type="button" class="fl-opt" data-fl-done="${k}" data-fl-v="${v}" aria-pressed="${(q.done[k] || '') === v}">${t}</button>`).join('');
    const snap = OWN && OWN.type === 'anketa' ? OWN.snap : JSON.stringify(q);
    sheet(`${head('Анкета маршрута', 'С чем вы обратились?')}
      <div class="fl-qg" style="margin-top:0">Возраст</div>
      <div class="fl-opts">${(typeof AGE_GROUPS !== 'undefined' ? AGE_GROUPS : []).map(([v, t]) => `<button type="button" class="fl-opt" data-fl-age="${v}" aria-pressed="${S.ageGroup === v}">${esc(t)}</button>`).join('')}</div>
      <div class="fl-qg">Пол — для персонажа в «Практике»</div>
      <div class="fl-opts">${[['m', 'мужской'], ['f', 'женский']].map(([v, t]) => `<button type="button" class="fl-opt" data-fl-gender="${v}" aria-pressed="${S.gender === v}">${t}</button>`).join('')}</div>
      <div class="fl-qg">С чем вы обратились</div>
      <p class="small muted" style="margin:0 0 6px">Выберите один основной повод. Остальное можно добавить позже.</p>
      <div class="fl-opts">${REASONS.map(([v, t]) => `<button type="button" class="fl-opt" data-fl-reason="${v}" aria-pressed="${q.reason === v && q.reasonOk ? 'true' : 'false'}">${t}</button>`).join('')}</div>
      <div class="fl-qg">Что вы уже сделали?</div><p class="small muted" style="margin:0">«Не знаю» не считается «нет».</p>
      ${DONE_Q.map(([k, t]) => `<div class="fl-q"><div class="fl-ql"><b>${t}</b></div><div class="fl-opts">${yn(k)}</div></div>`).join('')}
      ${q.done.ipra === 'да' ? `<div class="fl-q"><div class="fl-ql"><b>Нужный протез указан в ИПРА?</b></div><div class="fl-opts">${[['да', 'да, указан'], ['нет', 'нет или параметры не совпали'], ['ошибка', 'в ИПРА ошибка'], ['', 'не знаю']].map(([v, t]) => `<button type="button" class="fl-opt" data-fl-ipra="${v}" aria-pressed="${(q.ipraMatch || '') === v}">${t}</button>`).join('')}</div></div>` : ''}
      <div class="fl-q"><div class="fl-ql"><b>Способ получения протеза</b>${q.way ? '' : '<span class="fl-unk">неизвестно</span>'}</div><div class="fl-opts">${WAYS.map(v => optB('data-fl-way', v[0], v[1], q.way === v[0])).join('')}</div></div>
      <div class="fl-qg">Что сейчас беспокоит или нужно</div><p class="small muted" style="margin:0">Можно несколько. При угрозе жизни сразу звоните 112 или 103.</p>
      <div class="fl-opts" style="margin-top:8px">${NOW_Q.map(([v, t]) => `<button type="button" class="fl-opt" data-fl-now="${v}" aria-pressed="${q.now.includes(v)}">${t}</button>`).join('')}</div>
      <div class="fl-qg">Передвижение и дорога</div><p class="small muted" style="margin:0">Можно пропустить — ответ останется «неизвестно». Это нужно протезисту и для помощи с поездкой.</p>
      <div class="fl-q"><div class="fl-ql"><b>Как вы передвигаетесь</b>${q.move ? '' : '<span class="fl-unk">неизвестно</span>'}</div><div class="fl-opts">${MOVE.map(([v, t]) => optB('data-fl-mv', v, t, q.move === v)).join('')}</div></div>
      ${['lie', 'chair'].includes(q.move) ? `<div class="fl-q"><div class="fl-ql"><b>Как пересаживаетесь</b>${q.transfer ? '' : '<span class="fl-unk">неизвестно</span>'}</div><div class="fl-opts">${TRANSFER.map(([v, t]) => optB('data-fl-tr', v, t, q.transfer === v)).join('')}</div></div>` : ''}
      <div class="fl-q"><div class="fl-ql"><b>Нужна помощь с поездкой на приём</b>${q.travel ? '' : '<span class="fl-unk">неизвестно</span>'}</div><div class="fl-opts">${['да', 'нет'].map(v => optB('data-fl-trv', v, v, q.travel === v)).join('')}</div></div>
      <div class="fl-qg">Конечность и изделие</div><p class="small muted" style="margin:0">Можно несколько. У каждого изделия — своё состояние.</p>
      ${items().map((it, i) => `<div class="card fl-box"><b class="fl-bt">${esc(itemName(it))}</b>
        <div class="fl-sub">Конечность</div><div class="fl-opts">${[['leg', 'нога'], ['arm', 'рука'], ['', 'не знаю']].map(([v, t]) => `<button type="button" class="fl-opt" data-fl-it="${i}|limb|${v}" aria-pressed="${it.limb === v}">${t}</button>`).join('')}</div>
        <div class="fl-sub">Сторона</div><div class="fl-opts">${[['R', 'справа'], ['L', 'слева'], ['', 'не знаю']].map(([v, t]) => `<button type="button" class="fl-opt" data-fl-it="${i}|side|${v}" aria-pressed="${it.side === v}">${t}</button>`).join('')}</div>
        <div class="fl-sub">Где вы с этим протезом</div><div class="fl-opts">${ITEM_ST.map(([v, t]) => `<button type="button" class="fl-opt" data-fl-it="${i}|state|${v}" aria-pressed="${it.state === v}">${t}</button>`).join('')}</div>
        ${['issued', 'remark'].includes(it.state) ? `<div class="fl-sub">Как получен</div><div class="fl-opts">${ITEM_SRC.map(([v, t]) => `<button type="button" class="fl-opt" data-fl-it="${i}|src|${v}" aria-pressed="${(it.src || '') === v}">${t}</button>`).join('')}</div>` : ''}
        ${items().length > 1 ? `<button type="button" class="fl-inl" data-fl-itdel="${i}">Убрать это изделие</button>` : ''}</div>`).join('')}
      <button type="button" class="btn btn-ghost btn-block" data-fl-itadd="1">Добавить изделие</button>
      ${items().some(it => it.limb === 'arm') ? `<div class="fl-q"><div class="fl-ql"><b>Главная цель для руки</b>${q.armGoal ? '' : '<span class="fl-unk">неизвестно</span>'}</div><div class="fl-opts">${ARM_GOAL.map(([v, t]) => optB('data-fl-goal', v, t, q.armGoal === v)).join('')}</div></div>` : ''}
      <p class="small muted" style="margin:10px 0 0">Особый случай — ребёнок, производственная травма, ветеранские основания? Порядок может отличаться: уточните у куратора или в СФР.</p>
      <div class="fl-sticky"><button type="button" class="btn btn-primary btn-block" data-fl-save="1">Готово</button></div>`);
    OWN = { type: 'anketa', snap };
  }
  function openHistory() {
    sheet(`${head('Маршрут', 'История')}${F().ev.slice().reverse().map(e => `<div class="fl-ev"><b class="num">${fd(e.d)}</b><div>${esc(e.t)}${e.src || e.mk ? `<span class="small muted" style="display:block">${[e.src ? SRC_EV[e.src] : '', e.mk ? (e.conf ? 'дата подтверждена' : 'дата не подтверждена') : ''].filter(Boolean).join(' · ')}</span>` : ''}</div></div>`).join('')}`);
  }

  /* ---------- «Нужна помощь»: «отправлено» — только после ответа сервера ---------- */
  async function needHelp(key) {
    const x = findX(key) || { c: C.S01 };
    const API = window.OSNOVA_API;
    if (API && API.on() && API.token) {
      try {
        await API.post('/me/appeals', { channel: 'card', card: key, text: 'Нужна помощь: ' + x.c.t });
        F().tasks.push({ id: uid('t'), ref: key, t: 'получил ваш запрос', open: 1, d: today() });
        log('Запрос куратору: ' + x.c.t); toast('Отправлено куратору'); return refresh();
      } catch (e) { /* ниже — запасной контакт */ }
    }
    sheet(`${head('Нужна помощь', esc(x.c.t))}<p><b>Сообщение не отправлено</b> — сейчас нет связи с сервером службы.</p>
      <p>Позвоните в службу «Основа»: <a class="fl-nw" href="tel:${PHONE}"><b>${PHONE_T}</b></a>. Назовите карточку: «${esc(x.c.t)}».</p>
      <p class="small muted">При угрозе жизни звоните 112 или 103, не ждите ответа.</p>
      <a class="btn btn-primary btn-block fl-nw" href="tel:${PHONE}">Позвонить ${PHONE_T}</a>`);
  }

  /* ---------- Шторки: свой учёт открытой карточки, закрытие обновляет экран ---------- */
  const log = (t, key, extra) => F().ev.push(Object.assign({ d: today(), t }, key ? { key, src: 'patient' } : {}, extra || {}));
  const SRC_EV = Object.assign({}, SRC, { patient: 'пациент сообщил', curator: 'куратор' });
  const _sheet = window.sheet;
  window.sheet = sheet = function (h) { OWN = null; _sheet(h); };
  const _closeSheet = window.closeSheet;
  window.closeSheet = closeSheet = function () {
    const o = OWN; OWN = null; _closeSheet();
    if (o && o.type === 'anketa') { Q().reasonOk = Q().reasonOk || !!Q().reasonPicked; if (o.snap !== JSON.stringify(Q())) log('Обновлены ответы анкеты маршрута'); }
    if (o && S.tab === 'route') renderRoute();
  };
  $('#sheetBg') && $('#sheetBg').addEventListener('click', () => { if (OWN) closeSheet(); });
  const reopen = () => { if (!OWN || $('#sheet').hidden) return; const a = $('#sheet').scrollTop, b = $('#sheetContent').scrollTop; if (OWN.type === 'card') openCard(OWN.key); else openAnketa(); $('#sheet').scrollTop = a; $('#sheetContent').scrollTop = b; };
  /* После «Сделано»: открыть следующий шаг с пояснением; если шагов нет — закрыть и сказать об этом */
  function goNext(key) {
    const title = C[key.split('@')[0]].t;
    if (S.tab === 'route') renderRoute(); renderAside();
    const nx = feed().main;
    if (!nx || nx.key === key) { closeSheet(); return toast('Сделано: ' + title + '. Сейчас других шагов нет — новые появятся, когда что-то изменится'); }
    openCard(nx.key);
    const sc = $('#sheetContent'); if (!sc) return;
    const b = document.createElement('div'); b.className = 'fl-next-ok'; b.setAttribute('role', 'status');
    b.innerHTML = `<b>✓ Отмечено: ${esc(title)}</b><span>Ваш следующий шаг — ниже.</span>`;
    const h = sc.querySelector('.sheet-head, header, h2'); (h && h.parentNode === sc ? h.nextSibling : sc.firstChild) ? sc.insertBefore(b, h && h.parentNode === sc ? h.nextSibling : sc.firstChild) : sc.appendChild(b);
    $('#sheet').scrollTop = 0; sc.scrollTop = 0;
  }
  const refresh = () => { if (S.tab === 'route') renderRoute(); renderAside(); reopen(); };
  const setSt = (key, patch) => { F().st[key] = Object.assign({}, get(key), patch, { upd: today() }); delete F().st[key].auto;
    if (/^P01@/.test(key)) items().forEach(it => { const k = keyOf('P01', it); if (k !== key && (shows('P01', it) || F().st[k])) { F().st[k] = Object.assign({}, F().st[key]); } }); };
  function onDone(key) { // правка врача 08.12: «Сделано» не меняет состояние изделия — фактическое событие отмечается отдельно (P01/P03)
    const id = key.split('@')[0];
    if (id === 'H01' || id === 'H03') { const flag = id === 'H01' ? 'danger' : 'wound', i = Q().now.indexOf(flag); if (i > -1) Q().now.splice(i, 1); log('Эпизод закрыт: ' + C[id].t); } // обращение закрыто, признак снят
  }
  /* Новый или повторный тревожный признак — новый эпизод: срочная карточка снова первая, прежнее обращение остаётся в истории */
  function alarmEpisode(flag) {
    const card = flag === 'danger' ? 'H01' : 'H03', q = Q();
    if (!q.now.includes(flag)) q.now.push(flag);
    if (F().st[card]) { log('Новый эпизод: ' + C[card].t + (F().st[card].st === 'done' ? ' (прежнее обращение закрыто ' + fd(F().st[card].upd || today()) + ')' : '')); delete F().st[card]; }
  }
  window.osnovaFlowAlarm = symId => { alarmEpisode(symId === 'bleed' ? 'danger' : 'wound'); if (S.tab === 'route') renderRoute(); };

  document.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) return; // крестик и «Закрыть» только закрывают шторку
    const sv = e.target.closest('[data-fl-apptsave]');
    if (sv) {
      const key = sv.dataset.flApptsave, dv = ($('#flDate') || {}).value || '';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dv)) { const er = $('#flApptErr'); if (er) er.hidden = false; const d = $('#flDate'); if (d) d.focus(); return; }
      const g0 = get(key);
      setSt(key, { st: g0.st === 'todo' ? 'doing' : g0.st, who: g0.who === 'patient' || !g0.who ? 'patient' : g0.who, date: dv, dateConf: 1, notified: '',
        time: ($('#flTime') || {}).value || '', place: (($('#flPlace') || {}).value || '').trim(), remind: ($('#flRemind') || {}).value || 'both' });
      log('Записан приём: ' + apptT(key) + ' — ' + fd(dv), key);
      syncReminder(key).then(ok => toast(ok ? 'Сохранено. Напомним SMS и уведомлением' : 'Сохранено. Напомним о приёме'));
      refresh();
      setTimeout(() => { const b = $('.fl-saved'); if (b) b.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 120);
      return;
    }
    if (e.target.closest('[data-fl-appt]')) { const d = $('#flDate'); if (d) { d.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => { d.focus(); try { d.showPicker && d.showPicker(); } catch (er) { /* без системного календаря */ } }, 350); } return; }
    const ics = e.target.closest('[data-fl-ics]'); if (ics) return icsFor(ics.dataset.flIcs);
    const del = e.target.closest('[data-fl-apptdel]'); if (del) { setSt(del.dataset.flApptdel, { date: '', time: '', place: '', notified: '' }); toast('Дата приёма убрана'); return refresh(); }
    const art = e.target.closest('[data-fl-art]');
    if (art) { const id = art.dataset.flArt, from = art.dataset.flFrom; OWN = null; closeSheet();
      return setTimeout(() => openArticle(id, () => { go('route'); setTimeout(() => openCard(from), 60); }), 320); }
    const t = e.target.closest('[data-fl-card],[data-fl-anketa],[data-fl-go],[data-fl-help],[data-fl-st],[data-fl-cur],[data-fl-history],[data-fl-reason],[data-fl-age],[data-fl-bandage],[data-fl-gender],[data-fl-done],[data-fl-ipra],[data-fl-now],[data-fl-it],[data-fl-itadd],[data-fl-itdel],[data-fl-save],[data-fl-confirm],[data-fl-svc],[data-fl-match],[data-fl-goto],[data-fl-broken],[data-fl-ev],[data-fl-mv],[data-fl-tr],[data-fl-trv],[data-fl-way],[data-fl-goal],[data-fl-needs],[data-fl-wait],[data-fl-answer],[data-fl-problem],[data-fl-askc],[data-fl-mkadd],[data-fl-rub],[data-fl-h03],[data-fl-redo]');
    if (!t) return;
    const d = t.dataset, key = OWN && OWN.type === 'card' ? OWN.key : null, q = Q();
    if (t.hasAttribute('data-fl-card')) return openCard(d.flCard);
    if (d.flAnketa) return openAnketa();
    if (d.flHistory) return openHistory();
    if (d.flCur) return openCurator();
    if (d.flHelp) return needHelp(d.flHelp);
    if (d.flGoto) { OWN = null; closeSheet(); return go(d.flGoto); }
    if (d.flGo) { const k = d.flGo, id = k.split('@')[0], m = M(id);
      if (m.act === 'curator') return openCurator();
      if (m.act === 'help') { OWN = null; closeSheet(); go('help'); return toast('Выберите протезную организацию и нажмите «Подробнее»'); }
      renderRoute(); return openCard(k); }
    if (t.hasAttribute('data-fl-st') && key) { const was = get(key).st; setSt(key, { st: d.flSt, src: window.__flowCuratorView ? 'spec' : 'patient', conf: window.__flowCuratorView ? 1 : 0, who: d.flSt === 'doing' ? (get(key).who || 'patient') : get(key).who });
      if (d.flSt === 'done') onDone(key); if (was !== d.flSt) log(ST[d.flSt] + ': ' + C[key.split('@')[0]].t, key, window.__flowCuratorView ? { src: 'spec' } : null);
      if (d.flSt === 'done' && was !== 'done' && !window.__flowCuratorView && !/^P0[13]/.test(key)) return goNext(key); // у P01/P03 ниже ещё отмечается событие с изделием (правка врача) — остаёмся в карточке // сразу показываем, что дальше
      return refresh(); }
    if (d.flConfirm && key) { setSt(key, { conf: 1, src: 'spec' }); if (/^P03/.test(key) && get(key).st === 'done') S.stageDone.add(10); log('Подтверждено специалистом: ' + C[key.split('@')[0]].t, key, { src: 'spec' }); toast('Подтверждено'); return refresh(); }
    if (t.hasAttribute('data-fl-ipra')) { q.ipraMatch = d.flIpra; if (d.flIpra === 'да') docItem('ipra-1', true); return refresh(); }
    if (t.hasAttribute('data-fl-svc')) { q.svc = d.flSvc; const i = q.now.indexOf('warranty'); if (d.flSvc === 'no' && i < 0) q.now.push('warranty'); if (d.flSvc !== 'no' && i > -1) q.now.splice(i, 1); return refresh(); }
    if (d.flMatch && key) { const it = findX(key).it; if (it) { it.byUser = 1; it.state = d.flMatch === 'yes' ? (get(key).st === 'done' ? 'issued' : 'ready') : 'remark'; } return refresh(); }
    if (d.flGender) { S.gender = d.flGender; return reopen(); }
    if (d.flBandage) { Q().childBandage = d.flBandage; return reopen(); }
    if (d.flAge) { S.ageGroup = d.flAge; F().sig = surveySig(); return reopen(); }
    if (d.flReason) { q.reason = d.flReason; q.reasonPicked = 1; q.reasonOk = 1; delete q.reasonGuess; return reopen(); }
    if (d.flDone) { q.done[d.flDone] = d.flV; docToApp(d.flDone, d.flV); if (d.flDone === 'ipra' && d.flV !== 'да') q.ipraMatch = ''; return reopen(); }
    if (d.flNow) { const i = q.now.indexOf(d.flNow); if (i > -1) q.now.splice(i, 1); else if (d.flNow === 'danger' || d.flNow === 'wound') alarmEpisode(d.flNow); else q.now.push(d.flNow); return reopen(); }
    if (d.flBroken && key) { const sel = d.flBroken; issuedItems().forEach(it2 => { if (sel === '*' || it2.id === sel) it2.broken = 1; }); log('Неисправен: ' + (sel === '*' ? 'оба протеза' : itemName(items().find(i2 => i2.id === sel)))); OWN = null; closeSheet(); return setTimeout(() => { const k2 = instances().find(x => x.c.id === 'P06'); if (k2) openCard(k2.key); }, 330); }
    if (d.flEv && key) { const it = findX(key).it; if (it) { it.byUser = 1; it.state = d.flEv; log('Событие: ' + itemName(it) + ' — ' + (ITEM_ST.find(s2 => s2[0] === d.flEv) || ['', d.flEv])[1], key);
      if (key.startsWith('P03') && d.flEv === 'issued') setSt(key, { st: 'done', src: 'patient' }); if (key.startsWith('P01') && d.flEv === 'consult') setSt(key, { st: 'done', src: 'patient' }); } return refresh(); }
    if (d.flIt) { const [i, f, v] = d.flIt.split('|'); items()[+i][f] = v; if (f === 'state') { items()[+i].byUser = 1; delete items()[+i].auto; } return reopen(); }
    if (d.flItadd) { items().push({ id: uid('i'), limb: '', side: '', level: '', state: '', src: '' }); return reopen(); }
    if (d.flItdel) { const it = items()[+d.flItdel]; Object.keys(F().st).forEach(k => { if (k.endsWith('@' + it.id)) delete F().st[k]; }); items().splice(+d.flItdel, 1); return reopen(); }
    if (d.flSave) { q.reasonOk = 1; closeSheet(); return toast('Маршрут обновлён'); }
    /* ---- из прототипа «параллельный маршрут» ---- */
    const tog = (k, v) => { q[k] = q[k] === v ? '' : v; }; // повторное нажатие — снова «неизвестно»
    if (d.flMv !== undefined) { tog('move', d.flMv); if (!['lie', 'chair'].includes(q.move)) q.transfer = ''; return reopen(); }
    if (d.flTr !== undefined) { tog('transfer', d.flTr); return reopen(); }
    if (d.flTrv !== undefined) { tog('travel', d.flTrv); const i = q.now.indexOf('travel'); if (q.travel === 'да' && i < 0) q.now.push('travel'); if (q.travel === 'нет' && i > -1) q.now.splice(i, 1); return reopen(); }
    if (d.flWay !== undefined) { tog('way', d.flWay); if (key) log('Способ получения: ' + ((WAYS.find(v => v[0] === q.way) || ['', 'неизвестно'])[1]), key); return refresh(); }
    if (d.flGoal !== undefined) { tog('armGoal', d.flGoal); return reopen(); }
    if (d.flNeeds !== undefined) { q.needsType = d.flNeeds; return refresh(); }
    if (d.flRedo) { OWN = null; closeSheet(); try { step = 0; } catch (er) { /* нет онбординга */ } $('#app').hidden = true; $('#onb').hidden = false; if (typeof renderStep === 'function') renderStep(); return; }
    if (d.flH03) { alarmEpisode('wound'); log('Ухудшение при ношении протеза: связаться с врачом сегодня', key); OWN = null; closeSheet(); return setTimeout(() => openCard('H03'), 330); }
    if (!key) return;
    const ttl = C[key.split('@')[0]].t, isH = /^H/.test(key);
    if (d.flWait) { if (d.flWait === 'me') { setSt(key, { who: 'patient' }); log('Ответа ещё нет — действие снова за пациентом: ' + ttl, key); }
      else { setSt(key, { st: 'doing', who: d.flWait, src: 'patient', conf: 0 }); log('Документы переданы, ждём ответа (' + WHO[d.flWait] + '): ' + ttl, key); }
      return refresh(); }
    if (d.flAnswer) { setSt(key, { st: 'done', src: 'org', conf: 0 }); onDone(key); log('Ответ пришёл: ' + ttl, key, { src: 'org' }); toast('Отмечено: ответ пришёл. Переход подтвердит специалист'); return refresh(); }
    if (d.flProblem) { log('Возникла проблема: ' + ttl + '. Куратор свяжется с вами.', key, { warn: 1 }); addTask(isH ? 'med' : /^P0[567]/.test(key) ? 'device' : 'org', 'Разобраться с проблемой: ' + ttl, key); toast(taskSent()); return refresh(); }
    if (d.flAskc) { addTask('org', 'Подобрать контакт: ' + C[key.split('@')[0]].where, key); log('Просьба к куратору: подобрать контакт', key); toast(taskSent()); return refresh(); }
    if (d.flRub) { if (d.flRub === 'device') { addTask('device', 'Записать на корректировку гильзы', key); log('Натирает: посадка изделия — к протезисту', key); }
      else { addTask('med', 'Медицинская жалоба при ношении протеза: дать контакт врача', key); if (!q.now.includes('pain')) q.now.push('pain'); log('Натирает: рана, воспаление или боль — к врачу', key); }
      toast(taskSent()); return refresh(); }
    if (d.flMkadd) { const m = MAKE.find(v => v[0] === ($('#flMk') || {}).value) || MAKE[0], dv = ($('#flMkD') || {}).value || today(), cf = !!($('#flMkC') || {}).checked, x = findX(key);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dv)) return toast('Выберите дату события');
      F().ev.push({ d: dv, t: m[1] + (x && x.it && items().length > 1 ? ' — ' + itemName(x.it) : ''), key, mk: m[0], conf: cf ? 1 : 0, src: cf ? 'org' : 'patient', who: m[2] });
      toast('Событие добавлено'); return refresh(); }
  });
  function docItem(id, on) { if (S.secondary) return; const all = DOCS.flatMap(g => g.items), it = all.find(i => i.id === id); if (!it || on === S.docsDone.includes(id)) return;
    const done = toggleDocumentCodes(all.filter(i => S.docsDone.includes(i.id)).map(i => i.code), it.code, on); S.docsDone = all.filter(i => done.includes(i.code)).map(i => i.id); }
  document.addEventListener('change', e => {
    const t = e.target, key = OWN && OWN.type === 'card' ? OWN.key : null; if (!key) return;
    const g0 = get(key), touch = p => { setSt(key, Object.assign({ st: g0.st === 'todo' ? 'doing' : g0.st, who: g0.who === 'patient' || !g0.who ? 'patient' : g0.who }, p)); };
    if (t.id === 'flDate') { if (!t.value) { setSt(key, { date: '' }); return refresh(); }
      if (/^\d{4}-\d{2}-\d{2}$/.test(t.value) && +t.value.slice(0, 4) >= 2000) { touch({ date: t.value, dateConf: 1, notified: '' }); log('Записан приём: ' + apptT(key) + ' — ' + fd(t.value), key);
        syncReminder(key).then(ok => toast(ok ? 'Приём сохранён, напомним SMS' : 'Приём сохранён')); refresh(); } }
    if (t.id === 'flTime') { touch({ time: t.value, notified: '' }); syncReminder(key); refresh(); }
    if (t.id === 'flPlace') { touch({ place: t.value.trim() }); syncReminder(key); renderRoute(); }
    if (t.id === 'flRemind') { touch({ remind: t.value, notified: '' }); syncReminder(key); refresh(); }
    if (t.id === 'flMk') { const w = $('#flMkWho'), m = MAKE.find(v => v[0] === t.value); if (w && m) w.textContent = m[2]; }
    if (t.dataset.flPos !== undefined) { const x = findX(key), list = POS[x && x.it && x.it.limb === 'arm' ? 'arm' : 'leg'], i = +t.dataset.flPos;
      setSt(key, { pos: Object.assign({}, get(key).pos || {}, { [i]: t.value }) }); log('Выдача: ' + list[i] + ' — ' + t.value, key); refresh(); }
  });

  const _finishOnb = window.finishOnb;
  window.finishOnb = finishOnb = function () { resyncFromSurvey(); return _finishOnb.apply(this, arguments); };

  /* ---------- «Практика»: только согласованный план ---------- */
  const _currentStage = window.currentStage;
  window.currentStage = currentStage = function () { const p = F().plan || {}; return S.secondary ? _currentStage() : Math.min(Math.max(p.leg || 0, p.arm || 0, F().planLevel || 0) || 1, STAGES.length); };
  window.checkAchievements = checkAchievements = function () {}; // без баллов и наград

  /* ---------- Фокус не уходит из открытой шторки (Tab и Shift+Tab ходят по кругу) ---------- */
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return; const sh = $('#sheet'); if (!sh || sh.hidden || !sh.classList.contains('on')) return;
    const f = $$('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea,summary,[tabindex]:not([tabindex="-1"])', sh).filter(el => el.offsetParent !== null || el === document.activeElement);
    if (!f.length) return; const first = f[0], last = f[f.length - 1];
    if (!sh.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); return; }
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- Настройки доступности сохраняются между заходами ---------- */
  try { const a = JSON.parse(localStorage.getItem('osnova-a11y') || 'null'); if (a) Object.entries(a).forEach(([k, v]) => { document.documentElement.dataset[k] = v; }); } catch (e) { /* нет хранилища */ }
  new MutationObserver(() => { try { const h = document.documentElement.dataset; localStorage.setItem('osnova-a11y', JSON.stringify({ scale: h.scale, contrast: h.contrast, motion: h.motion, targets: h.targets, hand: h.hand, simple: h.simple })); } catch (e) { /* нет хранилища */ } })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-scale', 'data-contrast', 'data-motion', 'data-targets', 'data-hand', 'data-simple'] });

  /* 112/103 до входа убрано по решению владельца: экстренная помощь — на «Сегодня», «Маршруте» и в «Помощи» после регистрации */

  /* ---------- Кабинет службы ---------- */
  const _openPatientCard = window.openPatientCard;
  window.openPatientCard = openPatientCard = function () {
    _openPatientCard();
    const host = $('#sheetContent'); if (!host || !S.flow) return;
    prefill();
    const { main, now, wait } = feed(), marked = Object.entries(F().st).filter(([, v]) => v.st !== 'todo' && !v.auto);
    host.insertAdjacentHTML('beforeend', `<div class="card"><div class="eyebrow">Маршрут — карточки</div>
      <p class="small" style="margin:6px 0"><b>Возраст:</b> ${S.ageGroup ? AGE_T[S.ageGroup] : 'не указан'}</p>
      <p class="small" style="margin:6px 0"><b>Главное:</b> ${main ? esc(main.c.t) : 'действий нет'}${now.length ? ' · далее: ' + now.map(x => esc(x.c.t)).join(' · ') : ''}</p>
      ${wait.length ? `<p class="small muted" style="margin:0 0 6px">Ждём: ${wait.map(x => esc(x.c.t) + ' — ' + WHO[get(x.key).who]).join(' · ')}</p>` : ''}
      ${marked.map(([k, v]) => `<div class="fl-cond"><span>${esc(C[k.split('@')[0]].t)} · ${ST[v.st]}${v.conf ? ' · подтверждено' : ' · со слов пациента'}</span>${v.conf || v.st === 'done' ? '' : `<button type="button" class="btn btn-ghost" data-fl-cc="${esc(k)}">Подтвердить</button>`}</div>`).join('') || '<p class="small muted">Отметок пока нет.</p>'}
      ${(() => { const pend = marked.filter(([, v]) => v.st === 'done' && !v.conf); return `<div class="fl-sub" style="margin-top:14px">Ждут решения специалиста · ${pend.length}</div>${pend.length ? pend.map(([k, v]) => `<div class="fl-task"><b>${esc(C[k.split('@')[0]].t)}</b><span class="small muted">отметил пациент${v.src === 'org' ? ' (ответ организации)' : ''}${v.upd ? ' · ' + fd(v.upd) : ''}</span><button type="button" class="btn btn-primary btn-block" style="margin-top:6px" data-fl-cc="${esc(k)}">Подтвердить по очной оценке</button></div>`).join('') : '<p class="small muted" style="margin:4px 0 0">Нет.</p>'}`; })()}
      ${['leg', 'arm'].map(l => `<label class="small fl-lab" style="margin-top:10px">Допуск к упражнениям — ${l === 'leg' ? 'нога' : 'рука'} <select class="registration-input fl-sel" data-fl-plan="${l}">${[0, 1, 2, 3, 4, 5].map(n => `<option value="${n}" ${planFor(l) === n ? 'selected' : ''}>${n ? 'уровень ' + n : 'не согласован (только ознакомление)'}</option>`).join('')}</select></label>`).join('')}
      <p class="small muted" style="margin:4px 0 0">Допуск ставит специалист отдельно для ноги и руки; «не согласован» — упражнения только для ознакомления, запустить нельзя.</p></div>
      <section class="card" id="flCurTasks"></section>`);
    curTasks($('#flCurTasks', host) || $('#flCurTasks'));
    $$('[data-fl-cc]', host).forEach(b => b.addEventListener('click', () => { const k = b.dataset.flCc; setSt(k, { conf: 1, src: 'spec' }); if (/^P03/.test(k) && get(k).st === 'done') S.stageDone.add(10);
      const API = window.OSNOVA_API; if (API && API.on() && API.staff && window.__flowPid) API.post(`/curator/patients/${encodeURIComponent(window.__flowPid)}/route`, { card: k, confirmed: true }, true).catch(() => {});
      b.replaceWith(Object.assign(document.createElement('b'), { className: 'small fl-v-yes', textContent: 'подтверждено' })); }));
    $$('[data-fl-plan]', host).forEach(sel => sel.addEventListener('change', () => { const l = sel.dataset.flPlan, n = +sel.value || 0, f = F();
      f.plan = Object.assign({ leg: planFor('leg'), arm: planFor('arm') }, f.plan || {}, { [l]: n }); delete f.planLevel;
      S.rehab = Object.assign({}, S.rehab || {}, { [l]: Math.max(1, n) }); f.ev.push({ d: today(), t: `Допуск к упражнениям (${l === 'leg' ? 'нога' : 'рука'}): ${n ? 'уровень ' + n : 'отозван'}` });
      toast(`Допуск сохранён: ${l === 'leg' ? 'нога' : 'рука'}`); }));
    curExercises(host);
  };

  /* ---------- Кабинет службы: задачи по пациенту (медицинские жалобы отдельно от неисправностей) ---------- */
  function curTasks(box) {
    if (!box) return;
    const T = F().tasks, open = T.filter(x => x.open), closed = T.filter(x => !x.open && x.ct).slice(-5).reverse();
    const ttl = x => x.ct || ('Запрос пациента: ' + (C[(x.ref || '').split('@')[0]] ? C[x.ref.split('@')[0]].t : 'без карточки'));
    box.innerHTML = `<div class="eyebrow">Задачи по пациенту</div>
      ${Object.entries(TASK_K).map(([k, n]) => { const a = open.filter(x => (TASK_K[x.kind] ? x.kind : 'org') === k);
        return `<div class="fl-sub" style="margin-top:12px">${n} · ${a.length}</div>${a.length ? a.map(x => `<div class="fl-task">
          <b>${esc(ttl(x))}</b><span class="small muted">Ответственный: ${esc(x.resp || 'Куратор')}${x.d ? ' · создана ' + fd(x.d) : ''}${x.ref && C[x.ref.split('@')[0]] && x.ct ? ' · карточка «' + esc(C[x.ref.split('@')[0]].t) + '»' : ''}</span>
          <div class="fl-mkf"><label class="small fl-lab">Следующая связь <input type="date" class="registration-input fl-sel" data-fl-tnext="${esc(x.id)}" value="${esc(x.next || '')}"></label>
            <label class="small fl-lab">Результат <input type="text" class="registration-input fl-sel" data-fl-tres="${esc(x.id)}" maxlength="120" placeholder="Что выяснили" value="${esc(x.res || '')}"></label></div>
          <button type="button" class="btn btn-ghost btn-block" style="margin-top:8px" data-fl-tclose="${esc(x.id)}">Закрыть и сообщить</button></div>`).join('') : '<p class="small muted" style="margin:4px 0 0">Нет открытых.</p>'}`; }).join('')}
      ${closed.length ? `<div class="fl-sub" style="margin-top:12px">Закрытые</div>${closed.map(x => `<p class="small" style="margin:4px 0">✓ ${esc(ttl(x))} — ${esc(x.res || 'без комментария')}</p>`).join('')}` : ''}
      <p class="small muted" style="margin:10px 0 0">Результат увидит пациент в карточке шага и в истории маршрута.</p>`;
    const byId = id => T.find(x => x.id === id);
    $$('[data-fl-tnext]', box).forEach(i => i.addEventListener('change', () => { const x = byId(i.dataset.flTnext); if (x) x.next = i.value; }));
    $$('[data-fl-tres]', box).forEach(i => i.addEventListener('input', () => { const x = byId(i.dataset.flTres); if (x) x.res = i.value; }));
    $$('[data-fl-tclose]', box).forEach(b => b.addEventListener('click', () => { const x = byId(b.dataset.flTclose); if (!x) return;
      x.open = 0; x.res = (x.res || '').trim() || 'Сообщено пациенту'; x.closed = today();
      F().ev.push({ d: today(), t: 'Куратор: ' + ttl(x) + ' — ' + x.res, key: x.ref || undefined, src: 'curator' });
      const API = window.OSNOVA_API; if (API && API.on() && API.staff && window.__flowPid) API.post(`/curator/patients/${encodeURIComponent(window.__flowPid)}/route`, { task: x.id, closed: true, res: x.res }, true).catch(() => {});
      toast('Задача закрыта, пациент увидит результат'); curTasks(box); }));
  }

  /* ---------- Кабинет службы: план упражнений на 2 недели (врач + куратор) ----------
     Полная база (exBase) — все упражнения для ноги и руки и комплексы из книги; неподходящие пациенту — с пометкой, не отмечаются заранее.
     Для каждого выбранного: подходы, повторы или время, раз в день, дни, нагрузка, комментарий. Пустые числа — «по указанию специалиста». */
  const XP_UNITS = ['раз', 'сек', 'мин'], XP_DAYS = [7, 14, 21, 28];
  const xpBy = { both: 'врач и куратор', doc: 'врач', cur: 'куратор' };
  const xpWho = by => by === 'doc' ? 'Врач назначил' : by === 'both' ? 'Врач и куратор назначили' : 'Куратор назначил';
  const xpPer = d => d === 14 ? '2 недели' : d === 7 ? '1 неделю' : `${d / 7} недели`;
  function curExercises(host, opt) {
    if (typeof exBase !== 'function') return;
    opt = opt || {};
    const f = F(); if (typeof exPlanMigrate === 'function') exPlanMigrate();
    const old = $('#curEx', host); if (old) old.remove();
    host.insertAdjacentHTML('beforeend', `<section class="card cx" id="curEx"></section>`);
    const box = $('#curEx', host);
    const plan = f.exPlan && (f.exPlan.items || []).length ? f.exPlan : null;
    if (plan && !opt.edit) return xpSummary(box, host, plan);
    xpEditor(box, host, plan, opt);
  }
  function xpSummary(box, host, plan) {
    const x = xpState(null, plan), flag = xpEndFlag(plan), base = exBase(), byKey = k => base.find(b => b.key === k);
    box.innerHTML = `<div class="eyebrow">Упражнения пациента</div>
      <h3 class="cx-h">План упражнений на ${xpPer(+plan.days || 14)}</h3>
      <p class="xp-sum-p"><b>${fd(x.from)}–${fd(x.to)}</b> · ${x.state === 'ended' ? 'закончился' : x.state === 'future' ? 'ещё не начался' : `день ${x.dayN} из ${x.days}`} · назначил: ${esc(x.by)}${plan.at ? ' · сохранён ' + fd(plan.at) : ''}</p>
      ${flag ? `<p class="xp-flag" role="status">${esc(flag)}</p>` : ''}
      <ol class="xp-sum-l">${plan.items.map(it => { const b = byKey(it.id), dose = xpDose(it);
        return `<li><b>${esc(b ? b.t : it.id)}</b>${it.kind === 'book' ? ' <span class="xp-bk">книга</span>' : ''}<span class="small">${esc(dose || 'по указанию специалиста')} · ${esc(xpSchedT(it.sched))}${it.load ? ' · нагрузка: ' + esc(it.load) : ''}${it.note ? ' · ' + esc(it.note) : ''}</span>
          ${b && b.warns.length ? `<span class="cx-d cx-warn">${b.warns.map(w => XP_WARN[w]).join(' · ')}</span>` : ''}</li>`; }).join('')}</ol>
      <div class="xp-acts">
        <button type="button" class="btn btn-primary" data-xp-edit="1">${x.state === 'ended' ? 'Назначить новый план' : 'Изменить план'}</button>
        <button type="button" class="btn btn-ghost" data-xp-ext="1">Продлить на 2 недели</button>
        ${x.state === 'ended' ? '' : '<button type="button" class="btn btn-ghost" data-xp-stop="1">Завершить план</button>'}
      </div>
      <p class="small cx-done" role="status" hidden></p>`;
    $('[data-xp-edit]', box).addEventListener('click', () => { curExercises(host, { edit: 1, fresh: x.state === 'ended' }); $('#curEx', host).scrollIntoView({ block: 'start' }); });
    $('[data-xp-ext]', box).addEventListener('click', () => {
      const p = JSON.parse(JSON.stringify(plan)), t = today();
      if (x.state === 'ended') { p.from = t; p.days = 14; } else p.days = (+p.days || 14) + 14;
      delete p.endedAt; delete p.warned; p.at = t;
      xpCommit(host, p, `План продлён до ${fd(xpAdd(p.from, p.days - 1))}`);
    });
    if ($('[data-xp-stop]', box)) $('[data-xp-stop]', box).addEventListener('click', () => {
      plan.endedAt = today(); F().ev.push({ d: today(), t: 'План упражнений завершён досрочно' });
      if (typeof pushNotif === 'function') pushNotif({ k: 'ex', t: 'План упражнений завершён', d: 'Куратор завершил план. Следующий план назначат врач и куратор.', w: fd(today()) });
      xpPost(plan); toast('План завершён'); curExercises(host);
    });
  }
  function xpPost(plan) {
    const API = window.OSNOVA_API; if (API && API.on() && API.staff && window.__flowPid) API.post(`/curator/patients/${encodeURIComponent(window.__flowPid)}/exercise-plan`, { plan, admission: F().plan }, true).catch(() => {});
  }
  function xpCommit(host, plan, msg) {
    const adm = exPlanSave(plan), x = xpState(null, plan), per = `${fd(x.from)}–${fd(x.to)}`;
    F().ev.push({ d: today(), t: `${xpWho(plan.by)} план упражнений на ${xpPer(plan.days)} (${per}): ${plan.items.length} упр.` });
    if (typeof pushNotif === 'function') pushNotif({ k: 'ex', t: `${xpWho(plan.by)} план упражнений на ${xpPer(plan.days)} (${per})`, d: `${plan.items.length} ${exWord(plan.items.length)} — откройте «Практику»`, w: fd(today()) });
    if (typeof updateNotifDot === 'function') updateNotifDot();
    xpPost(plan);
    $$('[data-fl-plan]', host).forEach(sel => { sel.value = String(adm[sel.dataset.flPlan] || 0); });
    curExercises(host);
    const out = $('#curEx .cx-done', host); if (out) { out.hidden = false; out.textContent = msg || `Сохранено: план на ${per}, ${plan.items.length} ${exWord(plan.items.length)}. Пациент увидит его в «Практике» и получит уведомление.`; }
    toast('План отправлен пациенту');
  }
  function xpEditor(box, host, plan, opt) {
    const base = exBase(), draft = {}, checked = new Set(), t0 = today();
    if (plan && !opt.fresh) plan.items.forEach(it => { draft[it.id] = JSON.parse(JSON.stringify(it)); checked.add(it.id); });
    else if (plan) plan.items.forEach(it => { draft[it.id] = JSON.parse(JSON.stringify(it)); delete draft[it.id].endedAt; checked.add(it.id); });
    else base.filter(b => b.grp === 'now' && !b.warns.length).forEach(b => checked.add(b.key));
    const from0 = plan && !opt.fresh ? plan.from : t0, days0 = plan && !opt.fresh ? (+plan.days || 14) : 14, by0 = plan && plan.by && xpBy[plan.by] ? plan.by : 'both';
    const SUB = ['now', 'pre', 'pros', 'book', 'info'];
    const subT = { now: 'Рекомендуется сейчас по этапу', pre: 'До протеза', pros: 'С протезом', book: 'Комплексы из книги', info: 'Из статей' };
    const row = (b, i) => `<div class="cx-row xp-row${b.warns.length ? ' xp-unfit' : ''}" data-xp-key="${esc(b.key)}" data-q="${esc(b.t.toLowerCase())}">
        <input type="checkbox" class="cx-cb" id="xpcb${i}" data-cx="${esc(b.key)}" data-cx-limb="${b.limb}" ${checked.has(b.key) ? 'checked' : ''}>
        <div class="cx-tx"><label for="xpcb${i}"><b>${esc(b.t)}</b></label>
          ${b.kind === 'book' ? '<span class="cx-d xp-src">Комплекс из книги «Школа ходьбы на протезе»</span>' : ''}
          ${b.d ? `<span class="cx-d">${esc(b.d)}</span>` : ''}
          ${b.warns.map(w => `<span class="cx-d xp-w">${esc(XP_WARN[w])}</span>`).join('')}
          ${b.needsReview ? '<span class="cx-d cx-warn">Описание проверяется врачом</span>' : ''}
          <details class="cx-more" data-xp-more="${esc(b.key)}"><summary>Подробнее</summary><div class="xp-more-b"></div></details>
          <div class="xp-dose-h"></div></div></div>`;
    const limbSec = (l, title) => { const list = base.filter(b => b.limb === l);
      return `<div class="cx-g" data-xp-limb="${l}"><h4 class="cx-gh xp-lh">${title} · <span data-cx-n="${l}"></span></h4>
        ${SUB.map(k => { const sub = list.filter(b => b.grp === k); if (!sub.length) return '';
          return `<details class="cx-sub" data-xp-sub="${k}"${k === 'now' || sub.some(b => checked.has(b.key)) ? ' open' : ''}><summary>${esc(subT[k])} <span class="muted">· ${sub.length}</span></summary>${sub.map(b => row(b, base.indexOf(b))).join('')}</details>`; }).join('')}</div>`; };
    box.innerHTML = `<div class="eyebrow">Упражнения пациента</div>
      <h3 class="cx-h">${plan && !opt.fresh ? 'Изменить план упражнений' : 'План упражнений на 2 недели'}</h3>
      <p class="small muted" style="margin:0 0 10px">Врач и куратор определяют, какие упражнения входят в план, с какой нагрузкой и сколько подходов — на период вперёд. Здесь вся база упражнений для ног и рук и комплексы из книги. Упражнения, которые не подходят пациенту, помечены — их можно выбрать только осознанно. Пустые поля дозировки пациент увидит как «по указанию специалиста».</p>
      <div class="xp-f">
        <label class="small fl-lab">Начало плана <input type="date" class="registration-input fl-sel" data-xp-from value="${esc(from0)}"></label>
        <label class="small fl-lab">Срок <select class="registration-input fl-sel" data-xp-days>${XP_DAYS.map(d => `<option value="${d}"${d === days0 ? ' selected' : ''}>${d} дней${d === 14 ? ' (2 недели)' : ''}</option>`).join('')}</select></label>
        <label class="small fl-lab">Кто назначил <select class="registration-input fl-sel" data-xp-by>${Object.entries(xpBy).map(([k, v]) => `<option value="${k}"${k === by0 ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
      </div>
      <p class="small xp-per" data-xp-per></p>
      <input type="search" class="cur-search xp-q" data-xp-q placeholder="Найти упражнение по названию" aria-label="Поиск по названиям упражнений">
      <p class="small xp-selnum" data-xp-n role="status"></p>
      <div class="cx-tools"><button type="button" class="btn btn-ghost" data-cx-all="1">Отметить рекомендованные</button><button type="button" class="btn btn-ghost" data-cx-none="1">Снять все</button></div>
      ${limbSec('leg', 'Нижние конечности')}${limbSec('arm', 'Верхние конечности')}
      <div class="directory-empty xp-none" hidden>Ничего не найдено</div>
      <div class="xp-val" role="alert" hidden></div>
      <button type="button" class="btn btn-primary btn-block cx-save" data-xp-save="1">Сохранить план и отправить пациенту</button>
      ${plan ? '<button type="button" class="btn btn-ghost btn-block" data-xp-cancel="1" style="margin-top:8px">Отменить изменения</button>' : ''}
      <p class="small cx-done" role="status" hidden></p>`;
    const per = () => { const from = $('[data-xp-from]', box).value, d = +$('[data-xp-days]', box).value || 14, el = $('[data-xp-per]', box);
      el.textContent = /^\d{4}-\d{2}-\d{2}$/.test(from) ? `Период: ${fd(from)}–${fd(xpAdd(from, d - 1))} · ${d} дней` : 'Укажите дату начала плана'; };
    const count = () => { const c = l => $$(`.cx-cb[data-cx-limb="${l}"]`, box).filter(x => x.checked).length;
      ['leg', 'arm'].forEach(l => { const el = $(`[data-cx-n="${l}"]`, box); if (el) el.textContent = `выбрано ${c(l)} из ${$$(`.cx-cb[data-cx-limb="${l}"]`, box).length}`; });
      $('[data-xp-n]', box).textContent = `В плане: ${c('leg') + c('arm')} · ноги ${c('leg')} · руки ${c('arm')}`; };
    const doseHTML = (b, it) => { const s = it.sched || 'daily', wd = Array.isArray(s) ? s : [];
      return `<fieldset class="xp-dose"><legend class="xp-lg-t">Назначение</legend>
        <div class="xp-dg">
          <label class="small">Подходы<input type="number" inputmode="numeric" min="1" max="50" class="registration-input" data-f="sets" value="${esc(it.sets || '')}" placeholder="—" aria-label="Подходы: ${esc(b.t)}"></label>
          <label class="small">Повторы или время<span class="xp-ru"><input type="number" inputmode="numeric" min="1" max="999" class="registration-input" data-f="reps" value="${esc(it.reps || '')}" placeholder="—" aria-label="Повторы или время: ${esc(b.t)}"><select class="registration-input" data-f="unit" aria-label="Единица: ${esc(b.t)}">${XP_UNITS.map(u => `<option${u === (it.unit || 'раз') ? ' selected' : ''}>${u}</option>`).join('')}</select></span></label>
          <label class="small">Раз в день<select class="registration-input" data-f="perDay" aria-label="Раз в день: ${esc(b.t)}"><option value="">—</option>${[1, 2, 3, 4, 5].map(n => `<option${+it.perDay === n ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        </div>
        <div class="xp-chips" role="group" aria-label="Дни: ${esc(b.t)}">${[['daily', 'Ежедневно'], ['alt', 'Через день'], ['wd', 'По дням недели']].map(([k, v]) => `<button type="button" class="chip" data-sched="${k}" aria-pressed="${k === 'wd' ? Array.isArray(s) : s === k}">${v}</button>`).join('')}</div>
        <div class="xp-chips xp-wdc" role="group" aria-label="Дни недели: ${esc(b.t)}"${Array.isArray(s) ? '' : ' hidden'}>${XP_WD.map((w, i) => `<button type="button" class="chip" data-wd="${i}" aria-pressed="${wd.includes(i)}">${w}</button>`).join('')}</div>
        <label class="small xp-wide">Нагрузка<input type="text" class="registration-input" data-f="load" maxlength="140" value="${esc(it.load || '')}" placeholder="вес утяжелителя, сопротивление ленты — по назначению специалиста"></label>
        <label class="small xp-wide">Комментарий<input type="text" class="registration-input" data-f="note" maxlength="200" value="${esc(it.note || '')}" placeholder="Например: без боли, у опоры, со страховкой"></label>
        <p class="small muted xp-hint">${b.d ? `В описании: ${esc(b.d)}. ` : ''}Числа сами не подставляются — пустое поле пациент увидит как «по указанию специалиста».</p>
      </fieldset>`; };
    const showDose = cb => { const r = cb.closest('.xp-row'), k = cb.dataset.cx, h = $('.xp-dose-h', r), b = base.find(x => x.key === k);
      if (cb.checked) { if (!draft[k]) draft[k] = xpItemNew(k); draft[k].limb = b.limb; draft[k].kind = b.kind; if (!h.firstChild) h.innerHTML = doseHTML(b, draft[k]); h.hidden = false; }
      else h.hidden = true; };
    $$('.cx-cb', box).forEach(cb => { if (cb.checked) showDose(cb); });
    per(); count();
    box.addEventListener('change', e => {
      const el = e.target;
      if (el.matches('.cx-cb')) { showDose(el); count(); return; }
      if (el.matches('[data-xp-from],[data-xp-days]')) return per();
      const fld = el.dataset.f; if (fld) { const k = el.closest('.xp-row').dataset.xpKey; draft[k][fld] = el.value.trim(); }
    });
    box.addEventListener('input', e => { const el = e.target, fld = el.dataset.f; if (fld && el.closest('.xp-row')) draft[el.closest('.xp-row').dataset.xpKey][fld] = el.value.trim(); });
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-sched],[data-wd]'); if (!b) return;
      const r = b.closest('.xp-row'), k = r.dataset.xpKey, it = draft[k];
      if (b.dataset.sched) { const v = b.dataset.sched; it.sched = v === 'wd' ? (Array.isArray(it.sched) ? it.sched : []) : v;
        $$('[data-sched]', r).forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('.xp-wdc', r).hidden = v !== 'wd'; }
      else { const i = +b.dataset.wd, a = Array.isArray(it.sched) ? it.sched : []; it.sched = a.includes(i) ? a.filter(x => x !== i) : a.concat(i).sort(); b.setAttribute('aria-pressed', String(it.sched.includes(i))); }
    });
    box.addEventListener('toggle', e => { const d = e.target; if (!d.matches || !d.matches('[data-xp-more]') || !d.open) return; const m = $('.xp-more-b', d); if (m.childNodes.length) return;
      const b = base.find(x => x.key === d.dataset.xpMore); if (!b) return;
      m.innerHTML = b.kind === 'book' ? (b.body || []).map(x => x.h ? `<p><b>${esc(x.h).replace(/\*\*/g, '')}</b></p>` : `<p>${x.n ? `<b>${esc(x.n)}.</b> ` : ''}${esc(x.x).replace(/\*\*(.+?)\*\*/g, '$1')}</p>`).join('') + `<p class="cx-warn">${esc(b.warn)}</p>`
        : `${b.why ? `<p><b>Зачем:</b> ${esc(b.why)}</p>` : ''}${b.how.length ? `<ol>${b.how.map(h => `<li>${esc(h)}</li>`).join('')}</ol>` : '<p><b>Как выполнять — покажет специалист.</b></p>'}${b.warn ? `<p class="cx-warn">${esc(b.warn)}</p>` : ''}`;
    }, true);
    const q = $('[data-xp-q]', box);
    q.addEventListener('input', () => { const s = q.value.trim().toLowerCase(); let n = 0;
      $$('.xp-row', box).forEach(r => { const on = !s || r.dataset.q.includes(s); r.hidden = !on; if (on) n++; });
      $$('[data-xp-sub]', box).forEach(d => { const any = $$('.xp-row', d).some(r => !r.hidden); d.hidden = !any; if (s && any) d.open = true; });
      $$('[data-xp-limb]', box).forEach(g => { g.hidden = !$$('.xp-row', g).some(r => !r.hidden); });
      $('.xp-none', box).hidden = n > 0; });
    $('[data-cx-all]', box).addEventListener('click', () => { const rec = new Set(base.filter(b => b.grp === 'now' && !b.warns.length).map(b => b.key)); $$('.cx-cb', box).forEach(x => { if (rec.has(x.dataset.cx) && !x.checked) { x.checked = true; showDose(x); } }); count(); });
    $('[data-cx-none]', box).addEventListener('click', () => { $$('.cx-cb', box).forEach(x => { if (x.checked) { x.checked = false; showDose(x); } }); count(); });
    if ($('[data-xp-cancel]', box)) $('[data-xp-cancel]', box).addEventListener('click', () => curExercises(host));
    $('[data-xp-save]', box).addEventListener('click', () => {
      const keys = $$('.cx-cb', box).filter(x => x.checked).map(x => x.dataset.cx), val = $('.xp-val', box), from = $('[data-xp-from]', box).value, days = +$('[data-xp-days]', box).value || 14;
      const err = [], note = [];
      if (!keys.length) err.push('Отметьте хотя бы одно упражнение — план без упражнений не сохраняется.');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(from)) err.push('Укажите дату начала плана.');
      const noWd = keys.filter(k => Array.isArray(draft[k].sched) && !draft[k].sched.length);
      if (noWd.length) err.push('Выберите дни недели: ' + noWd.map(k => base.find(b => b.key === k).t).join(', ') + '.');
      const unfit = keys.filter(k => base.find(b => b.key === k).warns.length), noDose = keys.filter(k => !xpDose(draft[k]));
      if (unfit.length) note.push(`С пометкой «не подходит»: ${unfit.length} — проверьте, что это решение специалиста.`);
      if (noDose.length) note.push(`Без дозировки: ${noDose.length} — пациент увидит «по указанию специалиста».`);
      val.hidden = !err.length && !note.length; val.className = 'xp-val' + (err.length ? ' cx-err' : '');
      val.innerHTML = [...err, ...note].map(s => `<p>${esc(s)}</p>`).join('');
      if (err.length) { val.scrollIntoView({ block: 'nearest' }); return; }
      const items = keys.map(k => { const it = draft[k], n = v => (+v > 0 ? String(Math.round(+v)) : '');
        return { id: k, kind: it.kind, limb: it.limb, sets: n(it.sets), reps: n(it.reps), unit: XP_UNITS.includes(it.unit) ? it.unit : 'раз', perDay: n(it.perDay), sched: it.sched || 'daily', load: (it.load || '').trim(), note: (it.note || '').trim() }; });
      xpCommit(host, { from, days, by: $('[data-xp-by]', box).value, at: today(), items });
      if (note.length) { const out = $('#curEx .cx-done', host); if (out) out.textContent += ' ' + note.join(' '); }
    });
  }
  window.openExPlanEditor = function () { // тестовая версия и проверки: редактор плана для пациента на этом устройстве
    sheet(`<div class="sheet-head"><div style="flex:1"><div class="eyebrow">Кабинет службы</div><h2 id="sheetTitle" style="margin-top:6px">План упражнений</h2></div>
      <button class="icon-btn" data-close="1" aria-label="Закрыть">${svg(ic.close)}</button></div><div id="xpEdHost"></div>`);
    curExercises($('#xpEdHost'));
  };

  /* ---------- Кабинет службы: видео к упражнениям (osnova.videos.v1; при связи с сервером — POST /curator/videos) ---------- */
  function vidItems() {
    if (typeof EX_SETS !== 'function') return [];
    const out = [], seen = new Set(), sets = EX_SETS();
    const add = (e, limb, grp) => { if (!e) return; const key = limb === 'info' ? e.id : exVKey(e, limb); if (seen.has(key)) return; seen.add(key);
      out.push({ key, t: e.t, grp, own: e.videoUrl || '' }); };
    sets.leg.forEach(l => (l || []).forEach(e => add(e, 'leg', 'Нога')));
    sets.arm.forEach(l => (l || []).forEach(e => add(e, 'arm', 'Рука')));
    (window.EX_INFO || (typeof EX_INFO !== 'undefined' ? EX_INFO : [])).forEach(e => add(e, 'info', 'Из статей · ' + (e.limb === 'arm' ? 'рука' : 'нога')));
    (typeof BOOK_COMPLEXES !== 'undefined' ? BOOK_COMPLEXES : []).forEach(c => add(c, 'info', 'Комплекс из книги · нога'));
    return out;
  }
  function vidAdminHTML() {
    const V = window.osnovaVideos, list = vidItems();
    return `<div class="vid-adm" id="vidAdm">
      <input type="search" class="cur-search vid-q" placeholder="Найти упражнение" aria-label="Поиск упражнения">
      <p class="small muted" style="margin:0 0 8px">Ссылка только https: YouTube, Rutube, VK Видео (покажем плеер) или любой другой адрес (откроется в новой вкладке). Пустое поле — убрать видео.</p>
      ${list.map(x => { const v = V.get(x.key); return `<div class="vid-row" data-vid-row="${esc(x.key)}" data-q="${esc((x.t + ' ' + x.grp + ' ' + x.key).toLowerCase())}">
        <div class="vid-row-h"><b>${esc(x.t)}</b><span class="small muted">${esc(x.grp)} · ${esc(x.key)}${v || x.own ? ' · <span class="vid-on">есть видео</span>' : ''}</span></div>
        <div class="vid-row-f"><input type="url" inputmode="url" class="registration-input vid-in" value="${esc(v)}" placeholder="https://…" aria-label="Ссылка на видео: ${esc(x.t)}">
          <button type="button" class="btn btn-primary vid-save">Сохранить</button>${v ? `<button type="button" class="btn btn-ghost vid-clear">Убрать</button>` : ''}</div>
        ${x.own ? `<p class="small muted" style="margin:4px 0 0">Своё видео в описании упражнения: ${esc(x.own)} — показывается первым.</p>` : ''}
        <p class="small vid-msg" role="status" hidden></p></div>`; }).join('')}
      <div class="directory-empty vid-none" hidden>Ничего не найдено</div>
    </div>`;
  }
  function vidAdminBind(root) {
    const box = $('#vidAdm', root); if (!box) return;
    const q = $('.vid-q', box);
    q.addEventListener('input', () => { const t = q.value.trim().toLowerCase(); let n = 0;
      $$('[data-vid-row]', box).forEach(r => { const on = !t || r.dataset.q.includes(t); r.hidden = !on; if (on) n++; }); $('.vid-none', box).hidden = n > 0; });
    box.addEventListener('click', ev => {
      const b = ev.target.closest('.vid-save,.vid-clear'); if (!b) return;
      const row = b.closest('[data-vid-row]'), key = row.dataset.vidRow, inp = $('.vid-in', row), msg = $('.vid-msg', row);
      const url = b.classList.contains('vid-clear') ? '' : inp.value.trim();
      msg.hidden = false;
      if (url && !window.osnovaVideos.valid(url)) { msg.className = 'small vid-msg cx-err'; msg.textContent = 'Нужна полная ссылка, начинающаяся с https://'; inp.focus(); return; }
      if (!window.osnovaVideos.set(key, url)) { msg.className = 'small vid-msg cx-err'; msg.textContent = 'Не удалось сохранить на этом устройстве'; return; }
      const API = window.OSNOVA_API; if (API && API.on && API.on() && API.staff) API.post('/curator/videos', { id: key, url }, true).catch(() => {});
      if (!url) inp.value = '';
      msg.className = 'small vid-msg'; msg.textContent = url ? 'Сохранено. Пациенты увидят видео в описании упражнения.' : 'Видео убрано.';
      const h = $('.vid-row-h .small', row); if (h) h.innerHTML = h.innerHTML.replace(/ · <span class="vid-on">есть видео<\/span>/, '') + (url ? ' · <span class="vid-on">есть видео</span>' : '');
      const clr = $('.vid-clear', row); if (url && !clr) $('.vid-row-f', row).insertAdjacentHTML('beforeend', '<button type="button" class="btn btn-ghost vid-clear">Убрать</button>'); else if (!url && clr) clr.remove();
      toast(url ? 'Видео сохранено' : 'Видео убрано');
    });
  }
  window.openVideoAdmin = function () {
    sheet(`<div class="sheet-head"><div style="flex:1"><div class="eyebrow">Кабинет службы</div><h2 id="sheetTitle" style="margin-top:6px">Видео к упражнениям</h2>
        <p class="small muted" style="margin:6px 0 0">Видео появится у пациентов в описании упражнения, в «Практике» и в пошаговом тренере.</p></div>
      <button class="icon-btn" data-close="1" aria-label="Закрыть">${svg(ic.close)}</button></div>${vidAdminHTML()}`);
    vidAdminBind($('#sheet'));
  };
  /* Кнопка на экране «Пациенты» кабинета (и в тестовой версии, и при связи с сервером) */
  function vidEntry() {
    const scr = $('#cur-patients'); if (!scr || $('#curVidEntry', scr) || !scr.children.length || $('#staffForm', scr)) return;
    scr.insertAdjacentHTML('beforeend', `<section class="card" id="curVidEntry"><div class="eyebrow">Видео к материалам</div>
      <p class="small muted" style="margin:6px 0 10px">Добавьте ссылки на видео к упражнениям — пациенты увидят их в описании упражнения и в тренере.</p>
      <button type="button" class="btn btn-ghost btn-block" data-vid-admin="1">Видео к упражнениям</button></section>`);
    $('[data-vid-admin]', scr).addEventListener('click', () => window.openVideoAdmin());
  }
  if ($('#cur-patients')) new MutationObserver(vidEntry).observe($('#cur-patients'), { childList: true });

  /* ---------- Проверки из Excel врача (консоль: osnovaFlowSelfTest()) ---------- */
  /* Отметить «Сделано» одним нажатием; возвращает функцию «Отменить» */
  function quickDone(key) {
    const prevAll = JSON.stringify(F().st), prevItems = JSON.stringify(items()), evN = F().ev.length;
    setSt(key, { st: 'done', src: 'patient', conf: 0 }); onDone(key); log('Сделано: ' + C[key.split('@')[0]].t, key);
    return () => { F().st = JSON.parse(prevAll); Q().items = JSON.parse(prevItems); F().ev.length = evN; };
  }
  window.osnovaFlow = { progress: () => { const f = F(), d = Object.entries(f.st || {}).filter(([k, g]) => g.st === 'done' && C[k.split('@')[0]]).length, o = instances().filter(isOpen).length; return { done: d, total: d + o }; }, feed, instances, shows, prefill, openCard, openAnketa, C, quickDone, get, apptText, apptT, upcoming, DIRS, findX, subLine, icsFor, F };
  window.osnovaFlowSelfTest = function () {
    const keep = JSON.stringify(S.flow || {}), res = [];
    const run = (name, q, check) => { S.flow = { v4: 1, q: Object.assign({ reasonOk: 1, done: {}, now: [], items: [{ id: 'i1', limb: 'leg', side: 'R', state: '' }] }, q), st: {}, ev: [], tasks: [] };
      const f = feed(), ids = [f.main && f.main.c.id, ...f.now.map(x => x.c.id)].filter(Boolean), all = instances().map(x => x.key); let ok = false; try { ok = check(f, ids, all); } catch (e) { ok = false; } res.push([name, ok, ids.join(' ')]); };
    try {
      run('После выписки, ИПРА нет → H02, затем D01 и P01', { reason: 'post_op' }, (f, ids) => ids[0] === 'H02' && ids.includes('D01') && ids.includes('P01'));
      run('Модуль ненадёжный → P06, без МТК/МСЭ/замены', { reason: 'broken', done: { issued: 'да' }, items: [{ id: 'i1', limb: 'leg', state: 'issued' }] }, (f, ids) => ids[0] === 'P06' && !ids.some(i => ['D05', 'D01', 'P08'].includes(i)));
      run('… сервис не решил → P07', { reason: 'broken', now: ['warranty'], done: { issued: 'да' }, items: [{ id: 'i1', limb: 'leg', state: 'issued' }] }, (f, ids) => ids[0] === 'P06' && ids.includes('P07'));
      run('ИПРА есть, изделия нет → D04, без D06', { reason: 'first', done: { ipra: 'да' }, ipraMatch: 'нет' }, (f, ids) => ids[0] === 'D04' && !ids.includes('D06'));
      run('Рана ухудшается, ждёт примерку → H03 выше P02', { reason: 'first', now: ['wound'], items: [{ id: 'i1', limb: 'leg', state: 'fitting' }] }, (f, ids) => ids[0] === 'H03' && ids.includes('P02'));
      run('Нога — примерка, рука — консультация', { reason: 'first', items: [{ id: 'i1', limb: 'leg', state: 'fitting' }, { id: 'i2', limb: 'arm', state: '' }] }, (f, ids, all) => all.includes('P02@i1') && all.includes('P01@i2') && !all.includes('P01@i1') && !all.includes('P02@i2'));
      run('Рука — консультация была, ждём примерку', { reason: 'first', items: [{ id: 'i1', limb: 'leg', state: 'fitting' }, { id: 'i2', limb: 'arm', state: 'consult' }] }, (f, ids, all) => all.includes('P02@i2') && f.wait.some(x => x.key === 'P02@i2'));
      run('Заявление подано → D07, без «выдано»', { reason: 'docs', done: { ipra: 'да', applied: 'да' }, ipraMatch: 'да' }, (f, ids) => ids.includes('D07') && !ids.includes('D06'));
      run('Сертификат получен без отметки о заявлении → D07', { reason: 'docs', done: { ipra: 'да', cert: 'да' }, ipraMatch: 'да' }, (f, ids) => ids.includes('D07') && !ids.includes('D06'));
      run('Позднее обращение с ИПРА → D03 первым, P01 доступна', { reason: 'other', done: { ipra: 'да' } }, (f, ids, all) => ids[0] === 'D03' && all.some(k => k.startsWith('P01')) && !all.some(k => /^H0[26]/.test(k)));
      run('Первый протез с ИПРА → D03 первым', { reason: 'first', done: { ipra: 'да' } }, (f, ids) => ids[0] === 'D03');
      run('Опечатка в ИПРА → D04', { reason: 'docs', done: { ipra: 'да' }, ipraMatch: 'ошибка' }, (f, ids) => ids[0] === 'D04');
      run('Срок подходит, протез исправен → P08', { reason: 'replace', done: { issued: 'да' }, items: [{ id: 'i1', limb: 'leg', state: 'issued' }] }, (f, ids) => ids[0] === 'P08');
      run('Изделие отличается → P03', { reason: 'first', items: [{ id: 'i1', limb: 'leg', state: 'remark' }] }, (f, ids) => ids[0] === 'P03');
      run('Помощь с визитом → S02 главной', { reason: 'support', now: ['travel'] }, (f, ids) => ids[0] === 'S02');
      run('Повод «болит» без уточнений → P05/H04, не пусто', { reason: 'pain', done: { issued: 'да' }, items: [{ id: 'i1', limb: 'leg', state: 'issued' }] }, (f, ids) => ids[0] === 'P05');
      run('Поломка ноги не показывается для руки без протеза', { reason: 'broken', items: [{ id: 'i1', limb: 'leg', state: 'issued' }, { id: 'i2', limb: 'arm', state: '' }] }, (f, ids, all) => all.includes('P06@i1') && !all.includes('P06@i2'));
      run('Протез выдан → нет «Начать оформление инвалидности»', { reason: 'first', items: [{ id: 'i1', limb: 'leg', state: 'issued' }] }, (f, ids, all) => !all.includes('D01'));
      run('Угроза жизни → H01 главной', { reason: 'post_op', now: ['danger', 'wound'] }, (f, ids) => ids[0] === 'H01');
      run('Нет «Этап N из M» на экранах', {}, () => !/Этап \d+ из \d+|этап \d+ из \d+/i.test(document.body.textContent));
      // дополнения из прототипа «параллельный маршрут»
      run('Коляска → «Помощь с дорогой» в списке, не главной; задача куратору', { reason: 'post_op', move: 'chair' }, (f, ids) => ids[0] === 'H02' && ids.includes('S02') && S.flow.tasks.some(t => t.sig === 'auto:travel' && t.kind === 'org'));
      run('Изменились потребности → консультация протезиста при выданном протезе', { reason: 'other', now: ['needs'], items: [{ id: 'i1', limb: 'leg', state: 'issued' }] }, (f, ids, all) => all.includes('P01@i1') && !all.includes('D04'));
      run('… нужен другой вид протеза → изменить ИПРА', { reason: 'other', now: ['needs'], needsType: 'да', items: [{ id: 'i1', limb: 'leg', state: 'issued' }] }, (f, ids, all) => all.includes('P01@i1') && all.includes('D04'));
      run('Нужна помощь в освоении → обучение с протезом', { reason: 'other', now: ['learn'], items: [{ id: 'i1', limb: 'leg', state: 'issued' }] }, (f, ids, all) => all.includes('P04@i1'));
      run('«Обычно после» не блокирует: МТК до консультации', { reason: 'first', now: ['mtk'] }, (f, ids, all) => all.includes('D05') && afterList(findX('D05')).includes(C.P01.t));
    } finally { S.flow = JSON.parse(keep); }
    console.table(res.map(([t, ok, ids]) => ({ сценарий: t, результат: ok ? 'проходит' : 'НЕ проходит', карточки: ids })));
    return res;
  };
})();
