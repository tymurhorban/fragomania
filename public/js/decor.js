/* =====================================================================
   Fragomania — прикраси тем.
   Малює гравюри для поточної теми (js/moods.js):
     Замок — мох, плющ, каміння, кажани, залізні свічники;
     Костел — вітраж-троянда, стрілчасті вікна, промені й кольорове світло, свічки, дим;
     Море — пісок, мушлі, морські зірки, перли, водорості, корали, чайки;
     Темний ліс — ялинові лапи, папороть, гриби, шишки, сова, ліс на обрії, місяць;
     Вечірка — гірлянди, диско-куля, серпантин, конфеті, келихи;
     Побачення — троянди, пелюстки, свічки, лист із печаткою, вино;
     Робота — гільйош, лаври, пілястри, чорнильниця з пером, печатка.
   Куди:
     - hero головної (.deco-hero): сцена підлаштовується під розмітку
       і не заходить на текст (див. layout() і c.free());
     - кожне вікно-арка (.window): прикраса рами (.wdeco);
     - заголовки секцій (.sec-head): орнамент #orn і бічні прикраси (.deco-side);
     - футер: смуга-пейзаж (.deco-foot);
     - картки, біжучий рядок, статті: CSS-маски --crest, --glyph, --corner.
   Усі лінії малюються currentColor, тому колір береться з теми (--bone).
   Стилі й анімації: css/decor.css.
   ===================================================================== */
(function (FGM) {
"use strict";
if (!FGM || !document.querySelector || !window.getComputedStyle) return;

var mood = FGM.mood || 'castle';
var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
var PI = Math.PI, sin = Math.sin, cos = Math.cos, D2R = PI / 180;

/* ---------- кольори, яких немає в палітрі теми (полум'я, скло, вино) ---------- */
var K = {
  ruby: '#c42a42', sapphire: '#3a5bd0', amber: '#e3a43c', emerald: '#2f9466', violet: '#7d4fb8',
  wine: '#8e1d33', rose: '#b8324c', gold: '#e2bd6b', champagne: '#f1d79c', pink: '#f39ab0', wax: '#8a2430',
  bulbs: ['#ffd27a', '#ff9db4', '#fff0cf', '#ffb46b'], confetti: ['#e9c46a', '#f08aa0', '#f7e7d3', '#ff9f6b', '#c9a0ff']
};

/* =====================================================================
   ПОМІЧНИКИ
   ===================================================================== */
function n1(v) { return Math.round(v * 10) / 10; }
function rng(seed) {
  var a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function tr(x, y, r, s) {
  var t = 'translate(' + n1(x) + ' ' + n1(y) + ')';
  if (r) t += ' rotate(' + n1(r) + ')';
  if (s != null && s !== 1) t += ' scale(' + (Math.round(s * 1000) / 1000) + ')';
  return t;
}
function G(x, y, r, s, inner, attr) { return '<g transform="' + tr(x, y, r, s) + '"' + (attr || '') + '>' + inner + '</g>'; }
function P(d, attr) { return '<path d="' + d + '"' + (attr || '') + '/>'; }
function C(x, y, r, attr) { return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(r) + '"' + (attr || '') + '/>'; }
function E(x, y, rx, ry, attr) { return '<ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="' + n1(rx) + '" ry="' + n1(ry) + '"' + (attr || '') + '/>'; }
function F(o) { return ' fill="currentColor" fill-opacity="' + o + '"'; }
function O(o) { return ' opacity="' + o + '"'; }
var NOS = ' stroke="none"';
function box(x, y, w, h) { return { x: x, y: y, w: w, h: h, r: x + w, b: y + h }; }
var uidN = 0;
function uid(p) { return 'fgd-' + p + (++uidN); }
/* багато крапок одним path: кожна крапка — коротка лінія з круглим кінцем */
function dots(list, w, op) {
  if (!list.length) return '';
  var d = '';
  for (var i = 0; i < list.length; i++) d += 'M' + n1(list[i][0]) + ' ' + n1(list[i][1]) + 'h.01';
  return P(d, ' stroke-width="' + w + '" stroke-opacity="' + op + '"');
}

/* точки кривої Катмулла-Рома через задані вузли */
function crDense(pts, step) {
  if (pts.length < 2) return pts.slice();
  var out = [];
  for (var i = 0; i < pts.length - 1; i++) {
    var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    var n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (var k = 0; k < n; k++) {
      var t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([
        .5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
        .5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)
      ]);
    }
  }
  out.push(pts[pts.length - 1].slice());
  return out;
}
function pathOf(pts) {
  var d = '';
  for (var i = 0; i < pts.length; i++) d += (i ? 'L' : 'M') + n1(pts[i][0]) + ' ' + n1(pts[i][1]);
  return d;
}
function smooth(pts) { return pathOf(crDense(pts, 2.5)); }
/* точки з рівним кроком уздовж кривої: {x, y, a}, a — кут дотичної */
function along(pts, step, offset) {
  var d = crDense(pts, 1.2), res = [], acc = 0, need = offset || 0;
  for (var i = 1; i < d.length; i++) {
    var dx = d[i][0] - d[i - 1][0], dy = d[i][1] - d[i - 1][1], L = Math.hypot(dx, dy);
    if (L < 1e-6) continue;
    while (acc + L >= need) {
      var t = (need - acc) / L;
      res.push({ x: d[i - 1][0] + dx * t, y: d[i - 1][1] + dy * t, a: Math.atan2(dy, dx) });
      need += step;
    }
    acc += L;
  }
  return res;
}
function cubic(p0, p1, p2, p3, n) {
  var o = [];
  for (var i = 0; i <= n; i++) {
    var t = i / n, u = 1 - t;
    o.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
            u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]);
  }
  return o;
}
/* листок-лезо: від (x,y) у напрямку dir */
function blade(x, y, dir, L, w, bend) {
  var ex = x + cos(dir) * L, ey = y + sin(dir) * L, nx = cos(dir + PI / 2), ny = sin(dir + PI / 2);
  var mx = (x + ex) / 2 + nx * (bend || 0), my = (y + ey) / 2 + ny * (bend || 0);
  return 'M' + n1(x) + ' ' + n1(y) + 'Q' + n1(mx + nx * w) + ' ' + n1(my + ny * w) + ' ' + n1(ex) + ' ' + n1(ey) +
    'Q' + n1(mx - nx * w) + ' ' + n1(my - ny * w) + ' ' + n1(x) + ' ' + n1(y) + 'Z';
}
/* зубчастий листок (троянда) */
function serrLeaf(x, y, dir, L, w) {
  var nx = cos(dir + PI / 2), ny = sin(dir + PI / 2), fx = cos(dir), fy = sin(dir), a = [], b = [], N = 7;
  for (var i = 0; i <= N; i++) {
    var t = i / N, ww = w * Math.pow(sin(PI * Math.min(.98, t * .92 + .04)), .85), tooth = i % 2 ? .82 : 1.08;
    if (i === 0 || i === N) ww = 0;
    a.push([x + fx * L * t + nx * ww * tooth, y + fy * L * t + ny * ww * tooth]);
    b.unshift([x + fx * L * t - nx * ww * tooth, y + fy * L * t - ny * ww * tooth]);
  }
  return pathOf(a.concat(b)) + 'Z';
}

/* =====================================================================
   МОТИВИ
   ===================================================================== */

/* ----- полум'я і свічки ----- */
function flame(x, y, s) {
  return G(x, y, 0, s || 1,
    C(0, -6, 18, ' fill="url(#fgd-glow)"' + NOS + ' class="glow"') +
    '<g class="flame">' +
      P('M0 0C-3.1-2.5-3.9-6.6 0-13.4C3.9-6.6 3.1-2.5 0 0Z', ' fill="url(#fgd-flame)"' + NOS) +
      P('M0-1.3C-1.2-2.6-1.3-4.6 0-7.2C1.3-4.6 1.2-2.6 0-1.3Z', ' fill="#fff" fill-opacity=".85"' + NOS) +
    '</g>');
}
function candleBody(x, yBase, w, h, R, fs) {
  var l = x - w / 2, r = x + w / 2, t = yBase - h, s = '';
  s += P('M' + n1(l) + ' ' + n1(yBase) + 'V' + n1(t + 2) + 'Q' + n1(x) + ' ' + n1(t - 1.6) + ' ' + n1(r) + ' ' + n1(t + 2) + 'V' + n1(yBase) + 'Z', F(.12));
  var nd = 1 + Math.floor(R() * 2.4);
  for (var i = 0; i < nd; i++) {
    var dx = l + 1.2 + R() * (w - 2.4), dl = 3 + R() * Math.min(18, h * .4);
    s += P('M' + n1(dx - .9) + ' ' + n1(t + 1.6) + 'V' + n1(t + dl) + 'a.9 .9 0 0 0 1.8 0V' + n1(t + 1.6), F(.2) + O(.8));
  }
  s += P('M' + n1(x) + ' ' + n1(t + .4) + 'v-3.2', ' stroke-width="1.2"');
  return s + flame(x, t - 2.8, fs || (w > 9 ? 1.1 : .9));
}
/* залізний свічник на підлозі (Замок) */
function candlestick(x, yG, h, R) {
  var s = '', cup = yG - h + 44;
  s += P('M' + n1(x - 17) + ' ' + n1(yG) + 'C' + n1(x - 16) + ' ' + n1(yG - 7) + ' ' + n1(x - 6) + ' ' + n1(yG - 8) + ' ' + n1(x - 3) + ' ' + n1(yG - 14) + 'H' + n1(x + 3) + 'C' + n1(x + 6) + ' ' + n1(yG - 8) + ' ' + n1(x + 16) + ' ' + n1(yG - 7) + ' ' + n1(x + 17) + ' ' + n1(yG) + 'Z', F(.14));
  s += P('M' + n1(x - 17) + ' ' + n1(yG) + 'c-3.5-.4-5-3-3.4-5.2M' + n1(x + 17) + ' ' + n1(yG) + 'c3.5-.4 5-3 3.4-5.2', '');
  s += P('M' + n1(x - 1.7) + ' ' + n1(yG - 14) + 'V' + n1(cup) + 'M' + n1(x + 1.7) + ' ' + n1(yG - 14) + 'V' + n1(cup), '');
  [.28, .55, .82].forEach(function (k) {
    var ky = yG - 14 - (yG - 14 - cup) * k;
    s += E(x, ky, 4.2, 2.6, F(.16)) + E(x, ky - 5, 2.4, 1.6, F(.1));
  });
  s += P('M' + n1(x - 6) + ' ' + n1(yG - 30) + 'q-6-1-7-7q4 1 7 4M' + n1(x + 6) + ' ' + n1(yG - 30) + 'q6-1 7-7q-4 1-7 4', O(.7));
  s += P('M' + n1(x - 14) + ' ' + n1(cup) + 'Q' + n1(x) + ' ' + n1(cup + 7) + ' ' + n1(x + 14) + ' ' + n1(cup) + 'Z', F(.16));
  s += P('M' + n1(x - 14) + ' ' + n1(cup) + 'l-3-3.4M' + n1(x + 14) + ' ' + n1(cup) + 'l3-3.4M' + n1(x - 8) + ' ' + n1(cup + 3) + 'l-1.4 3M' + n1(x + 8) + ' ' + n1(cup + 3) + 'l1.4 3', '');
  return s + candleBody(x, cup - .5, 11, 32 + R() * 10, R);
}
/* настінний світильник (Замок) */
function sconce(x, y, dir, R) {
  var s = '', ax = function (v) { return n1(x + dir * v); };
  s += P('M' + n1(x) + ' ' + n1(y - 24) + 'H' + ax(7) + 'V' + n1(y + 24) + 'H' + n1(x), F(.12));
  s += C(x + dir * 3.5, y - 18, 1, F(.5)) + C(x + dir * 3.5, y + 18, 1, F(.5));
  s += P('M' + ax(7) + ' ' + n1(y + 12) + 'C' + ax(30) + ' ' + n1(y + 14) + ' ' + ax(40) + ' ' + n1(y + 2) + ' ' + ax(42) + ' ' + n1(y - 12), ' stroke-width="1.6"');
  s += P('M' + ax(7) + ' ' + n1(y - 4) + 'C' + ax(19) + ' ' + n1(y - 4) + ' ' + ax(23) + ' ' + n1(y + 8) + ' ' + ax(16) + ' ' + n1(y + 9) + 'C' + ax(12) + ' ' + n1(y + 9.4) + ' ' + ax(11) + ' ' + n1(y + 4.6) + ' ' + ax(14.6) + ' ' + n1(y + 4.4), '');
  var cx = x + dir * 42, cy = y - 12;
  s += P('M' + n1(cx - 10) + ' ' + n1(cy) + 'Q' + n1(cx) + ' ' + n1(cy + 8) + ' ' + n1(cx + 10) + ' ' + n1(cy) + 'Z', F(.16));
  s += P('M' + n1(cx - 10) + ' ' + n1(cy) + 'l-2.4-3M' + n1(cx + 10) + ' ' + n1(cy) + 'l2.4-3', '');
  return s + candleBody(cx, cy - .5, 9, 24 + R() * 10, R);
}
/* тонка свічка в латунному свічнику (Побачення) */
function taper(x, yG, h, R) {
  var s = P('M' + n1(x - 13) + ' ' + n1(yG) + 'C' + n1(x - 12) + ' ' + n1(yG - 4) + ' ' + n1(x - 4) + ' ' + n1(yG - 5) + ' ' + n1(x - 3) + ' ' + n1(yG - 10) +
    'C' + n1(x - 3) + ' ' + n1(yG - 15) + ' ' + n1(x - 6) + ' ' + n1(yG - 17) + ' ' + n1(x - 3) + ' ' + n1(yG - 20) + 'V' + n1(yG - h * .34) +
    'C' + n1(x - 8) + ' ' + n1(yG - h * .34 - 2) + ' ' + n1(x - 9) + ' ' + n1(yG - h * .34 - 5) + ' ' + n1(x - 8) + ' ' + n1(yG - h * .34 - 7) + 'H' + n1(x + 8) +
    'C' + n1(x + 9) + ' ' + n1(yG - h * .34 - 5) + ' ' + n1(x + 8) + ' ' + n1(yG - h * .34 - 2) + ' ' + n1(x + 3) + ' ' + n1(yG - h * .34) + 'V' + n1(yG - 20) +
    'C' + n1(x + 6) + ' ' + n1(yG - 17) + ' ' + n1(x + 3) + ' ' + n1(yG - 15) + ' ' + n1(x + 3) + ' ' + n1(yG - 10) + 'C' + n1(x + 4) + ' ' + n1(yG - 5) + ' ' + n1(x + 12) + ' ' + n1(yG - 4) + ' ' + n1(x + 13) + ' ' + n1(yG) + 'Z', F(.14));
  s += E(x, yG - h * .34 - 7, 8, 1.6, F(.2));
  return s + candleBody(x, yG - h * .34 - 7.5, 6.4, h * .66 - 8, R, .95);
}
/* стійка з лампадками (Костел) */
function votives(x0, x1, yG, R, rows) {
  var s = '', rowsN = rows || 3, w = x1 - x0;
  for (var r = 0; r < rowsN; r++) {
    var y = yG - r * 12, inset = r * 10, n = Math.max(2, Math.floor((w - inset * 2) / 15));
    s += P('M' + n1(x0 + inset - 4) + ' ' + n1(y) + 'H' + n1(x1 - inset + 4), ' stroke-width="1.3"' + O(.7));
    for (var i = 0; i < n; i++) {
      var cx = x0 + inset + (i + .5) * (w - inset * 2) / n + (R() - .5) * 3;
      s += P('M' + n1(cx - 4.6) + ' ' + n1(y) + 'L' + n1(cx - 3.8) + ' ' + n1(y - 6) + 'H' + n1(cx + 3.8) + 'L' + n1(cx + 4.6) + ' ' + n1(y) + 'Z', F(.18) + O(.8));
      if (R() < .82) s += candleBody(cx, y - 6, 6, 4 + R() * 14, R, .72);
    }
  }
  s += P('M' + n1(x0 - 2) + ' ' + n1(yG) + 'V' + n1(yG + 14) + 'M' + n1(x1 + 2) + ' ' + n1(yG) + 'V' + n1(yG + 14), O(.6));
  return s;
}
/* дим ладану / свічки */
function smoke(x, y, h, R) {
  var pts = [[x, y]];
  for (var k = 1; k <= 6; k++) pts.push([x + sin(k * 1.4 + R() * 2) * (3 + k * 2.2) + (R() - .5) * 4, y - h * k / 6]);
  return '<g class="smoke" style="animation-delay:-' + n1(R() * 9) + 's">' + P(smooth(pts), ' stroke-width="1.1"' + O(.32)) +
    P(smooth(pts.map(function (p, i) { return [p[0] + 3 + i * .6, p[1] - 6]; })), ' stroke-width=".8"' + O(.18)) + '</g>';
}

/* ----- Замок: плющ, мох, каміння, кажани, місяць ----- */
var IVY = 'M0 0C-1.5.3-4.5.5-6.6-1.6C-5.7-2.8-6.2-4.4-8.7-6.2C-6.4-6.9-4.6-7.4-3.7-9.4C-2.8-11.4-1.4-13 0-15.4C1.4-13 2.8-11.4 3.7-9.4C4.6-7.4 6.4-6.9 8.7-6.2C6.2-4.4 5.7-2.8 6.6-1.6C4.5.5 1.5.3 0 0Z';
var IVYV = 'M0 0V-12.6M0-3.6L-5.8-5.6M0-3.6L5.8-5.6';
function ivyLeaf(x, y, dir, s) { return G(x, y, dir / D2R + 90, s, P(IVY, F(.2)) + P(IVYV, O(.55))); }
function tendril(x, y, dir, R) {
  var pts = [], a = dir, r = 5 + R() * 3;
  for (var t = 0; t <= 1.001; t += .1) { pts.push([x + cos(a) * r * t * 1.4, y + sin(a) * r * t * 1.4]); a += .32; }
  return P(smooth(pts), ' stroke-width=".7"' + O(.6));
}
function ivyVine(pts, R, o) {
  o = o || {};
  var step = o.step || 11, s0 = o.size || 1, out = P(smooth(pts), ' stroke-width="1.2"' + O(.7));
  along(pts, step, R() * step).forEach(function (p, i) {
    var side = i % 2 ? 1 : -1, dir = p.a + side * (1.05 + R() * .5);
    var pl = (3 + R() * 2.5) * s0, lx = p.x + cos(dir) * pl, ly = p.y + sin(dir) * pl;
    out += P('M' + n1(p.x) + ' ' + n1(p.y) + 'L' + n1(lx) + ' ' + n1(ly), O(.6));
    out += ivyLeaf(lx, ly, dir + (R() - .5) * .5, s0 * (.55 + R() * .5));
    if (R() < .1) out += tendril(p.x, p.y, dir - side * .9, R);
  });
  return out;
}
function moss(x0, x1, y, h, R, o) {
  o = o || {};
  if (x1 - x0 < 4) return '';
  var body = '', fringe = '', dark = [], light = [], tops = [], x = x0, sc = o.scale || 1;
  while (x < x1 - 1.5) {
    var w = Math.min(x1 - x, h * (1.3 + R() * 2)), ch = h * (.45 + R() * .55), cx = x + w / 2, cy = y + ch * .3;
    var n = Math.max(3, Math.round(w / 2.3)), d = 'M' + n1(x) + ' ' + n1(y), px0 = x, py0 = y;
    for (var i = 1; i <= n; i++) {
      var t = i / n, px = x + w * t, py = y - ch * Math.pow(sin(PI * t), .7);
      var mx = (px0 + px) / 2, my = (py0 + py) / 2, vx = mx - cx, vy = my - cy, L = Math.hypot(vx, vy) || 1, b = (.7 + R() * 1.2) * Math.min(1, h / 8);
      d += 'Q' + n1(mx + vx / L * b) + ' ' + n1(my + vy / L * b) + ' ' + n1(px) + ' ' + n1(py);
      if (i < n) tops.push([px, py, Math.atan2(vy, vx)]);
      px0 = px; py0 = py;
    }
    d += 'Z';
    body += P(d, ' style="fill:var(--night)" stroke="none"') + P(d, F(.2));
    var cnt = Math.round(w * ch / 7);
    for (i = 0; i < cnt; i++) {
      var tx = R(), dx = x + w * tx, top = y - ch * Math.pow(sin(PI * tx), .7) + 1, dy = top + (y - top) * Math.pow(R(), .7);
      (R() < .6 ? dark : light).push([dx, dy]);
    }
    x += w * (.45 + R() * .3);
  }
  tops.forEach(function (p) {
    if (R() < .35) return;
    for (var k = -1; k <= 1; k++) { var a = p[2] + k * .55 + (R() - .5) * .3, L = (1 + R() * 1.6) * Math.min(1.2, h / 8); fringe += 'M' + n1(p[0]) + ' ' + n1(p[1]) + 'l' + n1(cos(a) * L) + ' ' + n1(sin(a) * L); }
  });
  var s = body + dots(dark, .9, .55) + dots(light, .8, .28) + P(fringe, ' stroke-width=".7"' + O(.65));
  var sp = o.spores == null ? Math.round((x1 - x0) / 16) : o.spores;
  for (var j = 0; j < sp && tops.length; j++) {
    var q = tops[Math.floor(R() * tops.length)], hh = (5 + R() * 9) * sc, lean = (R() - .5) * 6 * sc;
    s += P('M' + n1(q[0]) + ' ' + n1(q[1]) + 'Q' + n1(q[0] + lean * .3) + ' ' + n1(q[1] - hh * .6) + ' ' + n1(q[0] + lean) + ' ' + n1(q[1] - hh), ' stroke-width=".7"' + O(.6));
    s += E(q[0] + lean, q[1] - hh - 1.2 * sc, .8 * sc, 1.6 * sc, F(.7) + ' transform="rotate(' + n1(lean * 6) + ' ' + n1(q[0] + lean) + ' ' + n1(q[1] - hh - 1.2 * sc) + ')"');
  }
  return '<g class="moss">' + s + '</g>';
}
/* мох, що звисає пасмами (з карниза, гілки, полиці) */
function hangMoss(x, y, len, R, o) {
  o = o || {};
  var s = '', n = o.n || 3 + Math.floor(R() * 3), spread = o.spread == null ? 14 : o.spread;
  for (var i = 0; i < n; i++) {
    var sx = x + (R() - .5) * spread, L = len * (.45 + R() * .65), sway = (R() - .5) * 7, pts = [[sx, y]];
    for (var k = 1; k <= 4; k++) pts.push([sx + sway * k / 4 + (R() - .5) * 2, y + L * k / 4]);
    var d = smooth(pts);
    along(pts, 2.1, 1).forEach(function (p, j, arr) {
      var t = j / arr.length, side = j % 2 ? 1 : -1, a = PI / 2 + side * (.8 + R() * .45), l = (2.4 + R() * 1.8) * (1 - t * .65) * (o.size || 1);
      d += 'M' + n1(p.x) + ' ' + n1(p.y) + 'l' + n1(cos(a) * l) + ' ' + n1(sin(a) * l);
    });
    s += P(d, ' stroke-width=".8"' + O(n1(.45 + R() * .35)));
  }
  return '<g class="sway" style="animation-duration:' + n1(8 + R() * 4) + 's;animation-delay:-' + n1(R() * 8) + 's">' + s + '</g>';
}
function mossDrip(x, y, len, R) { return hangMoss(x, y, len, R, { n: 3, spread: 10 }) + moss(x - 10, x + 10, y + 1.5, 5, R, { spores: 0 }); }
function stones(x0, x1, top, bot, R) {
  var s = '', x = x0;
  while (x < x1 - 4) {
    var w = Math.min(x1 - x, 46 + R() * 84), t = top + R() * 5, rr = 3;
    s += P('M' + n1(x) + ' ' + n1(bot) + 'V' + n1(t + rr) + 'Q' + n1(x) + ' ' + n1(t) + ' ' + n1(x + rr) + ' ' + n1(t) + 'L' + n1(x + w * .5) + ' ' + n1(t + (R() - .5) * 2.4) +
      'L' + n1(x + w - rr - 2) + ' ' + n1(t) + 'Q' + n1(x + w - 2) + ' ' + n1(t) + ' ' + n1(x + w - 2) + ' ' + n1(t + rr) + 'V' + n1(bot), F(.05) + O(.5));
    if (R() < .45) {
      var cx = x + 8 + R() * (w - 16), cy = t + 3;
      s += P('M' + n1(cx) + ' ' + n1(cy) + 'l' + n1(2 + R() * 2) + ' 4l-3 3l2 5', O(.32));
    }
    x += w + 1;
  }
  return s;
}
var BAT = 'M0-3L1.4-3.2L2.5-6.8L3.3-2.6C8-5 14-8.6 22.5-8.2Q18.8-3.6 17.6 1.2Q14.9-1 12.2 2.4Q9.6.6 7 3.6Q4.6 2 2.4 4.4Q1.4 6.6 0 7.2Q-1.4 6.6-2.4 4.4Q-4.6 2-7 3.6Q-9.6.6-12.2 2.4Q-14.9-1-17.6 1.2Q-18.8-3.6-22.5-8.2C-14-8.6-8-5-3.3-2.6L-2.5-6.8L-1.4-3.2Z';
var BATF = 'M3.4-1.6L17.6 1.2M3.6-1.2L12.2 2.4M3.2-.6L7 3.6M-3.4-1.6L-17.6 1.2M-3.6-1.2L-12.2 2.4M-3.2-.6L-7 3.6';
function bat(x, y, s, R, rot) {
  var inner = P(BAT, F(.88) + NOS) + (s >= .9 ? P(BATF, ' style="stroke:var(--night)" stroke-opacity=".55" stroke-width=".7"') : '');
  return G(x, y, rot == null ? (R() - .5) * 24 : rot, s, '<g class="flap" style="animation-duration:' + n1(.26 + R() * .22) + 's;animation-delay:-' + n1(R()) + 's">' + inner + '</g>');
}
function moon(x, y, r) {
  var px = x + r * .342, py = r * .94;
  return C(x, y, r * 3.4, ' fill="url(#fgd-moon)"' + NOS) +
    P('M' + n1(px) + ' ' + n1(y - py) + 'A' + n1(r) + ' ' + n1(r) + ' 0 1 0 ' + n1(px) + ' ' + n1(y + py) + 'A' + n1(r * .95) + ' ' + n1(r * .95) + ' 0 0 1 ' + n1(px) + ' ' + n1(y - py) + 'Z', F(.55) + O(.9));
}
function stars(x0, y0, x1, y1, n, R) {
  var s = '';
  for (var i = 0; i < n; i++) {
    var x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), r = .5 + R() * 1.1;
    s += R() < .2 ? P('M' + n1(x) + ' ' + n1(y - r * 3) + 'V' + n1(y + r * 3) + 'M' + n1(x - r * 3) + ' ' + n1(y) + 'H' + n1(x + r * 3), O(.5) + ' class="tw" style="animation-delay:-' + n1(R() * 4) + 's"')
      : C(x, y, r, F(.7) + NOS + ' class="tw" style="animation-delay:-' + n1(R() * 4) + 's"');
  }
  return s;
}
var FLEUR = 'M0-10C2.6-6.6 3.2-3.4 1.6 0H-1.6C-3.2-3.4-2.6-6.6 0-10Z' +
  'M-1.6 0C-4-1-7.4-.4-8.2-3.6C-8.8-6.4-5.8-7.4-4.6-5.2C-6.2-5.4-6.6-3.4-5-2.6C-3.8-2-2.6-1.4-1.6 0Z' +
  'M1.6 0C4-1 7.4-.4 8.2-3.6C8.8-6.4 5.8-7.4 4.6-5.2C6.2-5.4 6.6-3.4 5-2.6C3.8-2 2.6-1.4 1.6 0Z' +
  'M-4.2.7H4.2V2.5H-4.2Z' +
  'M-1.3 2.5C-1.7 5-3.6 6.6-5.4 6.6C-4 7.6-1.6 7.6 0 6C1.6 7.6 4 7.6 5.4 6.6C3.6 6.6 1.7 5 1.3 2.5Z';
