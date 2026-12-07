/* =====================================================================
   Fragomania — верх головної сторінки:
   анімація теми (canvas), світло за курсором, обраний аромат,
   біжучий рядок нот і список домів (Houses).
   Що саме показувати, бере з поточної теми: FGM.moodConf() (js/moods.js).
   ===================================================================== */
FGM.module(function () {
"use strict";
var $ = FGM.$, esc = FGM.esc, RM = FGM.RM, F = FGM.F;
var hero = $('#hero');
if (!hero) return;
var conf = FGM.moodConf ? FGM.moodConf() : { fx: 'fog', marq: [] };

/* ---------- світло за курсором ---------- */
hero.addEventListener('pointermove', function (e) {
  var r = hero.getBoundingClientRect();
  hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
  hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
});

/* ---------- анімація теми ----------
   Тема може поєднувати кілька шарів (fx у js/moods.js — рядок або масив):
   fog — туман, ash — попіл, що повільно падає (Замок);
   embers — іскри свічок, motes — пил у світлі вітража (Костел);
   waves — хвилі, bubbles — бульбашки (Море);
   needles — хвоя й туман, fireflies — світлячки (Темний ліс);
   sparkle — блискітки, confetti — конфеті (Вечірка);
   petals — пелюстки (Побачення); grid — тиха сітка (Робота).
   Колір береться з CSS-змінної --fx поточної теми (конфеті й світлячки мають свої кольори). */
(function () {
  var cv = $('#fog'); if (!cv) return;
  var ctx = cv.getContext('2d'), W = 0, H = 0, P = [], run = true, raf = 0, t = 0;
  var kinds = [].concat(conf.fx || 'fog');
  function has(k) { return kinds.indexOf(k) >= 0; }
  var col = (getComputedStyle(document.documentElement).getPropertyValue('--fx') || '').trim() || '236,232,223';
  var CONF = ['233,196,106', '240,138,160', '247,231,211', '255,159,107', '201,160,255'];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function rgba(a, c) { return 'rgba(' + (c || col) + ',' + a + ')'; }

  function seed() {
    P = []; var i, n = W < 700 ? .55 : 1;
    if (has('fog') || has('needles') || has('embers'))
      for (i = 0; i < (has('fog') ? 16 : 9); i++) P.push({ k: 'b', x: rnd(0, W), y: H * rnd(.45, 1.05), r: rnd(140, 380), v: rnd(.06, .28) * (Math.random() < .5 ? -1 : 1), a: rnd(.02, .055) * (has('fog') ? 1 : .6) });
    if (has('ash'))       for (i = 0; i < 46 * n; i++) P.push({ k: 'a', x: rnd(0, W), y: rnd(0, H), r: rnd(.5, 1.5), v: rnd(.12, .4), p: rnd(0, 6.28), a: rnd(.15, .45) });
    if (has('needles'))   for (i = 0; i < 80 * n; i++) P.push({ k: 'n', x: rnd(0, W), y: rnd(0, H), l: rnd(6, 15), v: rnd(.35, 1), s: rnd(-.7, .7), a: rnd(.12, .42) });
    if (has('fireflies')) for (i = 0; i < 26 * n; i++) P.push({ k: 'f', x: rnd(0, W), y: H * rnd(.35, .98), vx: rnd(-.3, .3), vy: rnd(-.2, .2), p: rnd(0, 6.28), w: rnd(.6, 1.6) });
    if (has('embers'))    for (i = 0; i < 80 * n; i++) P.push({ k: 'e', x: rnd(0, W), y: rnd(0, H), r: rnd(.6, 2.2), v: rnd(.15, .6), p: rnd(0, 6.28), a: rnd(.3, .85) });
    if (has('motes'))     for (i = 0; i < 60 * n; i++) P.push({ k: 'm', x: rnd(0, W), y: rnd(0, H), r: rnd(.5, 1.4), vx: rnd(-.12, .12), vy: rnd(-.08, .1), p: rnd(0, 6.28), a: rnd(.2, .6) });
    if (has('bubbles'))   for (i = 0; i < 34 * n; i++) P.push({ k: 'u', x: rnd(0, W), y: rnd(H * .2, H), r: rnd(1.2, 4.6), v: rnd(.25, .8), p: rnd(0, 6.28), a: rnd(.18, .5) });
    if (has('sparkle'))   for (i = 0; i < 100 * n; i++) P.push({ k: 's', x: rnd(0, W), y: rnd(0, H), r: rnd(.6, 2.3), p: rnd(0, 6.28), w: rnd(.6, 2.2) });
    if (has('confetti'))  for (i = 0; i < 44 * n; i++) P.push({ k: 'c', x: rnd(0, W), y: rnd(-H, H), w: rnd(2.4, 4), h: rnd(5, 9), v: rnd(.4, 1.1), rot: rnd(0, 6.28), vr: rnd(-.06, .06), p: rnd(0, 6.28), c: CONF[i % CONF.length], a: rnd(.45, .85) });
    if (has('petals'))    for (i = 0; i < 36 * n; i++) P.push({ k: 'p', x: rnd(0, W), y: rnd(0, H), r: rnd(4, 9), v: rnd(.25, .7), d: rnd(-.3, .3), rot: rnd(0, 6.28), vr: rnd(-.012, .012), a: rnd(.18, .5) });
  }

  function waves() {
    var x, y;
    for (var j = 0; j < 10; j++) {
      var y0 = H * (.5 + j * .052), amp = 5 + j * 2.4;
      ctx.beginPath();
      for (x = 0; x <= W + 8; x += 8) {
        y = y0 + Math.sin(x * .006 + t * (.55 + j * .07) + j) * amp + Math.sin(x * .017 - t * .8 + j * 2) * amp * .35;
        if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.strokeStyle = rgba(.05 + j * .02); ctx.lineWidth = 1; ctx.stroke();
    }
  }
  function grid() {
    var x, y;
    ctx.lineWidth = 1; ctx.strokeStyle = rgba(.055);
    for (x = 0; x < W; x += 72) { ctx.beginPath(); ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); ctx.stroke(); }
    for (y = 0; y < H; y += 72) { ctx.beginPath(); ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); ctx.stroke(); }
    var bx = (t * 30) % (W + 700) - 350, g = ctx.createLinearGradient(bx - 260, 0, bx + 260, 0);
    g.addColorStop(0, rgba(0)); g.addColorStop(.5, rgba(.04)); g.addColorStop(1, rgba(0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    if (has('waves')) waves();
    if (has('grid')) grid();
    for (var i = 0; i < P.length; i++) {
      var b = P[i], al;
      if (b.k === 'b') {
        var gr = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        gr.addColorStop(0, rgba(b.a)); gr.addColorStop(1, rgba(0));
        ctx.fillStyle = gr; ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
      } else if (b.k === 'n') {
        ctx.strokeStyle = rgba(b.a); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + b.s * b.l * .6, b.y + b.l); ctx.stroke();
      } else if (b.k === 'a') {
        ctx.fillStyle = rgba(b.a); ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.283); ctx.fill();
      } else if (b.k === 'e') {
        ctx.fillStyle = rgba((b.a * (.55 + .45 * Math.sin(t * 3 + b.p))).toFixed(3));
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.283); ctx.fill();
      } else if (b.k === 'm') {
        ctx.fillStyle = rgba((b.a * (.4 + .6 * Math.abs(Math.sin(t * .7 + b.p)))).toFixed(3));
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.283); ctx.fill();
      } else if (b.k === 'f') {
        al = Math.max(0, Math.sin(t * b.w + b.p)); al = al * al;
        if (al > .02) {
          var fg = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, 9);
          fg.addColorStop(0, rgba((al * .55).toFixed(3), '226,240,140')); fg.addColorStop(1, rgba(0, '226,240,140'));
          ctx.fillStyle = fg; ctx.fillRect(b.x - 9, b.y - 9, 18, 18);
          ctx.fillStyle = rgba((al * .95).toFixed(3), '246,255,190'); ctx.beginPath(); ctx.arc(b.x, b.y, 1.3, 0, 6.283); ctx.fill();
        }
      } else if (b.k === 'u') {
        ctx.strokeStyle = rgba(b.a); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.283); ctx.stroke();
        ctx.fillStyle = rgba((b.a * .9).toFixed(3)); ctx.beginPath(); ctx.arc(b.x - b.r * .35, b.y - b.r * .35, Math.max(.5, b.r * .22), 0, 6.283); ctx.fill();
      } else if (b.k === 's') {
        al = Math.max(0, Math.sin(t * b.w + b.p));
        ctx.fillStyle = rgba((al * .85).toFixed(3));
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.283); ctx.fill();
        if (al > .8 && b.r > 1.4) {
          ctx.strokeStyle = rgba(((al - .8) * 2.5).toFixed(3));
          ctx.beginPath(); ctx.moveTo(b.x - b.r * 4, b.y); ctx.lineTo(b.x + b.r * 4, b.y);
          ctx.moveTo(b.x, b.y - b.r * 4); ctx.lineTo(b.x, b.y + b.r * 4); ctx.stroke();
        }
      } else if (b.k === 'c') {
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot);
        ctx.scale(1, Math.cos(t * 2 + b.p));
        ctx.fillStyle = rgba(b.a, b.c); ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        ctx.restore();
      } else if (b.k === 'p') {
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot);
        ctx.fillStyle = rgba(b.a); ctx.beginPath(); ctx.ellipse(0, 0, b.r, b.r * .55, 0, 0, 6.283); ctx.fill();
        ctx.restore();
      }
    }
  }

  function step() {
    t += .016;
    for (var i = 0; i < P.length; i++) {
      var b = P[i];
      if (b.k === 'b') { b.x += b.v; if (b.x < -b.r) b.x = W + b.r; if (b.x > W + b.r) b.x = -b.r; }
      else if (b.k === 'n') { b.y += b.v; b.x += b.s * .3; if (b.y > H) { b.y = -b.l; b.x = rnd(0, W); } }
      else if (b.k === 'a') { b.y += b.v; b.x += Math.sin(t * .8 + b.p) * .3; if (b.y > H + 4) { b.y = -4; b.x = rnd(0, W); } }
      else if (b.k === 'e') { b.y -= b.v; b.x += Math.sin(t + b.p) * .25; if (b.y < -6) { b.y = H + 6; b.x = rnd(0, W); } }
      else if (b.k === 'm') { b.x += b.vx + Math.sin(t * .4 + b.p) * .08; b.y += b.vy; if (b.x < -4) b.x = W + 4; if (b.x > W + 4) b.x = -4; if (b.y < -4) b.y = H + 4; if (b.y > H + 4) b.y = -4; }
      else if (b.k === 'f') { b.x += b.vx + Math.sin(t * .9 + b.p) * .35; b.y += b.vy + Math.cos(t * .7 + b.p) * .25; if (b.x < -10) b.x = W + 10; if (b.x > W + 10) b.x = -10; if (b.y < H * .25) b.vy = Math.abs(b.vy); if (b.y > H) b.vy = -Math.abs(b.vy); }
      else if (b.k === 'u') { b.y -= b.v; b.x += Math.sin(t * 1.6 + b.p) * .35; if (b.y < -8) { b.y = H + 8; b.x = rnd(0, W); } }
      else if (b.k === 'c') { b.y += b.v; b.x += Math.sin(t + b.p) * .45; b.rot += b.vr; if (b.y > H + 10) { b.y = -10; b.x = rnd(0, W); } }
      else if (b.k === 'p') { b.y += b.v; b.x += b.d + Math.sin(t + b.rot) * .3; b.rot += b.vr; if (b.y > H + 12) { b.y = -12; b.x = rnd(0, W); } }
    }
  }
  function loop() { if (!run) return; step(); draw(); raf = requestAnimationFrame(loop); }
  function size() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
  }

  size(); draw();
  if (!RM) {
    raf = requestAnimationFrame(loop);
    /* зупиняємо анімацію, коли hero не видно — економимо батарею */
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      var v = es[0].isIntersecting;
      if (v && !run) { run = true; raf = requestAnimationFrame(loop); }
      else if (!v) { run = false; cancelAnimationFrame(raf); }
    }).observe(hero);
  }
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); draw(); }, 150); });
})();

