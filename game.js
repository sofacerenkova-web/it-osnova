/* «Основа» — игра в «Практике»: персонаж становится сильнее за каждый выполненный комплекс дня.
   Персонаж мужской или женский (вопрос «Пол» в анкете), с протезом ноги или руки на нужной стороне.
   Рисунки — avatar-m.js и avatar-f.js (window.OSNOVA_AVATAR.m / .f: (уровень 1–5, { limb, side }) → SVG).
   Важно: игра считает только регулярность. Она не открывает новые упражнения и не повышает нагрузку —
   нагрузку назначает специалист. Пропуск дня силу не отнимает. */
(function () {
  'use strict';
  const LV = [ // порог — сколько комплексов дня выполнено всего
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
  @media(max-width:380px){.hero-card{grid-template-columns:104px 1fr}.hero-av{width:104px}}
  html[data-contrast="high"] .hero-lv{background:#FFE100;color:#000}
  html[data-contrast="high"] .hero-bar i,html[data-contrast="high"] .hero-today span.on{background:#FFE100}
  html[data-motion="off"] .hero-av.pump svg{animation:none}
  @media (prefers-reduced-motion:reduce){.hero-av.pump svg{animation:none}}`;
  document.head.appendChild(st);

  /* ---------- Карточка персонажа вверху «Практики» ---------- */
  function heroCard() {
    const n = total(), lv = levelOf(n), nx = nextOf(n), ex = EXS, done = ex.filter(e => S.practiceDone.includes(e.id)).length;
    const todayDone = G().days.includes(todayKey());
    const pct = nx ? Math.round((n - lv.need) / (nx.need - lv.need) * 100) : 100;
    return `<section class="card hero-card" aria-label="Ваш персонаж">
      <div class="hero-av" id="heroAv">${avatar(lv.n)}</div>
      <div style="min-width:0">
        <span class="hero-lv">Уровень ${lv.n} из ${LV.length}</span>
        <h3>${lv.t}</h3>
        <p class="small muted" style="margin:0">${!ex.length ? 'Персонаж начнёт расти, когда специалист согласует комплекс упражнений.' : todayDone ? 'Комплекс дня выполнен — персонаж стал сильнее.' : `Выполните комплекс дня — персонаж станет сильнее.`}</p>
        <div class="hero-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Сила до следующего уровня"><i style="width:${pct}%"></i></div>
        <span class="small muted">${nx ? `До уровня «${nx.t}»: ${nx.need - n} ${word(nx.need - n, 'комплекс', 'комплекса', 'комплексов')} дня` : 'Максимальная сила. Продолжайте — форму нужно поддерживать.'}</span>
        ${ex.length ? `<div class="hero-today" aria-label="Сегодня выполнено ${done} из ${ex.length}">${ex.map(e => `<span class="${S.practiceDone.includes(e.id) ? 'on' : ''}"></span>`).join('')}</div>
        <span class="small muted">Сегодня: ${done} из ${ex.length} · всего комплексов: ${n}</span>` : ''}
      </div>
    </section>`;
  }
  const _renderPractice = window.renderPractice;
  window.renderPractice = renderPractice = function () {
    _renderPractice.apply(this, arguments);
    const host = $('#scr-practice'); if (!host) return;
    const h2 = host.querySelector('h2'); // персонаж — сразу под заголовком экрана, выше пояснений
    if (h2) h2.insertAdjacentHTML('afterend', `<div style="margin:12px 0 14px">${heroCard()}</div>`); else host.insertAdjacentHTML('afterbegin', heroCard());
  };

  /* ---------- Выполнение упражнения: персонаж «качается», после комплекса — новый уровень ---------- */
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
    sheet(`<div class="sheet-head"><div style="flex:1"><div class="eyebrow">Комплекс дня выполнен</div>
        <h2 id="sheetTitle" style="margin-top:6px">${up ? 'Персонаж стал сильнее!' : 'Ещё один шаг к силе'}</h2></div>
        <button class="icon-btn" data-close="1" aria-label="Закрыть">${svg(ic.close)}</button></div>
      <div class="hero-pop">
        ${up ? `<div class="hero-pair"><div aria-hidden="true">${avatar(a.n)}</div><span class="arrow" aria-hidden="true">→</span><div class="big">${avatar(b.n)}</div></div>
          <p style="margin:0"><b>Уровень ${b.n}: «${b.t}».</b> ${b.d}</p>`
        : `<div class="hero-pair"><div class="big">${avatar(b.n)}</div></div>
          <p style="margin:0">${nextOf(after) ? `До уровня «${nextOf(after).t}» — ${nextOf(after).need - after} ${word(nextOf(after).need - after, 'комплекс', 'комплекса', 'комплексов')} дня.` : 'Вы на максимальном уровне — поддерживайте форму.'}</p>`}
        <p class="small muted" style="margin:10px 0 0">Сила персонажа растёт от регулярности, а не от нагрузки. Нагрузку меняет только специалист.</p>
      </div>
      <button class="btn btn-primary btn-block" style="margin-top:16px" data-close="1">Отлично</button>`);
  }

  window.osnovaGame = { LV, levelOf, total, avatar, limbOpts };
})();