/* силует замку (футер) */
function castleSkyline(W, H, R) {
  var s = '', x = -10, d = '', lights = '', mossTop = '', slits = '';
  var base = H;
  while (x < W + 10) {
    var tower = R() < .55, w = tower ? 30 + R() * 36 : 60 + R() * 110, h = tower ? 56 + R() * 48 : 30 + R() * 26, top = base - h;
    if (x > W * .38 && x < W * .62 && tower) { h += 18; top = base - h; }
    d += 'M' + n1(x) + ' ' + n1(base) + 'V' + n1(top);
    var m = tower ? 4 : Math.max(3, Math.round(w / 15)), mw = w / (m * 2 - 1);
    if (tower && R() < .45) {
      var apex = Math.max(16, top - w * .8 - R() * 14);
      d += 'H' + n1(x + w * .08) + 'L' + n1(x + w / 2) + ' ' + n1(apex) + 'L' + n1(x + w * .92) + ' ' + n1(top) + 'H' + n1(x + w);
      s += P('M' + n1(x + w / 2) + ' ' + n1(apex) + 'v-12M' + n1(x + w / 2 - 4) + ' ' + n1(apex - 7) + 'h8', O(.5));
    } else {
      for (var k = 0; k < m * 2 - 1; k++) {
        var xx = x + k * mw;
        d += k % 2 ? 'H' + n1(xx) + 'V' + n1(top) : 'H' + n1(xx) + 'V' + n1(top - 7) + 'H' + n1(xx + mw) + 'V' + n1(top);
        if (!(k % 2) && R() < .5) mossTop += moss(xx, xx + mw, top - 7, 3, R, { spores: 0 });
      }
      d += 'H' + n1(x + w);
    }
    d += 'V' + n1(base);
    if (tower) {
      slits += P('M' + n1(x + w / 2) + ' ' + n1(top + 16) + 'v12', ' stroke-width="1.6"' + O(.35));
      if (R() < .55) {
        var lx = x + w / 2 - 4, ly = top + 36 + R() * 20;
        lights += P('M' + n1(lx) + ' ' + n1(ly + 12) + 'V' + n1(ly + 4) + 'Q' + n1(lx + 4) + ' ' + n1(ly - 2) + ' ' + n1(lx + 8) + ' ' + n1(ly + 4) + 'V' + n1(ly + 12) + 'Z', ' fill="' + K.gold + '" fill-opacity=".75"' + NOS + ' class="win-lit"') +
          C(lx + 4, ly + 7, 14, ' fill="url(#fgd-glow)"' + NOS + O(.7));
      }
    }
    x += w - 1;
  }
  return P(d, ' style="fill:var(--night)" stroke-opacity=".55"') + s + slits + lights + mossTop;
}

/* ----- Костел: вітраж-троянда, стрілчасті вікна, промені ----- */
var GLASS = [K.ruby, K.sapphire, K.amber, K.emerald];
function quatrefoil(x, y, r, attr) {
  var c = r * .5;
  return P('M' + n1(x + c) + ' ' + n1(y - c) + 'A' + n1(c) + ' ' + n1(c) + ' 0 0 0 ' + n1(x - c) + ' ' + n1(y - c) + 'A' + n1(c) + ' ' + n1(c) + ' 0 0 0 ' + n1(x - c) + ' ' + n1(y + c) +
    'A' + n1(c) + ' ' + n1(c) + ' 0 0 0 ' + n1(x + c) + ' ' + n1(y + c) + 'A' + n1(c) + ' ' + n1(c) + ' 0 0 0 ' + n1(x + c) + ' ' + n1(y - c) + 'Z', attr || '');
}
function roseWindow(cx, cy, R0, glow) {
  var s = '', n = 16, r1 = R0 * .42, r2 = R0 * .88, glass = '', lead = '';
  for (var i = 0; i < n; i++) {
    var a = i * 360 / n, bw = r1 * sin(PI / n) * .92, bw2 = r2 * sin(PI / n) * .78;
    var petal = 'M' + n1(-bw) + ' ' + n1(-r1) + 'L' + n1(-bw2) + ' ' + n1(-r2 * .8) + 'Q' + n1(-bw2) + ' ' + n1(-r2 * .96) + ' 0 ' + n1(-r2) + 'Q' + n1(bw2) + ' ' + n1(-r2 * .96) + ' ' + n1(bw2) + ' ' + n1(-r2 * .8) + 'L' + n1(bw) + ' ' + n1(-r1) + 'Z';
    glass += G(cx, cy, a, 1, P(petal, ' fill="' + GLASS[i % 4] + '" fill-opacity=".5"' + NOS));
    lead += G(cx, cy, a, 1, P(petal, '') + C(0, -r2 * .7, bw2 * .45, '') + P('M0 ' + n1(-r1) + 'V' + n1(-r2 * .7 + bw2 * .45), O(.6)));
  }
  for (i = 0; i < 8; i++) {
    var aa = (i * 45 + 22.5) * D2R, qx = cx + cos(aa) * R0 * .27, qy = cy + sin(aa) * R0 * .27;
    glass += quatrefoil(qx, qy, R0 * .09, ' fill="' + GLASS[(i + 1) % 4] + '" fill-opacity=".55"' + NOS);
    lead += quatrefoil(qx, qy, R0 * .09, '');
  }
  glass += C(cx, cy, R0 * .14, ' fill="' + K.amber + '" fill-opacity=".6"' + NOS);
  lead += C(cx, cy, R0 * .14, '') + quatrefoil(cx, cy, R0 * .14, O(.7));
  for (i = 0; i < 32; i++) { var ab = i * 360 / 32 * D2R; lead += C(cx + cos(ab) * R0 * .955, cy + sin(ab) * R0 * .955, R0 * .028, O(.7)); }
  lead += C(cx, cy, R0, ' stroke-width="1.4"') + C(cx, cy, R0 * .92, O(.7)) + C(cx, cy, r1, O(.8));
  if (glow) s += C(cx, cy, R0 * 1.5, ' fill="url(#fgd-glowA)"' + NOS);
  return s + '<g filter="url(#fgd-blur4)" opacity=".75">' + glass + '</g>' + glass + '<g opacity=".6">' + lead + '</g>';
}
function lancet(x, yTop, w, h, R, cols) {
  var l = x - w / 2, r = x + w / 2, sp = yTop + w * .95, id = uid('lc');
  var arch = 'M' + n1(l) + ' ' + n1(yTop + h) + 'V' + n1(sp) + 'C' + n1(l) + ' ' + n1(yTop + w * .35) + ' ' + n1(x - w * .2) + ' ' + n1(yTop + w * .08) + ' ' + n1(x) + ' ' + n1(yTop) +
    'C' + n1(x + w * .2) + ' ' + n1(yTop + w * .08) + ' ' + n1(r) + ' ' + n1(yTop + w * .35) + ' ' + n1(r) + ' ' + n1(sp) + 'V' + n1(yTop + h) + 'Z';
  var s = '<clipPath id="' + id + '"><path d="' + arch + '"/></clipPath><g clip-path="url(#' + id + ')">';
  var rows = Math.ceil(h / (w * .62)), cell = h / rows, glass = '', lead = '';
  for (var i = 0; i < rows; i++) {
    var y = yTop + i * cell, c = (cols || GLASS)[(i + Math.floor(R() * 2)) % (cols || GLASS).length];
    glass += '<rect x="' + n1(l) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(cell) + '" fill="' + c + '" fill-opacity=".42"' + NOS + '/>';
    lead += 'M' + n1(l) + ' ' + n1(y) + 'H' + n1(r);
    if (i % 2) glass += C(x, y + cell / 2, w * .26, ' fill="' + GLASS[(i + 2) % 4] + '" fill-opacity=".6"' + NOS), lead += 'M' + n1(x + w * .26) + ' ' + n1(y + cell / 2) + 'A' + n1(w * .26) + ' ' + n1(w * .26) + ' 0 1 0 ' + n1(x + w * .26 - .01) + ' ' + n1(y + cell / 2);
    else lead += 'M' + n1(l) + ' ' + n1(y) + 'L' + n1(r) + ' ' + n1(y + cell) + 'M' + n1(r) + ' ' + n1(y) + 'L' + n1(l) + ' ' + n1(y + cell);
  }
  s += '<g filter="url(#fgd-blur4)" opacity=".7">' + glass + '</g>' + glass + P(lead, O(.45)) + '</g>';
  s += P(arch, ' stroke-width="1.4"' + O(.75));
  return s;
}
function beam(x0, y0, hw, xa, xb, yb, color, R) {
  return '<g><polygon points="' + n1(x0 - hw) + ',' + n1(y0) + ' ' + n1(x0 + hw) + ',' + n1(y0) + ' ' + n1(xb) + ',' + n1(yb) + ' ' + n1(xa) + ',' + n1(yb) +
    '" fill="url(#fgd-beam' + color + ')"' + NOS + ' filter="url(#fgd-blur8)"/></g>';
}
function pool(x, y, rx, ry, color, R) {
  return E(x, y, rx, ry, ' fill="url(#fgd-pool' + color + ')"' + NOS);
}
function crocket(x, y, a, nx, ny) {
  var fx = cos(a), fy = sin(a), x1 = x + nx * 2.6, y1 = y + ny * 2.6;
  return P('M' + n1(x) + ' ' + n1(y) + 'Q' + n1(x1 - fx) + ' ' + n1(y1 - fy) + ' ' + n1(x1) + ' ' + n1(y1) +
    'Q' + n1(x1 + fx * 2.4 + nx * .9) + ' ' + n1(y1 + fy * 2.4 + ny * .9) + ' ' + n1(x1 + fx * 1.3) + ' ' + n1(y1 + fy * 1.3), F(.16));
}
function pinnacle(x, y, h) {
  var w = 3.4, s = P('M' + n1(x - w) + ' ' + n1(y) + 'V' + n1(y - 6) + 'H' + n1(x + w) + 'V' + n1(y), F(.1));
  s += P('M' + n1(x - w) + ' ' + n1(y - 6) + 'L' + n1(x) + ' ' + n1(y - h) + 'L' + n1(x + w) + ' ' + n1(y - 6), F(.08));
  for (var k = 1; k < 4; k++) {
    var t = k / 4, yy = y - 6 - (h - 6) * t, xx = w * (1 - t);
    s += P('M' + n1(x - xx) + ' ' + n1(yy) + 'q-1.8-.4-1.6-2.2M' + n1(x + xx) + ' ' + n1(yy) + 'q1.8-.4 1.6-2.2', '');
  }
  return s + C(x, y - h - 1, .9, F(.6));
}

/* ----- Море: мушлі, зірки, перли, водорості, корали ----- */
function scallop(x, y, ang, s) {
  var n = 11, pts = [], edge, ribs = '', i;
  for (i = 0; i <= n; i++) { var a = (200 + 140 * i / n) * D2R; pts.push([13 * cos(a), 1 + 19 * sin(a)]); }
  edge = 'M' + n1(pts[0][0]) + ' ' + n1(pts[0][1]);
  for (i = 1; i <= n; i++) { var am = (200 + 140 * (i - .5) / n) * D2R; edge += 'Q' + n1(15.3 * cos(am)) + ' ' + n1(1 + 22.2 * sin(am)) + ' ' + n1(pts[i][0]) + ' ' + n1(pts[i][1]); }
  edge += 'L2.4 1.6H-2.4Z';
  for (i = 1; i < n; i++) ribs += 'M0 0Q' + n1(pts[i][0] * .45) + ' ' + n1(pts[i][1] * .52) + ' ' + n1(pts[i][0] * .96) + ' ' + n1(pts[i][1] * .96);
  return G(x, y, ang, s, P(edge, F(.15)) + P(ribs, O(.5)) + P('M-2.4 1.6L-7.4 2.4L-6.4-1.6L-2-.6ZM2.4 1.6L7.4 2.4L6.4-1.6L2-.6Z', F(.12)) + P('M-6.4 6.4Q0 9 6.4 6.4', O(.0)));
}
function nautilus(x, y, ang, s) {
  var a = 1.15, b = .19, t0 = PI * .4, t1 = PI * 4.25, outer = [], sept = '';
  function Q(t) { var r = a * Math.exp(b * t); return [r * cos(t), r * sin(t)]; }
  for (var t = t0; t <= t1; t += .1) outer.push(Q(t));
  var e = Q(t1), e2 = Q(t1 - 2 * PI);
  for (t = t1 - .3; t > t0 + 2 * PI; t -= .36) {
    var p1 = Q(t), p2 = Q(t - 2 * PI), mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2, dx = p1[0] - p2[0], dy = p1[1] - p2[1];
    sept += 'M' + n1(p1[0]) + ' ' + n1(p1[1]) + 'Q' + n1(mx - dy * .28) + ' ' + n1(my + dx * .28) + ' ' + n1(p2[0]) + ' ' + n1(p2[1]);
  }
  var lip = 'M' + n1(e[0]) + ' ' + n1(e[1]) + 'Q' + n1((e[0] + e2[0]) / 2 + 3) + ' ' + n1((e[1] + e2[1]) / 2 + 3) + ' ' + n1(e2[0]) + ' ' + n1(e2[1]);
  var shell = pathOf(outer.slice(Math.floor(outer.length * .52))) + 'L' + n1(e2[0]) + ' ' + n1(e2[1]);
  return G(x, y, ang, s, P(shell, F(.1)) + P(pathOf(outer), ' stroke-width="1.1"') + P(sept, O(.5)) + P(lip, ' stroke-width="1.2"'));
}
function starfish(x, y, ang, s) {
  var d = '', L = 12, v = 4.7, pts = [], k = Math.max(1, s / 1.6);
  for (var i = 0; i < 5; i++) {
    var a = (-90 + i * 72) * D2R, pv = [v * cos(a - 36 * D2R), v * sin(a - 36 * D2R)], nv = [v * cos(a + 36 * D2R), v * sin(a + 36 * D2R)];
    var tip = [L * cos(a), L * sin(a)], cl = [.62 * L * cos(a - 8 * D2R), .62 * L * sin(a - 8 * D2R)], cr = [.62 * L * cos(a + 8 * D2R), .62 * L * sin(a + 8 * D2R)];
    if (!i) d = 'M' + n1(pv[0]) + ' ' + n1(pv[1]);
    d += 'Q' + n1(cl[0]) + ' ' + n1(cl[1]) + ' ' + n1(tip[0]) + ' ' + n1(tip[1]) + 'Q' + n1(cr[0]) + ' ' + n1(cr[1]) + ' ' + n1(nv[0]) + ' ' + n1(nv[1]);
    /* горбики вздовж променя: що більша зірка, то дрібніші й частіші */
    var rows = Math.round(4 * k);
    for (var j = 0; j < rows; j++) {
      var t = .18 + .7 * j / rows, w = 3.2 * (1 - t) * .9, px = L * t * cos(a), py = L * t * sin(a), nx = -sin(a), ny = cos(a);
      pts.push([px, py]);
      if (k > 1.4) { pts.push([px + nx * w * .55, py + ny * w * .55]); pts.push([px - nx * w * .55, py - ny * w * .55]); }
    }
  }
  var r = 1.1 / k, dd = '';
  pts.forEach(function (q) { dd += C(q[0], q[1], r, ''); });
  return G(x, y, ang, s, P(d + 'Z', F(.16)) + '<g fill="currentColor" fill-opacity=".55" stroke="none">' + dd + '</g>' + C(0, 0, 1.2, F(.5) + NOS));
}
function oyster(x, y, s) {
  return G(x, y, 0, s,
    P('M-15-6C-13-19 9-21 15-8C8-11-8-11-15-6Z', F(.08)) + P('M-12-9C-6-15 6-16 12-10M-9-12C-3-16 4-17 9-13', O(.4)) +
    P('M-17 0C-16-5-8-8 0-8C8-8 16-5 17 0C10 3.4-10 3.4-17 0Z', F(.14)) + P('M-13-1.4C-6 1-1 .6 3-.8M-6-5.6C0-4 7-4.4 12-2', O(.4)) +
    C(0, -6.6, 4.2, ' fill="url(#fgd-pearl)" stroke-opacity=".5"') + C(-1.3, -8, 1.1, ' fill="#fff"' + NOS + O(.9)));
}
function coral(x, y, len, ang, depth, R) {
  var x2 = x + cos(ang) * len, y2 = y + sin(ang) * len, mx = (x + x2) / 2 + (R() - .5) * len * .3, my = (y + y2) / 2;
  var s = P('M' + n1(x) + ' ' + n1(y) + 'Q' + n1(mx) + ' ' + n1(my) + ' ' + n1(x2) + ' ' + n1(y2), ' stroke-width="' + n1(1 + depth * .55) + '"' + O(.75));
  if (depth > 0) s += coral(x2, y2, len * .74, ang - .42 - R() * .3, depth - 1, R) + coral(x2, y2, len * .7, ang + .4 + R() * .3, depth - 1, R);
  else s += C(x2, y2, 1.3, F(.6) + NOS);
  return s;
}
function seaweed(x, y, h, R) {
  var pts = [], k = 4 + R() * 3, ph = R() * 6;
  for (var i = 0; i <= 9; i++) { var t = i / 9; pts.push([x + sin(t * k + ph) * 7 * t, y - t * h]); }
  var s = P(smooth(pts), ' stroke-width="1.3"' + O(.75)), d = '';
  along(pts, 9, 6).forEach(function (p, i) {
    var side = i % 2 ? 1 : -1, t = Math.min(1, (y - p.y) / h), L = (9 + R() * 7) * (1 - t * .55);
    d += blade(p.x, p.y, p.a + side * (1.25 - t * .4), L, 2.3, side * 1.6);
  });
  return '<g class="sway" style="animation-delay:-' + n1(R() * 7) + 's;animation-duration:' + n1(6 + R() * 3) + 's">' + s + P(d, F(.14) + O(.8)) + '</g>';
}
function gull(x, y, s) { return G(x, y, 0, s, P('M-7 0Q-3.5-4 0 0Q3.5-4 7 0', ' stroke-width="1.2"' + O(.7))); }
function sand(x0, x1, yTop, yBot, R, amp) {
  var d = 'M' + n1(x0) + ' ' + n1(yBot), pts = [];
  for (var x = x0; x <= x1 + 40; x += 40) pts.push([x, yTop + sin(x * .006 + R() * .4) * (amp || 6) + R() * 3]);
  d = 'M' + n1(x0) + ' ' + n1(yBot) + smooth(pts).replace(/^M/, 'L') + 'L' + n1(x1 + 40) + ' ' + n1(yBot) + 'Z';
  var foam = '';
  along(pts, 7, 2).forEach(function (p, i) { if (i % 3 === 0) foam += C(p.x + (R() - .5) * 4, p.y - 3 - R() * 4, .8 + R() * 1.2, O(.55)); });
  return P(d, ' fill="url(#fgd-sand)"' + NOS) + P(smooth(pts), O(.55)) +
    P(smooth(pts.map(function (p) { return [p[0], p[1] - 5]; })), ' stroke-dasharray="2 5"' + O(.4)) + foam;
}
function pebble(x, y, r, R) { return E(x, y, r * (1 + R() * .5), r * .62, F(.12)); }

