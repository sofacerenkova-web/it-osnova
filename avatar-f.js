/* «Основа» — женский игровой персонаж (SVG), уровни 1..5.
   window.OSNOVA_AVATAR.f(level, { limb: 'leg'|'arm'|'none', side: 'R'|'L' }) -> '<svg ...>' */
(function () {
  'use strict';
  var NS = window.OSNOVA_AVATAR = window.OSNOVA_AVATAR || {};

  function n(v) { return Math.round(v * 10) / 10; }
  function P(x, y) { return { x: x, y: y }; }
  function lerp(a, b, t) { return P(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t); }
  function pt(p) { return n(p.x) + ' ' + n(p.y); }

  /* tapered capsule between two points */
  function capD(a, ra, b, rb) {
    var dx = b.x - a.x, dy = b.y - a.y, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / L, ny = dx / L;
    return 'M' + pt(P(a.x + nx * ra, a.y + ny * ra)) + 'L' + pt(P(b.x + nx * rb, b.y + ny * rb)) +
      'A' + n(rb) + ' ' + n(rb) + ' 0 0 0 ' + pt(P(b.x - nx * rb, b.y - ny * rb)) +
      'L' + pt(P(a.x - nx * ra, a.y - ny * ra)) +
      'A' + n(ra) + ' ' + n(ra) + ' 0 0 0 ' + pt(P(a.x + nx * ra, a.y + ny * ra)) + 'Z';
  }
  function smooth(ps) {
    var d = pt(ps[0]);
    for (var i = 0; i < ps.length - 1; i++) {
      var p0 = ps[i - 1] || ps[i], p1 = ps[i], p2 = ps[i + 1], p3 = ps[i + 2] || p2;
      d += 'C' + pt(P(p1.x + (p2.x - p0.x) / 6, p1.y + (p2.y - p0.y) / 6)) + ' ' + pt(P(p2.x - (p3.x - p1.x) / 6, p2.y - (p3.y - p1.y) / 6)) + ' ' + pt(p2);
    }
    return d;
  }
  /* capsule rounded at a, flat at b */
  function capF(a, ra, b, rb) {
    var dx = b.x - a.x, dy = b.y - a.y, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / L, ny = dx / L;
    return 'M' + pt(P(a.x + nx * ra, a.y + ny * ra)) + 'L' + pt(P(b.x + nx * rb, b.y + ny * rb)) +
      'L' + pt(P(b.x - nx * rb, b.y - ny * rb)) + 'L' + pt(P(a.x - nx * ra, a.y - ny * ra)) +
      'A' + n(ra) + ' ' + n(ra) + ' 0 0 0 ' + pt(P(a.x + nx * ra, a.y + ny * ra)) + 'Z';
  }
  function path(d, fill, ex) { return '<path d="' + d + '" fill="' + fill + '"' + (ex || '') + '/>'; }
  function cap(a, ra, b, rb, fill, ex) { return path(capD(a, ra, b, rb), fill, ex); }
  function line(a, b, col, w, ex) {
    return '<path d="M' + pt(a) + 'L' + pt(b) + '" stroke="' + col + '" stroke-width="' + w +
      '" stroke-linecap="round" fill="none"' + (ex || '') + '/>';
  }
  function ang(a, b) { return n(Math.atan2(-(b.x - a.x), b.y - a.y) * 180 / Math.PI); }
  function lg(id, stops, x2, y2) {
    var s = '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 == null ? 1 : x2) + '" y2="' + (y2 || 0) + '">';
    for (var i = 0; i < stops.length; i++) s += '<stop offset="' + stops[i][0] + '" stop-color="' + stops[i][1] + '"' + (stops[i][2] != null ? ' stop-opacity="' + stops[i][2] + '"' : '') + '/>';
    return s + '</linearGradient>';
  }
  function rg(id, stops, ex) {
    var s = '<radialGradient id="' + id + '"' + (ex || '') + '>';
    for (var i = 0; i < stops.length; i++) s += '<stop offset="' + stops[i][0] + '" stop-color="' + stops[i][1] + '" stop-opacity="' + stops[i][2] + '"/>';
    return s + '</radialGradient>';
  }

  var INK = '#0D1332', IND = '#3E52C8', VIO = '#7048A6', TEAL = '#2E9E8F', AMB = '#E8A33A';
  var SKIN = '#EBBB9B', SKIN_D = '#D49C7C', SKIN_L = '#F6D2B8', SKIN_LINE = '#B47A5E';

  var LV = [null,
    { top: ['#B9BFD0', '#979EB4'], trim: '#8A91A8', leg: ['#737A93', '#596079'], stripe: null, shoe: '#ECEEF3', acc: '#A2A8BA', band: null, tank: false, sleeve: 0.56, jog: true },
    { top: ['#8159BC', '#4659CF'], trim: '#B9B2F2', leg: ['#2E3566', '#1C2249'], stripe: null, shoe: '#FFFFFF', acc: IND, band: null, tank: false, sleeve: 0.5 },
    { top: ['#3BB6A5', '#24897C'], trim: IND, leg: ['#4C60D8', '#3242B2'], stripe: '#7F8FEA', shoe: '#FFFFFF', acc: TEAL, band: AMB, tank: false, sleeve: 0.34 },
    { top: ['#7D55B6', '#4156CC'], trim: TEAL, leg: ['#232A58', '#12173A'], stripe: TEAL, shoe: '#FFFFFF', acc: AMB, band: TEAL, tank: true },
    { top: ['#4A60DA', '#7048A6'], trim: AMB, leg: ['#232A58', '#12173A'], stripe: '#9C7BE0', shoe: '#FFFFFF', acc: VIO, band: AMB, tank: true }
  ];

  NS.f = function (level, opts) {
    level = Math.max(1, Math.min(5, Math.round(+level || 1)));
    opts = opts || {};
    var limb = opts.limb === 'leg' || opts.limb === 'arm' ? opts.limb : 'none';
    var side = opts.side === 'L' ? 'L' : 'R';
    var pid = 'af' + level + limb + side + '_' + Math.random().toString(36).slice(2, 8) + '_';
    function u(k) { return 'url(#' + pid + k + ')'; }
    var C = LV[level], b = (level - 1) / 4;
    var X = function (dx) { return n(120 + dx); };

    /* build */
    var sw = 21.5 + 6 * b, ww = 13.8 + 1.4 * b, hw = 21 + 2 * b;
    var upR = 4.6 + 2.1 * b, elR = 3.6 + 1.1 * b, wrR = 2.7 + 0.6 * b;
    var thR = 9.4 + 1.6 * b, knR = 5.8 + 0.8 * b, anR = 3.3 + 0.4 * b, calf = 0.4 + 1.3 * b;
    var kOff = [0, 11, 12.5, 15, 17, 19][level], aOff = [0, 12, 14.5, 19.5, 23.5, 27.5][level];
    var glowCol = level === 5 ? AMB : TEAL;
    var defs = '', out = '';

    defs += lg(pid + 'sk', [[0, SKIN_L], [0.55, SKIN], [1, SKIN_D]]);
    defs += lg(pid + 'tp', [[0, C.top[0]], [1, C.top[1]]], 1, 1);
    defs += '<linearGradient id="' + pid + 'lg" gradientUnits="userSpaceOnUse" x1="92" y1="0" x2="150" y2="40"><stop offset="0" stop-color="' + C.leg[0] + '"/><stop offset="1" stop-color="' + C.leg[1] + '"/></linearGradient>';
    defs += lg(pid + 'hr', [[0, '#4A332B'], [1, '#22161A']], 0.6, 1);
    if (limb !== 'none') {
      defs += lg(pid + 'cb', [[0, '#454B68'], [0.45, '#1E2238'], [1, '#2D3250']]);
      defs += lg(pid + (limb === 'leg' ? 'mt' : 'sh'), limb === 'leg' ? [[0, '#9AA1B3'], [0.45, '#F5F7FB'], [1, '#868DA0']] : [[0, '#FBFCFE'], [1, '#C4CAD8']]);
    }
    defs += rg(pid + 'gs', [[0, INK, 0.28], [1, INK, 0]]);

    /* ---------- background effects ---------- */
    if (level === 4) {
      defs += rg(pid + 'gl', [[0, TEAL, 0.42], [0.55, TEAL, 0.16], [1, TEAL, 0]]);
      out += '<circle cx="120" cy="150" r="118" fill="' + u('gl') + '"/>';
    }
    if (level === 5) {
      defs += rg(pid + 'au', [[0, '#8A6AD6', 0.5], [0.5, IND, 0.2], [1, VIO, 0]]);
      defs += rg(pid + 'ry', [[0.25, '#9C86F0', 0.26], [1, VIO, 0]], ' gradientUnits="userSpaceOnUse" cx="120" cy="140" r="150"');
      defs += lg(pid + 'rn', [[0, IND], [1, VIO]], 1, 1);
      var rays = '';
      for (var i = 0; i < 12; i++) {
        var a0 = (i / 12) * Math.PI * 2 + 0.13, da = 0.045;
        rays += 'M120 140L' + pt(P(120 + Math.cos(a0 - da) * 160, 140 + Math.sin(a0 - da) * 160)) + 'L' + pt(P(120 + Math.cos(a0 + da) * 160, 140 + Math.sin(a0 + da) * 160)) + 'Z';
      }
      out += path(rays, u('ry'));
      out += '<circle cx="120" cy="140" r="112" fill="' + u('au') + '"/>';
      out += '<circle cx="120" cy="140" r="74" fill="none" stroke="' + u('rn') + '" stroke-width="2" opacity=".4"/>';
      out += '<circle cx="120" cy="140" r="96" fill="none" stroke="' + u('rn') + '" stroke-width="1.6" opacity=".28"/>';
      out += '<circle cx="120" cy="140" r="116" fill="none" stroke="' + u('rn') + '" stroke-width="1.2" opacity=".18"/>';
    }
    out += '<ellipse cx="120" cy="298" rx="' + (54 + 8 * b) + '" ry="7.5" fill="' + u('gs') + '"/>';

    /* ---------- ponytail (behind) ---------- */
    var sg = 2.5 * b; // swing
    out += '<g transform="translate(0 2.5)">' + path('M130 30C' + n(147 + sg) + ' 28 ' + n(153 + sg) + ' 44 ' + n(149 + sg) + ' 60C' + n(146 + sg) + ' 72 ' + n(150 + sg * 2) + ' 82 ' + n(155 + sg * 2) + ' 90C' + n(143 + sg) + ' 87 ' + n(136 + sg) + ' 75 ' + n(139 + sg) + ' 60C141 50 137 41 129 38Z', u('hr')) + '</g>';

    /* ---------- legs ---------- */
    function shoe(A, s) {
      var x = A.x, y = A.y, o = s * 1.6, r = '';
      r += path('M' + n(x - 6.2) + ' ' + n(y - 2) + 'C' + n(x - 7.5 + o) + ' ' + n(y + 4) + ' ' + n(x - 10.8 + o) + ' ' + n(y + 8.5) + ' ' + n(x - 8.8 + o) + ' ' + n(y + 11.5) +
        'L' + n(x + 8.8 + o) + ' ' + n(y + 11.5) + 'C' + n(x + 10.8 + o) + ' ' + n(y + 8.5) + ' ' + n(x + 7.5 + o) + ' ' + n(y + 4) + ' ' + n(x + 6.2) + ' ' + n(y - 2) + 'Z', C.shoe, ' stroke="#C9CEDB" stroke-width=".6"');
      r += '<rect x="' + n(x - 10.6 + o) + '" y="' + n(y + 10) + '" width="21.2" height="3.4" rx="1.7" fill="' + (level === 1 ? '#9DA3B5' : INK) + '"/>';
      r += path('M' + n(x - 6.5 + o) + ' ' + n(y + 7.5) + 'Q' + n(x + o) + ' ' + n(y + 9.6) + ' ' + n(x + 7 + o) + ' ' + n(y + 5.5), 'none', ' stroke="' + C.acc + '" stroke-width="1.6" stroke-linecap="round"');
      r += line(P(x - 2.5, y + 1.5), P(x + 2.5, y + 1.5), '#B8BECC', 0.9) + line(P(x - 2.3, y + 3.8), P(x + 2.3, y + 3.8), '#B8BECC', 0.9);
      return r;
    }
    function leg(s, prost) {
      var Hp = P(120 + s * 10.4, 167), K = P(120 + s * kOff, 226), A = P(120 + s * aOff, 284), r = '';
      var j = C.jog ? 1.7 : 0, T1 = lerp(Hp, K, 0.4), T2 = lerp(Hp, K, 0.55), C1 = lerp(K, A, 0.27), C2 = lerp(K, A, 0.3);
      var ky = prost ? K.y - 3 : K.y;
      var o = [P(120 + s * (hw - 0.4), 148), P(120 + s * (hw + 1), 163), P(T1.x + s * (thR + j - 0.4), T1.y), P(K.x + s * (knR + j), ky)];
      var inn = [];
      if (!prost) {
        o.push(P(C1.x + s * (knR + calf + j), C1.y), P(A.x + s * (anR + j), A.y - 1));
        inn.push(P(A.x - s * (anR + j), A.y - 1), P(C2.x - s * (knR + calf * 0.55 + j), C2.y));
      }
      inn.push(P(K.x - s * (knR + j - 0.3), ky), P(T2.x - s * (thR * 0.6 + j), T2.y), P(120 + s * 0.6, 183));
      var legD = 'M' + smooth(o) + 'L' + smooth(inn) + 'L' + pt(P(120 + s * 0.6, 148)) + 'Z';
      var stripe = C.stripe ? path('M' + smooth(o.slice(2).map(function (q) { return P(q.x - s * 1.6, q.y); })), 'none', ' stroke="' + C.stripe + '" stroke-width="1.4" stroke-linecap="round"') : '';
      if (!prost) {
        r += path(legD, u('lg')) + stripe;
        if (C.jog) r += cap(P(A.x - s * 0.3, A.y - 4.5), anR + 2.2, P(A.x, A.y - 1.5), anR + 2.2, '#5A6078');
        r += shoe(A, s);
      } else {
        var Q = lerp(K, A, 0.4), Pa = lerp(K, A, 0.44);
        var top = P(K.x, K.y - 4);
        if (level >= 4) r += cap(top, knR + 2.6, Q, anR + 2.2, 'none', ' stroke="' + glowCol + '" stroke-width="3.2" stroke-opacity=".55" filter="' + u('bl') + '"');
        r += cap(Pa, 2.1, A, 2.1, u('mt'));                                 // pylon
        r += cap(P(A.x, A.y - 3), 3, P(A.x, A.y - 1), 3, '#8E95A6');           // ankle adapter
        r += shoe(A, s);
        r += cap(Q, 3.3, Pa, 3.3, '#A7AEBF');                                // pyramid adapter
        r += '<ellipse cx="' + n(top.x) + '" cy="' + n(top.y - 0.5) + '" rx="' + n(knR + 1.4) + '" ry="2.6" fill="#D3D8E3"/>'; // liner
        r += cap(P(top.x, top.y + 1.5), knR + 2, Q, anR + 1.6, u('cb'));    // socket
        r += line(P(top.x - s * (knR - 1), top.y + 7), P(Q.x - s * 2.4, Q.y - 3), '#fff', 1.2, ' stroke-opacity=".22"');
        if (level >= 4) {
          r += line(P(top.x + s * (knR - 0.4), top.y + 7), P(Q.x + s * 2.2, Q.y - 4), glowCol, 2.6, ' stroke-opacity=".7" filter="' + u('bl') + '"');
          r += line(P(top.x + s * (knR - 0.4), top.y + 7), P(Q.x + s * 2.2, Q.y - 4), level === 5 ? '#FFD27A' : '#7FE3D4', 1);
        }
        r += path(legD, u('lg')) + stripe;
        r += line(P(K.x - s * (knR + j - 0.6), ky - 1.2), P(K.x + s * (knR + j - 0.3), ky - 1.2), C.jog ? '#5A6078' : C.leg[1], 2.6);
      }
      return r;
    }
    var legProst = limb === 'leg';
    out += leg(-1, legProst && side === 'R') + leg(1, legProst && side === 'L');

    /* pelvis / waistband */
    out += path('M' + X(-ww - 2) + ' 144L' + X(ww + 2) + ' 144Q' + X(hw) + ' 147 ' + X(hw - 0.4) + ' 150L' + X(3) + ' 172L' + X(-3) + ' 172L' + X(-hw + 0.4) + ' 150Q' + X(-hw) + ' 147 ' + X(-ww - 2) + ' 144Z', u('lg'));

    /* neck */
    out += '<rect x="113.5" y="58" width="13" height="24" rx="5" fill="' + SKIN_D + '"/>';

    /* torso */
    function sideX(y) { return sw + (ww + 1.5 - sw) * ((y - 88) / 50); }
    if (C.tank) {
      out += path('M' + X(-7) + ' 76L' + X(7) + ' 76Q' + X(sw - 3) + ' 77 ' + X(sw) + ' 88L' + X(ww + 1.5) + ' 138L' + X(-ww - 1.5) + ' 138L' + X(-sw) + ' 88Q' + X(-sw + 3) + ' 77 ' + X(-7) + ' 76Z', u('sk'));
      // collarbone hints
      out += path('M' + X(-4) + ' 85Q' + X(-10) + ' 83 ' + X(-15) + ' 84M' + X(4) + ' 85Q' + X(10) + ' 83 ' + X(15) + ' 84', 'none', ' stroke="' + SKIN_LINE + '" stroke-opacity=".45" stroke-width=".9" stroke-linecap="round"');
      var sx = sideX(116) + 0.6;
      out += path('M' + X(-9) + ' 78Q120 93 ' + X(9) + ' 78L' + X(14) + ' 78C' + X(14.5) + ' 98 ' + X(sx - 3) + ' 108 ' + X(sx) + ' 116L' + X(ww + 3) + ' 139Q' + X(hw + 1) + ' 147 ' + X(hw + 1) + ' 156L' + X(-hw - 1) + ' 156Q' + X(-hw - 1) + ' 147 ' + X(-ww - 3) + ' 139L' + X(-sx) + ' 116C' + X(-sx + 3) + ' 108 ' + X(-14.5) + ' 98 ' + X(-14) + ' 78Z', u('tp'));
      out += path('M' + X(-9) + ' 78Q120 93 ' + X(9) + ' 78', 'none', ' stroke="' + C.trim + '" stroke-width="1.8"');
      out += path('M' + X(sx) + ' 117L' + X(ww + 3) + ' 139Q' + X(hw + 1) + ' 147 ' + X(hw + 1) + ' 156L' + X(hw - 3) + ' 156Q' + X(hw - 3) + ' 145 ' + X(ww - 1) + ' 135Z', C.trim, ' opacity=".9"');
      out += path('M' + X(-sx) + ' 117L' + X(-ww - 3) + ' 139Q' + X(-hw - 1) + ' 147 ' + X(-hw - 1) + ' 156L' + X(-hw + 3) + ' 156Q' + X(-hw + 3) + ' 145 ' + X(-ww + 1) + ' 135Z', C.trim, ' opacity=".9"');
    } else {
      out += path('M' + X(-8) + ' 78Q120 87 ' + X(8) + ' 78Q' + X(sw - 2) + ' 78.5 ' + X(sw + 0.8) + ' 88L' + X(ww + 3) + ' 139Q' + X(hw + 1) + ' 147 ' + X(hw + 1) + ' 156L' + X(-hw - 1) + ' 156Q' + X(-hw - 1) + ' 147 ' + X(-ww - 3) + ' 139L' + X(-sw - 0.8) + ' 88Q' + X(-sw + 2) + ' 78.5 ' + X(-8) + ' 78Z', u('tp'));
      out += path('M' + X(-8) + ' 78Q120 87 ' + X(8) + ' 78', 'none', ' stroke="' + C.trim + '" stroke-width="1.8"');
      if (level > 1) out += path('M' + X(sw - 1) + ' 92L' + X(ww + 2.4) + ' 139', 'none', ' stroke="' + C.trim + '" stroke-width="2.2" stroke-linecap="round"') + path('M' + X(-sw + 1) + ' 92L' + X(-ww - 2.4) + ' 139', 'none', ' stroke="' + C.trim + '" stroke-width="2.2" stroke-linecap="round"');
    }
    out += path('M' + X(-hw - 0.6) + ' 156L' + X(hw + 0.6) + ' 156', 'none', ' stroke="#000" stroke-opacity=".12" stroke-width="1.2"');

    /* ---------- head ---------- */
    out += '<g transform="translate(0 2.5)">';
    out += '<ellipse cx="105.4" cy="51" rx="2.8" ry="4.2" fill="' + SKIN_D + '"/><ellipse cx="135.2" cy="51" rx="2.6" ry="4.2" fill="' + SKIN_D + '"/>';
    out += '<ellipse cx="120.3" cy="48.5" rx="15" ry="17.5" fill="' + u('sk') + '"/>';
    out += path('M104.6 50C101.6 33 110 26 121 26C132.5 26 139.5 33 136.2 50C135 43 131.4 38.6 126 36.8C119 39.6 111.6 40.6 107 45.6C105.8 47 105.1 48.5 104.6 50Z', u('hr'));
    out += '<ellipse cx="134.8" cy="33.5" rx="2.4" ry="3.1" transform="rotate(35 134.8 33.5)" fill="' + (C.band || VIO) + '"/>';
    if (C.band) out += path('M105 43Q120 28.5 135.8 42L136.2 46.6Q120 33.6 105.3 47.6Z', C.band);
    // face
    var smile = level >= 5 ? 'M116 60Q121.3 66.5 126.6 60Z' : (level >= 3 ? 'M116.3 60.2Q121.3 64.6 126.3 60.2' : 'M117 60.6Q121.3 63.4 125.6 60.6');
    out += '<ellipse cx="114.6" cy="51.8" rx="1.7" ry="2.2" fill="' + INK + '"/><ellipse cx="127.4" cy="51.8" rx="1.7" ry="2.2" fill="' + INK + '"/>';
    out += '<circle cx="115.1" cy="51.1" r=".55" fill="#fff"/><circle cx="127.9" cy="51.1" r=".55" fill="#fff"/>';
    var bl = level >= 3 ? 0.6 : 0;
    out += path('M111.6 ' + n(47.4 + bl * 0.3) + 'Q114.6 ' + n(45.4) + ' 117.6 ' + n(46.8 + bl) + 'M124.4 ' + n(46.8 + bl) + 'Q127.4 45.4 130.4 ' + n(47.4 + bl * 0.3), 'none', ' stroke="#2B1D19" stroke-width="1.3" stroke-linecap="round"');
    out += path('M121.6 53Q123.2 56.6 121.2 57.4', 'none', ' stroke="' + SKIN_LINE + '" stroke-width="1" stroke-linecap="round"');
    out += '<ellipse cx="111.6" cy="57.6" rx="2.6" ry="1.6" fill="#E88C7A" opacity=".32"/><ellipse cx="130.4" cy="57.6" rx="2.6" ry="1.6" fill="#E88C7A" opacity=".32"/>';
    out += level >= 5 ? path(smile, '#8E3E36') + path('M117.6 60.6L125 60.6Q124.4 62.2 121.3 62.3Q118.2 62.2 117.6 60.6Z', '#fff') :
      path(smile, 'none', ' stroke="#9A4A3E" stroke-width="1.4" stroke-linecap="round"');

    out += '</g>';

    /* ---------- arms ---------- */
    var armProst = limb === 'arm' ? side : null;
    var hero = armProst || 'L';             // arm that flexes / rises
    var holdSide = armProst === 'L' ? 'R' : 'L';
    function poseOf(sd) {
      if (level === 1) return 'hang';
      if (level === 2) return sd === holdSide ? 'hold' : 'hang';
      if (level === 3) return 'hip';
      if (level === 4) return sd === hero ? 'flex' : 'hip';
      return sd === hero ? 'raise' : 'hip';
    }
    function natHand(H, a, fist, m) {
      var g = '<g transform="translate(' + pt(H) + ') rotate(' + a + ')">';
      if (fist) {
        g += '<ellipse cx="0" cy="3.6" rx="' + n(4.6 + 0.5 * b) + '" ry="' + n(4.9 + 0.5 * b) + '" fill="' + SKIN + '" stroke="' + SKIN_LINE + '" stroke-opacity=".35" stroke-width=".7"/>';
        g += path('M' + n(-m * 3.6) + ' 4.6Q0 6.6 ' + n(m * 3.2) + ' 3.2', 'none', ' stroke="' + SKIN_LINE + '" stroke-opacity=".55" stroke-width=".9" stroke-linecap="round"');
      } else {
        g += '<ellipse cx="' + n(m * 2.6) + '" cy="3.6" rx="1.5" ry="3.2" transform="rotate(' + n(-m * 18) + ' ' + n(m * 2.6) + ' 3.6)" fill="' + SKIN_D + '"/>';
        g += '<ellipse cx="0" cy="5.4" rx="3.7" ry="5.6" fill="' + SKIN + '"/>';
      }
      return g + '</g>';
    }
    function mechHand(H, a, fist, m) {
      var g = '<g transform="translate(' + pt(H) + ') rotate(' + a + ') scale(1.12)">';
      g += '<rect x="-4" y="-2" width="8" height="3.2" rx="1.2" fill="#2A2F47"/>';
      if (fist) {
        g += '<rect x="-5" y=".6" width="10" height="9.4" rx="2.8" fill="' + u('sh') + '" stroke="#7E8599" stroke-width=".6"/>';
        for (var k = 0; k < 4; k++) g += '<rect x="' + n(-4.6 + k * 2.35) + '" y="6.4" width="2.1" height="3.8" rx="1" fill="#B9BFCD" stroke="#6E7589" stroke-width=".45"/>';
        g += '<rect x="' + (m > 0 ? 1.2 : -5.2) + '" y="3.4" width="4" height="2.2" rx="1.1" fill="#D3D8E3" stroke="#6E7589" stroke-width=".45"/>';
        g += '<circle cx="0" cy="3.2" r=".9" fill="' + (level >= 4 ? glowCol : TEAL) + '"/>';
      } else {
        g += '<rect x="-4.4" y=".6" width="8.8" height="8" rx="2.2" fill="' + u('sh') + '" stroke="#7E8599" stroke-width=".6"/>';
        for (var q = 0; q < 4; q++) {
          var fx = -3.3 + q * 2.2, fl = q === 0 || q === 3 ? 0 : 1;
          g += '<rect x="' + n(fx - 0.95) + '" y="8.2" width="1.9" height="' + (3.8 + fl) + '" rx=".9" fill="#C6CBD7" stroke="#6E7589" stroke-width=".4"/>';
          g += '<rect x="' + n(fx - 0.85) + '" y="' + (12.3 + fl) + '" width="1.7" height="3" rx=".85" fill="#9EA5B6" stroke="#6E7589" stroke-width=".4"/>';
        }
        g += cap(P(m * 3.8, 2.6), 1.05, P(m * 5.4, 8.2), 0.95, '#C6CBD7', ' stroke="#6E7589" stroke-width=".4"');
        g += '<circle cx="0" cy="3.6" r=".8" fill="' + TEAL + '"/>';
      }
      return g + '</g>';
    }
    function arm(sd) {
      var s = sd === 'R' ? -1 : 1, m = -s, pose = poseOf(sd), prost = armProst === sd;
      var S = P(120 + s * (sw - 4.6), 89), E, H, r = '';
      if (pose === 'hang') { E = P(S.x + s * 3.6, 126); H = P(S.x + s * (level === 1 ? 3.4 : 5), 160); }
      else if (pose === 'hold') { E = P(S.x + s * 4.4, 125); H = P(S.x + s * 0.6, 152); }
      else if (pose === 'hip') { E = P(S.x + s * (17 + 2 * b), 119); H = P(120 + s * (hw - 0.5), 148); }
      else if (pose === 'flex') { E = P(S.x + s * (31 + 2 * b), 85); H = P(S.x + s * (27 + 2 * b), 54); }
      else { E = P(S.x + s * 14, 58); H = P(S.x + s * 18, 24); }
      var a = ang(E, H), fist = pose !== 'hang';
      if (C.tank) r += '<circle cx="' + n(S.x) + '" cy="' + n(S.y + 1) + '" r="' + n(upR + 0.9) + '" fill="' + u('sk') + '"/>';
      r += cap(S, upR, E, elR, u('sk'));
      if (pose === 'flex') {
        var M = lerp(S, E, 0.55);
        r += '<ellipse cx="' + n(M.x) + '" cy="' + n(M.y - upR * 0.55) + '" rx="' + n(6.5 + 2 * b) + '" ry="' + n(upR * 0.95) + '" fill="' + SKIN + '"/>';
        r += path('M' + pt(P(M.x - s * 6, M.y + upR * 0.25)) + 'Q' + pt(P(M.x, M.y + upR * 0.55)) + ' ' + pt(P(M.x + s * 7, M.y + upR * 0.15)), 'none', ' stroke="' + SKIN_LINE + '" stroke-opacity=".4" stroke-width=".9" stroke-linecap="round"');
      }
      if (level >= 3) r += line(lerp(S, E, 0.3), lerp(S, E, 0.8), '#fff', n(1.4 + b), ' stroke-opacity=".28"');
      if (C.tank) r += path('M' + pt(P(S.x - s * 2.5, S.y + 3)) + 'Q' + pt(P(S.x + s * 1.5, S.y + 8)) + ' ' + pt(P(S.x + s * (upR + 0.5), S.y + 6)), 'none', ' stroke="' + SKIN_LINE + '" stroke-opacity=".35" stroke-width=".9" stroke-linecap="round"');
      if (!C.tank) {
        var Sl = lerp(S, E, C.sleeve);
        r += path(capF(P(S.x, S.y - 1), upR + 2.6, Sl, upR + 1.7), u('tp'));
        var Sh = lerp(S, E, C.sleeve - 0.035);
        r += path(capF(Sh, upR + 1.8, Sl, upR + 1.7).replace(/A[^Z]*Z/, 'Z'), C.trim);
      }
      if (prost) {
        var Ps = lerp(E, H, 0.4);
        if (level >= 4) r += cap(E, elR + 2.4, H, wrR + 1.8, 'none', ' stroke="' + glowCol + '" stroke-width="3" stroke-opacity=".5" filter="' + u('bl') + '"');
        r += cap(Ps, elR + 1, H, wrR + 1.3, u('sh'), ' stroke="#8A91A5" stroke-width=".6"');
        r += cap(lerp(E, H, 0.06), elR + 1.6, Ps, elR + 1.2, u('cb'));
        r += line(lerp(E, H, 0.6), lerp(E, H, 0.88), level >= 4 ? glowCol : TEAL, 1.3, level >= 4 ? ' filter="' + u('bl') + '"' : '');
        r += line(lerp(E, H, 0.6), lerp(E, H, 0.88), level >= 4 ? (level === 5 ? '#FFD27A' : '#7FE3D4') : TEAL, 0.8);
        r += line(lerp(E, Ps, 0.2), lerp(E, Ps, 0.85), '#fff', 1, ' stroke-opacity=".2"');
      } else {
        r += cap(E, elR, H, wrR, u('sk'));
      }
      if (pose === 'hold') {
        var Bc = lerp(E, H, 1.12);
        Bc = P(Bc.x + (holdSide === 'L' ? 2 : -2), Bc.y);
        r += '<rect x="' + n(Bc.x - 5) + '" y="' + n(Bc.y - 15) + '" width="10" height="27" rx="3.6" fill="' + TEAL + '"/>';
        r += '<rect x="' + n(Bc.x - 5) + '" y="' + n(Bc.y + 2) + '" width="10" height="6" fill="#fff" opacity=".85"/>';
        r += '<rect x="' + n(Bc.x - 3.2) + '" y="' + n(Bc.y - 19.5) + '" width="6.4" height="5" rx="1.4" fill="' + AMB + '"/>';
        r += '<rect x="' + n(Bc.x - 3.2) + '" y="' + n(Bc.y - 12) + '" width="1.8" height="12" rx=".9" fill="#fff" opacity=".35"/>';
      }
      r += prost ? mechHand(H, a, fist, m) : natHand(H, a, fist, m);
      return r;
    }
    out += arm('R') + arm('L');

    /* ---------- sparkles ---------- */
    if (level === 5) {
      var sp = [[34, 62, 6, AMB], [206, 112, 5, '#FFFFFF'], [24, 168, 4.2, '#FFFFFF'], [214, 190, 6, AMB], [50, 238, 3.6, AMB], [196, 248, 4, '#FFFFFF'], [72, 22, 3.6, '#FFFFFF']];
      var spd = '';
      for (var z = 0; z < sp.length; z++) {
        var x = sp[z][0], y = sp[z][1], rr = sp[z][2];
        if (hero === 'R' && x < 100 && y < 70) x = 240 - x;
        out += path('M' + x + ' ' + n(y - rr) + 'Q' + x + ' ' + y + ' ' + n(x + rr) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + n(y + rr) + 'Q' + x + ' ' + y + ' ' + n(x - rr) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + n(y - rr) + 'Z', sp[z][3], ' opacity=".9"');
      }
    }
    if (level >= 4 && limb !== 'none') defs += '<filter id="' + pid + 'bl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.6"/></filter>';

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 320" role="img" aria-label="Ваш персонаж, уровень ' + level + '"><defs>' + defs + '</defs>' + out + '</svg>';
  };
})();
