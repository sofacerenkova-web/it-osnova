/* «Основа» — мужской игровой персонаж (уровни 1–5, варианты протезов).
   window.OSNOVA_AVATAR.m(level, { limb: 'leg'|'arm'|'none', side: 'R'|'L' }) -> '<svg>…</svg>'
   side 'R' = правая конечность персонажа (на экране — слева). */
(function () {
  var NS = window.OSNOVA_AVATAR = window.OSNOVA_AVATAR || {};

  var SKIN = '#E2AE8A', SKIN_D = '#C48A67', SKIN_L = '#EEC4A6', HAIR = '#2A2231', INK = '#0D1332';
  var CARBON_A = '#3B4266', CARBON_B = '#1E2340', METAL = '#BAC2D1', METAL_L = '#EEF1F6', METAL_D = '#7E879C';

  // Параметры по уровням
  var LV = [null,
    { sw: 29, ww: 21, ua: 10, fa: 8.5, nk: 8, st: 11, shirt: ['#B9BFCD', '#A1A8B9'], shD: '#8C93A6',
      pants: ['#6E748A', '#5B6177'], stripe: null, shoe: '#E4E7EE', shoeA: '#A9AFBF', sleeve: 1,
      arms: ['down', 'down'], acc: '#7FB8B0' },
    { sw: 32, ww: 22, ua: 11.5, fa: 9.5, nk: 9, st: 12, shirt: ['#5A6DDA', '#3E52C8'], shD: '#3243A8',
      pants: ['#323A5E', '#262D4C'], stripe: '#6F80E0', shoe: '#F5F6FA', shoeA: '#2E9E8F', sleeve: 1,
      arms: ['down', 'down'], towel: 1, acc: '#2E9E8F' },
    { sw: 36, ww: 23, ua: 13, fa: 10.5, nk: 10, st: 16, shirt: ['#3DBBA9', '#2E9E8F'], shD: '#23806F',
      pants: ['#3A4CB0', '#2C3B93'], stripe: '#E8A33A', shoe: '#FFFFFF', shoeA: '#E8A33A', sleeve: 1,
      arms: ['hip', 'hip'], band: '#E8A33A', acc: '#2E9E8F' },
    { sw: 39, ww: 23.5, ua: 14.5, fa: 11.5, nk: 11, st: 18, shirt: ['#8A5FC6', '#6A43A0'], shD: '#55348A',
      pants: ['#222950', '#161B38'], stripe: '#2E9E8F', shoe: '#FFFFFF', shoeA: '#2E9E8F', sleeve: 0,
      arms: ['hip', 'flex'], band: '#2E9E8F', glow: '#2E9E8F', acc: '#3FD1BC' },
    { sw: 42, ww: 24.5, ua: 16, fa: 12.5, nk: 12, st: 20, shirt: ['#4F63DC', '#7048A6'], shD: '#4A3383',
      pants: ['#1B2148', '#0D1332'], stripe: '#E8A33A', shoe: '#FFFFFF', shoeA: '#E8A33A', sleeve: 0,
      arms: ['hip', 'up'], band: '#E8A33A', aura: 1, acc: '#9DA8FF' }
  ];

  function f(n) { return Math.round(n * 10) / 10; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  NS.m = function (level, opts) {
    level = Math.max(1, Math.min(5, Math.round(+level || 1)));
    opts = opts || {};
    var limb = (opts.limb === 'leg' || opts.limb === 'arm') ? opts.limb : 'none';
    var side = opts.side === 'L' ? 'L' : 'R';
    var P = 'am' + level + limb + side + '_' + Math.random().toString(36).slice(2, 8) + '_';
    var c = LV[level];
    var pS = side === 'R' ? -1 : 1; // экранная сторона протеза
    var out = [];
    function X(s, dx) { return f(120 + s * dx); }
    function pt(s, dx, y) { return X(s, dx) + ',' + f(y); }

    // ---------- defs ----------
    var d = '<defs>' +
      '<linearGradient id="' + P + 'sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c.shirt[0] + '"/><stop offset="1" stop-color="' + c.shirt[1] + '"/></linearGradient>' +
      '<linearGradient id="' + P + 'pa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c.pants[0] + '"/><stop offset="1" stop-color="' + c.pants[1] + '"/></linearGradient>' +
      '<radialGradient id="' + P + 'fa" cx=".58" cy=".4" r=".7"><stop offset="0" stop-color="' + SKIN_L + '"/><stop offset="1" stop-color="' + SKIN + '"/></radialGradient>' +
      '<linearGradient id="' + P + 'cb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + CARBON_A + '"/><stop offset="1" stop-color="' + CARBON_B + '"/></linearGradient>' +
      '<radialGradient id="' + P + 'sd"><stop offset="0" stop-color="' + INK + '" stop-opacity=".28"/><stop offset="1" stop-color="' + INK + '" stop-opacity="0"/></radialGradient>';
    if (level >= 4) {
      d += '<filter id="' + P + 'bl" filterUnits="userSpaceOnUse" x="0" y="0" width="240" height="320"><feGaussianBlur stdDeviation="4.5"/></filter>';
    }
    if (c.glow) {
      d += '<radialGradient id="' + P + 'gl"><stop offset="0" stop-color="' + c.glow + '" stop-opacity=".38"/><stop offset=".6" stop-color="' + c.glow + '" stop-opacity=".14"/><stop offset="1" stop-color="' + c.glow + '" stop-opacity="0"/></radialGradient>';
    }
    if (c.aura) {
      d += '<radialGradient id="' + P + 'au"><stop offset="0" stop-color="#8E7BE0" stop-opacity=".5"/><stop offset=".45" stop-color="#5B67D8" stop-opacity=".26"/><stop offset="1" stop-color="#7048A6" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="' + P + 'ry" gradientUnits="userSpaceOnUse" cx="120" cy="140" r="122"><stop offset=".35" stop-color="#7A6BE0" stop-opacity="0"/><stop offset=".7" stop-color="#7A6BE0" stop-opacity=".22"/><stop offset="1" stop-color="#7048A6" stop-opacity="0"/></radialGradient><linearGradient id="' + P + 'rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3E52C8"/><stop offset="1" stop-color="#7048A6"/></linearGradient>';
    }
    d += '</defs>';
    out.push(d);

    // ---------- фон-эффекты ----------
    if (c.glow) {
      out.push('<circle cx="120" cy="158" r="112" fill="url(#' + P + 'gl)"/>');
    }
    if (c.aura) {
      var rays = '';
      for (var i = 0; i < 16; i++) {
        rays += '<path d="M120,140 L' + (i % 2 ? '116,34 L124,34' : '113,22 L127,22') + ' Z" transform="rotate(' + (i * 22.5 + 11) + ' 120 140)"/>';
      }
      out.push('<circle cx="120" cy="140" r="118" fill="url(#' + P + 'au)"/>' +
        '<g fill="url(#' + P + 'ry)">' + rays + '</g>' +
        '<circle cx="120" cy="140" r="96" fill="none" stroke="url(#' + P + 'rg)" stroke-width="2.5" opacity=".45"/>' +
        '<circle cx="120" cy="140" r="110" fill="none" stroke="url(#' + P + 'rg)" stroke-width="1.5" opacity=".28" stroke-dasharray="3 7"/>');
    }
    // тень
    out.push('<ellipse cx="120" cy="299" rx="' + (48 + level * 3) + '" ry="8" fill="url(#' + P + 'sd)"/>');

    // ---------- ноги ----------
    var ww = c.ww, sw = c.sw, ad = c.st;
    var hipIn = 1.5, hipOut = ww + 3, hc = (hipIn + hipOut) / 2;
    var kc = lerp(hc, ad, (238 - 176) / (283 - 176));

    function shoe(s, ax) {
      return '<path d="M' + pt(s, ax - 8.5, 296) + ' L' + pt(s, ax - 9, 288) + ' Q' + pt(s, ax - 8, 281) + ' ' + pt(s, ax + 0.5, 281) +
        ' Q' + pt(s, ax + 9, 282) + ' ' + pt(s, ax + 12.5, 290) + ' L' + pt(s, ax + 12.5, 296) + ' Z" fill="' + c.shoe + '" stroke="' + INK + '" stroke-opacity=".18" stroke-width="1"/>' +
        '<path d="M' + pt(s, ax - 9.5, 294.5) + ' L' + pt(s, ax + 13.5, 294.5) + ' L' + pt(s, ax + 13.5, 298) + ' L' + pt(s, ax - 9.5, 298) + ' Z" fill="' + c.shoeA + '"/>' +
        '<path d="M' + pt(s, ax - 3, 285) + ' L' + pt(s, ax + 4, 286.5) + '" stroke="' + c.shoeA + '" stroke-width="1.6" stroke-linecap="round"/>';
    }

    function naturalLeg(s) {
      var g = '<path d="M' + pt(s, 0, 170) + ' L' + pt(s, hipOut, 170) + ' Q' + pt(s, hipOut + 3, 205) + ' ' + pt(s, kc + 9.5, 238) +
        ' L' + pt(s, ad + 7.5, 285) + ' L' + pt(s, ad - 7, 285) + ' L' + pt(s, kc - 8, 238) + ' Q' + pt(s, hipIn + 3, 212) + ' ' + pt(s, hipIn + 0.5, 199) +
        ' L' + pt(s, 0, 192) + ' Z" fill="url(#' + P + 'pa)"/>';
      g += '<path d="M' + pt(s, kc - 3, 232) + ' Q' + pt(s, kc + 1, 236) + ' ' + pt(s, kc + 5, 233) + '" stroke="' + INK + '" stroke-opacity=".2" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
      if (c.stripe) {
        g += '<path d="M' + pt(s, hipOut + 0.5, 178) + ' Q' + pt(s, hipOut + 2, 206) + ' ' + pt(s, kc + 7.8, 238) + ' L' + pt(s, ad + 5.8, 284) +
          '" stroke="' + c.stripe + '" stroke-width="2.2" fill="none"/>';
      }
      g += '<path d="M' + pt(s, ad - 7.2, 281) + ' L' + pt(s, ad + 7.7, 281) + ' L' + pt(s, ad + 7.5, 285) + ' L' + pt(s, ad - 7, 285) + ' Z" fill="' + INK + '" opacity=".25"/>';
      return g + shoe(s, ad);
    }

    function prostheticLeg(s) {
      var tc = lerp(hc, kc, (210 - 176) / (238 - 176));
      var g = '';
      var blade = level >= 4;
      // свечение
      if (level >= 4) {
        g += '<path d="M' + pt(s, tc, 210) + ' L' + pt(s, kc, 242) + ' L' + pt(s, ad, 286) + '" stroke="' + c.acc + '" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".55" filter="url(#' + P + 'bl)"/>';
      }
      // гильза (карбон)
      g += '<path d="M' + pt(s, tc - 11.5, 204) + ' L' + pt(s, tc + 11.5, 204) + ' L' + pt(s, kc + 7.5, 233) + ' Q' + pt(s, kc, 242) + ' ' + pt(s, kc - 7.5, 233) + ' Z" fill="url(#' + P + 'cb)"/>';
      g += '<path d="M' + pt(s, tc - 6, 209) + ' L' + pt(s, kc - 3.5, 232) + '" stroke="#fff" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"/>';
      g += '<path d="M' + pt(s, tc - 10, 219) + ' L' + pt(s, tc + 10, 219) + '" stroke="' + c.acc + '" stroke-width="1.6" opacity=".9"/>';
      // коленный модуль
      g += '<rect x="' + f(120 + s * kc - 7) + '" y="236" width="14" height="12" rx="3.5" fill="' + METAL + '" stroke="' + METAL_D + '" stroke-width="1"/>' +
        '<circle cx="' + X(s, kc) + '" cy="242" r="2.6" fill="' + CARBON_B + '"/>' +
        '<circle cx="' + X(s, kc) + '" cy="242" r="1" fill="' + c.acc + '"/>';
      if (!blade) {
        // гильза-пилон-стопа в обуви
        g += '<path d="M' + pt(s, kc, 248) + ' L' + pt(s, ad, 276) + '" stroke="' + METAL_D + '" stroke-width="6.5" stroke-linecap="round"/>' +
          '<path d="M' + pt(s, kc, 248) + ' L' + pt(s, ad, 276) + '" stroke="' + METAL + '" stroke-width="4.8" stroke-linecap="round"/>' +
          '<path d="M' + pt(s, kc - 1, 250) + ' L' + pt(s, ad - 1, 274) + '" stroke="' + METAL_L + '" stroke-width="1.3" stroke-linecap="round"/>' +
          '<rect x="' + f(120 + s * ad - 5) + '" y="275" width="10" height="7" rx="2" fill="' + CARBON_B + '"/>';
        g += shoe(s, ad);
      } else {
        // беговой карбоновый «блейд»
        var pb = lerp(kc, ad, 0.35);
        g += '<path d="M' + pt(s, kc, 248) + ' L' + pt(s, pb, 258) + '" stroke="' + METAL_D + '" stroke-width="6.5" stroke-linecap="round"/>' +
          '<path d="M' + pt(s, kc, 248) + ' L' + pt(s, pb, 258) + '" stroke="' + METAL + '" stroke-width="4.8" stroke-linecap="round"/>' +
          '<rect x="' + f(120 + s * pb - 5) + '" y="256" width="10" height="7" rx="2" fill="' + CARBON_B + '"/>';
        var bp = 'M' + pt(s, pb, 261) + ' C' + pt(s, pb - 1, 273) + ' ' + pt(s, ad - 9, 275) + ' ' + pt(s, ad - 8, 285) +
          ' C' + pt(s, ad - 7, 292.5) + ' ' + pt(s, ad + 2, 295.5) + ' ' + pt(s, ad + 12, 295.5);
        g += '<path d="' + bp + '" stroke="' + CARBON_B + '" stroke-width="7.5" fill="none" stroke-linecap="round"/>' +
          '<path d="' + bp + '" stroke="' + CARBON_A + '" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>' +
          '<path d="M' + pt(s, ad + 2, 296.2) + ' L' + pt(s, ad + 14, 296.2) + '" stroke="' + c.shoeA + '" stroke-width="4.5" stroke-linecap="round"/>' +
          '<path d="M' + pt(s, ad - 5, 278) + ' C' + pt(s, ad - 7, 282) + ' ' + pt(s, ad - 6.7, 286) + ' ' + pt(s, ad - 5, 289) + '" stroke="' + c.acc + '" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
      }
      // штанина, закатанная выше гильзы
      g += '<path d="M' + pt(s, 0, 170) + ' L' + pt(s, hipOut, 170) + ' Q' + pt(s, hipOut + 2.5, 195) + ' ' + pt(s, tc + 12.5, 210) +
        ' L' + pt(s, tc - 10.5, 212) + ' Q' + pt(s, hipIn + 2, 205) + ' ' + pt(s, hipIn + 0.5, 199) + ' L' + pt(s, 0, 192) + ' Z" fill="url(#' + P + 'pa)"/>' +
        '<path d="M' + pt(s, tc + 12.3, 205.5) + ' L' + pt(s, tc - 10.4, 207.5) + ' L' + pt(s, tc - 10.5, 212.5) + ' L' + pt(s, tc + 12.6, 210.5) + ' Z" fill="' + c.pants[1] + '" stroke="' + INK + '" stroke-opacity=".25" stroke-width=".8"/>';
      if (c.stripe) {
        g += '<path d="M' + pt(s, hipOut + 0.5, 178) + ' Q' + pt(s, hipOut + 1.6, 195) + ' ' + pt(s, tc + 11.6, 205) + '" stroke="' + c.stripe + '" stroke-width="2.2" fill="none"/>';
      }
      return g;
    }

    [-1, 1].forEach(function (s) {
      out.push((limb === 'leg' && s === pS) ? prostheticLeg(s) : naturalLeg(s));
    });
    // пояс
    out.push('<rect x="' + f(120 - ww - 2.5) + '" y="168" width="' + f(2 * ww + 5) + '" height="8" rx="3" fill="' + c.pants[1] + '"/>');

    // ---------- шея ----------
    out.push('<path d="M' + f(120 - c.nk + 1) + ',74 L' + f(120 + c.nk + 1) + ',74 L' + f(120 + c.nk + 2) + ',97 L' + f(120 - c.nk) + ',97 Z" fill="' + SKIN + '"/>' +
      '<path d="M' + f(120 - c.nk + 1) + ',82 Q121,90 ' + f(120 + c.nk + 1) + ',82 L' + f(120 + c.nk + 1) + ',78 L' + f(120 - c.nk + 1) + ',78 Z" fill="' + SKIN_D + '" opacity=".55"/>');

    // ---------- торс ----------
    var torso = 'M' + f(108) + ',93 C' + f(120 - 21) + ',95 ' + f(120 - sw + 2) + ',95 ' + f(120 - sw) + ',103 C' + f(120 - sw - 1) + ',112 ' + f(120 - sw + 3) + ',128 ' + f(120 - ww - 2) + ',150' +
      ' L' + f(120 - ww - 1) + ',174 L' + f(120 + ww + 1) + ',174 L' + f(120 + ww + 2) + ',150 C' + f(120 + sw - 3) + ',128 ' + f(120 + sw + 1) + ',112 ' + f(120 + sw) + ',103' +
      ' C' + f(120 + sw - 2) + ',95 ' + f(120 + 21) + ',95 ' + f(132) + ',93 Q120,' + (level >= 4 ? 100 : 101) + ' 108,93 Z';
    if (c.sleeve) {
      out.push('<path d="' + torso + '" fill="url(#' + P + 'sh)"/>');
      if (level === 3) out.push('<clipPath id="' + P + 'tc"><path d="' + torso + '"/></clipPath>');
      out.push('<path d="M109,93.5 Q120,102 131,93.5" stroke="' + c.shD + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>');
    } else {
      out.push('<path d="' + torso + '" fill="' + SKIN + '"/>');
      // трапеции
      out.push('<path d="M' + f(120 - c.nk) + ',88 Q' + f(120 - sw + 8) + ',92 ' + f(120 - sw + 1) + ',101" stroke="' + SKIN_D + '" stroke-width="1.3" fill="none" opacity=".5"/>' +
        '<path d="M' + f(120 + c.nk + 1) + ',88 Q' + f(120 + sw - 8) + ',92 ' + f(120 + sw - 1) + ',101" stroke="' + SKIN_D + '" stroke-width="1.3" fill="none" opacity=".5"/>');
      var tank = 'M106,94 L' + f(120 - sw + 12) + ',96 C' + f(120 - sw + 13) + ',110 ' + f(120 - sw + 7) + ',122 ' + f(120 - sw + 3) + ',127 C' + f(120 - ww - 3) + ',140 ' + f(120 - ww - 2) + ',152 ' + f(120 - ww - 1) + ',174' +
        ' L' + f(120 + ww + 1) + ',174 C' + f(120 + ww + 2) + ',152 ' + f(120 + ww + 3) + ',140 ' + f(120 + sw - 3) + ',127 C' + f(120 + sw - 7) + ',122 ' + f(120 + sw - 13) + ',110 ' + f(120 + sw - 12) + ',96 L134,94 Q120,113 106,94 Z';
      out.push('<path d="' + tank + '" fill="url(#' + P + 'sh)"/>');
      out.push('<path d="M106.5,94.5 Q120,112 133.5,94.5" stroke="' + c.shD + '" stroke-width="2.2" fill="none"/>');
    }
    // тень на одной стороне торса (объём 3/4)
    out.push('<path d="M' + f(120 - ww - 2) + ',150 C' + f(120 - sw + 3) + ',128 ' + f(120 - sw - 1) + ',112 ' + f(120 - sw + 1) + ',104 C' + f(120 - sw + 8) + ',122 ' + f(120 - ww + 4) + ',148 ' + f(120 - ww + 5) + ',174 L' + f(120 - ww - 1) + ',174 Z" fill="' + INK + '" opacity=".08"/>');
    // рельеф груди
    if (level >= 3) {
      var py = c.sleeve ? 126 : 124, op = level >= 4 ? 0.45 : 0.32;
      out.push('<g stroke="' + c.shD + '" stroke-width="1.5" fill="none" stroke-linecap="round" opacity="' + op + '">' +
        '<path d="M' + f(120 - sw * 0.62) + ',' + (py - 4) + ' Q' + f(120 - sw * 0.3) + ',' + (py + 5) + ' 119,' + py + '"/>' +
        '<path d="M' + f(120 + sw * 0.62) + ',' + (py - 4) + ' Q' + f(120 + sw * 0.3) + ',' + (py + 5) + ' 121,' + py + '"/>' + '</g>');
    }
    // эмблемы (без текста/цифр)
    if (level === 2) {
      out.push('<path d="M' + f(120 + sw * 0.32) + ',112 l5,0 l-3,6 l-5,0 Z" fill="#fff" opacity=".8"/>');
    } else if (level === 3) {
      out.push('<path d="M' + f(120 - sw + 1) + ',122 L' + f(120 + sw - 2) + ',140 L' + f(120 + sw - 3.5) + ',146 L' + f(120 - sw + 3) + ',128 Z" fill="#3E52C8" opacity=".85" clip-path="url(#' + P + 'tc)"/>');
    } else if (level === 4) {
      out.push('<path d="M112,147 L120,140 L128,147" stroke="#3FD1BC" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>');
    } else if (level === 5) {
      out.push('<path d="M110,140 L120,131 L130,140 L130,146 L120,137 L110,146 Z" fill="#E8A33A"/>' +
        '<path d="M113,152 L120,146 L127,152" stroke="#E8A33A" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>');
    }
    // полотенце (уровень 2)
    if (c.towel) {
      out.push('<path d="M106,92 Q120,84 134,92" stroke="#E8A33A" stroke-width="7" fill="none" stroke-linecap="round"/>' +
        '<path d="M104,90 Q101,112 103,138 L112,138 Q111,114 110,96 Z" fill="#E8A33A"/>' +
        '<path d="M136,90 Q139,112 137,134 L128,134 Q129,112 130,96 Z" fill="#E8A33A"/>' +
        '<path d="M103.3,131 L111.8,131 M103.6,134 L111.9,134 M128,127 L137.4,127 M128,130 L137.3,130" stroke="#fff" stroke-width="1.4" opacity=".85"/>' +
        '<path d="M104,90 Q101,112 103,138" stroke="#C9862A" stroke-width="1" fill="none" opacity=".6"/>');
    }

    // ---------- голова ----------
    var hx = 121, hy = 0, lift = level >= 3 ? -1 : 0, H = '';
    hy += lift;
    function y(v) { return f(v + hy); }
    // ухо
    H += '<ellipse cx="' + f(hx - 17.5) + '" cy="' + y(61) + '" rx="4" ry="6" fill="' + SKIN_D + '"/>' +
      '<ellipse cx="' + f(hx - 17) + '" cy="' + y(61) + '" rx="2.4" ry="4" fill="' + SKIN + '"/>';
    // лицо
    H += '<path d="M' + f(hx - 17) + ',' + y(55) + ' C' + f(hx - 17) + ',' + y(72) + ' ' + f(hx - 10) + ',' + y(83) + ' ' + f(hx + 1) + ',' + y(83) +
      ' C' + f(hx + 12) + ',' + y(83) + ' ' + f(hx + 18) + ',' + y(73) + ' ' + f(hx + 18) + ',' + y(55) +
      ' C' + f(hx + 18) + ',' + y(40) + ' ' + f(hx + 9) + ',' + y(35) + ' ' + f(hx) + ',' + y(35) +
      ' C' + f(hx - 9) + ',' + y(35) + ' ' + f(hx - 17) + ',' + y(41) + ' ' + f(hx - 17) + ',' + y(55) + ' Z" fill="url(#' + P + 'fa)"/>';
    // волосы
    H += '<path d="M' + f(hx - 18.5) + ',' + y(60) + ' C' + f(hx - 21) + ',' + y(40) + ' ' + f(hx - 11) + ',' + y(29) + ' ' + f(hx + 2) + ',' + y(30) +
      ' C' + f(hx + 15) + ',' + y(30) + ' ' + f(hx + 22) + ',' + y(40) + ' ' + f(hx + 19) + ',' + y(57) +
      ' C' + f(hx + 18) + ',' + y(49) + ' ' + f(hx + 15) + ',' + y(45) + ' ' + f(hx + 9) + ',' + y(43) +
      ' C' + f(hx + 2) + ',' + y(46) + ' ' + f(hx - 8) + ',' + y(43) + ' ' + f(hx - 12) + ',' + y(46) +
      ' C' + f(hx - 15) + ',' + y(49) + ' ' + f(hx - 15.5) + ',' + y(54) + ' ' + f(hx - 15.5) + ',' + y(62) + ' Z" fill="' + HAIR + '"/>' +
      '<path d="M' + f(hx - 8) + ',' + y(35) + ' Q' + f(hx + 2) + ',' + y(31) + ' ' + f(hx + 12) + ',' + y(36) + '" stroke="#4A3D52" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
    if (c.band) {
      H += '<path d="M' + f(hx - 18.6) + ',' + y(48) + ' Q' + f(hx) + ',' + y(39.5) + ' ' + f(hx + 19.4) + ',' + y(47) + ' L' + f(hx + 19) + ',' + y(53) + ' Q' + f(hx) + ',' + y(46) + ' ' + f(hx - 18.4) + ',' + y(54.5) + ' Z" fill="' + c.band + '"/>' +
        '<path d="M' + f(hx - 18) + ',' + y(51) + ' Q' + f(hx) + ',' + y(43) + ' ' + f(hx + 19) + ',' + y(50) + '" stroke="#fff" stroke-opacity=".45" stroke-width="1" fill="none"/>';
      if (level === 5) {
        H += '<path d="M' + f(hx - 18) + ',' + y(50) + ' Q' + f(hx - 26) + ',' + y(53) + ' ' + f(hx - 29) + ',' + y(61) + ' L' + f(hx - 25) + ',' + y(60) + ' Q' + f(hx - 23) + ',' + y(55) + ' ' + f(hx - 18) + ',' + y(54) + ' Z" fill="' + c.band + '"/>';
      }
    }
    // брови, глаза, нос, рот
    var bt = level >= 3 ? 1.2 : 0;
    H += '<path d="M' + f(hx - 10) + ',' + y(57 + bt * 0.3) + ' Q' + f(hx - 6.5) + ',' + y(55 - bt * 0.3) + ' ' + f(hx - 3) + ',' + y(56.5) + ' M' + f(hx + 4.5) + ',' + y(56.5) + ' Q' + f(hx + 8.5) + ',' + y(55 - bt * 0.3) + ' ' + f(hx + 12) + ',' + y(57 + bt * 0.3) + '" stroke="' + HAIR + '" stroke-width="2.1" fill="none" stroke-linecap="round"/>';
    H += '<ellipse cx="' + f(hx - 6.3) + '" cy="' + y(62.5) + '" rx="1.9" ry="2.4" fill="' + INK + '"/><ellipse cx="' + f(hx + 8) + '" cy="' + y(62.5) + '" rx="1.9" ry="2.4" fill="' + INK + '"/>' +
      '<circle cx="' + f(hx - 5.6) + '" cy="' + y(61.6) + '" r=".6" fill="#fff"/><circle cx="' + f(hx + 8.7) + '" cy="' + y(61.6) + '" r=".6" fill="#fff"/>';
    H += '<path d="M' + f(hx + 1.8) + ',' + y(64) + ' Q' + f(hx + 4.2) + ',' + y(70) + ' ' + f(hx + 1) + ',' + y(71) + '" stroke="' + SKIN_D + '" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
    H += '<ellipse cx="' + f(hx - 9) + '" cy="' + y(70) + '" rx="3" ry="1.8" fill="#E58E7A" opacity=".3"/><ellipse cx="' + f(hx + 11) + '" cy="' + y(70) + '" rx="3" ry="1.8" fill="#E58E7A" opacity=".3"/>';
    if (level >= 3) {
      H += '<path d="M' + f(hx - 5.5) + ',' + y(74.5) + ' Q' + f(hx + 1.5) + ',' + y(75.5) + ' ' + f(hx + 7.5) + ',' + y(74.2) + ' Q' + f(hx + 1.5) + ',' + y(81.5) + ' ' + f(hx - 5.5) + ',' + y(74.5) + ' Z" fill="#8A3F38"/>' +
        '<path d="M' + f(hx - 4.4) + ',' + y(75) + ' Q' + f(hx + 1.5) + ',' + y(76) + ' ' + f(hx + 6.4) + ',' + y(74.8) + ' L' + f(hx + 5.6) + ',' + y(76.4) + ' Q' + f(hx + 1.5) + ',' + y(77.2) + ' ' + f(hx - 3.6) + ',' + y(76.6) + ' Z" fill="#fff"/>';
    } else {
      H += '<path d="M' + f(hx - 4.5) + ',' + y(75) + ' Q' + f(hx + 1.5) + ',' + y(78.5) + ' ' + f(hx + 7) + ',' + y(74.6) + '" stroke="#8A3F38" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
    }
    out.push(H);

    // ---------- руки ----------
    function armPts(pose, s) {
      var sh = [sw - 5, 104], el, wr;
      if (pose === 'down') { el = [sw + 1, 140]; wr = [sw + 2.5, 170]; }
      else if (pose === 'hip') { el = [sw + 15, 136]; wr = [ww + 7, 162]; }
      else if (pose === 'flex') { el = [sw + 25, 105]; wr = [sw + 21, 74]; }
      else { el = [sw + 12, 72]; wr = [sw + 15, 43]; }
      return { sh: [X(s, sh[0]), sh[1]], el: [X(s, el[0]), el[1]], wr: [X(s, wr[0]), wr[1]] };
    }
    function seg(a, b, w, col, cap) {
      return '<path d="M' + f(a[0]) + ',' + f(a[1]) + ' L' + f(b[0]) + ',' + f(b[1]) + '" stroke="' + col + '" stroke-width="' + f(w) + '" stroke-linecap="' + (cap || 'round') + '"/>';
    }
    function at(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; }

    function hand(type, mech, wr, dir, s) {
      var ang = f(Math.atan2(dir[1], dir[0]) * 180 / Math.PI - 90);
      // локальная ось +y = направление предплечья; scale(s) — большой палец к телу
      var tf = ' transform="translate(' + f(wr[0]) + ',' + f(wr[1]) + ') rotate(' + ang + ') scale(' + s + ',1)"';
      var g = '';
      if (type === 'open') {
        if (!mech) {
          g = '<path d="M-5,-1 C-6,6 -5.6,13 -2.5,16.5 C0.5,18.5 4.5,16.8 5.4,12.5 L5.6,-1 Z" fill="' + SKIN + '" stroke="' + SKIN_D + '" stroke-width="1"/>' +
            '<path d="M-1.6,10.5 L-2.2,15.8 M1,11 L1,16.8 M3.5,10.5 L4,15" stroke="' + SKIN_D + '" stroke-width=".8" stroke-linecap="round"/>' +
            '<ellipse cx="-5.3" cy="6.5" rx="2" ry="4.6" transform="rotate(14 -5.3 6.5)" fill="' + SKIN + '" stroke="' + SKIN_D + '" stroke-width="1"/>';
        } else {
          g = '<path d="M-1.5,13 L-1.8,18.6 M1.2,13 L1.3,19.2 M3.9,12.5 L4.4,17.6" stroke="' + CARBON_B + '" stroke-width="2.4" stroke-linecap="round"/>' +
            '<path d="M-4,12.6 L-4.6,17" stroke="' + CARBON_B + '" stroke-width="2.4" stroke-linecap="round"/>' +
            '<rect x="-5.6" y="0" width="11.2" height="13.5" rx="3.2" fill="#D9DEE8" stroke="' + METAL_D + '" stroke-width="1"/>' +
            '<path d="M-5.2,7 L5.2,7" stroke="' + METAL_D + '" stroke-width=".8"/>' +
            '<path d="M-5.4,4.5 L-8.5,10.5" stroke="' + CARBON_B + '" stroke-width="2.6" stroke-linecap="round"/>' +
            '<circle cx="0" cy="3.5" r="1.1" fill="' + c.acc + '"/>';
        }
      } else {
        if (!mech) {
          g = '<rect x="-7" y="-1" width="14" height="13" rx="5.5" fill="' + SKIN + '" stroke="' + SKIN_D + '" stroke-width="1"/>' +
            '<path d="M-3.4,7.5 L-3.4,11.6 M0,7.8 L0,12 M3.4,7.5 L3.4,11.6" stroke="' + SKIN_D + '" stroke-width=".9" stroke-linecap="round"/>' +
            '<path d="M-6.6,3.5 Q-2,7.2 2.5,5.2" stroke="' + SKIN_D + '" stroke-width="1.1" fill="none" stroke-linecap="round"/>';
        } else {
          g = '<rect x="-7.5" y="-0.5" width="15" height="14.5" rx="4.5" fill="#D9DEE8" stroke="' + METAL_D + '" stroke-width="1"/>' +
            '<g fill="#F2F4F8" stroke="' + METAL_D + '" stroke-width=".8"><rect x="-6.6" y="7.2" width="3.3" height="6" rx="1.6"/><rect x="-3.3" y="7.6" width="3.3" height="6" rx="1.6"/><rect x="0" y="7.6" width="3.3" height="6" rx="1.6"/><rect x="3.3" y="7.2" width="3.3" height="6" rx="1.6"/></g>' +
            '<path d="M-7.8,2.5 Q-6,8 -1,7.5" stroke="' + CARBON_B + '" stroke-width="2.8" fill="none" stroke-linecap="round"/>' +
            '<circle cx="3.2" cy="3.4" r="1.2" fill="' + c.acc + '"/>';
        }
      }
      return '<g' + tf + '>' + g + '</g>';
    }

    function arm(s, pose) {
      var a = armPts(pose, s), mech = (limb === 'arm' && s === pS), g = '';
      var sh = a.sh, el = a.el, wr = a.wr;
      var dir = [wr[0] - el[0], wr[1] - el[1]], L = Math.sqrt(dir[0] * dir[0] + dir[1] * dir[1]);
      var u = [dir[0] / L, dir[1] / L], wr2 = [wr[0] - u[0] * 1.5, wr[1] - u[1] * 1.5];
      var ud = [el[0] - sh[0], el[1] - sh[1]], uL = Math.sqrt(ud[0] * ud[0] + ud[1] * ud[1]);
      if (mech && level >= 4) {
        g += '<path d="M' + f(el[0]) + ',' + f(el[1]) + ' L' + f(wr[0] + u[0] * 7) + ',' + f(wr[1] + u[1] * 7) + '" stroke="' + c.acc + '" stroke-width="18" stroke-linecap="round" opacity=".6" filter="url(#' + P + 'bl)"/>';
      }
      // плечо
      g += seg(sh, el, c.ua + 2, SKIN_D) + seg(sh, el, c.ua, SKIN);
      if (level >= 3) {
        // бицепс / дельта
        var m = at(sh, el, 0.45), ang = f(Math.atan2(ud[1], ud[0]) * 180 / Math.PI);
        var nx = -ud[1] / uL, ny = ud[0] / uL;
        if (pose === 'flex' || pose === 'up') { if (ny > 0) { nx = -nx; ny = -ny; } } else { if (nx * s < 0) { nx = -nx; ny = -ny; } }
        var off = c.ua * (pose === 'flex' ? 0.3 : 0.16);
        g += '<ellipse cx="' + f(m[0] + nx * off) + '" cy="' + f(m[1] + ny * off) + '" rx="' + f(uL * 0.33) + '" ry="' + f(c.ua * (pose === 'flex' ? 0.66 : 0.6)) + '" transform="rotate(' + ang + ' ' + f(m[0] + nx * off) + ' ' + f(m[1] + ny * off) + ')" fill="' + SKIN + '" stroke="' + SKIN_D + '" stroke-width="1"/>';
      }
      if (!c.sleeve) {
        var dl = at(sh, el, 0.12);
        g += '<circle cx="' + f(dl[0]) + '" cy="' + f(dl[1]) + '" r="' + f(c.ua * 0.66) + '" fill="' + SKIN + '"/>' +
          '<path d="M' + f(dl[0] - s * 2) + ',' + f(dl[1] - c.ua * 0.5) + ' Q' + f(dl[0] + s * c.ua * 0.75) + ',' + f(dl[1]) + ' ' + f(dl[0] + s * 1) + ',' + f(dl[1] + c.ua * 0.7) + '" stroke="' + SKIN_D + '" stroke-width="1" fill="none" opacity=".55"/>';
      }
      // предплечье
      if (!mech) {
        g += seg(el, wr2, c.fa + 2, SKIN_D) + seg(el, wr2, c.fa, SKIN);
        if (level >= 4) { var fm = at(el, wr, 0.3); g += '<circle cx="' + f(fm[0]) + '" cy="' + f(fm[1]) + '" r="' + f(c.fa * 0.62) + '" fill="' + SKIN + '"/>'; }
      } else {
        var s0 = at(el, wr, 0.06);
        g += seg(el, at(el, wr, 0.2), c.fa, SKIN);
        g += seg(s0, wr2, c.fa + 3, CARBON_B) + seg(at(el, wr, 0.1), at(el, wr, 0.86), c.fa + 1, 'url(#' + P + 'cb)');
        var hl = 0.28 * c.fa;
        g += '<path d="M' + f(lerp(el[0], wr[0], 0.2) - u[1] * hl * s) + ',' + f(lerp(el[1], wr[1], 0.2) + u[0] * hl * s) + ' L' + f(lerp(el[0], wr[0], 0.8) - u[1] * hl * s) + ',' + f(lerp(el[1], wr[1], 0.8) + u[0] * hl * s) + '" stroke="#fff" stroke-opacity=".25" stroke-width="1.6" stroke-linecap="round"/>';
        g += seg(at(el, wr, 0.2), at(el, wr, 0.26), c.fa + 3.4, c.acc, 'butt');
        g += seg(at(el, wr, 0.88), wr, c.fa - 0.5, METAL_D, 'butt');
      }
      // рукав
      if (c.sleeve) {
        var se = at(sh, el, level >= 3 ? 0.42 : 0.5);
        g += seg(sh, se, c.ua + 5.5, c.shirt[1]) + seg(at(sh, el, 0.38), se, c.ua + 5.5, c.shD, 'butt');
        g += seg(sh, at(sh, el, 0.36), c.ua + 4.5, c.shirt[0]);
      }
      var type = pose === 'down' ? 'open' : 'fist';
      g += hand(type, mech, wr, u, s);
      return g;
    }
    out.push(arm(-1, c.arms[0]));
    out.push(arm(1, c.arms[1]));

    // ---------- искры (5) ----------
    if (c.aura) {
      var sp = [[40, 70, 7, '#E8A33A'], [200, 92, 6, '#FFFFFF'], [52, 206, 5, '#B9B1FF'], [196, 196, 7, '#E8A33A'], [172, 30, 4.5, '#FFFFFF'], [28, 140, 4, '#B9B1FF']];
      var S = '';
      sp.forEach(function (p) {
        var x = p[0], yy = p[1], r = p[2], q = r * 0.28;
        S += '<path d="M' + x + ',' + f(yy - r) + ' Q' + f(x + q) + ',' + f(yy - q) + ' ' + f(x + r) + ',' + yy + ' Q' + f(x + q) + ',' + f(yy + q) + ' ' + x + ',' + f(yy + r) +
          ' Q' + f(x - q) + ',' + f(yy + q) + ' ' + f(x - r) + ',' + yy + ' Q' + f(x - q) + ',' + f(yy - q) + ' ' + x + ',' + f(yy - r) + ' Z" fill="' + p[3] + '"/>';
      });
      out.push('<g opacity=".95">' + S + '</g>');
    }

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 320" role="img" aria-label="Ваш персонаж, уровень ' + level + '">' + out.join('') + '</svg>';
  };
})();