/* ----- Темний ліс: ялина, папороть, гриби, шишки, сова ----- */
function bough(pts, R, o) {
  o = o || {};
  var nd = o.needle || 7, d = smooth(pts);
  var main = along(pts, 2.4, 0), n = main.length;
  main.forEach(function (p, i) {
    var t = i / n, nl = nd * (.45 + .55 * sin(PI * Math.min(1, t * 1.25 + .05)));
    [-1, 1].forEach(function (side) {
      var a = p.a + side * (.7 + R() * .25) + .18;
      d += 'M' + n1(p.x) + ' ' + n1(p.y) + 'l' + n1(cos(a) * nl) + ' ' + n1(sin(a) * nl);
    });
  });
  var twig = o.twig == null ? 24 : o.twig;
  if (twig) along(pts, twig, 16).forEach(function (p, i) {
    if (R() < .2) return;
    var side = i % 2 ? 1 : -1, a = p.a + side * (.55 + R() * .3), L = (o.twigLen || 26) * (.6 + R() * .6);
    var tp = [[p.x, p.y], [p.x + cos(a) * L * .5, p.y + sin(a) * L * .5 + 1.5], [p.x + cos(a) * L, p.y + sin(a) * L + 4]];
    d += smooth(tp);
    along(tp, 2.3, 1).forEach(function (q, j, arr) {
      var nl = nd * .7 * (1 - j / arr.length * .5);
      [-1, 1].forEach(function (sd) { var b = q.a + sd * .75 + .2; d += 'M' + n1(q.x) + ' ' + n1(q.y) + 'l' + n1(cos(b) * nl) + ' ' + n1(sin(b) * nl); });
    });
  });
  return P(d, ' stroke-width=".85"' + O(o.op || .6));
}
function pinecone(x, y, s, ang) {
  var sc = 'M-3.6 5Q0 7 3.6 5M-4.7 8.6Q0 11 4.7 8.6M-4.6 12.2Q0 14.6 4.6 12.2M-3.4 15.4Q0 17.4 3.4 15.4M0 1.8L-3 5.6L-4.6 9.4L-4.4 13M0 1.8L3 5.6L4.6 9.4L4.4 13M0 4.4V18';
  return G(x, y, ang || 0, s, P('M0 0C4.4 2 6 9 0 19C-6 9-4.4 2 0 0Z', F(.18)) + P(sc, O(.55)) + P('M0 0V-4', ''));
}
function fern(pts, R, o) {
  o = o || {};
  var s = P(smooth(pts), ' stroke-width="1.1"' + O(.75)), ps = along(pts, o.step || 6.4, 3), n = ps.length, d = '';
  ps.forEach(function (p, i) {
    if (i < 1) return;
    var t = i / n, L = (o.len || 22) * Math.pow(1 - t, .75) * (.55 + .45 * sin(PI * Math.min(1, t * 2.2 + .2)));
    if (L < 1.5) return;
    [-1, 1].forEach(function (side) { d += blade(p.x, p.y, p.a + side * (1.12 - t * .35), L, Math.max(1, L * .17), side * L * .1); });
  });
  return s + P(d, F(.15) + O(.8));
}
function mushroom(x, y, s, tilt, spots) {
  var sh = 13, cw = 11, ch = 9, g = '';
  for (var i = -4; i <= 4; i++) g += 'M' + n1(i * .5) + ' -' + (sh - .5) + 'L' + n1(i * 2.5) + ' -' + n1(sh - 1 + Math.abs(i) * .12);
  var body = P('M-2.6 0C-2.2-5-2.8-9-2-' + sh + 'H2C2.8-9 2.2-5 2.6 0Z', F(.12)) +
    P('M-' + cw + ' -' + (sh - 1) + 'C-' + cw + ' -' + n1(sh + ch * 1.55) + ' ' + cw + ' -' + n1(sh + ch * 1.55) + ' ' + cw + ' -' + (sh - 1) + 'Q0 -' + (sh + 2) + ' -' + cw + ' -' + (sh - 1) + 'Z', F(.2)) +
    P(g, O(.45)) + E(0, -sh + 3.2, 2.9, .8, O(.6));
  if (spots) body += C(-4.4, -sh - 6, 1.1, F(.5) + NOS) + C(1.6, -sh - 8.6, 1.3, F(.5) + NOS) + C(5.6, -sh - 4.6, .9, F(.5) + NOS);
  return G(x, y, tilt || 0, s, body);
}
function owl(x, y, s) {
  return G(x, y, 0, s,
    P('M0-2C-6.2-2-8.2-8-7.6-14C-7-19-4.6-22.4 0-22.4C4.6-22.4 7-19 7.6-14C8.2-8 6.2-2 0-2Z', F(.22)) +
    P('M-5.6-20.4L-7.6-26.4L-3.2-22.6M5.6-20.4L7.6-26.4L3.2-22.6', F(.22)) +
    P('M-6.2-12.6C-5-8-4-5.6-2.4-3.4M6.2-12.6C5-8 4-5.6 2.4-3.4', O(.6)) +
    P('M-2-10.6l2 1 2-1M-2.6-8.2l2.6 1.2 2.6-1.2M-2-5.8l2 1 2-1', O(.5)) +
    '<g class="blink">' + C(-2.7, -17.4, 2.5, F(.1)) + C(2.7, -17.4, 2.5, F(.1)) + C(-2.7, -17.4, 1.2, ' fill="' + K.amber + '"' + NOS) + C(2.7, -17.4, 1.2, ' fill="' + K.amber + '"' + NOS) + '</g>' +
    P('M-.8-15.4L0-13.2L.8-15.4Z', F(.7)) + P('M-3.2-2v2.4M-1.6-2v2.6M1.6-2v2.6M3.2-2v2.4', ' stroke-width="1.1"'));
}
function spruce(x, yG, h, w, R) {
  var tiers = 7 + Math.floor(R() * 4), L = [], Rt = [];
  for (var i = 0; i < tiers; i++) {
    var t = i / tiers, ty = yG - h * (.1 + .86 * t), tw = w * Math.pow(1 - t, .9) * (.85 + R() * .3), step = h * .86 / tiers;
    L.push([x - tw / 2, ty + 2], [x - tw * .16, ty - step * .55]);
    Rt.unshift([x + tw * .16, ty - step * .55], [x + tw / 2, ty + 2]);
  }
  var pts = [[x - 2, yG], [x - 2, yG - h * .1]].concat(L).concat([[x, yG - h]]).concat(Rt).concat([[x + 2, yG - h * .1], [x + 2, yG]]);
  return pathOf(pts) + 'Z';
}
function treeline(W, yG, hMin, hMax, gap, R) {
  var d = '', x = -20;
  while (x < W + 20) { var h = hMin + R() * (hMax - hMin); d += spruce(x, yG, h, h * (.36 + R() * .14), R); x += gap * (.6 + R() * .8); }
  return d;
}

/* ----- Вечірка: гірлянди, диско-куля, серпантин, конфеті, келихи ----- */
/* лампочка гірлянди; мерехтить лише кожна третя — решта світить рівно */
function bulb(x, y, ci, R, rot) {
  var c = K.bulbs[ci % K.bulbs.length], blink = ci % 3 === 0, d = n1(R() * 3);
  return G(x, y, rot || 0, 1, P('M-1.7 0h3.4v4h-3.4Z', F(.55)) +
    C(0, 9, 10, ' fill="url(#fgd-bulb' + (ci % 4) + ')"' + NOS + (blink ? ' class="bglow" style="animation-delay:-' + d + 's"' : '')) +
    P('M0 4C-3.4 5.6-3.7 10.6 0 13.6C3.7 10.6 3.4 5.6 0 4Z', ' fill="' + c + '" fill-opacity=".92"' + NOS + (blink ? ' class="bulb" style="animation-delay:-' + d + 's"' : '')));
}
function lights(x0, y0, x1, y1, sag, R, step, start) {
  var pts = [], n = 24;
  for (var i = 0; i <= n; i++) { var t = i / n; pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)]); }
  var s = P(pathOf(pts), O(.55));
  along(pts, step || 44, (step || 44) / 2).forEach(function (p, i) { s += bulb(p.x, p.y, (start || 0) + i, R, (R() - .5) * 14); });
  return s;
}
function disco(x, y, r, R) {
  var id = uid('dc'), tiles = '', step = r / 5.5, hx = x - r * .38, hy = y - r * .42;
  for (var gy = y - r; gy < y + r; gy += step) for (var gx = x - r; gx < x + r; gx += step) {
    var d = Math.hypot(gx + step / 2 - hx, gy + step / 2 - hy) / (r * 1.6), o = Math.max(.04, .62 - d * .7) * (.45 + R() * .55);
    tiles += '<rect x="' + n1(gx + .4) + '" y="' + n1(gy + .4) + '" width="' + n1(step - .8) + '" height="' + n1(step - .8) + '" fill="currentColor" fill-opacity="' + n1(o * 100) / 100 + '"' + NOS + '/>';
  }
  var glint = function (gx, gy, k) { return P('M' + n1(gx) + ' ' + n1(gy - k) + 'Q' + n1(gx + k * .12) + ' ' + n1(gy - k * .12) + ' ' + n1(gx + k) + ' ' + n1(gy) + 'Q' + n1(gx + k * .12) + ' ' + n1(gy + k * .12) + ' ' + n1(gx) + ' ' + n1(gy + k) + 'Q' + n1(gx - k * .12) + ' ' + n1(gy + k * .12) + ' ' + n1(gx - k) + ' ' + n1(gy) + 'Q' + n1(gx - k * .12) + ' ' + n1(gy - k * .12) + ' ' + n1(gx) + ' ' + n1(gy - k) + 'Z', ' fill="#fff"' + NOS + ' class="tw"'); };
  return '<clipPath id="' + id + '"><circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(r) + '"/></clipPath>' +
    C(x, y, r * 2.6, ' fill="url(#fgd-glowW)"' + NOS) +
    '<g clip-path="url(#' + id + ')">' + tiles + '</g>' + C(x, y, r, O(.7)) +
    E(x, y, r, r * .32, O(.25)) + E(x, y, r * .32, r, O(.25)) +
    glint(hx, hy, r * .34) + glint(x + r * .45, y + r * .2, r * .16);
}
/* серпантин: стрічка, що звисає спіраллю */
function streamer(x, y, len, R, col) {
  var pts = [], turns = len / (13 + R() * 5), r0 = 6 + R() * 3, drift = (R() - .5) * 16, ph = R() * 6, N = Math.round(turns * 26);
  for (var i = 0; i <= N; i++) {
    var t = i / N, th = ph + t * turns * 2 * PI, r = r0 * (1 - t * .4);
    pts.push([x + r * sin(th) + drift * t * t, y + t * len + r * .95 * cos(th)]);
  }
  return P(pathOf(pts), ' stroke="' + col + '" stroke-width="1.5"' + O(.8));
}
function confettiBits(x0, y0, x1, y1, n, R) {
  var s = '';
  for (var i = 0; i < n; i++) {
    var x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), c = K.confetti[Math.floor(R() * K.confetti.length)], q = R();
    if (q < .55) s += '<rect x="' + n1(x - 1.4) + '" y="' + n1(y - 3.4) + '" width="2.8" height="6.8" fill="' + c + '" fill-opacity=".85"' + NOS + ' transform="rotate(' + Math.round(R() * 180) + ' ' + n1(x) + ' ' + n1(y) + ')"/>';
    else if (q < .8) s += C(x, y, 1.5 + R(), ' fill="' + c + '" fill-opacity=".8"' + NOS);
    else s += P('M' + n1(x - 5) + ' ' + n1(y) + 'q2.5-3.4 5 0t5 0', ' stroke="' + c + '" stroke-width="1.4"' + O(.8));
  }
  return s;
}
function coupe(x, yG, s, tilt, R) {
  var bub = '';
  for (var i = 0; i < 5; i++) bub += C((R() - .5) * 18, -27 - R() * 4, .6 + R() * .6, O(.6));
  return G(x, yG, tilt, s,
    P('M-17-34C-16-26-8.6-22 0-22C8.6-22 16-26 17-34Z', F(.07)) +
    P('M-15.4-31C-13.6-26-7.4-23.4 0-23.4C7.4-23.4 13.6-26 15.4-31Z', ' fill="' + K.champagne + '" fill-opacity=".5"' + NOS) +
    E(0, -34, 17, 2.4, F(.05)) + bub + P('M0-22V-3M-1.2-14h2.4', '') + P('M-9.6 0Q0-4.4 9.6 0Z', F(.12)));
}
function bottle(x, yG, s, tilt) {
  return G(x, yG, tilt, s,
    P('M-6 0V-34C-6-41-2.4-43-2.4-50V-60H2.4V-50C2.4-43 6-41 6-34V0Z', F(.16)) +
    P('M-6-22H6V-10H-6Z', F(.14)) + P('M-2.8-60H2.8V-66H-2.8Z', ' fill="' + K.gold + '" fill-opacity=".7"' + NOS) + P('M-2.6-56H2.6', O(.6)));
}
function sparkle(x, y, k, attr) {
  return P('M' + n1(x) + ' ' + n1(y - k) + 'Q' + n1(x + k * .14) + ' ' + n1(y - k * .14) + ' ' + n1(x + k) + ' ' + n1(y) + 'Q' + n1(x + k * .14) + ' ' + n1(y + k * .14) + ' ' + n1(x) + ' ' + n1(y + k) +
    'Q' + n1(x - k * .14) + ' ' + n1(y + k * .14) + ' ' + n1(x - k) + ' ' + n1(y) + 'Q' + n1(x - k * .14) + ' ' + n1(y - k * .14) + ' ' + n1(x) + ' ' + n1(y - k) + 'Z', attr || F(.8));
}

/* ----- Побачення: троянди, пелюстки, лист, вино ----- */
/* троянда: три кола пелюсток-півмісяців і спіральне серце */
var ROSE_OUT = 'M-10.5 1.5C-12.5-5-8-11.5-1.5-11C2.5-12.5 9-10 10.5-4.5C12.5 1.5 9 8.5 2.5 10.5C-3.5 12.5-9.5 8-10.5 1.5Z';
var ROSE_IN = 'M-7.6 2.4C-8.6-3.6-5-8-.2-7.6M7.6 1C8.4-4.4 5-8.2.4-7.6M-6.6 4.4C-3 8.6 3.6 8.8 6.8 4.2';
var ROSE_CUP = 'M-4.6.6C-5.4-3.6-2.6-5.8.4-5.4C3.4-5.2 5.2-2.6 4.6.6C4.2 3.6 1.4 5.2-1.2 4.8C-3.4 4.4-4.4 2.8-4.6.6Z';
var ROSE_SW = 'M-1.8.8C-2.4-1.4-.6-2.8 1-2.2C2.4-1.6 2.2.6.8 1.2C-.2 1.6-1 1-.8 0';
var ROSE_CACHE = {};
function roseInner(fillA, fillB) {
  var key = fillA + fillB;
  if (ROSE_CACHE[key]) return ROSE_CACHE[key];
  var R0 = 11, out = '', rings = [{ r: 1, n: 5, k: .42, a: .3 }, { r: .78, n: 5, k: .4, a: .95 }, { r: .56, n: 4, k: .36, a: .1 }, { r: .36, n: 3, k: .3, a: 1.2 }];
  rings.forEach(function (g, gi) {
    for (var i = 0; i < g.n; i++) {
      var a = g.a + i * 2 * PI / g.n, sp = PI / g.n * 1.16, r = R0 * g.r, w = r * .1;
      var p1 = [r * cos(a - sp), r * sin(a - sp)], p2 = [r * cos(a + sp), r * sin(a + sp)], m = [r * g.k * cos(a), r * g.k * sin(a)];
      var c1 = [(r + w) * cos(a - sp * .45), (r + w) * sin(a - sp * .45)], c2 = [(r + w) * cos(a + sp * .45), (r + w) * sin(a + sp * .45)];
      out += P('M' + n1(p1[0]) + ' ' + n1(p1[1]) + 'C' + n1(c1[0]) + ' ' + n1(c1[1]) + ' ' + n1(c2[0]) + ' ' + n1(c2[1]) + ' ' + n1(p2[0]) + ' ' + n1(p2[1]) +
        'Q' + n1(m[0]) + ' ' + n1(m[1]) + ' ' + n1(p1[0]) + ' ' + n1(p1[1]) + 'Z', ' fill="' + (gi % 2 ? fillB : fillA) + '" fill-opacity="' + (.3 + gi * .08) + '"');
    }
  });
  var sp2 = [];
  for (var t = 0; t <= 1.001; t += .04) { var th = t * 3.2 * PI, rr = R0 * (.03 + .22 * t); sp2.push([rr * cos(th), rr * sin(th)]); }
  out += C(0, 0, R0 * .24, ' fill="' + fillB + '" fill-opacity=".6"' + NOS) + P(pathOf(sp2), ' stroke-width="1"');
  ROSE_CACHE[key] = out;
  return out;
}
function rose(x, y, s, rot) { return G(x, y, rot || 0, s, roseInner(K.rose, K.wine)); }
var BUD = 'M0-12C-4-9-4.6-3.6-2.4 0H2.4C4.6-3.6 4-9 0-12Z';
function rosebud(x, y, s, rot) {
  return G(x, y, rot || 0, s, P(BUD, ' fill="' + K.rose + '" fill-opacity=".45"') + P('M-2.4-1.6C-1-5 1.6-7 2.6-9.6', O(.6)) +
    P('M-2.4 0C-5-.6-6.4-2.4-6.6-4.6C-4.8-3.4-3.4-2.4-2.4-2.2ZM2.4 0C5-.6 6.4-2.4 6.6-4.6C4.8-3.4 3.4-2.4 2.4-2.2Z', F(.2)) + P('M0 0V5', ''));
}
function roseVine(pts, R, o) {
  o = o || {};
  var s0 = o.size || 1, out = P(smooth(pts), ' stroke-width="1.2"' + O(.7)), th = '';
  along(pts, 7 * s0, 3).forEach(function (p, i) {
    if (R() < .35) { var side = R() < .5 ? -1 : 1, a = p.a + side * 1.2; th += 'M' + n1(p.x) + ' ' + n1(p.y) + 'l' + n1(cos(a) * 2.6 * s0) + ' ' + n1(sin(a) * 2.6 * s0); }
  });
  out += P(th, O(.6));
  along(pts, (o.leaf || 14) * s0, 6 * s0).forEach(function (p, i) {
    var side = i % 2 ? 1 : -1, dir = p.a + side * (.9 + R() * .4), L = (8 + R() * 4) * s0;
    out += P(serrLeaf(p.x, p.y, dir, L, L * .32), F(.18) + O(.85)) + P('M' + n1(p.x) + ' ' + n1(p.y) + 'l' + n1(cos(dir) * L * .85) + ' ' + n1(sin(dir) * L * .85), O(.45));
  });
  (o.blooms || []).forEach(function (b) {
    var pt = along(pts, 1, 0), q = pt[Math.min(pt.length - 1, Math.floor(pt.length * b[0]))];
    if (!q) return;
    out += b[2] === 'bud' ? rosebud(q.x, q.y, b[1] * s0, q.a / D2R + 90 + (R() - .5) * 30) : rose(q.x, q.y, b[1] * s0, R() * 360);
  });
  return out;
}
function petals(x0, y0, x1, y1, n, R) {
  var s = '';
  for (var i = 0; i < n; i++) {
    var x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), r = 2.6 + R() * 2.4;
    s += G(x, y, R() * 360, 1, P('M0 0C' + n1(r) + ' ' + n1(-r * .9) + ' ' + n1(r * 1.6) + ' ' + n1(r * .4) + ' 0 ' + n1(r * 1.3) + 'C' + n1(-r * 1.6) + ' ' + n1(r * .4) + ' ' + n1(-r) + ' ' + n1(-r * .9) + ' 0 0Z', ' fill="' + K.rose + '" fill-opacity="' + n1(.35 + R() * .3) + '"' + NOS));
  }
  return s;
}
function envelope(x, y, s, rot) {
  return G(x, y, rot, s,
    P('M-24-30H24V0H-24Z', F(.08)) + P('M-24-30L0-12L24-30M-24 0L-7-15M24 0L7-15', O(.6)) +
    C(0, -12, 6.4, ' fill="' + K.wax + '" fill-opacity=".9"' + NOS) + P('M-6.4-11C-7.6-8-5.6-5.6-3.4-6.2M5.8-15.6C7.4-13.6 7-10.4 4.8-9.4', ' stroke="' + K.wax + '" stroke-width="1.4"') +
    P('M0-9.2C-2.6-11.2-3.8-13.4-1.8-14.6C-.9-15.1 0-14.5 0-13.8C0-14.5.9-15.1 1.8-14.6C3.8-13.4 2.6-11.2 0-9.2Z', ' fill="#000" fill-opacity=".35"' + NOS));
}
function wineGlass(x, yG, s, tilt) {
  return G(x, yG, tilt, s,
    P('M-10-50C-11-41-9-33.4 0-32.6C9-33.4 11-41 10-50Z', F(.06)) +
    P('M-9.8-43C-9.4-37-6.6-33.6 0-33.4C6.6-33.6 9.4-37 9.8-43Z', ' fill="' + K.wine + '" fill-opacity=".8"' + NOS) +
    E(0, -50, 10, 1.7, F(.05)) + E(0, -43, 9.8, 1.2, ' fill="' + K.rose + '" fill-opacity=".6"' + NOS) + P('M0-32.6V-2', '') + P('M-8.6 0Q0-3.4 8.6 0Z', F(.12)) + P('M-6.4-47.4C-7-42-5.6-38-3.4-36', ' stroke="#fff" stroke-opacity=".4"'));
}
function lace(x0, x1, y, R) {
  var s = '', d = '', k;
  for (var x = x0; x < x1; x += 16) {
    d += 'M' + n1(x) + ' ' + n1(y) + 'A8 8 0 0 0 ' + n1(x + 16) + ' ' + n1(y);
    s += C(x + 8, y + 3.4, 2, O(.6)) + C(x + 8, y + 9, .9, F(.6) + NOS);
    for (k = 0; k < 3; k++) { var a = (200 + k * 70) * D2R; s += C(x + 8 + cos(a) * 5.2, y - sin(a) * 5.2 * -1 + 0, .55, F(.5) + NOS); }
  }
  return P('M' + n1(x0) + ' ' + n1(y) + 'H' + n1(x1), O(.6)) + P(d, O(.6)) + s;
}