/* ---------- обраний аромат: трійка з налаштувань теми (feat у js/moods.js),
   а якщо якогось аромату вже немає — перші з фото в поточній темі ---------- */
var FEAT = [], fi = 0, ROMAN = ['I', 'II', 'III'];
(conf.feat || []).forEach(function (id) { var f = FGM.byId[id]; if (FEAT.length < 3 && f && FGM.inMood(f)) FEAT.push(id); });
F.forEach(function (f) { if (FEAT.length < 3 && f.img && FEAT.indexOf(f.id) < 0) FEAT.push(f.id); });
F.forEach(function (f) { if (FEAT.length < 3 && FEAT.indexOf(f.id) < 0) FEAT.push(f.id); });

function fillFeat(anim) {
  if (!FEAT.length) return;
  var f = FGM.byId[FEAT[fi]], shot = $('#heroArch .shot');
  $('#featN').textContent = ROMAN[fi] + ' / ' + ROMAN[FEAT.length - 1];
  $('#featBrand').textContent = f.house + ' · ' + f.year;
  $('#featName').textContent = f.name;
  $('#featNotes').textContent = f.top[0] + ', ' + f.heart[0].toLowerCase() + ', ' + f.base[0].toLowerCase();
  shot.innerHTML = FGM.shotHTML(f);
  var el = shot.firstElementChild;
  if (el && el.tagName === 'IMG') el.id = 'heroImg';
  if (anim) FGM.turn(el);
}
function feats() { return FEAT.map(function (i) { return FGM.byId[i]; }); }
function stepFeat(d) { fi = (fi + d + FEAT.length) % FEAT.length; fillFeat(true); }
FGM.tilt($('#heroWindow'));
$('#featPrev').addEventListener('click', function () { stepFeat(-1); });
$('#featNext').addEventListener('click', function () { stepFeat(1); });
$('#featOpen').addEventListener('click', function () { FGM.openPD(FEAT[fi], feats()); });
$('#heroWindow').addEventListener('click', function () { FGM.openPD(FEAT[fi], feats()); });

/* ---------- біжучий рядок і доми ---------- */
var words = (conf.marq || []).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('');
$('#marq').innerHTML = words + words;

$('#houseList').innerHTML = FGM.HOUSES.map(function (h) {
  var n = F.filter(function (f) { return f.house === h; }).length;
  return '<button class="house" type="button" data-house="' + esc(h) + '"><b>' + esc(h) + '</b><span>' + n + ' ' + FGM.plural(n, 'аромат', 'аромати', 'ароматів') + '</span></button>';
}).join('');
$('#houseList').addEventListener('click', function (e) {
  var b = e.target.closest('[data-house]'); if (b) FGM.catalog.showHouse(b.getAttribute('data-house'));
});

var nh = FGM.HOUSES.length;
$('#tally').textContent = F.length + ' ' + FGM.plural(F.length, 'аромат', 'аромати', 'ароматів') + ' · ' + nh + ' ' + FGM.plural(nh, 'дім', 'доми', 'домів');
fillFeat(!!document.documentElement.classList.contains('mood-enter'));
});
