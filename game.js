/* «Основа» — игра в «Практике»: персонаж становится сильнее за каждый день, когда выполнены упражнения по плану.
   Персонаж мужской или женский (вопрос «Пол» в анкете), с протезом ноги или руки на нужной стороне.
   Рисунки — avatar-m.js и avatar-f.js (window.OSNOVA_AVATAR.m / .f: (уровень 1–5, { limb, side }) → SVG).
   Важно: игра считает только регулярность. Она не открывает новые упражнения и не повышает нагрузку —
   нагрузку назначает специалист. Пропуск дня силу не отнимает. */
(function () {
  'use strict';
  const LV = [ // порог — сколько дней занятий (все упражнения на день по плану выполнены) всего
    { n: 1, need: 0, t: 'Начало пути', d: 'Первые занятия — самые важные.' },
    { n: 2, need: 3, t: 'Втягиваюсь', d: 'Тело привыкает к занятиям.' },
    { n: 3, need: 7, t: 'Уверенный шаг', d: 'Занятия стали привычкой.' },
    { n: 4, need: 14, t: 'Сильный', d: 'Две недели регулярных занятий.' },
    { n: 5, need: 30, t: 'Мощь', d: 'Месяц занятий — так держать.' }
  ];
  const G = () => (S.game = S.game || { days: [] });
  const total = () => G().days.length;
  const levelOf = n => LV.filter(l => n >= l.need).pop();
  const nextOf = n => LV.find(l => l.need > n);
  const dz = n => `${n} ${word(n, 'день', 'дня', 'дней')} занятий`;
  const word = (n, a, b, c) => { const m = n % 100, k = n % 10; return m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c; };

  function limbOpts() { // какой протез рисовать: первая отмеченная ампутация (нога важнее для силуэта)
    const amp = S.amp || {}, pros = S.pros || [];
    for (const k of ['R-leg', 'L-leg', 'R-arm', 'L-arm']) if (amp[k]) return { limb: k.endsWith('leg') ? 'leg' : 'arm', side: k[0] };
    const p = pros.find(x => x.type);
    if (p) { const arm = typeof prosLimb === 'function' && prosLimb(p) === 'arm'; return { limb: arm ? 'arm' : 'leg', side: p.side === 'L' ? 'L' : 'R' }; }
    return { limb: 'none', side: 'R' };
  }
  function avatar(level) {
    const A = window.OSNOVA_AVATAR || {}, f = A[S.gender === 'f' ? 'f' : 'm'] || A.m || A.f;
    if (f) { try { return f(level, limbOpts()); } catch (e) { /* ниже — запасной рисунок */ } }
    return `<svg viewBox="0 0 240 320" role="img" aria-label="Ваш персонаж, уровень ${level}"><ellipse cx="120" cy="300" rx="60" ry="10" fill="rgba(13,19,50,.12)"/><circle cx="120" cy="80" r="${30 + level * 2}" fill="#3E52C8" opacity=".85"/><rect x="${92 - level * 3}" y="120" width="${56 + level * 6}" height="150" rx="28" fill="#7048A6" opacity=".85"/></svg>`;
  }

  /* ---------- Стили ---------- */
  const st = document.createElement('style');
  st.textContent = `
  .hero-card{display:grid;grid-template-columns:132px 1fr;gap:14px;align-items:center;overflow:hidden;position:relative}
  .hero-av{width:132px;aspect-ratio:3/4;position:relative}
  .hero-av{overflow:visible}.hero-av svg{width:100%;height:100%;display:block;transform:scale(1.35);transform-origin:50% 60%}
  .hero-av.pump svg{animation:heroPump .7s ease}
  @keyframes heroPump{0%{transform:scale(1.35)}35%{transform:scale(1.45) translateY(-4px)}100%{transform:scale(1.35)}}
  .hero-lv{display:inline-flex;align-items:center;gap:6px;font-size:.74rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#fff;background:var(--grad);padding:4px 10px;border-radius:99px}
  .hero-card h3{margin:8px 0 2px;font-size:1.2rem}
  .hero-bar{height:10px;border-radius:99px;background:rgba(62,82,200,.12);overflow:hidden;margin:10px 0 4px}
  .hero-bar i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#2E9E8F,#3E52C8,#7048A6);transition:width .6s ease}
  .hero-today{display:flex;gap:4px;margin-top:10px}
  .hero-today span{flex:1;height:8px;border-radius:99px;background:rgba(13,19,50,.1)}
  .hero-today span.on{background:#2E9E8F}
  .hero-pop{text-align:center}
  .hero-pop .hero-pair{display:flex;align-items:flex-end;justify-content:center;gap:10px;margin:10px 0 6px}
  .hero-pop .hero-pair div{width:120px;aspect-ratio:3/4}.hero-pop .hero-pair div.big{width:170px}
  .hero-pop svg{width:100%;height:100%}
  .hero-pop .arrow{font-size:1.6rem;color:var(--blue);padding-bottom:60px}
  .hero-card .lv-path,.hero-card .hero-go{grid-column:1/-1}
  .hero-go .btn{min-height:52px;font-size:1.02rem}
  .hero-done{text-align:center;font-weight:700;padding:10px;border-radius:var(--r,14px);background:var(--grad-soft)}
  .lv-path{list-style:none;margin:4px 0 0;padding:0;display:flex;justify-content:space-between;position:relative}
  .lv-path::before{content:"";position:absolute;left:16px;right:16px;top:15px;height:3px;background:var(--line);border-radius:3px}
  .lv-path li{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;flex:1;min-width:0}
  .lv-dot{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:.85rem;border:2px solid var(--line);background:var(--surface,#fff);color:var(--slate)}
  .lv-path li.done .lv-dot{background:var(--grad);border-color:transparent;color:#fff}
  .lv-path li.cur .lv-dot{background:var(--grad);border-color:transparent;color:#fff;width:38px;height:38px;margin-top:-3px;box-shadow:0 0 0 4px var(--grad-soft)}
  .lv-path li:not(.cur) .lv-t{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
  .lv-t{font-size:.72rem;white-space:nowrap;line-height:1.15;text-align:center;color:var(--slate);overflow-wrap:anywhere}
  .lv-path li.cur .lv-t{color:var(--ink);font-weight:700}
  .hero-note{margin:0 0 14px!important}
  .me-game{padding:16px;margin-bottom:14px}
  .me-game-top{display:flex;gap:14px;align-items:center}
  .me-game .me-av{width:96px;flex:none}.me-game h3{margin:8px 0 2px;font-size:1.15rem}
  .me-stats{display:flex;gap:14px;margin-top:8px;font-size:.84rem;color:var(--slate)}.me-stats b{color:var(--ink);font-size:1rem}
  .me-ach-h{display:flex;justify-content:space-between;align-items:baseline;margin:14px 0 8px}
  .me-ach{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  .me-ach li{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:var(--r,14px);border:1px solid var(--line);font-size:.8rem;line-height:1.25;opacity:.55}
  .me-ach li.on{opacity:1;background:var(--grad-soft);border-color:transparent;font-weight:600}
  .me-ach-i{flex:none;font-size:1.1rem}.me-ach-i img{width:24px;height:24px;display:block}.me-ach li:not(.on) .me-ach-i img{opacity:.8}
  .sr-only{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
  @media(max-width:380px){.hero-card{grid-template-columns:104px 1fr}.hero-av{width:104px}}
  html[data-contrast="high"] .hero-lv{background:#FFE100;color:#000}
  html[data-contrast="high"] .hero-bar i,html[data-contrast="high"] .hero-today span.on{background:#FFE100}
  html[data-motion="off"] .hero-av.pump svg{animation:none}
  @media (prefers-reduced-motion:reduce){.hero-av.pump svg{animation:none}}`;
  document.head.appendChild(st);

  /* ---------- Карточка персонажа вверху «Практики» ---------- */
  function heroCard() {
    const n = total(), lv = levelOf(n), nx = nextOf(n), ex = EXS, done = ex.filter(e => S.practiceDone.includes(e.id)).length;
    const todayDone = G().days.includes(todayKey()), nextEx = ex.find(e => !S.practiceDone.includes(e.id));
    const pct = nx ? Math.round((n - lv.need) / (nx.need - lv.need) * 100) : 100;
    return `<section class="card hero-card" aria-label="Ваш персонаж">
      <div class="hero-av" id="heroAv">${avatar(lv.n)}</div>
      <div style="min-width:0">
        <span class="hero-lv">Уровень ${lv.n} из ${LV.length}</span>
        <h3>${lv.t}</h3>
        <p class="small muted" style="margin:0">${!ex.length ? 'Персонаж начнёт расти, когда врач и куратор назначат план упражнений.' : todayDone ? 'Упражнения на сегодня выполнены — персонаж стал сильнее.' : `Выполните упражнения на сегодня — персонаж станет сильнее.`}</p>
        <div class="hero-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Сила до следующего уровня"><i style="width:${pct}%"></i></div>
        <span class="small muted">${nx ? `До уровня «${nx.t}»: ${dz(nx.need - n)}` : 'Максимальная сила. Продолжайте — форму нужно поддерживать.'}</span>
        ${ex.length ? `<div class="hero-today" aria-label="Сегодня выполнено ${done} из ${ex.length}">${ex.map(e => `<span class="${S.practiceDone.includes(e.id) ? 'on' : ''}"></span>`).join('')}</div>
        <span class="small muted">Сегодня: ${done} из ${ex.length} · всего дней занятий: ${n}</span>` : ''}
      </div>
      ${levelPath(lv.n)}
      <div class="hero-go">${!ex.length ? `<button type="button" class="btn btn-ghost btn-block" data-hero-intro="1">Посмотреть упражнения</button>`
        : nextEx ? `<button type="button" class="btn btn-primary btn-block" data-hero-start="${esc(nextEx.id)}">${done ? `Продолжить · ${done} из ${ex.length}` : 'Начать упражнения на сегодня'}</button>`
        : `<div class="hero-done">✓ Упражнения на сегодня выполнены</div>`}</div>
    </section>`;
  }
  /* уровни — как ступени пути: пройденные, текущая, впереди */
  const levelPath = cur => `<ol class="lv-path" aria-label="Уровни персонажа">${LV.map(l => `<li class="${l.n < cur ? 'done' : l.n === cur ? 'cur' : ''}"><span class="lv-dot">${l.n < cur ? '✓' : l.n}</span><span class="lv-t">${l.t}</span></li>`).join('')}</ol>`;
  /* карточка игрового профиля для «Я»: персонаж, уровень, награды */
  function profileCard() {
    const n = total(), lv = levelOf(n), nx = nextOf(n), pct = nx ? Math.round((n - lv.need) / (nx.need - lv.need) * 100) : 100;
    const st = (S.flow && S.flow.st) || {}, steps = Object.values(st).filter(g => g.st === 'done' && !g.auto).length;
    const diaryN = Object.values(S.diary || {}).filter(d => d && d.sym && Object.keys(d.sym).length).length + ((S.game && S.game.ok) || []).length;
    let base = []; try { base = typeof getAchievements === 'function' ? getAchievements() : []; } catch (e) { base = []; }
    const ach = [
      { t: 'Первый шаг пути', on: steps >= 1, i: '<img src="img/icp/route.svg" alt="">' },
      { t: '5 шагов пути', on: steps >= 5, i: '<img src="img/icp/goals.svg" alt="">' },
      { t: 'Первый день занятий', on: n >= 1, i: '<img src="img/icp/exercise.svg" alt="">' },
      { t: '7 дней занятий', on: n >= 7, i: '<img src="img/icp/medal.svg" alt="">' },
      { t: 'Самочувствие отмечено', on: diaryN >= 1, i: '<img src="img/icp/health.svg" alt="">' }
    ].concat(base.filter(a => a.id !== 'streak7').map(a => ({ t: a.t, on: a.on, i: '<img src="img/icp/star.svg" alt="">' }))); // регулярность занятий — уже в «7 дней занятий»
    const got = ach.filter(a => a.on).length, shown = ach.filter(a => a.on).concat(ach.filter(a => !a.on)).slice(0, 6);
    return `<section class="card me-game" aria-label="Мой персонаж и награды">
      <div class="me-game-top"><div class="hero-av me-av">${avatar(lv.n)}</div>
        <div style="min-width:0;flex:1"><span class="hero-lv">Уровень ${lv.n} из ${LV.length}</span><h3>${lv.t}</h3>
          <div class="hero-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="До следующего уровня"><i style="width:${pct}%"></i></div>
          <span class="small muted">${nx ? `До «${nx.t}»: ${dz(nx.need - n)}` : 'Максимальный уровень'}</span>
          <div class="me-stats"><span><b>${steps}</b> ${word(steps, 'шаг', 'шага', 'шагов')} пути</span><span><b>${n}</b> ${word(n, 'день', 'дня', 'дней')} занятий</span></div></div></div>
      <div class="me-ach-h"><b>Награды</b><span class="small muted">${got} из ${ach.length}</span></div>
      <ul class="me-ach">${shown.map(a => `<li class="${a.on ? 'on' : ''}"><span class="me-ach-i" aria-hidden="true">${a.on ? a.i : '<img src="img/icp/lock.svg" alt="">'}</span><span>${esc(a.t)}</span><span class="sr-only">${a.on ? ' — получена' : ' — впереди'}</span></li>`).join('')}</ul>
    </section>`;
  }
  /* компактный персонаж — под списком дня: без второй кнопки «Начать» и без второй полосы прогресса дня */
  function heroCompact() {
    const n = total(), lv = levelOf(n), nx = nextOf(n), todayDone = G().days.includes(todayKey());
    const pct = nx ? Math.round((n - lv.need) / (nx.need - lv.need) * 100) : 100;
    return `<section class="card hero-card hero-compact" aria-label="Ваш персонаж">
      <div class="hero-av" id="heroAv">${avatar(lv.n)}</div>
      <div style="min-width:0">
        <span class="hero-lv">Уровень ${lv.n} из ${LV.length}</span>
        <h3>${lv.t}</h3>
        <p class="small muted" style="margin:0">${todayDone ? 'Упражнения на сегодня выполнены — персонаж стал сильнее.' : !EXS.length ? 'Сегодня занятий по плану нет — персонаж ждёт следующего дня.' : 'Выполните упражнения на сегодня — персонаж станет сильнее.'}</p>
        <div class="hero-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Сила до следующего уровня"><i style="width:${pct}%"></i></div>
        <span class="small muted">${nx ? `До «${nx.t}»: ${dz(nx.need - n)} · всего ${n}` : 'Максимальная сила — поддерживайте форму.'}</span>
      </div>
    </section>`;
  }
  const _renderPractice = window.renderPractice;
  window.renderPractice = renderPractice = function () {
    _renderPractice.apply(this, arguments);
    const host = $('#scr-practice'); if (!host) return;
    const slot = host.querySelector('#pxHeroSlot');
    if (slot) { // план назначен (или допуск): упражнения на сегодня сверху, персонаж — компактно под ним, без медиа-карточки
      slot.outerHTML = heroCompact();
      $$('[data-px-cur]', host).forEach(b => b.addEventListener('click', () => (window.requestExPlan ? window.requestExPlan() : window.openCuratorAbout && window.openCuratorAbout('Назначить упражнения: '))));
      return;
    }
    const h2 = host.querySelector('h2'); // персонаж — сразу под заголовком экрана, выше пояснений
    const head = h2 && h2.parentElement !== host ? h2.parentElement : h2; // персонаж и кнопка «Начать» — сразу под заголовком, пояснения ниже
    if (head) { const p = head.querySelector && head.querySelector('p'); if (p) { p.classList.add('hero-note'); head.after(p); } head.insertAdjacentHTML('afterend', `<div style="margin:12px 0 14px">${heroCard()}</div>`); }
    else host.insertAdjacentHTML('afterbegin', heroCard());
    // медиа-карточка «План упражнений ещё не назначен» (как в референсе): иллюстрация, кнопка «играть», назначение с куратором
    let waitP = '';
    { const c = [...host.querySelectorAll('.card')].find(x => /План упражнений ещё не назначен/.test((x.querySelector('b') || {}).textContent || '')); const p = c && c.querySelector('p'); if (p) { waitP = p.innerHTML; c.remove(); } }
    const media = `<section class="card px-media" aria-label="Упражнения">
      <div class="px-art"><button type="button" class="px-play" data-px-play="" aria-label="Посмотреть упражнения для ознакомления"></button></div>
      <h3 class="px-t">План упражнений ещё не назначен</h3>
      <p class="small muted px-wait">${waitP || 'Откроется, когда специалист согласует план.'}</p>
      ${typeof isTestBuild === 'function' && isTestBuild() ? `<div class="demo-ex"><button type="button" class="btn btn-primary btn-block" data-demo-ex="on">Посмотреть, как работает план</button><p class="small muted">Тестовая версия: включит пример плана на 2 недели из 4 упражнений без назначения куратора. Выключить можно в любой момент.</p></div>` : ''}
      <div class="px-cur"><button type="button" class="btn btn-ghost btn-block" data-px-cur="1"><span class="px-cur-ic" aria-hidden="true"></span>Назначить упражнения с куратором</button>${(S.flow && S.flow.exReq && !S.flow.exReq.closed) ? `<p class="px-req">Запрос куратору отправлен ${S.flow.exReq.at.split('-').reverse().slice(0, 2).join('.')} — ждём план на 2 недели</p>` : ''}
        <p class="small muted">Врач и куратор составят план на 2 недели: упражнения, подходы, повторы и нагрузку. Если что-то не получается или болит — тоже напишите или позвоните, не дожидаясь приёма.</p></div>
    </section>`;
    const hc = host.querySelector('.hero-card'); if (hc) (hc.parentElement === host ? hc : hc.parentElement).insertAdjacentHTML('beforebegin', media);
    const showIntro = () => { const d = host.querySelector('details.day-repeat'); if (d) { d.open = true; d.scrollIntoView({ block: 'start', behavior: H.dataset.motion === 'off' ? 'auto' : 'smooth' }); } };
    $$('[data-px-play]', host).forEach(b => b.addEventListener('click', showIntro));
    $$('[data-demo-ex="on"]', host).forEach(b => b.addEventListener('click', () => typeof demoExOn === 'function' && demoExOn()));
    $$('[data-px-cur]', host).forEach(b => b.addEventListener('click', () => (window.requestExPlan ? window.requestExPlan() : window.openCuratorAbout && window.openCuratorAbout('Назначить упражнения: '))));
    $$('[data-hero-start]', host).forEach(b => b.addEventListener('click', () => (window.openTrainer || openEx)(b.dataset.heroStart)));
    $$('[data-hero-intro]', host).forEach(b => b.addEventListener('click', showIntro));
  };

  window.openCuratorAbout = function (topic) {
    (window.openCurator || function () {})();
    setTimeout(() => { const i = document.getElementById('curatorIn'); if (i && !i.value) { i.value = topic; i.focus(); } }, 350);
  };

  /* ---------- Выполнение упражнения: персонаж «качается», после всех упражнений на сегодня — новый уровень ---------- */
  const _complete = window.complete;
  window.complete = complete = function (e) {
    const before = total(), hadToday = G().days.includes(todayKey());
    _complete.apply(this, arguments);
    const all = EXS.length > 0 && EXS.every(x => S.practiceDone.includes(x.id));
    if (all && !hadToday) G().days.push(todayKey());
    if (S.tab === 'practice') renderPractice();
    const av = $('#heroAv'); if (av) { av.classList.remove('pump'); void av.offsetWidth; av.classList.add('pump'); }
    if (all && !hadToday) setTimeout(() => celebrate(before, total()), 450);
  };
  function celebrate(before, after) {
    const t = $('#toast'); if (t) t.classList.remove('on'); // уведомление не перекрывает поздравление
    const a = levelOf(before), b = levelOf(after), up = b.n > a.n;
    sheet(`<div class="sheet-head"><div style="flex:1"><div class="eyebrow">Упражнения на сегодня выполнены</div>
        <h2 id="sheetTitle" style="margin-top:6px">${up ? 'Персонаж стал сильнее!' : 'Ещё один шаг к силе'}</h2></div>
        <button class="icon-btn" data-close="1" aria-label="Закрыть">${svg(ic.close)}</button></div>
      <div class="hero-pop">
        ${up ? `<div class="hero-pair"><div aria-hidden="true">${avatar(a.n)}</div><span class="arrow" aria-hidden="true">→</span><div class="big">${avatar(b.n)}</div></div>
          <p style="margin:0"><b>Уровень ${b.n}: «${b.t}».</b> ${b.d}</p>`
        : `<div class="hero-pair"><div class="big">${avatar(b.n)}</div></div>
          <p style="margin:0">${nextOf(after) ? `До уровня «${nextOf(after).t}» — ${dz(nextOf(after).need - after)}.` : 'Вы на максимальном уровне — поддерживайте форму.'}</p>`}
        <p class="small muted" style="margin:10px 0 0">Сила персонажа растёт от регулярности, а не от нагрузки. Нагрузку меняет только специалист.</p>
      </div>
      <button class="btn btn-primary btn-block" style="margin-top:16px" data-close="1">Отлично</button>`);
  }

  /* пошаговый тренер отмечает упражнения без закрытия шторки: день засчитывается здесь, поздравление — на его итоговом экране */
  function dayCheck() {
    const before = total();
    if (!(EXS.length > 0 && EXS.every(x => S.practiceDone.includes(x.id))) || G().days.includes(todayKey())) return null;
    G().days.push(todayKey());
    const a = levelOf(before), b = levelOf(total());
    return { up: b.n > a.n, lv: b, before, after: total() };
  }
  window.osnovaGame = { LV, levelOf, total, avatar, limbOpts, profileCard, dayCheck };
})();