/* ----- Робота: гільйош, лаври, колони, перо, печатка ----- */
function laurel(pts, R, o) {
  o = o || {};
  var s0 = o.size || 1, out = P(smooth(pts), ' stroke-width="1.1"' + O(.75)), d = '', ps = along(pts, (o.step || 7) * s0, 4 * s0), n = ps.length;
  ps.forEach(function (p, i) {
    var t = i / Math.max(1, n - 1), L = (10 + R() * 3) * s0 * (1 - t * .35);
    [-1, 1].forEach(function (side) { d += blade(p.x, p.y, p.a + side * .62, L, L * .26, side * L * .06); });
    if (R() < .18) out += C(p.x + cos(p.a + 1.6) * 3 * s0, p.y + sin(p.a + 1.6) * 3 * s0, 1.3 * s0, F(.55));
  });
  var e = ps[n - 1];
  if (e) d += blade(e.x, e.y, e.a, 11 * s0, 2.6 * s0, 0);
  return out + P(d, F(.16) + O(.85));
}
function guilloche(cx, cy, R0) {
  var s = '', bands = [{ r: 1, a: .075, m: 24, n: 10 }, { r: .8, a: .065, m: 20, n: 9 }, { r: .6, a: .06, m: 16, n: 8 }, { r: .4, a: .05, m: 12, n: 7 }];
  bands.forEach(function (b) {
    for (var k = 0; k < b.n; k++) {
      var pts = [], ph = k / b.n * 2 * PI;
      for (var i = 0; i <= b.m * 5; i++) {
        var t = i / (b.m * 5) * 2 * PI, rr = R0 * (b.r + b.a * sin(b.m * t + ph));
        pts.push([cx + rr * cos(t), cy + rr * sin(t)]);
      }
      s += P(pathOf(pts) + 'Z', ' stroke-width=".7"' + O(.5));
    }
  });
  s += C(cx, cy, R0 * 1.12, O(.5)) + C(cx, cy, R0 * 1.16, ' stroke-dasharray="1 3"' + O(.5));
  return s;
}
function seal(x, y, r, uidText) {
  var id = uid('sl'), pts = [];
  for (var i = 0; i <= 96; i++) { var t = i / 96 * 2 * PI, rr = r * (1 + .045 * sin(t * 24)); pts.push([x + rr * cos(t), y + rr * sin(t)]); }
  var rr2 = r * .74;
  return P(pathOf(pts) + 'Z', ' fill="' + K.wax + '" fill-opacity=".9"' + NOS) +
    C(x, y, r * .86, ' stroke="#fff" stroke-opacity=".45"') + C(x, y, r * .6, ' stroke="#fff" stroke-opacity=".45"') +
    '<path id="' + id + '" d="M' + n1(x - rr2) + ' ' + n1(y) + 'A' + n1(rr2) + ' ' + n1(rr2) + ' 0 1 1 ' + n1(x + rr2) + ' ' + n1(y) + 'A' + n1(rr2) + ' ' + n1(rr2) + ' 0 1 1 ' + n1(x - rr2) + ' ' + n1(y) + '" fill="none" stroke="none"/>' +
    '<text font-size="' + n1(r * .19) + '" fill="#fff" fill-opacity=".8" stroke="none" style="font-family:var(--f-cap);letter-spacing:.18em"><textPath href="#' + id + '">' + (uidText || 'FRAGOMANIA · ORDO ET DIGNITAS ·') + '</textPath></text>' +
    '<text x="' + n1(x) + '" y="' + n1(y + r * .2) + '" text-anchor="middle" font-size="' + n1(r * .62) + '" fill="#fff" fill-opacity=".85" stroke="none" style="font-family:var(--f-mark)">F</text>';
}
function inkwell(x, yG, s) {
  return G(x, yG, 0, s,
    P('M-13 0V-15C-13-18.4-9-19.4-6.4-19.4H6.4C9-19.4 13-18.4 13-15V0Z', F(.07)) +
    P('M-12-1V-9C-6-7.6 6-10.4 12-9V-1Z', F(.45) + NOS) + P('M-5-19.4V-24H5V-19.4', F(.1)) + E(0, -24, 5, 1.2, F(.1)) +
    P('M-11-14C-10-17-7-17.4-5-17.6', ' stroke="#fff" stroke-opacity=".5"'));
}
function quill(x, y, s, rot) {
  var barbs = '';
  for (var i = 1; i < 14; i++) { var t = i / 14, yy = -10 - t * 62, w = 7 * sin(PI * Math.min(1, t * 1.1)); barbs += 'M' + n1(t * 4) + ' ' + n1(yy) + 'l' + n1(-w) + ' ' + n1(-w * .5) + 'M' + n1(t * 4) + ' ' + n1(yy) + 'l' + n1(w * .55) + ' ' + n1(-w * .4); }
  return G(x, y, rot, s,
    P('M0 0C1-18 3-48 8-74C2-60-4-44-7-28C-6-18-3-8 0 0Z', F(.12)) + P('M0 0C1.6-24 4.6-50 8-74', ' stroke-width="1.1"') + P(barbs, O(.4)) + P('M0 0L-.8 6', ' stroke-width="1.4"'));
}
function column(x, yG, h, w) {
  var s = '', top = yG - h;
  s += P('M' + n1(x - w * .72) + ' ' + n1(yG) + 'V' + n1(yG - 5) + 'H' + n1(x + w * .72) + 'V' + n1(yG) + 'M' + n1(x - w * .62) + ' ' + n1(yG - 5) + 'Q' + n1(x - w * .62) + ' ' + n1(yG - 9) + ' ' + n1(x - w * .5) + ' ' + n1(yG - 9) + 'H' + n1(x + w * .5) + 'Q' + n1(x + w * .62) + ' ' + n1(yG - 9) + ' ' + n1(x + w * .62) + ' ' + n1(yG - 5), F(.06));
  s += P('M' + n1(x - w * .46) + ' ' + n1(yG - 9) + 'L' + n1(x - w * .4) + ' ' + n1(top + 10) + 'H' + n1(x + w * .4) + 'L' + n1(x + w * .46) + ' ' + n1(yG - 9), F(.04));
  for (var k = -2; k <= 2; k++) s += P('M' + n1(x + k * w * .16) + ' ' + n1(yG - 11) + 'V' + n1(top + 12), O(.45));
  s += P('M' + n1(x - w * .7) + ' ' + n1(top) + 'H' + n1(x + w * .7) + 'V' + n1(top + 4) + 'H' + n1(x - w * .7) + 'Z', F(.08));
  s += P('M' + n1(x - w * .48) + ' ' + n1(top + 4) + 'Q' + n1(x) + ' ' + n1(top + 12) + ' ' + n1(x + w * .48) + ' ' + n1(top + 4), '');
  s += C(x - w * .5, top + 7.4, 2.6, '') + C(x + w * .5, top + 7.4, 2.6, '') + C(x - w * .5, top + 7.4, .9, F(.6) + NOS) + C(x + w * .5, top + 7.4, .9, F(.6) + NOS);
  return s;
}

/* =====================================================================
   ВЕЛИКІ МОТИВИ для порожніх місць обабіч вікна в hero
   ===================================================================== */

/* ----- Замок: старовинні флакони, книги, кам'яна полиця, павутина, повний місяць ----- */
function flacon(x, yG, s, kind) {
  var b = '';
  if (kind === 0) {
    b = P('M-2-19.2C-7-18.4-10.4-14.6-10.4-9.8C-10.4-4.2-6-.4 0-.4C6-.4 10.4-4.2 10.4-9.8C10.4-14.6 7-18.4 2-19.2Z', F(.1)) +
      P('M-9.4-8.2C-9.2-3.6-5.4-1.4 0-1.4C5.4-1.4 9.2-3.6 9.4-8.2C5-9.8-5-6.6-9.4-8.2Z', F(.3) + NOS) +
      P('M-2-19.2V-25H2V-19.2', F(.1)) + P('M-3.2-25H3.2V-26.8H-3.2Z', F(.25)) +
      P('M0-26.8L-4.6-31.6L0-38.4L4.6-31.6Z', F(.14)) + P('M-4.6-31.6H4.6M0-26.8V-38.4', O(.45)) +
      P('M-6.8-13.8C-5.8-15.8-4.2-16.8-2.6-17.2', ' stroke-width="1.2" stroke-opacity=".7"');
  } else if (kind === 1) {
    b = P('M-7 0V-18L-4.6-22H4.6L7-18V0Z', F(.1)) + P('M-6.2-9H6.2V-.8H-6.2Z', F(.28) + NOS) + P('M-3.4-21.6V-.4M3.4-21.6V-.4', O(.35)) +
      P('M-2-22V-26.4H2V-22', F(.1)) + P('M-3-26.4H3V-27.8H-3Z', F(.25)) + C(0, -31.4, 3.6, F(.14)) + P('M-1.6-33.2Q-.6-34.2.8-34', O(.7)) +
      P('M-4.8-15.6H4.8V-11.2H-4.8Z', O(.55));
  } else {
    b = E(0, -9.2, 8.4, 9.2, F(.1)) + P('M-7.8-5.4C-6.6-1.8-3.6-.2 0-.2C3.6-.2 6.6-1.8 7.8-5.4C3.4-6.8-3.4-4.2-7.8-5.4Z', F(.3) + NOS) +
      P('M-3.2-18.2H3.2V-21.8H-3.2Z', F(.25)) + P('M3.2-20.4H6.6', ' stroke-width="1.2"') +
      P('M-3.2-20C-10-20.4-14.6-16.6-15.6-10.8', '') + E(-16.2, -7, 3.4, 4.6, F(.2)) +
      P('M-16.2-2.4V2.6M-17.8 2.6L-18.8 9.2M-16.2 2.6V9.6M-14.6 2.6L-13.6 9.2', O(.75)) + C(-16.2, 2.6, 1.2, F(.4)) +
      P('M-5-13.6C-4.2-15.4-2.6-16.4-1-16.8', ' stroke-width="1.2" stroke-opacity=".7"');
  }
  return G(x, yG, 0, s, b);
}
function books(x, yG, s) {
  var b = '', y = 0;
  [[46, 9, -3], [40, 8, 4], [34, 7.4, -1]].forEach(function (q, i) {
    var w = q[0], h = q[1], l = -w / 2 + q[2], top = y - h;
    b += P('M' + n1(l) + ' ' + n1(y) + 'V' + n1(top + 1.5) + 'Q' + n1(l) + ' ' + n1(top) + ' ' + n1(l + 1.5) + ' ' + n1(top) + 'H' + n1(l + w) + 'V' + n1(y) + 'Z', ' style="fill:var(--night)"') +
      P('M' + n1(l) + ' ' + n1(y) + 'V' + n1(top + 1.5) + 'Q' + n1(l) + ' ' + n1(top) + ' ' + n1(l + 1.5) + ' ' + n1(top) + 'H' + n1(l + w) + 'V' + n1(y) + 'Z', F(.1 + i * .04)) +
      P('M' + n1(l + w - 3) + ' ' + n1(top + 1) + 'V' + n1(y - 1) + 'M' + n1(l + 4) + ' ' + n1(top + h * .35) + 'H' + n1(l + w * .55) + 'M' + n1(l + 4) + ' ' + n1(top + h * .65) + 'H' + n1(l + w * .4), O(.5));
    y = top;
  });
  return G(x, yG, 0, s, b);
}
function shelf(x0, x1, y, R, o) {
  o = o || {};
  var w = x1 - x0, s = '', front = y + 9, slab = 'M' + n1(x0) + ' ' + n1(y) + 'H' + n1(x1) + 'V' + n1(front) + 'H' + n1(x0) + 'Z';
  [x0 + w * .16, x1 - w * .16].forEach(function (cx) {
    [[11, 0, 7], [8, 7, 7], [5, 14, 7]].forEach(function (q, i) {
      var d = 'M' + n1(cx - q[0]) + ' ' + n1(front + q[1]) + 'H' + n1(cx + q[0]) + 'V' + n1(front + q[1] + q[2] - (i === 2 ? 2 : 0)) + (i === 2 ? 'Q' + n1(cx) + ' ' + n1(front + q[1] + q[2] + 4) + ' ' + n1(cx - q[0]) + ' ' + n1(front + q[1] + q[2] - 2) : 'H' + n1(cx - q[0])) + 'Z';
      s += P(d, ' style="fill:var(--night)"') + P(d, F(.06 + i * .03));
    });
  });
  s += P(slab, ' style="fill:var(--night)"') + P(slab, F(.08)) + P('M' + n1(x0 + w * .3) + ' ' + n1(y + 2) + 'l3 3l-1 3M' + n1(x0 + w * .72) + ' ' + n1(front) + 'l2-3', O(.4));
  var ix = x0 + 20;
  s += candleBody(ix, y, 9, 44 + R() * 10, R, 1.05); ix += 26;
  s += books(ix + 24, y, 1) + candleBody(ix + 20, y - 24.4, 8, 16 + R() * 6, R, .95); ix += 54;
  if (ix + 20 < x1 - 16) { s += flacon(ix + 10, y, 1.2, 0); ix += 30; }
  if (ix + 16 < x1 - 16) { s += flacon(ix + 6, y, 1.1, 1); ix += 26; }
  if (ix + 30 < x1 - 4) s += flacon(ix + 26, y, 1.15, 2);
  s += moss(x0 - 3, x1 + 3, y + .6, 8, R, { spores: Math.round(w / 36) });
  for (var k = 0; k < Math.max(2, Math.round(w / 50)); k++) s += hangMoss(x0 + 8 + R() * (w - 16), front, 20 + R() * 28, R, { spread: 12 });
  if (o.ivy !== false) {
    var ex = o.ivyLeft ? x0 + 3 : x1 - 3, dir = o.ivyLeft ? -1 : 1;
    s += ivyVine([[ex, y + 1], [ex + dir * 8, front + 14], [ex + dir * 3, front + 42], [ex + dir * 10, front + 70]], R, { step: 9, size: .6 });
  }
  return s;
}
function cobweb(cx, cy, r, a0, a1, R) {
  var n = 6, rays = [], d = '', i, k;
  for (i = 0; i < n; i++) {
    var a = (a0 + (a1 - a0) * i / (n - 1)) * D2R, L = r * (.8 + R() * .3);
    rays.push([a, L]);
    d += 'M' + n1(cx) + ' ' + n1(cy) + 'L' + n1(cx + cos(a) * L) + ' ' + n1(cy + sin(a) * L);
  }
  for (k = 1; k <= 7; k++) {
    var f = k / 7.6;
    for (i = 0; i < n - 1; i++) {
      var A = rays[i], B = rays[i + 1], ra = A[1] * f * (.95 + R() * .1), rb = B[1] * f * (.95 + R() * .1);
      var p1 = [cx + cos(A[0]) * ra, cy + sin(A[0]) * ra], p2 = [cx + cos(B[0]) * rb, cy + sin(B[0]) * rb];
      var mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2, sag = .8 - f * .1;
      d += 'M' + n1(p1[0]) + ' ' + n1(p1[1]) + 'Q' + n1(cx + (mx - cx) * sag) + ' ' + n1(cy + (my - cy) * sag) + ' ' + n1(p2[0]) + ' ' + n1(p2[1]);
    }
  }
  return P(d, ' stroke-width=".7"' + O(.5));
}
function cloud(x, y, w, R) {
  var h = w * .1, top = [], bot = [], n = 10, i;
  for (i = 0; i <= n; i++) {
    var t = i / n, env = Math.pow(sin(PI * t), .8);
    top.push([x + w * t, y - h * env * (.6 + .4 * Math.abs(sin(t * 7 + R())))]);
    bot.push([x + w * t, y + h * .28 * env]);
  }
  var d = pathOf(crDense(top, 3)) + pathOf(crDense(bot.reverse(), 3)).replace(/^M/, 'L') + 'Z';
  return P(d, ' style="fill:var(--night)" fill-opacity=".88" stroke-opacity=".4"') +
    P(smooth(top.map(function (p, j) { return [p[0], p[1] + h * .45 + (j % 2) * .6]; }).slice(2, 9)), O(.22));
}
function fullMoon(x, y, r, R) {
  var s = C(x, y, r * 3.2, ' fill="url(#fgd-moon)"' + NOS) + C(x, y, r, ' style="fill:var(--night)" stroke="none"') + C(x, y, r, F(.2) + ' stroke-opacity=".7"');
  for (var i = 0; i < 7; i++) {
    var a = R() * 2 * PI, d = Math.sqrt(R()) * r * .62, cr = r * (.08 + R() * .16);
    s += E(x + cos(a) * d, y + sin(a) * d, cr, cr * .8, F(.13) + NOS) + (i < 3 ? E(x + cos(a) * d, y + sin(a) * d, cr * .5, cr * .4, O(.25)) : '');
  }
  return s + C(x, y, r * 1.08, ' stroke-dasharray="1 4"' + O(.35));
}
function batDark(x, y, s, R) {
  return G(x, y, (R() - .5) * 24, s, '<g class="flap" style="animation-duration:' + n1(.26 + R() * .22) + 's;animation-delay:-' + n1(R()) + 's">' + P(BAT, ' style="fill:var(--night)" stroke-opacity=".6" stroke-width=".7"') + '</g>');
}

/* ----- спільне: свічник на три свічки (Замок, Побачення) ----- */
function candelabrum(x, yG, h, R) {
  var s = '', armY = yG - h * .5, cupY = armY - h * .14, top = yG - h * .62, sp = h * .32;
  s += P('M' + n1(x - 22) + ' ' + n1(yG) + 'C' + n1(x - 20) + ' ' + n1(yG - 8) + ' ' + n1(x - 7) + ' ' + n1(yG - 9) + ' ' + n1(x - 4) + ' ' + n1(yG - 16) + 'H' + n1(x + 4) +
    'C' + n1(x + 7) + ' ' + n1(yG - 9) + ' ' + n1(x + 20) + ' ' + n1(yG - 8) + ' ' + n1(x + 22) + ' ' + n1(yG) + 'Z', F(.14));
  s += P('M' + n1(x - 1.8) + ' ' + n1(yG - 16) + 'V' + n1(top) + 'M' + n1(x + 1.8) + ' ' + n1(yG - 16) + 'V' + n1(top), '');
  [.25, .6].forEach(function (k) { s += E(x, yG - 16 - (yG - 16 - armY) * k, 4.6, 2.8, F(.16)); });
  s += E(x, armY, 5.6, 3.2, F(.18));
  [-1, 1].forEach(function (d) {
    var ex = x + d * sp;
    s += P('M' + n1(x + d * 4) + ' ' + n1(armY) + 'C' + n1(x + d * sp * .55) + ' ' + n1(armY + h * .1) + ' ' + n1(ex) + ' ' + n1(armY + h * .04) + ' ' + n1(ex) + ' ' + n1(cupY + 4), ' stroke-width="1.6"');
    s += P('M' + n1(x + d * sp * .42) + ' ' + n1(armY + h * .068) + 'q' + n1(d * 3) + ' 6 ' + n1(d * 7) + ' 3', O(.6));
    s += P('M' + n1(ex - 9) + ' ' + n1(cupY) + 'Q' + n1(ex) + ' ' + n1(cupY + 6) + ' ' + n1(ex + 9) + ' ' + n1(cupY) + 'Z', F(.18));
    s += C(ex, cupY - h * .2, h * .3, ' fill="url(#fgd-glow)"' + NOS + O(.5)) + candleBody(ex, cupY - .5, 7, h * .26 + R() * 10, R, 1);
  });
  s += P('M' + n1(x - 10) + ' ' + n1(top) + 'Q' + n1(x) + ' ' + n1(top + 6) + ' ' + n1(x + 10) + ' ' + n1(top) + 'Z', F(.18));
  return s + C(x, top - h * .22, h * .34, ' fill="url(#fgd-glow)"' + NOS + O(.55)) + candleBody(x, top - .5, 7.6, h * .3 + R() * 8, R, 1.05);
}

/* ----- Море: дюна з крапок, морський коник ----- */
function dune(x0, x1, yb, h, R) {
  var pts = [], n = 12, list = [], i;
  for (i = 0; i <= n; i++) { var t = i / n; pts.push([x0 + (x1 - x0) * t, yb - h * Math.pow(sin(PI * t), 1.3) * (i % 2 ? .93 : 1)]); }
  var cnt = Math.round((x1 - x0) * h / 9);
  for (i = 0; i < cnt; i++) { var tt = R(), px = x0 + (x1 - x0) * tt, top = yb - h * Math.pow(sin(PI * tt), 1.3) * .95; list.push([px, top + (yb - top) * Math.pow(R(), 1.6)]); }
  return P(smooth(pts), O(.6)) + dots(list, 1, .42);
}
function seahorse(x, y, s) {
  var body = [[30.2, 51], [33.4, 44], [34, 36], [32.4, 28.4], [28.6, 21.6], [28.2, 17], [29.2, 11.4], [27.4, 5.6], [23.6, 2.6], [21, 1], [19.6, 3.6], [18.4, 9], [15.6, 13.6], [8.6, 15], [5, 15.6], [4.6, 17.6], [8.6, 18.4], [15.8, 18.8], [18.8, 21.6], [19.2, 26.4], [17.8, 33], [18.6, 40.4], [21.4, 46.6], [24.8, 52]];
  var dense = crDense(body, .8), g = P(pathOf(dense), F(.14)), rings = '', yy, i;
  for (yy = 22; yy <= 50; yy += 3.2) {
    var xs = [];
    for (i = 1; i < dense.length; i++) { var a = dense[i - 1], b = dense[i]; if ((a[1] - yy) * (b[1] - yy) <= 0 && a[1] !== b[1]) xs.push(a[0] + (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1])); }
    if (xs.length >= 2) { var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs); rings += 'M' + n1(x0) + ' ' + n1(yy) + 'Q' + n1((x0 + x1) / 2) + ' ' + n1(yy + 1.6) + ' ' + n1(x1) + ' ' + n1(yy); }
  }
  g += P(rings, O(.45));
  var spine = [[27.5, 51], [25.6, 58], [23, 64], [22.6, 69.6], [25.6, 73.2], [29.6, 72.6], [31, 69], [28.6, 66.4], [26.8, 67.8]];
  var sp = along(spine, .9, 0), Ls = [], Rs = [], ticks = '';
  sp.forEach(function (p, j) {
    var t = j / (sp.length - 1), w = 3.1 * (1 - t) + .45, nx = -sin(p.a), ny = cos(p.a);
    Ls.push([p.x + nx * w, p.y + ny * w]); Rs.push([p.x - nx * w, p.y - ny * w]);
    if (j % 3 === 0 && t < .92) ticks += 'M' + n1(p.x + nx * w) + ' ' + n1(p.y + ny * w) + 'L' + n1(p.x - nx * w) + ' ' + n1(p.y - ny * w);
  });
  g += P(pathOf(Ls.concat(Rs.reverse())) + 'Z', F(.14)) + P(ticks, O(.45));
  var fin = '', fe = [];
  [[33.4, 33.6], [33.9, 36], [34, 38.4], [33.9, 40.8], [33.4, 43.2]].forEach(function (q, j) {
    var ex = q[0] + 6 - Math.abs(j - 2) * .9, ey = q[1] + 1.4;
    fin += 'M' + q[0] + ' ' + q[1] + 'L' + n1(ex) + ' ' + n1(ey); fe.push([ex, ey]);
  });
  g += P(fin, O(.6)) + P(smooth(fe), O(.7)) + C(21.4, 9.6, 1.9, '') + C(21.4, 9.6, .75, F(.9) + NOS) + P('M21 1L20.4-1.8M23.6 2.6L24.8 0M26.4 4.4L28.4.4', O(.75)) + P('M8.4 16.8H15.4', O(.45));
  return G(x, y, 0, s, '<g transform="translate(-20 -38)">' + g + '</g>');
}

