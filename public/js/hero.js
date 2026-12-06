/* =====================================================================
   Fragomania — верх головної сторінки:
   туман (canvas), світло свічки за курсором, обраний аромат,
   біжучий рядок нот і список домів (Houses).
   ===================================================================== */
FGM.module(function () {
"use strict";
var $ = FGM.$, esc = FGM.esc, RM = FGM.RM, F = FGM.F;
var hero = $('#hero');
if (!hero) return;

/* ---------- світло свічки і туман ---------- */
hero.addEventListener('pointermove', function (e) {
  var r = hero.getBoundingClientRect();
  hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
  hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
});
(function () {
  var cv = $('#fog'), ctx = cv.getContext('2d'), W = 0, H = 0, blobs = [], run = true, raf = 0;
  function size() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    blobs = [];
    for (var i = 0; i < 16; i++) blobs.push({
      x: Math.random() * W, y: H * (.5 + Math.random() * .55), r: 140 + Math.random() * 240,
      v: (Math.random() * .22 + .06) * (Math.random() < .5 ? -1 : 1), a: .025 + Math.random() * .035
    });
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < blobs.length; i++) {
      var b = blobs[i], g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      g.addColorStop(0, 'rgba(236,232,223,' + b.a + ')'); g.addColorStop(1, 'rgba(236,232,223,0)');
      ctx.fillStyle = g; ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
    }
  }
  function loop() {
    if (!run) return;
    for (var i = 0; i < blobs.length; i++) {
      var b = blobs[i]; b.x += b.v;
      if (b.x < -b.r) b.x = W + b.r; if (b.x > W + b.r) b.x = -b.r;
    }
    draw(); raf = requestAnimationFrame(loop);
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

/* ---------- обраний аромат ---------- */
var FEAT = ['vlad', 'bloody-wood', 'hypnotic-poison'], fi = 0;
function fillFeat(anim) {
  var f = FGM.byId[FEAT[fi]], hi = $('#heroImg');
  $('#featN').textContent = ['I', 'II', 'III'][fi] + ' / III';
  $('#featBrand').textContent = f.house + ' · ' + f.year;
  $('#featName').textContent = f.name;
  $('#featNotes').textContent = f.top[0] + ', ' + f.heart[0].toLowerCase() + ', ' + f.base[0].toLowerCase();
  hi.src = FGM.src(f); hi.alt = f.house + ' ' + f.name;
  if (anim) FGM.turn(hi);
}
function stepFeat(d) { fi = (fi + d + FEAT.length) % FEAT.length; fillFeat(true); }
FGM.tilt($('#heroWindow'));
$('#featPrev').addEventListener('click', function () { stepFeat(-1); });
$('#featNext').addEventListener('click', function () { stepFeat(1); });
$('#featOpen').addEventListener('click', function () { FGM.openPD(FEAT[fi], FEAT.map(function (i) { return FGM.byId[i]; })); });
$('#heroWindow').addEventListener('click', function () { FGM.openPD(FEAT[fi], FEAT.map(function (i) { return FGM.byId[i]; })); });

/* ---------- біжучий рядок і доми ---------- */
var words = ['Leather', 'Oud', 'Incense', 'Myrrh', 'Tobacco', 'Black cherry', 'Honey', 'Blood rose', 'Smoke', 'Cypress']
  .map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('');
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
fillFeat();
});