/* ----- Темний ліс: повалений стовбур, павутина з росою ----- */
function log(x0, x1, yG, d, R) {
  var top = yG - d, w = x1 - x0, upper = [], i, s = '';
  for (i = 0; i <= 8; i++) upper.push([x0 + w * i / 8, top + (R() - .5) * 2]);
  var body = 'M' + n1(x0) + ' ' + n1(yG) + pathOf(crDense(upper, 3)).replace(/^M/, 'L') +
    'L' + n1(x1 + 4) + ' ' + n1(top + d * .22) + 'L' + n1(x1 - 3) + ' ' + n1(top + d * .42) + 'L' + n1(x1 + 6) + ' ' + n1(top + d * .66) + 'L' + n1(x1) + ' ' + n1(yG) + 'Z';
  s += P(body, ' style="fill:var(--night)"') + P(body, F(.09));
  var bark = '';
  for (i = 0; i < 5; i++) {
    var fy = top + d * (.2 + i * .15), pts = [];
    for (var k = 0; k <= 6; k++) pts.push([x0 + d * .3 + (w - d * .3) * k / 6, fy + (R() - .5) * 2.4]);
    bark += smooth(pts.slice(0, 2 + Math.floor(R() * 5)));
  }
  s += P(bark, O(.4));
  var cy = top + d / 2;
  s += E(x0, cy, d * .26, d * .5, ' style="fill:var(--night)"') + E(x0, cy, d * .26, d * .5, F(.16)) + E(x0, cy, d * .17, d * .33, O(.5)) + E(x0, cy, d * .08, d * .16, O(.5)) + P('M' + n1(x0) + ' ' + n1(cy) + 'l' + n1(d * .1) + ' ' + n1(-d * .3), O(.5));
  [[.62, .55], [.7, .38], [.8, .6]].forEach(function (q) {
    var bx = x0 + w * q[0], by = top + d * q[1];
    s += P('M' + n1(bx - 6) + ' ' + n1(by) + 'Q' + n1(bx) + ' ' + n1(by - 7) + ' ' + n1(bx + 6) + ' ' + n1(by) + 'Z', F(.22)) + P('M' + n1(bx - 3.6) + ' ' + n1(by - 1.6) + 'Q' + n1(bx) + ' ' + n1(by - 4.6) + ' ' + n1(bx + 3.6) + ' ' + n1(by - 1.6), O(.5));
  });
  s += moss(x0 + d * .2, x1 - 2, top + 1.5, 9, R, { spores: 4 });
  s += mushroom(x0 + w * .48, top + 2, .9, -5, 1) + mushroom(x0 + w * .55, top + 2, .62, 7, 0) + mushroom(x0 + w * .3, top + 2, .5, -9, 0);
  return s;
}
function orbWeb(cx, cy, r, R) {
  var n = 13, sp = [], d = '', drops = [], i, k;
  for (i = 0; i < n; i++) { var a = i / n * 2 * PI + R() * .2, L = r * (.88 + R() * .22); sp.push([a, L]); d += 'M' + n1(cx) + ' ' + n1(cy) + 'L' + n1(cx + cos(a) * L) + ' ' + n1(cy + sin(a) * L); }
  for (k = 1; k <= 9; k++) {
    var f = .12 + k * .094;
    for (i = 0; i < n; i++) {
      var A = sp[i], B = sp[(i + 1) % n], ra = Math.min(A[1], r) * f, rb = Math.min(B[1], r) * f;
      var p1 = [cx + cos(A[0]) * ra, cy + sin(A[0]) * ra], p2 = [cx + cos(B[0]) * rb, cy + sin(B[0]) * rb], mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
      var qx = cx + (mx - cx) * .9, qy = cy + (my - cy) * .9;
      d += 'M' + n1(p1[0]) + ' ' + n1(p1[1]) + 'Q' + n1(qx) + ' ' + n1(qy) + ' ' + n1(p2[0]) + ' ' + n1(p2[1]);
      if (R() < .14) drops.push([.25 * p1[0] + .5 * qx + .25 * p2[0], .25 * p1[1] + .5 * qy + .25 * p2[1]]);
    }
  }
  var s = P(d, ' stroke-width=".6"' + O(.55));
  drops.forEach(function (q) { s += C(q[0], q[1], .9 + R() * 1, ' fill="url(#fgd-pearl)" stroke-opacity=".3"'); });
  return s;
}

/* ----- Вечірка: коктейль із вишнями, бризки шампанського ----- */
function cocktail(x, yG, s) {
  return G(x, yG, 0, s,
    P('M-22-62L0-34L22-62Z', F(.06)) + P('M-17.6-56.6L0-35.6L17.6-56.6Z', ' fill="' + K.ruby + '" fill-opacity=".55"' + NOS) + E(0, -62, 22, 2.6, F(.06)) + E(0, -56.6, 17.6, 2, ' fill="' + K.pink + '" fill-opacity=".5"' + NOS) +
    P('M0-34V-3', '') + P('M-12 0Q0-4.6 12 0Z', F(.14)) +
    P('M-14-76L6-50', ' stroke-width="1.2"') + C(-9, -69, 4.4, ' fill="' + K.ruby + '" fill-opacity=".9"' + NOS) + C(-3.6, -64, 4, ' fill="' + K.ruby + '" fill-opacity=".85"' + NOS) +
    P('M-9-73.4C-8-80-4-83-1-84M-3.6-68C-1-74 1-78 2-80', '') + C(-10.4, -70.4, 1.1, ' fill="#fff" fill-opacity=".7"' + NOS) +
    P('M-16-50.4L-11-46', ' stroke="#fff" stroke-opacity=".35" stroke-width="1.2"'));
}
function splash(x, y, s, R) {
  var g = '';
  for (var i = 0; i < 16; i++) {
    var a = -PI / 2 + (R() - .5) * 2.6, L = 10 + R() * 24, px = cos(a) * L, py = sin(a) * L;
    g += P('M' + n1(px * .35) + ' ' + n1(py * .35) + 'Q' + n1(px * .7 + (R() - .5) * 4) + ' ' + n1(py * .7) + ' ' + n1(px) + ' ' + n1(py), ' stroke="' + K.champagne + '"' + O(.75));
    g += C(px * 1.12, py * 1.12, .9 + R() * 1.3, ' fill="' + K.champagne + '" fill-opacity=".85"' + NOS);
  }
  return G(x, y, 0, s, g);
}

/* ----- Побачення: букет троянд ----- */
function bouquet(x, y, s, R) {
  var g = '', tieY = 70, endY = 128, stems = '', leaves = '';
  var heads = [[0, 0, 1.25], [-17, 9, 1.05], [17, 8, 1.1], [-8, -15, .95], [10, -14, 1], [-28, -4, 'bud'], [28, -6, 'bud'], [0, -30, 'bud']];
  heads.forEach(function (h, i) {
    var ex = (i - 3.5) * 2.2;
    stems += 'M' + n1(h[0]) + ' ' + n1(h[1]) + 'Q' + n1(h[0] * .4) + ' ' + n1((h[1] + tieY) / 2) + ' ' + n1(ex * .4) + ' ' + tieY + 'L' + n1(ex) + ' ' + n1(endY - Math.abs(ex) * .6);
  });
  [[-14, 40, PI * .85], [14, 38, PI * .15], [-6, 52, PI * .7], [8, 54, PI * .3], [-22, 24, PI * .92], [22, 22, PI * .08]].forEach(function (l) {
    leaves += P(serrLeaf(l[0] * .7, l[1], l[2], 13, 4.2), F(.2) + O(.9)) + P('M' + n1(l[0] * .7) + ' ' + l[1] + 'l' + n1(cos(l[2]) * 11) + ' ' + n1(sin(l[2]) * 11), O(.45));
  });
  g += P(stems, O(.7)) + leaves;
  heads.forEach(function (h) { g += h[2] === 'bud' ? rosebud(h[0], h[1] + 4, 1.15, h[0] * 1.4) : rose(h[0], h[1], h[2], R() * 360); });
  var bc = K.rose, t = tieY, loop = function (d) {
    return 'M0 ' + t + 'C' + 8 * d + ' ' + (t - 12) + ' ' + 22 * d + ' ' + (t - 8) + ' ' + 18 * d + ' ' + (t + 1) + 'C' + 15 * d + ' ' + (t + 6) + ' ' + 6 * d + ' ' + (t + 3) + ' 0 ' + t + 'Z';
  };
  g += P(loop(-1) + loop(1), ' fill="' + bc + '" fill-opacity=".42" stroke="' + bc + '"') +
    P('M-1 ' + (t + 1) + 'C-5 ' + (t + 14) + '-3 ' + (t + 24) + '-10 ' + (t + 34) + 'M1 ' + (t + 1) + 'C6 ' + (t + 12) + ' 9 ' + (t + 22) + ' 7 ' + (t + 36), ' stroke="' + bc + '" stroke-width="1.6"') +
    E(0, t, 3, 2.4, ' fill="' + K.wine + '"' + NOS);
  return G(x, y, -8, s, g);
}

/* ----- Робота: лавровий вінок із монограмою, кишеньковий годинник ----- */
function wreath(cx, cy, r, R, letter) {
  var s = '';
  [[96, 252], [84, -72]].forEach(function (q) {
    var pts = [];
    for (var i = 0; i <= 8; i++) { var a = (q[0] + (q[1] - q[0]) * i / 8) * D2R; pts.push([cx + cos(a) * r, cy + sin(a) * r]); }
    s += laurel(pts, R, { size: r / 46, step: 7.5 });
  });
  s += C(cx, cy, r * .7, O(.45)) + C(cx, cy, r * .66, ' stroke-dasharray="1 3"' + O(.4));
  var by = cy + r + 2, loop = function (d) {
    return 'M' + n1(cx) + ' ' + n1(by) + 'C' + n1(cx + 8 * d) + ' ' + n1(by - 10) + ' ' + n1(cx + 20 * d) + ' ' + n1(by - 6) + ' ' + n1(cx + 17 * d) + ' ' + n1(by + 2) + 'C' + n1(cx + 14 * d) + ' ' + n1(by + 7) + ' ' + n1(cx + 6 * d) + ' ' + n1(by + 3) + ' ' + n1(cx) + ' ' + n1(by) + 'Z';
  };
  s += P(loop(-1) + loop(1), ' fill="' + K.wax + '" fill-opacity=".75" stroke="' + K.wax + '"') +
    P('M' + n1(cx - 1) + ' ' + n1(by + 1) + 'L' + n1(cx - 12) + ' ' + n1(by + 26) + 'l4-2 2 5M' + n1(cx + 1) + ' ' + n1(by + 1) + 'L' + n1(cx + 13) + ' ' + n1(by + 24) + 'l-4-1-1 5', ' stroke="' + K.wax + '" stroke-width="1.4"');
  if (letter) s += '<text x="' + n1(cx) + '" y="' + n1(cy + r * .25) + '" text-anchor="middle" font-size="' + n1(r * .74) + '" fill="currentColor" stroke="none" style="font-family:var(--f-mark)">' + letter + '</text>';
  return s;
}
var ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
function watch(cx, cy, r, R, chain) {
  var s = '', i, d = '', ty = cy - r;
  if (chain) {
    var pts2 = [[cx, ty - 27]].concat(chain), links = '';
    along(pts2, 5, 0).forEach(function (p, j) { links += G(p.x, p.y, p.a / D2R, 1, E(0, 0, 3.1, j % 2 ? .6 : 1.7, '')); });
    var e = pts2[pts2.length - 1];
    s += links + P('M' + n1(e[0] - 9) + ' ' + n1(e[1]) + 'H' + n1(e[0] + 9), ' stroke-width="2.4"') + C(e[0] - 9, e[1], 1.7, F(.6)) + C(e[0] + 9, e[1], 1.7, F(.6));
  }
  s += C(cx, cy, r, ' style="fill:var(--night)" stroke-width="1.6"') + C(cx, cy, r, F(.05) + NOS) + C(cx, cy, r * .92, '') + C(cx, cy, r * .88, O(.5));
  for (i = 0; i < 60; i++) { var a = i * 6 * D2R, r1 = r * .84, r2 = i % 5 ? r * .8 : r * .75; d += 'M' + n1(cx + cos(a) * r1) + ' ' + n1(cy + sin(a) * r1) + 'L' + n1(cx + cos(a) * r2) + ' ' + n1(cy + sin(a) * r2); }
  s += P(d, O(.7));
  for (i = 0; i < 12; i++) {
    var b = (i * 30 - 90) * D2R;
    s += '<text x="' + n1(cx + cos(b) * r * .62) + '" y="' + n1(cy + sin(b) * r * .62) + '" text-anchor="middle" dominant-baseline="central" font-size="' + n1(r * .135) + '" fill="currentColor" stroke="none" style="font-family:var(--f-cap)">' + ROMAN[i] + '</text>';
  }
  var gp = '';
  for (var k = 0; k < 6; k++) {
    var pts = [];
    for (i = 0; i <= 120; i++) { var t = i / 120 * 2 * PI, rr = r * (.3 + .035 * sin(12 * t + k / 6 * 2 * PI)); pts.push([cx + rr * cos(t), cy + rr * sin(t)]); }
    gp += pathOf(pts) + 'Z';
  }
  s += P(gp, ' stroke-width=".6"' + O(.35));
  function hand(ang, L, ring) {
    var a = (ang - 90) * D2R;
    return P('M' + n1(cx) + ' ' + n1(cy) + 'L' + n1(cx + cos(a) * L) + ' ' + n1(cy + sin(a) * L), ' stroke-width="1.3"') + C(cx + cos(a) * L * ring, cy + sin(a) * L * ring, r * .045, ' style="fill:var(--night)" stroke-width="1.1"');
  }
  s += hand(304, r * .46, .7) + hand(60, r * .68, .8) + C(cx, cy, r * .04, F(.9) + NOS);
  s += P('M' + n1(cx - 4) + ' ' + n1(ty) + 'V' + n1(ty - 6) + 'H' + n1(cx + 4) + 'V' + n1(ty), F(.14)) +
    P('M' + n1(cx - 6) + ' ' + n1(ty - 6) + 'H' + n1(cx + 6) + 'V' + n1(ty - 13) + 'H' + n1(cx - 6) + 'Z', F(.14)) +
    P('M' + n1(cx - 3) + ' ' + n1(ty - 6) + 'V' + n1(ty - 13) + 'M' + n1(cx) + ' ' + n1(ty - 6) + 'V' + n1(ty - 13) + 'M' + n1(cx + 3) + ' ' + n1(ty - 6) + 'V' + n1(ty - 13), O(.5)) +
    E(cx, ty - 20.5, 8.6, 7.4, ' stroke-width="1.6"');
  return s;
}

/* =====================================================================
   HERO ГОЛОВНОЇ: розмітка і сцени
   ===================================================================== */
function layout(hero) {
  var hb = hero.getBoundingClientRect();
  function rel(el) {
    if (!el) return null;
    var b = el.getBoundingClientRect();
    if (!b.width || !b.height) return null;
    return box(b.left - hb.left, b.top - hb.top, b.width, b.height);
  }
  function q(sel) { return rel(hero.querySelector(sel)); }
  var c = { W: hero.clientWidth, H: hero.clientHeight };
  c.mobile = c.W < 700;
  c.win = q('.window'); c.word = q('.word span'); c.motto = q('.motto span'); c.mottoRow = q('.motto');
  c.eye = q('#moodEye') || q('.hero-top .cap'); c.tally = q('#tally'); c.intro = q('.intro'); c.ctas = q('.ctas'); c.feat = q('.feat');
  c.hint = q('.window .hint');
  c.keep = [c.word, c.motto, c.eye, c.tally, c.intro, c.ctas, c.feat, c.win, c.hint].filter(Boolean);
  c.free = function (b, pad) {
    pad = pad == null ? 10 : pad;
    for (var i = 0; i < c.keep.length; i++) {
      var k = c.keep[i];
      if (b.x < k.r + pad && b.r > k.x - pad && b.y < k.b + pad && b.b > k.y - pad) return false;
    }
    return true;
  };
  var bottoms = [c.ctas, c.feat, c.intro, c.win].filter(Boolean).map(function (k) { return k.b; });
  c.textBottom = bottoms.length ? Math.max.apply(null, bottoms) : c.H * .8;
  c.groundH = Math.max(0, c.H - c.textBottom - 6);
  var top = c.mottoRow ? c.mottoRow.b + 14 : c.H * .3;
  c.wingL = c.wingR = null;
  if (c.win && !c.mobile) {
    var lb = Math.min(c.intro ? c.intro.y : c.H, c.ctas ? c.ctas.y : c.H) - 14, rb = (c.feat ? c.feat.y : c.H) - 14;
    c.wingL = box(4, top, Math.max(0, c.win.x - 28), Math.max(0, lb - top));
    c.wingR = box(c.win.r + 24, top, Math.max(0, c.W - c.win.r - 28), Math.max(0, rb - top));
  }
  if (c.word && c.eye) c.cornerL = box(6, c.eye.b + 6, Math.max(0, c.word.x - 18), Math.max(0, (c.mottoRow ? c.mottoRow.y : c.word.b) - c.eye.b - 8));
  if (c.word && c.tally) c.cornerR = box(c.word.r + 12, c.tally.b + 6, Math.max(0, c.W - c.word.r - 18), Math.max(0, (c.mottoRow ? c.mottoRow.y : c.word.b) - c.tally.b - 8));
  return c;
}
/* розкидати дрібні мотиви у вільній області */
function scatter(c, area, n, size, R, fn) {
  var s = '', tries = 0, put = 0;
  if (!area || area.w < size || area.h < size) return '';
  while (put < n && tries < n * 8) {
    tries++;
    var x = area.x + size / 2 + R() * (area.w - size), y = area.y + size / 2 + R() * (area.h - size);
    if (!c.free(box(x - size / 2, y - size / 2, size, size), 6)) continue;
    s += fn(x, y, put); put++;
  }
  return s;
}

/* дві сцени на два «крила»; коли крило одне (вужчий екран), туди йде головна сцена */
function wingsOf(c, minW, minH) {
  var l = c.wingL && c.wingL.w >= minW && c.wingL.h >= minH ? c.wingL : null, r = c.wingR && c.wingR.w >= minW && c.wingR.h >= minH ? c.wingR : null;
  return { both: !!(l && r), one: l || r, l: l, r: r };
}
var HERO = {
  castle: function (c, R) {
    var W = c.W, H = c.H, s = '', top = H - (c.mobile ? 20 : 30);
    /* земля: кам'яний карниз, порослий мохом, пасма моху */
    s += '<g class="ledge">' + stones(-6, W + 6, top, H + 2, R) + '</g>';
    var x = R() * 30;
    while (x < W) { var w = 70 + R() * 190; s += moss(x, Math.min(W + 4, x + w), top + 1.5, c.mobile ? 9 : 11 + R() * 8, R); x += w + 16 + R() * 80; }
    /* плющ уздовж лівого краю, павутина в правому верхньому куті */
    var len = H * (.34 + R() * .12), pts = [[6, -6]];
    for (var j = 1; j <= 5; j++) pts.push([6 + 8 * sin(j * 1.3) + j * 2, len * j / 5]);
    if (c.free(box(0, 0, 34, len), 4)) s += ivyVine(pts, R, { step: 10, size: .78 });
    var wr = c.mobile ? 56 : 104;
    if (c.free(box(W - wr * .8, 0, wr * .8, wr * .8), 2)) s += cobweb(W, 0, wr, 92, 178, R);
    /* полиця з мохом, свічками, книгами й флаконами; повний місяць із кажанами */
    function shelfV(b) {
      var k = Math.min(b.w * .82 / 300, b.h * .8 / 160, 1.45);
      if (k < .55) return '';
      var sw = 300 * k, sx = b.x + (b.w - sw) * .46, sy = b.y + Math.min(b.h * .5, b.h - 92 * k);
      return G(sx, sy, 0, k, shelf(0, 300, 0, R, { ivyLeft: true }));
    }
    function moonV(b) {
      var mr = Math.min(66, b.h * .25, b.w * .17);
      if (mr < 16) return '';
      var mx = b.x + b.w * .55, my = b.y + b.h * .46, o = fullMoon(mx, my, mr, R) + cloud(mx - mr * 2.3, my + mr * .45, mr * 3.1, R) + cloud(mx - mr * .4, my + mr * .95, mr * 2.8, R) + cloud(mx + mr * .5, my - mr * .2, mr * 1.9, R);
      o += batDark(mx - mr * .2, my - mr * .25, Math.min(1.05, mr / 60), R) + batDark(mx + mr * .45, my + mr * .2, Math.min(.62, mr / 100), R);
      [[-1.9, -.9, .95], [1.7, -1.1, .75], [2.5, .3, .55], [-2.7, .2, .5]].forEach(function (q) { var bx = mx + q[0] * mr; if (bx > b.x && bx < b.r) o += bat(bx, my + q[1] * mr, q[2], R); });
      return o;
    }
    var wg = wingsOf(c, 180, 100);
    if (wg.both) s += shelfV(wg.l) + moonV(wg.r);
    else if (wg.one) s += moonV(wg.one);
    if (c.cornerL) s += scatter(c, c.cornerL, c.mobile ? 1 : 2, 40, R, function (x, y) { return bat(x, y, c.mobile ? .55 : .7 + R() * .3, R); });
    if (!RM && c.word && c.eye && c.word.y - c.eye.b > 22) {
      var fy = (c.eye.b + c.word.y) / 2;
      s += '<g class="fly" style="--fy:' + n1(fy) + 'px;--fx1:' + (W + 60) + 'px;animation-delay:-' + n1(R() * 20) + 's">' + bat(0, 0, .6, R) + '</g>';
    }
    return s;
  },

  church: function (c, R) {
    var W = c.W, H = c.H, s = '', floor = H - (c.mobile ? 14 : 22);
    /* ребра склепіння й підлога */
    s += P('M-4 ' + H + 'C-4 ' + n1(H * .32) + ' ' + n1(W * .22) + ' ' + n1(H * .04) + ' ' + n1(W / 2) + ' -' + n1(H * .06) + 'C' + n1(W * .78) + ' ' + n1(H * .04) + ' ' + n1(W + 4) + ' ' + n1(H * .32) + ' ' + n1(W + 4) + ' ' + H, O(.09));
    s += P('M' + n1(W * .06) + ' ' + H + 'C' + n1(W * .06) + ' ' + n1(H * .4) + ' ' + n1(W * .26) + ' ' + n1(H * .14) + ' ' + n1(W / 2) + ' ' + n1(H * .06) + 'C' + n1(W * .74) + ' ' + n1(H * .14) + ' ' + n1(W * .94) + ' ' + n1(H * .4) + ' ' + n1(W * .94) + ' ' + H, O(.06));
    s += P('M0 ' + n1(floor) + 'H' + W + 'M0 ' + n1(floor + 7) + 'H' + W, O(.22));
    for (var i = 0; i < W / 70; i++) s += P('M' + n1(i * 70 + 35) + ' ' + n1(floor) + 'l' + n1((i * 70 + 35 - W / 2) * .06) + ' 7', O(.14));
    /* вітраж-троянда й пара стрілчастих вікон; від них падає кольорове світло */
    function roseV(b, left) {
      var r = Math.min(b.w * .5, b.h * .5) * .86;
      if (r < 36) return '';
      var cx = b.x + b.w * .5, cy = b.y + b.h * .5, o = '';
      if (c.win) {
        var near = left ? c.win.x - 6 : c.win.r + 6, dir = left ? -1 : 1;
        o += beam(cx, cy + r * .2, r * .55, near + dir * b.w * .42, near, floor, 'A', R) + beam(cx - dir * r * .3, cy + r * .4, r * .3, near + dir * b.w * .7, near + dir * b.w * .34, floor, 'R', R);
        o += pool(near + dir * b.w * .2, floor - 4, b.w * .26, 10, 'A', R) + pool(near + dir * b.w * .5, floor - 2, b.w * .18, 8, 'R', R) + pool(near + dir * b.w * .34, floor - 6, b.w * .13, 6, 'B', R);
      }
      return o + roseWindow(cx, cy, r, true);
    }
    function lancetV(b) {
      var lw = Math.min(46, b.w * .16, b.h * .26), lh = b.h * .82, ly = b.y + b.h * .09, lx = b.x + b.w * .5, o = '';
      if (lw < 16) return '';
      if (c.win) {
        o += beam(lx - lw * .7, ly + lh * .55, lw * .5, c.win.r + 6, c.win.r + b.w * .42, floor, 'B', R) + beam(lx + lw * .7, ly + lh * .55, lw * .5, c.win.r + b.w * .3, c.win.r + b.w * .66, floor, 'G', R);
        o += pool(c.win.r + b.w * .22, floor - 4, b.w * .24, 9, 'B', R) + pool(c.win.r + b.w * .5, floor - 3, b.w * .18, 7, 'G', R);
      }
      o += C(lx, ly + lh * .4, lh * .9, ' fill="url(#fgd-glowA)"' + NOS + O(.6));
      o += lancet(lx - lw * .72, ly + lw * .4, lw, lh - lw * .4, R, [K.sapphire, K.ruby, K.sapphire, K.amber]) + lancet(lx + lw * .72, ly + lw * .4, lw, lh - lw * .4, R, [K.ruby, K.sapphire, K.emerald, K.sapphire]);
      o += G(lx, ly - lw * .3, 0, 1, C(0, 0, lw * .42, ' fill="' + K.amber + '" fill-opacity=".45"' + NOS) + quatrefoil(0, 0, lw * .6, ' stroke-width="1.2"' + O(.75)));
      return o + P('M' + n1(lx - lw * 1.4) + ' ' + n1(ly + lh + 4) + 'H' + n1(lx + lw * 1.4), ' stroke-width="1.6"' + O(.6));
    }
    var wg = wingsOf(c, 150, 100);
    if (wg.both) s += roseV(wg.l, true) + lancetV(wg.r);
    else if (wg.one) s += roseV(wg.one, wg.one === wg.l);
    if (c.win && !c.mobile && c.groundH > 40) {
      var vh = Math.min(48, c.groundH - 12);
      [[c.win.x - 130, c.win.x - 14], [c.win.r + 14, c.win.r + 130]].forEach(function (q) {
        if (!c.free(box(q[0] - 6, floor - vh - 30, q[1] - q[0] + 12, vh + 30), 4)) return;
        s += votives(q[0], q[1], floor - 2, R, 3);
        for (var k = 0; k < 3; k++) s += smoke(q[0] + (q[1] - q[0]) * (.2 + k * .3), floor - vh - 8, 90 + R() * 70, R);
      });
    }
    return s;
  },

  sea: function (c, R) {
    var W = c.W, H = c.H, s = '', st = H - Math.min(56, Math.max(30, c.groundH)), base = H - 10;
    s += sand(-10, W + 10, st, H + 2, R, c.mobile ? 3 : 6);
    if (c.win && !c.mobile) {
      var lx = c.win.x, rx = c.win.r;
      [[lx - 22, 1], [lx - 48, .78], [rx + 22, 1], [rx + 50, .72]].forEach(function (q) {
        var h = Math.min(c.win.h * .7 * q[1], base - c.win.y - 20);
        if (c.free(box(q[0] - 16, base - h, 32, h), 2)) s += seaweed(q[0], base + 4, h, R);
      });
      var items = [
        function () { return oyster(lx - 100, base - 2, 1.5); },
        function () { return scallop(lx - 168, base - 4, -14, 1.45); },
        function () { return starfish(lx - 230, base - 8, 18, 1.35); },
        function () { return nautilus(rx + 104, base - 18, 160, 1.15); },
        function () { return starfish(rx + 178, base - 8, -8, 1.1); },
        function () { return scallop(rx + 240, base - 4, 12, 1.2); }
      ], spots = [[lx - 100, 40], [lx - 168, 40], [lx - 230, 30], [rx + 104, 40], [rx + 178, 30], [rx + 240, 34]];
      items.forEach(function (fn, k) { if (c.free(box(spots[k][0] - 24, base - spots[k][1], 48, spots[k][1]), 2)) s += fn(); });
      if (c.free(box(lx - 300, base - 60, 60, 60), 2)) s += coral(lx - 280, base, 18, -PI / 2 - .2, 3, R);
    } else {
      s += scallop(W * .18, base - 2, -12, 1.1) + starfish(W * .8, base - 6, 14, 1) + nautilus(W * .5, base - 10, 150, .8);
    }
    for (var i = 0; i < W / 60; i++) s += pebble(R() * W, base + R() * 8, 1.6 + R() * 2.4, R);
    [c.cornerL, c.cornerR].forEach(function (a) { s += scatter(c, a, 2, 26, R, function (x, y) { return gull(x, y, .8 + R() * .6); }); });
    /* наутилус на піщаному горбику з кораловою гілкою; морський коник у бульбашках */
    function nautV(b) {
      var gb = b.b - 8, dw = Math.min(b.w * .86, 400), dx = b.x + (b.w - dw) / 2, ns = Math.min(b.h * .5, b.w * .3) / 29, o = '';
      if (ns < 1.4) return '';
      o += dune(dx, dx + dw, gb, 22, R);
      o += coral(dx + dw * .82, gb - 4, Math.min(26, b.h * .14), -PI / 2 + .15, 3, R) + seaweed(dx + dw * .14, gb - 2, b.h * .55, R) + seaweed(dx + dw * .2, gb - 2, b.h * .38, R);
      o += nautilus(dx + dw * .48, gb - 14 - ns * 13, 200, ns);
      o += scallop(dx + dw * .7, gb - 8, 14, 1.3) + C(dx + dw * .3, gb - 6, 3.4, ' fill="url(#fgd-pearl)" stroke-opacity=".4"') + C(dx + dw * .335, gb - 4, 2.4, ' fill="url(#fgd-pearl)" stroke-opacity=".4"');
      return o + gull(b.x + b.w * .2, b.y + 30, 1.2) + gull(b.x + b.w * .28, b.y + 18, .9);
    }
    function horseV(b) {
      var hs = Math.min(b.h * .8, 230) / 78, hx = b.x + b.w * .38, hy = b.y + b.h * .48, o = '';
      if (hs < 1.1) return '';
      o += seahorse(hx, hy, hs);
      for (var q = 0; q < 7; q++) o += C(hx - 22 * hs + (R() - .5) * 10, hy - 30 * hs - q * 13, 1.4 + R() * 2.6, O(.5) + ' class="tw" style="animation-delay:-' + n1(R() * 3) + 's"');
      return o + starfish(b.x + b.w * .74, b.b - 34, 16, 2.2) + seaweed(b.x + b.w * .9, b.b, b.h * .5, R);
    }
    var wg = wingsOf(c, 180, 100);
    if (wg.both) s += nautV(wg.l) + horseV(wg.r);
    else if (wg.one) s += (wg.one.w > wg.one.h * 1.7 ? nautV : horseV)(wg.one);
    return s;
  },

  forest: function (c, R) {
    var W = c.W, H = c.H, s = '', gH = Math.min(150, Math.max(50, c.groundH + 40));
    s += P(treeline(W, H + 2, gH * .45, gH * .95, 26, R), F(.07) + NOS);
    s += P(treeline(W, H + 2, gH * .3, gH * .62, 34, R), ' style="fill:var(--night)"' + O(.95) + ' stroke-opacity=".35"');
    var gx = 0;
    while (gx < W) { var w = 40 + R() * 120; s += moss(gx, Math.min(W, gx + w), H, 7 + R() * 6, R, { spores: 2 }); gx += w + R() * 60; }
    if (c.win && !c.mobile) {
      var lx = c.win.x, rx = c.win.r, base = H - 2;
      [[lx - 18, -1, 1], [lx - 56, -1, .8], [rx + 18, 1, 1], [rx + 56, 1, .82]].forEach(function (q) {
        var h = Math.min(c.win.h * .55 * q[2], base - c.win.y - 40), b = box(q[0] - (q[1] < 0 ? h * .45 : 0), base - h, h * .45, h);
        if (!c.free(b, 2)) return;
        s += fern([[q[0], base], [q[0] + q[1] * h * .1, base - h * .45], [q[0] + q[1] * h * .3, base - h * .85], [q[0] + q[1] * h * .45, base - h * .92]], R, { len: 16 * q[2], step: 5.6 });
      });
      [[rx + 96, 1.4, -6, 1], [rx + 120, 1, 8, 0], [rx + 82, .8, 10, 0], [lx - 104, 1.2, 6, 1], [lx - 84, .85, -8, 0]].forEach(function (m) {
        if (c.free(box(m[0] - 16 * m[1], base - 30 * m[1], 32 * m[1], 30 * m[1]), 2)) s += mushroom(m[0], base, m[1], m[2], m[3]);
      });
    }
    /* ялинові лапи з крил, із них звисає лишайник; під лівою — повалений стовбур, під правою — павутина */
    [c.wingL, c.wingR].forEach(function (wg, k) {
      if (!wg || wg.h < 100 || wg.w < 120) return;
      var y0 = wg.y + Math.min(30, wg.h * .12), Lb = Math.min(wg.w * .84, 400), dir = k ? -1 : 1, x0 = k ? c.W + 6 : -6;
      var pts = [[x0, y0], [x0 + dir * Lb * .35, y0 + 14], [x0 + dir * Lb * .7, y0 + 30], [x0 + dir * Lb, y0 + 54]];
      s += bough(pts, R, { needle: 8, twig: 26, twigLen: 30 });
      along(pts, Lb * .3, Lb * .45).forEach(function (p) { if (c.free(box(p.x - 6, p.y, 12, 26), 2)) s += P('M' + n1(p.x) + ' ' + n1(p.y) + 'v6', '') + pinecone(p.x, p.y + 6, .95, 0); });
      along(pts, 46, 30).forEach(function (p, i) { if (i % 2 === 0 || R() < .3) s += hangMoss(p.x, p.y + 2, 24 + R() * 34, R, { spread: 8, n: 3 }); });
      if (!k && wg.h > 210 && wg.w > 260) {
        var lgW = Math.min(wg.w * .6, 300), lg0 = wg.x + (wg.w - lgW) * .5;
        s += fern([[lg0 + lgW * .2, wg.b - 6], [lg0 + lgW * .12, wg.b - 50], [lg0, wg.b - 86], [lg0 - 12, wg.b - 98]], R, { len: 20 }) + log(lg0, lg0 + lgW, wg.b - 4, 32, R);
      }
      if (k && wg.h > 210) {
        var wr = Math.min(64, wg.h * .24, wg.w * .18), anchor = along(pts, 4, 0).filter(function (p) { return Math.abs(p.x - (wg.x + wg.w * .46)) < 4; })[0];
        var wcx = wg.x + wg.w * .46, wcy = (anchor ? anchor.y : y0 + 30) + 26 + wr * 1.15;
        if (wcy + wr < wg.b) {
          s += P('M' + n1(wcx) + ' ' + n1(wcy - wr * .9) + 'L' + n1(wcx + 3) + ' ' + n1(anchor ? anchor.y : y0 + 30) + 'M' + n1(wcx - wr * .8) + ' ' + n1(wcy - wr * .5) + 'L' + n1(wcx - wr * 1.4) + ' ' + n1((anchor ? anchor.y : y0 + 30) + 8), ' stroke-width=".6"' + O(.5));
          s += orbWeb(wcx, wcy, wr, R);
        }
      }
    });
    if (c.cornerR && c.cornerR.w > 50 && c.cornerR.h > 50) {
      var mr = Math.min(18, c.cornerR.h * .22), mx = c.cornerR.x + c.cornerR.w * .55, my = c.cornerR.y + c.cornerR.h * .4;
      if (c.free(box(mx - mr, my - mr, mr * 2, mr * 2), 4)) s += moon(mx, my, mr);
    }
    [c.cornerL, c.cornerR].forEach(function (cr) { if (cr) s += stars(cr.x, cr.y, cr.r, cr.b, Math.round(cr.w * cr.h / 2200), R); });
    return s;
  },

  party: function (c, R) {
    var W = c.W, H = c.H, s = '', tight = c.eye && c.eye.y < 48, nSw = c.mobile ? 2 : 4, sag = tight ? 8 : 24;
    for (var i = 0; i < nSw; i++) s += lights(W * i / nSw, 2, W * (i + 1) / nSw, 2, sag, R, c.mobile ? 34 : 42, i * 3);
    /* диско-куля: висить зі стелі біля правого краю, а якщо там тісно — у правому крилі */
    function ball(bx, by, r, y0) {
      var spots = '';
      for (var k = 0; k < 26; k++) { var a = R() * 2 * PI, d = 60 + R() * Math.max(W, H) * .7; spots += C(bx + cos(a) * d, by + sin(a) * d * .7, 2 + R() * 5, ' fill="' + K.bulbs[k % 4] + '" fill-opacity="' + n1(.14 + R() * .22) + '"' + NOS); }
      return '<g class="spots" style="transform-origin:' + n1(bx) + 'px ' + n1(by) + 'px">' + spots + '</g>' + P('M' + n1(bx) + ' ' + n1(y0) + 'V' + n1(by - r), O(.6)) + disco(bx, by, r, R);
    }
    var room = c.word ? W - c.word.r : W * .2, r = Math.min(58, room / 2 - 18), discoDone = false;
    if (!c.mobile && r > 22) {
      var bx = W - r - 16, by = (c.wingR ? c.wingR.y : H * .35) + r * .9;
      if (c.free(box(bx - 2, 0, 4, by - r), 2) && c.free(box(bx - r, by - r, r * 2, r * 2), 4)) { s += ball(bx, by, r, 0); discoDone = true; }
    }
    if (!c.mobile) {
      [[14, K.gold], [34, K.pink]].forEach(function (q) {
        var len = H * (.26 + R() * .12);
        if (c.free(box(q[0] - 14, 0, 28, len), 2)) s += streamer(q[0], 6, len, R, q[1]);
      });
    }
    /* келихи, що дзенькають, із бризками; коктейль із вишнями (і диско-куля, якщо не повісили вище) */
    function coupesV(b) {
      var sc = Math.min(b.h / 105, b.w / 190, 2.6), cx = b.x + b.w * .5, gb = b.b - 10, o = '';
      if (sc < .7) return '';
      o += coupe(cx - 19 * sc, gb, sc, -13, R) + coupe(cx + 19 * sc, gb, sc, 13, R) + splash(cx, gb - 36 * sc, sc * .85, R);
      o += sparkle(cx - 46 * sc, gb - 62 * sc, 7, ' fill="#fff" fill-opacity=".85"' + NOS + ' class="tw"') + sparkle(cx + 50 * sc, gb - 52 * sc, 5, ' fill="#fff" fill-opacity=".85"' + NOS + ' class="tw"') + sparkle(cx + 8 * sc, gb - 74 * sc, 4, ' fill="#fff" fill-opacity=".85"' + NOS + ' class="tw"');
      return o + confettiBits(b.x + 10, b.y + 6, b.r - 10, Math.max(b.y + 20, gb - 60 * sc), 22, R);
    }
    function cocktailV(b) {
      var cs = Math.min(b.h / 100, 2.3), withBall = !discoDone && b.w > 330, o = '';
      if (cs < .8) return '';
      var cx = b.x + (withBall ? b.w * .28 : Math.min(b.w * .32, b.w - 40));
      o += cocktail(cx, b.b - 8, cs) + confettiBits(b.x + 10, b.y + 10, b.x + b.w * .6, Math.max(b.y + 20, b.b - 90 * cs), 14, R);
      if (withBall) { var br = Math.min(50, b.h * .22, b.w * .14); o += ball(b.x + b.w * .74, b.y + br + 34, br, b.y - 4); discoDone = true; }
      return o;
    }
    var wg = wingsOf(c, 180, 100);
    if (wg.both) s += coupesV(wg.l) + cocktailV(wg.r);
    else if (wg.one) s += coupesV(wg.one);
    var gy = H - 6;
    s += confettiBits(0, H - Math.min(40, c.groundH), W, H - 2, Math.round(W / 9), R);
    if (c.win && !c.mobile && c.groundH > 50) {
      var lx = c.win.x, rx = c.win.r, bs = Math.min(1.25, (c.groundH - 6) / 72);
      if (c.free(box(lx - 150, gy - 74 * bs, 130, 74 * bs), 2)) s += bottle(lx - 132, gy, bs, -16) + coupe(lx - 82, gy, bs, -8, R) + coupe(lx - 46, gy, bs, 8, R);
      var ts = bs * .78;
      if (c.free(box(rx + 20, gy - 106 * ts, 120 * ts, 106 * ts), 2)) {
        var tx = rx + 20 + 60 * ts;
        [[-34, 0], [0, 0], [34, 0], [-17, -36], [17, -36], [0, -72]].forEach(function (p) { s += coupe(tx + p[0] * ts, gy + p[1] * ts, ts, 0, R); });
      }
    }
    return s;
  },

  date: function (c, R) {
    var W = c.W, H = c.H, s = '', gy = H - 8;
    s += petals(0, H - Math.min(34, c.groundH), W, H - 2, Math.round(W / 14), R);
    if (!c.mobile) {
      [[10, 1], [W - 10, -1]].forEach(function (q) {
        var h = H * .62, pts = [[q[0], H + 4]];
        for (var j = 1; j <= 6; j++) pts.push([q[0] + q[1] * (8 + sin(j * 1.7) * 9), H - h * j / 6]);
        if (c.free(box(q[1] > 0 ? 0 : W - 44, H - h - 10, 44, h + 10), 2)) s += roseVine(pts, R, { size: 1.15, leaf: 15, blooms: [[.32, 1.3], [.58, 1.1], [.8, 1.35], [.97, .95, 'bud']] });
      });
    }
    /* букет троянд зі стрічкою; свічник на три свічки; у тісному крилі — одна троянда на довгому стеблі */
    function sprigV(b) {
      var k = Math.min(b.h / 90, b.w / 200, 1.6);
      if (k < .6) return '';
      var pts = [[b.x + b.w * .18, b.b - 12], [b.x + b.w * .4, b.b - b.h * .3], [b.x + b.w * .62, b.y + b.h * .45], [b.x + b.w * .78, b.y + b.h * .24]];
      return roseVine(pts, R, { size: k, leaf: 13, blooms: [[.99, 1.5], [.55, .95, 'bud']] }) + petals(b.x + b.w * .12, b.b - 20, b.x + b.w * .88, b.b - 2, 7, R);
    }
    function bouquetV(b) {
      var bs = Math.min(b.h / 160, b.w / 120, 2.1);
      if (bs < .8) return sprigV(b);
      return bouquet(b.x + b.w * .5, b.y + 34 * bs, bs, R) + petals(b.x + b.w * .2, b.b - 26, b.x + b.w * .8, b.b - 4, 9, R);
    }
    function candleV(b) {
      var ch = Math.min(b.h * .86, 260);
      if (ch < 110) return sprigV(b);
      return C(b.x + b.w * .5, b.b - ch * .7, ch * .7, ' fill="url(#fgd-glow)"' + NOS + O(.35)) + candelabrum(b.x + b.w * .5, b.b - 6, ch, R) + petals(b.x + b.w * .2, b.b - 14, b.x + b.w * .8, b.b - 2, 7, R);
    }
    var wg = wingsOf(c, 160, 80);
    if (wg.both) s += bouquetV(wg.l) + candleV(wg.r);
    else if (wg.one) s += candleV(wg.one);
    if (c.win && !c.mobile && c.groundH > 40) {
      var sc = Math.min(1.3, (c.groundH - 4) / 46), lx = c.win.x, rx = c.win.r;
      if (c.free(box(lx - 170, gy - 40 * sc, 110, 40 * sc), 2)) s += envelope(lx - 116, gy, sc, -8) + rose(lx - 88, gy - 26 * sc, sc * .9, 30) + P('M' + n1(lx - 82) + ' ' + n1(gy - 22 * sc) + 'L' + n1(lx - 150) + ' ' + n1(gy - 4), ' stroke-width="1.2"' + O(.6));
      var ws = Math.min(1.1, (c.groundH - 4) / 54);
      if (c.free(box(rx + 54, gy - 54 * ws, 70, 54 * ws), 2)) s += wineGlass(rx + 76, gy, ws, -5) + wineGlass(rx + 104, gy, ws, 6);
    }
    return s;
  },

  work: function (c, R) {
    var W = c.W, H = c.H, s = '', ins = c.mobile ? 8 : 22;
    s += P('M' + ins + ' ' + ins + 'H' + (W - ins) + 'V' + (H - ins) + 'H' + ins + 'Z', O(.35)) + P('M' + (ins + 5) + ' ' + (ins + 5) + 'H' + (W - ins - 5) + 'V' + (H - ins - 5) + 'H' + (ins + 5) + 'Z', O(.22));
    [[ins, ins, 0], [W - ins, ins, 90], [W - ins, H - ins, 180], [ins, H - ins, 270]].forEach(function (q) {
      s += G(q[0], q[1], q[2], 1, P('M0 0L14 14M5 0Q12 2 12 9M0 5Q2 12 9 12', O(.5)) + C(14, 14, 2.2, O(.6)));
    });
    if (c.win) {
      var cx = c.win.x + c.win.w / 2, cy = c.win.y + c.win.h * .45;
      var gapL = c.intro ? c.win.x - c.intro.r : 60, gapR = c.feat ? c.feat.x - c.win.r : 60;
      var R0 = c.mobile ? c.win.w * .55 : c.win.w / 2 + Math.max(20, Math.min(gapL, gapR) - 14);
      s += '<g class="guil">' + guilloche(cx, cy, R0 * .92) + '</g>';
      if (!c.mobile && c.groundH > 40) {
        var gy = H - ins - 10, ww = c.win.w * .36;
        if (c.hint) {
          var hy = c.hint.y + c.hint.h / 2 + 2, ll = Math.min(120, c.hint.x - c.win.x + 60);
          s += laurel([[c.hint.x - 10, hy], [c.hint.x - 10 - ll * .5, hy - 4], [c.hint.x - 10 - ll, hy - 18]], R, { size: .9 }) +
            laurel([[c.hint.r + 10, hy], [c.hint.r + 10 + ll * .5, hy - 4], [c.hint.r + 10 + ll, hy - 18]], R, { size: .9 });
        } else {
          s += laurel([[cx - 4, gy], [cx - ww * .45, gy - 6], [cx - ww * .85, gy - 24], [cx - ww, gy - 46]], R, { size: 1.05 }) +
            laurel([[cx + 4, gy], [cx + ww * .45, gy - 6], [cx + ww * .85, gy - 24], [cx + ww, gy - 46]], R, { size: 1.05 });
        }
        var lx = c.win.x, rx = c.win.r, sc = Math.min(1.2, (c.groundH - 6) / 60);
        if (c.free(box(lx - 150, gy - 74 * sc, 110, 74 * sc), 2)) s += inkwell(lx - 96, gy, sc) + quill(lx - 92, gy - 22 * sc, sc * .8, 18);
        if (c.free(box(rx + 40, gy - 64 * sc, 90, 64 * sc), 2)) s += seal(rx + 88, gy - 28 * sc, 26 * sc) + P('M' + n1(rx + 76) + ' ' + n1(gy - 6) + 'l-10 10M' + n1(rx + 100) + ' ' + n1(gy - 6) + 'l10 10', ' stroke="' + K.wax + '" stroke-width="2.2"');
      }
    }
    /* лавровий вінок із монограмою F; кишеньковий годинник на ланцюжку */
    function wreathV(b) {
      var wr = Math.min(b.h * .3, b.w * .2, 82);
      return wr < 28 ? '' : wreath(b.x + b.w * .5, b.y + b.h * .46, wr, R, 'F');
    }
    function watchV(b) {
      var r = Math.min(b.h * .3, b.w * .2, 78), wx = b.x + b.w * .56, wy = b.y + b.h * .55;
      if (r < 28) return '';
      return watch(wx, wy, r, R, [[wx - r * .7, wy - r * 1.32], [wx - r * 1.3, wy - r * .55], [wx - r * 1.45, wy + r * .45], [wx - r * 1.15, wy + r * 1.02]]);
    }
    var wg = wingsOf(c, 160, 100);
    if (wg.both) s += wreathV(wg.l) + watchV(wg.r);
    else if (wg.one) s += wreathV(wg.one);
    return s;
  }
};

/* =====================================================================
   ВІКНА-АРКИ: прикраса рами (одиниці viewBox 100 × 124)
   ===================================================================== */
var ARCH = cubic([0, 43], [0, 22], [22, 6], [50, 0], 14).concat(cubic([50, 0], [78, 6], [100, 22], [100, 43], 14).slice(1));
function archOut(off) {
  var res = [];
  for (var i = 0; i < ARCH.length; i++) {
    var p = ARCH[i], q = ARCH[Math.min(ARCH.length - 1, i + 1)], o = ARCH[Math.max(0, i - 1)], a = Math.atan2(q[1] - o[1], q[0] - o[0]);
    res.push([p[0] + sin(a) * off, p[1] - cos(a) * off]);
  }
  return res;
}
function archPart(off, t0, t1) { var a = archOut(off), n = a.length - 1; return a.slice(Math.floor(n * t0), Math.ceil(n * t1) + 1); }
var WIN = {
  castle: function (R) {
    var s = '';
    s += ivyVine([[-1.6, 127], [-2.8, 108], [-1.2, 88], [-2.6, 66], [-1.4, 46]].concat(archPart(1.2, .02, .62)), R, { step: 6.2, size: .4 });
    s += ivyVine([[83, 11], [92, 22], [99.5, 36], [101.6, 50], [101, 64], [101.8, 74]], R, { step: 6, size: .34 });
    s += moss(-10, 14, 124.6, 6, R, { spores: 3, scale: .5 }) + moss(86, 110, 124.6, 5, R, { spores: 2, scale: .5 });
    var ap = along(archOut(.5), 1, 0);
    [.17, .5, .83].forEach(function (t, i) {
      var q = ap[Math.floor(ap.length * t)];
      if (q) s += G(q.x, q.y, q.a / D2R, 1, moss(-8 + i, 8 - i, .4, 3.6, R, { spores: 2, scale: .42 }));
    });
    s += hangMoss(-1.6, 44.5, 16, R, { spread: 2.4, n: 3, size: .38 }) + hangMoss(101.6, 44.5, 12, R, { spread: 2.4, n: 2, size: .38 });
    return s;
  },
  church: function (R) {
    var s = P('M3.2 124V44C3.2 25.4 24 10 50 3.6C76 10 96.8 25.4 96.8 44V124', ' stroke-dasharray="1.4 1.8"' + O(.45));
    along(ARCH, 7, 5).forEach(function (p, i, arr) {
      if (i === arr.length - 1 || Math.abs(p.x - 50) < 4) return;
      var nx = sin(p.a), ny = -cos(p.a);
      s += crocket(p.x + nx * 1.1, p.y + ny * 1.1, p.a, nx, ny);
    });
    s += P('M50 0V-15M45.8-10.4H54.2', ' stroke-width="1.5"') + C(50, -15.6, .9, F(.6)) +
      P('M50-1.8C47.4-2.6 46.2-5.2 47.2-7.4C48.6-6.4 49.6-6 50-4.4C50.4-6 51.4-6.4 52.8-7.4C53.8-5.2 52.6-2.6 50-1.8Z', F(.3));
    s += pinnacle(-1, 44, 22) + pinnacle(101, 44, 22);
    return s;
  },
  sea: function (R) {
    var s = '';
    along(archOut(2.4), 2.7, 1).forEach(function (p) { s += C(p.x, p.y, 1.05, ' fill="url(#fgd-pearl)" stroke-opacity=".3"'); });
    s += scallop(50, 2.6, 0, .66);
    s += starfish(-3.4, 119, 16, .5) + scallop(103.4, 123.6, 24, .36) + C(99, 124.4, 1.3, ' fill="url(#fgd-pearl)" stroke-opacity=".4"') + C(96.6, 125, 1, ' fill="url(#fgd-pearl)" stroke-opacity=".4"');
    s += '<g class="out">' + seaweed(-4, 126, 30, R) + '</g>';
    return s;
  },
  forest: function (R) {
    var s = '';
    s += bough(archPart(1.4, .04, .5), R, { needle: 3.2, twig: 9, twigLen: 8, op: .7 }) + bough(archPart(1.4, .52, .94), R, { needle: 3, twig: 10, twigLen: 7, op: .7 });
    s += P('M86 13.4v4', '') + pinecone(86, 17.2, .32, 0) + P('M14 16v3', '') + pinecone(14, 19, .26, 0);
    s += owl(50, 1.2, .62);
    s += moss(-9, 13, 124.6, 5, R, { spores: 2, scale: .45 }) + moss(87, 109, 124.6, 5, R, { spores: 2, scale: .45 });
    s += '<g class="out">' + fern([[-2, 125], [-6, 112], [-11, 101], [-14, 96]], R, { len: 7, step: 2.8 }) + mushroom(106, 124.6, .32, 6, 1) + mushroom(102.5, 124.6, .22, -8, 0) + '</g>';
    return s;
  },
  party: function (R) {
    var s = '', anchors = [];
    along(archOut(2.2).concat([[102.2, 60]]).reverse().concat([[-2.2, 60]]).reverse(), 15.5, 0).forEach(function (p) { anchors.push([p.x, p.y]); });
    for (var i = 0; i < anchors.length - 1; i++) {
      var a = anchors[i], b = anchors[i + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 3.4];
      s += P('M' + n1(a[0]) + ' ' + n1(a[1]) + 'Q' + n1(m[0]) + ' ' + n1(m[1] + 2) + ' ' + n1(b[0]) + ' ' + n1(b[1]), O(.55));
      s += G(m[0], m[1] + 1, 0, .34, bulb(0, 0, i, R, 0));
      s += C(a[0], a[1], .6, F(.7) + NOS);
    }
    s += G(50, -2, 0, .5, P('M0 0C-6-6-12-4-12 0C-12 4-6 6 0 0C6 6 12 4 12 0C12-4 6-6 0 0Z', ' fill="' + K.pink + '" fill-opacity=".55"') + P('M0 0L-6 12M0 0L5 13', ' stroke="' + K.pink + '" stroke-width="1.6"') + C(0, 0, 2, ' fill="' + K.gold + '"' + NOS));
    s += confettiBits(-8, 112, 8, 126, 6, R) + confettiBits(92, 114, 108, 126, 6, R);
    return s;
  },
  date: function (R) {
    var s = '';
    s += roseVine(archPart(1.6, .08, .92), R, { size: .34, leaf: 15, blooms: [[.5, 1.5], [.22, 1.05], [.78, 1.15], [.02, .9, 'bud'], [.98, .9, 'bud']] });
    s += roseVine([[-1.4, 44], [-3, 60], [-1.6, 76], [-3.2, 92]], R, { size: .3, leaf: 16, blooms: [[.7, .95, 'bud']] });
    s += petals(-6, 118, 108, 127, 10, R);
    return s;
  },
  work: function (R) {
    var s = '', out = archOut(3.6), out2 = archOut(5.6);
    s += P(pathOf(out), O(.7)) + P(pathOf(out2), O(.45));
    s += P('M45.6-8.4H54.4L52.9 3.4H47.1Z', F(.1)) + P('M48.2-5.6H51.8M48.6-2.8H51.4', O(.5));
    [[-1, -1], [101, 1]].forEach(function (q) {
      var x0 = q[0], d = q[1], x1 = x0 + d * 8.6;
      var lo = Math.min(x0, x1), hi = Math.max(x0, x1), w = hi - lo;
      s += '<g class="out">' + P('M' + n1(lo - 1) + ' 124V119H' + n1(hi + 1) + 'V124ZM' + n1(lo - .4) + ' 119V117H' + n1(hi + .4) + 'V119', F(.08)) +
        P('M' + n1(lo + .6) + ' 117V47H' + n1(hi - .6) + 'V117Z', F(.04)) +
        P('M' + n1(lo + w * .3) + ' 115V49M' + n1(lo + w * .5) + ' 115V49M' + n1(lo + w * .7) + ' 115V49', O(.45)) +
        P('M' + n1(lo - 1.2) + ' 43H' + n1(hi + 1.2) + 'V45H' + n1(lo - 1.2) + 'Z', F(.1)) + P('M' + n1(lo) + ' 45Q' + n1(lo + w / 2) + ' 48.6 ' + n1(hi) + ' 45', '') +
        C(lo + .6, 46.6, 1.3, '') + C(hi - .6, 46.6, 1.3, '') + '</g>';
    });
    return s;
  }
};
function decorateWindow(win) {
  if (!WIN[mood] || win.querySelector('.wdeco')) return;
  var R = rng(1234 + mood.length * 17);
  var holder = document.createElement('div');
  holder.innerHTML = '<svg class="wdeco" viewBox="0 0 100 124" preserveAspectRatio="none" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">' + WIN[mood](R) + '</svg>';
  win.appendChild(holder.firstChild);
}

/* =====================================================================
   ОРНАМЕНТ ЗАГОЛОВКІВ (#orn, 180 × 24)
   ===================================================================== */
var ORN = {
  castle: function () {
    var crenL = 'M0 13H14V9.6H20V13H32V9.6H38V13H50V9.6H56V13H70', crenR = 'M110 13H124V9.6H130V13H142V9.6H148V13H160V9.6H166V13H180';
    return P(crenL, '') + P(crenR, '') + G(90, 12.6, 0, .95, P(FLEUR, ' fill="currentColor" stroke="none"')) + C(76, 13, 1.3, ' fill="currentColor" stroke="none"') + C(104, 13, 1.3, ' fill="currentColor" stroke="none"');
  },
  church: function () {
    return P('M0 12H72M108 12H180', '') + quatrefoil(90, 12, 18, '') + P('M90 6V18M84 12H96', ' stroke-width="1.4"') +
      C(74.5, 12, 1.6, '') + C(105.5, 12, 1.6, '') + P('M4 12l3-3 3 3-3 3ZM170 12l3-3 3 3-3 3Z', ' fill="currentColor" stroke="none"');
  },
  sea: function () {
    var w = '';
    for (var x = 0; x < 70; x += 10) w += (x ? 'T' : 'M0 12Q5 8 10 12') + (x ? n1(x + 10) + ' 12' : '');
    var w2 = 'M110 12Q115 8 120 12T130 12T140 12T150 12T160 12T170 12T180 12';
    return P(w, '') + P(w2, '') + scallop(90, 19, 0, .78) + C(78, 13, 1.3, ' fill="currentColor" stroke="none"') + C(102, 13, 1.3, ' fill="currentColor" stroke="none"');
  },
  forest: function () {
    var R = rng(5);
    return bough([[82, 12], [56, 12.6], [28, 12.4], [2, 12]], R, { needle: 3.6, twig: 0, op: .9 }) + bough([[98, 12], [124, 12.6], [152, 12.4], [178, 12]], R, { needle: 3.6, twig: 0, op: .9 }) + pinecone(90, 3, .55, 0);
  },
  party: function () {
    var d = '';
    for (var x = 2; x < 72; x += 6) d += C(x, 12, x % 12 ? .8 : 1.3, ' fill="currentColor" stroke="none"');
    for (x = 108; x < 180; x += 6) d += C(x, 12, x % 12 ? .8 : 1.3, ' fill="currentColor" stroke="none"');
    return d + sparkle(90, 12, 10, ' fill="currentColor" stroke="none"') + sparkle(79, 6, 3, ' fill="currentColor" stroke="none"') + sparkle(101, 18, 3, ' fill="currentColor" stroke="none"');
  },
  date: function () {
    return P('M0 12H70M110 12H180', '') + P(serrLeaf(80, 13, PI * .92, 11, 3.2), ' fill="currentColor" fill-opacity=".35"') + P(serrLeaf(100, 13, PI * .08, 11, 3.2), ' fill="currentColor" fill-opacity=".35"') +
      G(90, 12, 0, .82, P(ROSE_OUT, ' fill="currentColor" fill-opacity=".25"') + P(ROSE_IN, '') + P(ROSE_CUP, ' fill="currentColor" fill-opacity=".3"') + P(ROSE_SW, ''));
  },
  work: function () {
    var R = rng(9);
    return P('M0 10.4H66M0 13.6H66M114 10.4H180M114 13.6H180', '') + laurel([[88, 20], [80, 15], [76, 6]], R, { size: .55, step: 5 }) + laurel([[92, 20], [100, 15], [104, 6]], R, { size: .55, step: 5 }) + P('M90 7l3 5-3 5-3-5Z', ' fill="currentColor" stroke="none"');
  }
};

/* =====================================================================
   БІЧНІ ПРИКРАСИ ЗАГОЛОВКІВ (240 × 160, справа — дзеркально)
   ===================================================================== */
var SIDE = {
  castle: [
    function (R) {
      var s = stones(0, 210, 6, 20, R) + moss(10, 120, 7, 9, R, { spores: 6 }) + moss(140, 200, 7, 6, R, { spores: 3 });
      [[34, 120], [82, 92], [132, 138], [176, 70]].forEach(function (q) {
        var pts = [[q[0], 18]];
        for (var j = 1; j <= 4; j++) pts.push([q[0] + sin(j * 1.3 + q[0]) * 7, 18 + q[1] * j / 4]);
        s += ivyVine(pts, R, { step: 10, size: .7 });
      });
      return s;
    },
    function (R) { return G(16, 92, 0, .7, shelf(0, 300, 0, R, { ivyLeft: true })); },
    function (R) {
      return fullMoon(132, 74, 40, R) + cloud(52, 96, 130, R) + cloud(118, 116, 110, R) + batDark(124, 64, .9, R) +
        bat(52, 40, .8, R) + bat(208, 50, .6, R) + bat(186, 128, .5, R);
    }
  ],
  church: [
    function (R) {
      return C(120, 80, 110, ' fill="url(#fgd-glowA)"' + NOS + O(.6)) + lancet(92, 34, 40, 118, R, [K.sapphire, K.ruby, K.amber, K.sapphire]) + lancet(148, 34, 40, 118, R, [K.ruby, K.sapphire, K.emerald, K.ruby]) +
        G(120, 18, 0, 1, C(0, 0, 9, ' fill="' + K.amber + '" fill-opacity=".45"' + NOS) + quatrefoil(0, 0, 13, ' stroke-width="1.2"' + O(.75))) + P('M60 154H180', ' stroke-width="1.4"' + O(.6));
    },
    function (R) {
      var s = votives(40, 200, 150, R, 4);
      for (var k = 0; k < 4; k++) s += smoke(60 + k * 40, 96, 70 + R() * 40, R);
      return s;
    },
    function (R) { return roseWindow(120, 80, 64, true); }
  ],
  sea: [
    function (R) { return dune(10, 230, 156, 20, R) + seaweed(60, 150, 110, R) + seaweed(84, 152, 80, R) + scallop(140, 146, -10, 1.6) + C(180, 146, 4, ' fill="url(#fgd-pearl)" stroke-opacity=".4"') + C(190, 149, 3, ' fill="url(#fgd-pearl)" stroke-opacity=".4"') + C(172, 150, 2.4, ' fill="url(#fgd-pearl)" stroke-opacity=".4"'); },
    function (R) { return dune(10, 230, 158, 18, R) + nautilus(110, 118, 160, 2.1) + starfish(184, 138, 14, 1.5) + coral(44, 150, 24, -PI / 2 - .25, 3, R); },
    function (R) {
      var s = seahorse(104, 80, 1.75) + seaweed(176, 160, 110, R) + seaweed(194, 160, 76, R);
      for (var b = 0; b < 6; b++) s += C(66 + (R() - .5) * 8, 40 - b * 9, 1.2 + R() * 2.2, O(.5) + ' class="tw" style="animation-delay:-' + n1(R() * 3) + 's"');
      return s;
    }
  ],
  forest: [
    function (R) {
      return moss(0, 240, 156, 10, R, { spores: 8 }) + fern([[70, 156], [62, 110], [48, 70], [34, 50]], R, { len: 26 }) + fern([[96, 156], [104, 118], [124, 86], [140, 74]], R, { len: 20 }) +
        mushroom(170, 156, 1.6, -6, 1) + mushroom(196, 156, 1.1, 8, 0) + mushroom(150, 156, .8, 4, 0);
    },
    function (R) {
      var pts = [[-4, 30], [70, 44], [140, 66], [220, 100]], s = bough(pts, R, { needle: 9, twig: 26, twigLen: 34 }) + P('M96 52v14M168 76v12', '') + pinecone(96, 66, 1.3, 0) + pinecone(168, 88, 1.1, 0);
      along(pts, 40, 24).forEach(function (p) { s += hangMoss(p.x, p.y + 2, 26 + R() * 26, R, { spread: 8, n: 3 }); });
      return s;
    },
    function (R) { return fern([[56, 150], [48, 110], [36, 80], [26, 70]], R, { len: 22 }) + log(40, 206, 152, 34, R); }
  ],
  party: [
    function (R) {
      var s = '';
      for (var k = 0; k < 14; k++) { var a = (-160 + k * 24) * D2R; s += P('M' + n1(120 + cos(a) * 26) + ' ' + n1(86 + sin(a) * 26) + 'L' + n1(120 + cos(a) * (44 + R() * 16)) + ' ' + n1(86 + sin(a) * (44 + R() * 16)), ' stroke="' + K.confetti[k % 5] + '" stroke-width="1.4"' + O(.8)); }
      return s + confettiBits(40, 30, 210, 150, 30, R) + sparkle(120, 86, 12, ' fill="#fff" fill-opacity=".8"' + NOS);
    },
    function (R) { return coupe(98, 150, 2.1, -10, R) + coupe(150, 150, 2.1, 10, R) + splash(124, 74, 1.1, R) + sparkle(70, 58, 6, ' fill="#fff"' + NOS + ' class="tw"') + confettiBits(30, 30, 220, 130, 16, R); },
    function (R) { return P('M120 0V40', O(.6)) + disco(120, 82, 42, R) + sparkle(56, 120, 6, ' fill="#fff"' + NOS + ' class="tw"') + sparkle(190, 40, 5, ' fill="#fff"' + NOS + ' class="tw"') + confettiBits(20, 120, 220, 158, 18, R); },
    function (R) { return cocktail(118, 156, 1.75) + confettiBits(30, 20, 220, 150, 20, R) + sparkle(176, 60, 6, ' fill="#fff"' + NOS + ' class="tw"'); }
  ],
  date: [
    function (R) { return roseVine([[20, 154], [60, 120], [110, 92], [170, 70], [222, 56]], R, { size: 1.5, leaf: 14, blooms: [[.42, 1.6], [.75, 1.4], [.99, 1.05, 'bud']] }); },
    function (R) { return bouquet(122, 30, .92, R); },
    function (R) { return C(120, 80, 90, ' fill="url(#fgd-glow)"' + NOS + O(.4)) + candelabrum(120, 156, 148, R) + petals(40, 140, 200, 158, 10, R); },
    function (R) { return C(80, 60, 70, ' fill="url(#fgd-glow)"' + NOS + O(.6)) + C(150, 72, 60, ' fill="url(#fgd-glow)"' + NOS + O(.5)) + taper(80, 154, 120, R) + taper(150, 154, 96, R) + petals(30, 138, 230, 158, 18, R) + rosebud(196, 150, 1.4, 70); }
  ],
  work: [
    function (R) { return laurel([[20, 150], [70, 140], [130, 108], [170, 60], [186, 20]], R, { size: 1.5, step: 7 }); },
    function (R) { return inkwell(90, 154, 2) + quill(98, 112, 1.5, 20) + seal(178, 112, 30); },
    { nm: true, fn: function (R) { return wreath(120, 70, 50, R, 'F'); } },
    { nm: true, fn: function (R) { var r = 48, x = 140, y = 88; return watch(x, y, r, R, [[x - r * .7, y - r * 1.32], [x - r * 1.3, y - r * .55], [x - r * 1.45, y + r * .45], [x - r * 1.15, y + r * 1.02]]); } }
  ]
};

/* =====================================================================
   ФУТЕР: смуга-пейзаж (ширина W × 170)
   ===================================================================== */
var FOOT = {
  castle: function (W, H, R) {
    return moon(W * .78, 46, 16) + castleSkyline(W, H, R) + bat(W * .7, 30, .8, R) + bat(W * .74, 54, .6, R) + bat(W * .22, 40, .7, R);
  },
  church: function (W, H, R) {
    var s = '', step = 64, n = Math.ceil(W / step) + 1, cx = W / 2;
    for (var i = 0; i < n; i++) {
      var x = i * step - (n * step - W) / 2;
      if (Math.abs(x + step / 2 - cx) < 120) continue;
      var w = step - 14, top = H - 120, l = x + 7, r = l + w, mid = l + w / 2;
      s += P('M' + n1(l) + ' ' + H + 'V' + n1(top + w * .7) + 'C' + n1(l) + ' ' + n1(top + w * .2) + ' ' + n1(mid - w * .2) + ' ' + n1(top + 4) + ' ' + n1(mid) + ' ' + n1(top) + 'C' + n1(mid + w * .2) + ' ' + n1(top + 4) + ' ' + n1(r) + ' ' + n1(top + w * .2) + ' ' + n1(r) + ' ' + n1(top + w * .7) + 'V' + H, O(.4)) +
        P('M' + n1(mid) + ' ' + n1(top + 18) + 'V' + H, O(.25)) + C(mid, top + 26, 6, O(.35));
    }
    return s + roseWindow(cx, H - 82, 72, true) + P('M0 ' + (H - 1) + 'H' + W, O(.5));
  },
  sea: function (W, H, R) {
    var s = '';
    [[H - 100, 10, .3], [H - 78, 8, .45], [H - 58, 6, .6]].forEach(function (q, k) {
      var pts = [];
      for (var x = -20; x <= W + 20; x += 20) pts.push([x, q[0] + sin(x * .02 + k * 1.7) * q[1]]);
      s += P(smooth(pts), O(q[2])) + P(smooth(pts.map(function (p) { return [p[0] + 6, p[1] + 6]; })), ' stroke-dasharray="2 6"' + O(q[2] * .7));
    });
    s += sand(-10, W + 10, H - 36, H + 2, R, 5);
    var xs = [.12, .3, .5, .66, .84];
    s += scallop(W * xs[0], H - 12, -10, 1.2) + starfish(W * xs[1], H - 16, 12, 1.1) + oyster(W * xs[2], H - 6, 1.1) + nautilus(W * xs[3], H - 20, 150, .9) + scallop(W * xs[4], H - 10, 14, 1) + gull(W * .2, 30, 1.2) + gull(W * .26, 22, .9) + gull(W * .74, 34, 1);
    return s;
  },
  forest: function (W, H, R) {
    return moon(W * .8, 44, 15) + stars(0, 6, W, 70, Math.round(W / 40), R) +
      P(treeline(W, H + 2, 70, 140, 30, R), F(.08) + NOS) + P(treeline(W, H + 2, 40, 96, 38, R), ' style="fill:var(--night)" stroke-opacity=".4"') + moss(0, W, H, 6, R, { spores: Math.round(W / 40) });
  },
  party: function (W, H, R) {
    var s = '', n = Math.max(2, Math.round(W / 360));
    for (var i = 0; i < n; i++) s += lights(W * i / n, 30, W * (i + 1) / n, 30, 46, R, 40, i * 5);
    return s + confettiBits(0, H - 40, W, H - 2, Math.round(W / 6), R);
  },
  date: function (W, H, R) {
    var s = '', n = Math.max(3, Math.round(W / 260));
    for (var i = 0; i < n; i++) {
      var x0 = W * i / n, x1 = W * (i + 1) / n, pts = [];
      for (var k = 0; k <= 8; k++) { var t = k / 8; pts.push([x0 + (x1 - x0) * t, 40 + 60 * 4 * t * (1 - t)]); }
      s += roseVine(pts, R, { size: 1, leaf: 18, blooms: [[.5, 1.3], [.2, .9, 'bud'], [.8, .9, 'bud']] }) + rose(x0, 40, 1.1, R() * 360);
    }
    return s + lace(0, W, H - 22, R) + petals(0, H - 18, W, H - 2, Math.round(W / 30), R);
  },
  work: function (W, H, R) {
    var s = '', step = 86, n = Math.ceil(W / step) + 1, top = H - 120;
    s += P('M0 ' + n1(top - 14) + 'H' + W + 'M0 ' + n1(top - 8) + 'H' + W + 'M0 ' + n1(top) + 'H' + W, O(.45));
    for (var x = 0; x < W; x += 22) s += P('M' + n1(x + 4) + ' ' + n1(top - 8) + 'v8', O(.3));
    for (var i = 0; i < n; i++) s += column(i * step - (n * step - W) / 2 + step / 2, H - 14, 106, 22);
    s += P('M0 ' + (H - 14) + 'H' + W + 'M0 ' + (H - 7) + 'H' + W, O(.5));
    var pts = [];
    for (var xx = 0; xx <= W; xx += 4) pts.push([xx, H - 3.5 + sin(xx * .25) * 2.6]);
    return s + P(pathOf(pts), O(.4)) + P(pathOf(pts.map(function (p) { return [p[0], 2 * (H - 3.5) - p[1]]; })), O(.4));
  }
};

/* =====================================================================
   CSS-МАСКИ: герб на картках, знак у біжучому рядку, кути статей
   ===================================================================== */
var SOLID = ' fill="#000" stroke="none"';
var CREST = {
  castle: function () { return G(24, 15.2, 0, 1.25, P(FLEUR, SOLID)); },
  church: function () {
    return P('M22.7 3.4H25.3V9.2H31V11.8H25.3V26.6H22.7V11.8H17V9.2H22.7Z', SOLID) +
      C(24, 2.6, 2.3, SOLID) + C(16.2, 10.5, 2.3, SOLID) + C(31.8, 10.5, 2.3, SOLID) +
      P('M8 14H14M34 14H40', ' stroke-width="1"') + C(5.6, 14, 1.2, SOLID) + C(42.4, 14, 1.2, SOLID);
  },
  sea: function () { return scallop(24, 22.4, 0, 1.02) + C(8, 22, 1.7, SOLID) + C(40, 22, 1.7, SOLID); },
  forest: function () {
    return P('M24 1L17.6 9.4H21L15.4 16.2H19.6L13 23.6H35L28.4 16.2H32.6L27 9.4H30.4Z', SOLID) + P('M22.8 23.6H25.2V27.4H22.8Z', SOLID) +
      G(8.4, 18, -20, .46, pinecone(0, 0, 1, 0)) + G(39.6, 18, 20, .46, pinecone(0, 0, 1, 0));
  },
  party: function () { return sparkle(24, 14, 12, SOLID) + sparkle(10, 7, 3.4, SOLID) + sparkle(38.6, 21, 3.8, SOLID) + C(36, 6, 1.2, SOLID) + C(12, 22, 1, SOLID); },
  date: function () { return G(24, 14, 0, 1.12, roseInner('#000', '#000')) + P(serrLeaf(11.4, 18, PI * .84, 9, 2.6), SOLID) + P(serrLeaf(36.6, 18, PI * .16, 9, 2.6), SOLID); },
  work: function () {
    var R = rng(3), s = '';
    [[100, 250], [80, -70]].forEach(function (q) {
      var pts = [];
      for (var i = 0; i <= 6; i++) { var a = (q[0] + (q[1] - q[0]) * i / 6) * D2R; pts.push([24 + cos(a) * 11, 14 + sin(a) * 11]); }
      s += laurel(pts, R, { size: .36, step: 5.4 });
    });
    return s + P('M24 9.6L26.6 14L24 18.4L21.4 14Z', SOLID);
  }
};
var GLYPH = {
  castle: function () { return G(8, 8.8, 0, .75, P(FLEUR, SOLID)); },
  church: function () { return P('M7 .8H9V5.6H13.6V7.6H9V15.2H7V7.6H2.4V5.6H7Z', SOLID); },
  sea: function () { return G(8, 8.6, 0, .6, P('M0-12L3.3-4.6L11.4-3.7L5.3 1.8L7 9.7L0 5.6L-7 9.7L-5.3 1.8L-11.4-3.7L-3.3-4.6Z', SOLID)); },
  forest: function () { return P('M8 .4L4 5.8H6.3L2.5 10.4H5.4L1.2 15H14.8L10.6 10.4H13.5L9.7 5.8H12Z', SOLID); },
  party: function () { return sparkle(8, 8, 7.6, SOLID); },
  date: function () { return P('M8 14.6C3 11 .6 8 .6 5.2C.6 2.8 2.4 1.2 4.4 1.2C6 1.2 7.2 2.2 8 3.6C8.8 2.2 10 1.2 11.6 1.2C13.6 1.2 15.4 2.8 15.4 5.2C15.4 8 13 11 8 14.6Z', SOLID); },
  work: function () { return P('M8 1.2L13.2 8L8 14.8L2.8 8Z', SOLID); }
};
/* SVG для CSS-маски: непрозоре = видно; лінії чорні, тони — напівпрозорі */
function maskUrl(svg, w, h) {
  var doc = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '"><g fill="none" stroke="#000" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">' +
    svg.replace(/currentColor/g, '#000') + '</g></svg>';
  return 'url("data:image/svg+xml,' + encodeURIComponent(doc) + '")';
}
function cornerSvg() {
  return P('M3 62V16Q3 3 16 3H62', ' stroke-width="1.4"') + P('M10 62V22Q10 10 22 10H62', ' stroke-width=".8"') +
    C(62, 3, 1.6, SOLID) + C(3, 62, 1.6, SOLID) +
    (GLYPH[mood] ? '<g transform="translate(15.5 15.5) scale(.82)">' + GLYPH[mood]() + '</g>' : '');
}

/* =====================================================================
   ГЛОБАЛЬНІ ГРАДІЄНТИ, ВІЗЕРУНКИ, ФІЛЬТРИ
   ===================================================================== */
function defs() {
  if (document.getElementById('fgd-defs')) return;
  var R = rng(77), dots = '';
  for (var i = 0; i < 22; i++) dots += C(R() * 36, R() * 36, .45 + R() * .55, ' fill="currentColor" fill-opacity="' + n1(.25 + R() * .4) + '"');
  function rad(id, col, a0, a1) { return '<radialGradient id="' + id + '"><stop offset="0" stop-color="' + col + '" stop-opacity="' + a0 + '"/><stop offset=".45" stop-color="' + col + '" stop-opacity="' + a1 + '"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></radialGradient>'; }
  function lin(id, col, a) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + col + '" stop-opacity="' + a + '"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></linearGradient>'; }
  var h = '<svg id="fgd-defs" class="fgd-defs" aria-hidden="true" focusable="false" width="0" height="0"><defs>' +
    '<radialGradient id="fgd-flame" cx=".5" cy=".78" r=".78"><stop offset="0" stop-color="#fffbe9"/><stop offset=".42" stop-color="#ffd98a"/><stop offset="1" stop-color="#ff8f3a"/></radialGradient>' +
    rad('fgd-glow', '#ffc477', .5, .14) + rad('fgd-glowA', '#ffcf8a', .22, .07) + rad('fgd-glowW', '#fff3df', .22, .05) +
    '<radialGradient id="fgd-moon"><stop offset="0" stop-color="currentColor" stop-opacity=".18"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="fgd-pearl" cx=".36" cy=".34" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#ece6dc"/><stop offset="1" stop-color="#a7a097"/></radialGradient>' +
    lin('fgd-beamA', '#ffd99a', .36) + lin('fgd-beamR', '#ff5a6e', .3) + lin('fgd-beamB', '#7d98ff', .3) + lin('fgd-beamG', '#6fe0a8', .24) +
    rad('fgd-poolA', '#ffc56a', .5, .2) + rad('fgd-poolR', '#ff4b62', .45, .16) + rad('fgd-poolB', '#6f8cff', .45, .16) + rad('fgd-poolG', '#5fd69c', .4, .14) +
    rad('fgd-bulb0', K.bulbs[0], .55, .14) + rad('fgd-bulb1', K.bulbs[1], .55, .14) + rad('fgd-bulb2', K.bulbs[2], .5, .12) + rad('fgd-bulb3', K.bulbs[3], .55, .14) +
    '<pattern id="fgd-sand" width="36" height="36" patternUnits="userSpaceOnUse">' + dots + '</pattern>' +
    '<filter id="fgd-blur4" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter>' +
    '<filter id="fgd-blur8" x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation="8"/></filter>' +
    '</defs></svg>';
  var holder = document.createElement('div');
  holder.innerHTML = h;
  document.body.insertBefore(holder.firstChild, document.body.firstChild);
}

/* =====================================================================
   МОНТАЖ
   ===================================================================== */
function svgOpen(cls, w, h, extra) {
  return '<svg class="' + cls + '" viewBox="0 0 ' + n1(w) + ' ' + n1(h) + '" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '>';
}
function nodeOf(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstChild; }

/* Анімовані частини (полум'я, кажани, іскри...) переносимо в окремий SVG-шар поверх статичного:
   тоді браузер перемальовує щокадру лише кілька дрібних елементів, а не весь малюнок. */
var ANIM = '.flame,.glow,.flap,.fly,.sway,.tw,.smoke,.spots,.bulb,.bglow,.blink,.win-lit';
var SVGNS = 'http://www.w3.org/2000/svg';
function splitAnimated(svg) {
  var tops = Array.prototype.filter.call(svg.querySelectorAll(ANIM), function (el) {
    for (var p = el.parentNode; p && p !== svg; p = p.parentNode) if (p.matches && p.matches(ANIM)) return false;
    return true;
  });
  if (!tops.length) return null;
  var over = svg.cloneNode(false);
  over.setAttribute('class', svg.getAttribute('class') + ' deco-anim');
  tops.forEach(function (el) {
    var chain = [], outer = null, inner = null;
    for (var p = el.parentNode; p && p !== svg; p = p.parentNode) chain.push(p);
    for (var i = chain.length - 1; i >= 0; i--) {
      var g = document.createElementNS(SVGNS, 'g');
      Array.prototype.forEach.call(chain[i].attributes, function (a) { if (a.name !== 'class' && a.name !== 'id') g.setAttribute(a.name, a.value); });
      if (inner) inner.appendChild(g); else outer = g;
      inner = g;
    }
    if (inner) { inner.appendChild(el); over.appendChild(outer); } else over.appendChild(el);
  });
  return over;
}

/* hero: перший раз — коли напис FRAGOMANIA закінчив з'являтися, далі — при зміні розмірів */
var heroShown = false;
function drawHero() {
  var hero = document.getElementById('hero');
  if (!hero || !HERO[mood]) return;
  var c = layout(hero);
  if (!c.W || !c.H) return;
  var R = rng(31 + mood.length * 101);
  var el = nodeOf(svgOpen('deco deco-hero' + (heroShown ? '' : ' first'), c.W, c.H, ' width="' + c.W + '" height="' + c.H + '"') + HERO[mood](c, R) + '</svg>');
  /* плями світла від диско-кулі обертаються окремим шаром: це робить сам компонувальник, без перемальовування */
  var spin = null, sp = el.querySelector('.spots');
  if (sp) {
    spin = el.cloneNode(false);
    spin.setAttribute('class', el.getAttribute('class') + ' deco-spin');
    spin.setAttribute('style', sp.getAttribute('style') || '');
    sp.removeAttribute('class'); sp.removeAttribute('style');
    spin.appendChild(sp);
  }
  var over = splitAnimated(el), at = hero.querySelector('.in');
  Array.prototype.forEach.call(hero.querySelectorAll('.deco-hero'), function (o) { o.parentNode.removeChild(o); });
  hero.insertBefore(el, at);
  if (spin) hero.insertBefore(spin, at);
  if (over) hero.insertBefore(over, at);
  heroShown = true;
}
/* футер: малюнок 170 px заввишки, стискається, якщо відступ над футером менший */
function drawFoot() {
  var f = document.querySelector('footer');
  if (!f || !FOOT[mood]) return;
  var W = f.clientWidth;
  if (!W) return;
  var mt = parseFloat(getComputedStyle(f).marginTop) || 170, h = Math.max(70, Math.min(170, mt - 6)), k = h / 170, VW = W / k;
  var el = nodeOf('<div class="deco-foot" aria-hidden="true">' + svgOpen('', VW, 170, ' width="' + W + '" height="' + n1(h) + '"') + FOOT[mood](VW, 170, rng(55)) + '</svg></div>');
  var over = splitAnimated(el.firstChild);
  if (over) el.appendChild(over);
  var old = f.querySelector('.deco-foot');
  if (old) f.replaceChild(el, old); else f.insertBefore(el, f.firstChild);
}
function drawSides() {
  if (!SIDE[mood]) return;
  Array.prototype.forEach.call(document.querySelectorAll('.sec-head, .article>header'), function (h, i) {
    if (h.querySelector(':scope>.deco-side')) return;
    var v = SIDE[mood][i % SIDE[mood].length], fn = v.fn || v;
    ['l', 'r'].forEach(function (side, k) {
      h.appendChild(nodeOf(svgOpen('deco-side ' + side + (v.nm ? ' nm' : ''), 240, 160) + fn(rng(100 + i * 13 + k * 7)) + '</svg>'));
    });
    /* орнамент під заголовком там, де його немає в розмітці (сторінка аромату, статті) */
    if (!h.querySelector('.orn')) {
      var hd = h.querySelector('.lead') || h.querySelector('h1, h2');
      var orn = '<svg class="orn" aria-hidden="true"><use href="#orn"/></svg>';
      if (h.matches('.article>header') || !hd) h.appendChild(nodeOf(orn));
      else (h.querySelector('h1, h2') || hd).insertAdjacentHTML('afterend', orn);
    }
  });
}
function drawOrn() {
  if (!ORN[mood]) return;
  var sym = document.getElementById('orn');
  if (!sym) {
    document.body.insertBefore(nodeOf('<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="orn" viewBox="0 0 180 24"></symbol></svg>'), document.body.firstChild);
    sym = document.getElementById('orn');
  }
  sym.setAttribute('viewBox', '0 0 180 24');
  sym.innerHTML = '<g fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">' + ORN[mood]() + '</g>';
}
function setMasks() {
  var root = document.documentElement;
  if (CREST[mood]) root.style.setProperty('--crest', maskUrl(CREST[mood](), 48, 28));
  if (GLYPH[mood]) root.style.setProperty('--glyph', maskUrl(GLYPH[mood](), 16, 16));
  root.style.setProperty('--corner', maskUrl(cornerSvg(), 64, 64));
  root.setAttribute('data-deco', mood);
}
function windows() {
  Array.prototype.forEach.call(document.querySelectorAll('.window'), decorateWindow);
}

function debounce(fn, ms) { var t; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }

function start() {
  defs();
  setMasks();
  drawOrn();
  drawSides();
  windows();
  drawFoot();

  var footW = 0, heroGo = false;
  var heroAgain = debounce(function () { if (heroGo) drawHero(); }, 140);
  var footAgain = debounce(function () {
    var f = document.querySelector('footer');
    if (f && Math.abs(f.clientWidth - footW) > 12) { footW = f.clientWidth; drawFoot(); }
  }, 200);
  footW = (document.querySelector('footer') || {}).clientWidth || 0;

  /* напис у hero з'являється 2 с (розтягнутий трекінг) — малюємо, коли він став на місце */
  var span = document.querySelector('#hero .word span');
  function first() { if (heroGo) return; heroGo = true; drawHero(); }
  if (!span || RM || getComputedStyle(span).animationName === 'none') first();
  else { span.addEventListener('animationend', first); setTimeout(first, 2300); }

  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(function () { heroAgain(); footAgain(); });
    ['#hero', '.hero-grid', '.feat', '.intro', 'footer'].forEach(function (sel) { var e = document.querySelector(sel); if (e) ro.observe(e); });
  } else window.addEventListener('resize', function () { heroAgain(); footAgain(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(heroAgain);
  window.addEventListener('load', heroAgain);

  /* вікна-арки й заголовки, які з'являються пізніше (діалог аромату, сторінка аромату) */
  if ('MutationObserver' in window) {
    var pend = false;
    new MutationObserver(function () {
      if (pend) return;
      pend = true;
      requestAnimationFrame(function () { pend = false; windows(); drawSides(); });
    }).observe(document.body, { childList: true, subtree: true });
  }
}
FGM.decor = {
  redraw: function () { drawHero(); drawFoot(); },
  /* окремі мотиви — для перевірки й розробки */
  lib: { flame: flame, candlestick: candlestick, sconce: sconce, taper: taper, votives: votives, smoke: smoke, ivyVine: ivyVine, moss: moss, mossDrip: mossDrip,
    stones: stones, bat: bat, moon: moon, stars: stars, roseWindow: roseWindow, lancet: lancet, quatrefoil: quatrefoil, pinnacle: pinnacle,
    scallop: scallop, nautilus: nautilus, starfish: starfish, oyster: oyster, coral: coral, seaweed: seaweed, gull: gull, sand: sand,
    bough: bough, pinecone: pinecone, fern: fern, mushroom: mushroom, owl: owl, spruce: spruce, treeline: treeline,
    bulb: bulb, lights: lights, disco: disco, streamer: streamer, confettiBits: confettiBits, coupe: coupe, bottle: bottle, sparkle: sparkle,
    rose: rose, rosebud: rosebud, roseVine: roseVine, petals: petals, envelope: envelope, wineGlass: wineGlass, lace: lace,
    laurel: laurel, guilloche: guilloche, seal: seal, inkwell: inkwell, quill: quill, column: column, rng: rng, G: G,
    flacon: flacon, books: books, shelf: shelf, cobweb: cobweb, cloud: cloud, fullMoon: fullMoon, batDark: batDark, candelabrum: candelabrum, dune: dune, seahorse: seahorse, log: log, orbWeb: orbWeb, cocktail: cocktail, splash: splash, bouquet: bouquet, wreath: wreath, watch: watch, hangMoss: hangMoss,
    HERO: HERO, WIN: WIN, ORN: ORN, SIDE: SIDE, FOOT: FOOT, CREST: CREST, GLYPH: GLYPH, defs: defs }
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window.FGM);
