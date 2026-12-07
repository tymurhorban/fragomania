/* =====================================================================
   Fragomania — конструктор піраміди нот (секція #notes).
   Користувач обирає ноти для шарів Top / Heart / Base,
   а сайт шукає аромати з такими ж нотами.
   ===================================================================== */
FGM.module(function () {
"use strict";
var $ = FGM.$, $$ = FGM.$$, esc = FGM.esc, plural = FGM.plural;
var LKEYS = FGM.LKEYS, LAYERS = FGM.LAYERS, PB = FGM.PB;
if (!$('#pyr')) return;

var layer = 'top', showAll = false, q = '', strict = false, searched = false;

function count() { return PB.top.length + PB.heart.length + PB.base.length; }

/* ---------- малюнок піраміди (SVG) ---------- */
var GEO = { top: { ys: [104], lim: 1 }, heart: { ys: [180, 206, 232], lim: 3 }, base: { ys: [296, 322, 348, 374], lim: 4 } };
function renderPyr() {
  $$('#pyr polygon').forEach(function (p) {
    var l = p.getAttribute('data-l');
    p.classList.toggle('on', l === layer);
    p.classList.toggle('has', PB[l].length > 0);
  });
  var out = '';
  LKEYS.forEach(function (l) {
    var g = GEO[l], notes = PB[l], cls = l === layer ? ' on' : '';
    if (!notes.length) {
      out += '<text class="lbl' + cls + '" x="240" y="' + (l === 'top' ? 100 : l === 'heart' ? 200 : 330) + '">' + LAYERS[l].n + ' &middot; ' + LAYERS[l].k.toUpperCase() + '</text>';
      return;
    }
    var lines = notes.slice(0, g.lim);
    if (notes.length > g.lim) { lines = notes.slice(0, g.lim - 1); lines.push('+ ще ' + (notes.length - g.lim + 1)); }
    if (l === 'top' && notes.length > 1) lines = [notes[0] + '  +' + (notes.length - 1)];
    var start = l === 'top' ? 0 : Math.floor((g.ys.length - lines.length) / 2);
    lines.forEach(function (t, i) { out += '<text class="nt' + cls + '" x="240" y="' + g.ys[start + i] + '">' + esc(t) + '</text>'; });
  });
  $('#pyrText').innerHTML = out;
}

/* ---------- вкладки шарів ---------- */
function renderTiers() {
  $('#tiers').innerHTML = LKEYS.map(function (l) {
    var c = PB[l].length;
    return '<button class="tier" role="tab" type="button" data-l="' + l + '" aria-selected="' + (l === layer) + '"><b>' + LAYERS[l].n + ' &middot; ' + LAYERS[l].k + '</b><span>' + (c ? c + ' ' + plural(c, 'нота', 'ноти', 'нот') : 'порожньо') + '</span></button>';
  }).join('');
  $('#ptitle').textContent = LAYERS[layer].t;
  $('#pdesc').textContent = LAYERS[layer].d;
}

/* ---------- список нот для вибору ---------- */
function renderPool() {
  var base = showAll ? FGM.NOTE_ALL : FGM.NOTE_BY[layer], ql = q.trim().toLowerCase();
  var list = base.filter(function (n) { return !ql || n.toLowerCase().indexOf(ql) > -1; });
  PB[layer].forEach(function (n) { if (list.indexOf(n) < 0) list.unshift(n); });
  $('#npool').innerHTML = list.length ? list.map(function (n) {
    var where = FGM.layerOf(n), on = where === layer, elsewhere = where && !on;
    return '<button class="chip note" type="button" data-pn="' + esc(n) + '" aria-pressed="' + on + '"' +
      (elsewhere ? ' data-else title="Зараз у шарі ' + LAYERS[where].k + '. Натисни, щоб перенести сюди."' : '') + '>' +
      esc(n) + (elsewhere ? ' &middot; ' + LAYERS[where].n : '') + '</button>';
  }).join('') : '<p style="color:var(--ash);font-style:italic">Такої ноти в каталозі немає.</p>';
  var c = count();
  $('#pickedTxt').textContent = c ? 'У піраміді ' + c + ' ' + plural(c, 'нота', 'ноти', 'нот') : 'Піраміда поки порожня';
}

/* ---------- пошук збігів (рахує сервер: POST /api/match/pyramid) ----------
   exact = нота на тому ж шарі (1 бал), near = нота є, але на іншому шарі (0.5), miss = немає (0) */
var last = [], reqNo = 0;
function refresh() {
  var fb = $('#findBtn'), c = count();
  fb.disabled = !c;
  if (!c) { last = []; fb.textContent = 'Знайти аромати'; $('#pyrResults').innerHTML = ''; return; }
  var my = ++reqNo;
  FGM.api('/api/match/pyramid', { pyramid: PB, strict: strict, mood: FGM.mood }).then(function (res) {
    if (my !== reqNo) return;
    last = res.matches;
    fb.textContent = 'Знайти аромати · ' + last.length;
    if (searched) renderResults();
  }).catch(function () { fb.textContent = 'Знайти аромати'; });
}
function renderResults() {
  var box = $('#pyrResults');
  if (!count()) { box.innerHTML = ''; return; }
  if (!last.length) { box.innerHTML = '<p class="empty">Жоден аромат не має всіх цих нот на їхніх місцях. Вимкни точний збіг або прибери кілька нот.</p>'; return; }
  box.innerHTML = '<div class="legend"><span><span class="hit exact">нота</span> на тому ж шарі</span><span><span class="hit near">нота</span> є, але на іншому шарі</span><span><span class="hit miss">нота</span> немає</span></div>' +
    last.map(function (m) {
      var f = m.fragrance;
      return '<div class="pres">' + FGM.thumb(f, 'mini') + '<button class="op" type="button" data-open="' + esc(f.id) + '"><span class="cap">' + esc(f.house) + ' &middot; ' + f.year + '</span><h3>' + esc(f.name) + '</h3><span class="hits">' +
        m.hits.map(function (h) {
          return '<span class="hit ' + h.how + '" title="' + (h.how === 'exact' ? 'На тому ж шарі' : h.how === 'near' ? 'Є в аромате, але на іншому шарі' : 'Цієї ноти немає') + '">' + esc(h.n) + '</span>';
        }).join('') +
        '</span></button><div class="score"><b>' + m.score + '%</b><span>' + (m.exact ? 'точний збіг' : 'збіг') + '</span></div></div>';
    }).join('');
}

function renderAll() { renderPyr(); renderTiers(); renderPool(); refresh(); }
function setLayer(l) { layer = l; renderPyr(); renderTiers(); renderPool(); }

/* ---------- події ---------- */
$('#pyr').addEventListener('click', function (e) { var p = e.target.closest('polygon'); if (p) setLayer(p.getAttribute('data-l')); });
$('#tiers').addEventListener('click', function (e) { var b = e.target.closest('[data-l]'); if (b) setLayer(b.getAttribute('data-l')); });
$('#tiers').addEventListener('keydown', function (e) {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  var i = LKEYS.indexOf(layer);
  setLayer(LKEYS[(i + (e.key === 'ArrowRight' ? 1 : 2)) % 3]);
  var b = $('#tiers [data-l="' + layer + '"]'); if (b) b.focus();
});
$('#npool').addEventListener('click', function (e) {
  var b = e.target.closest('[data-pn]'); if (b) FGM.toggleNote(b.getAttribute('data-pn'), layer);
});
$('#nq').addEventListener('input', function (e) { q = e.target.value; renderPool(); });
$('#nall').addEventListener('change', function (e) { showAll = e.target.checked; renderPool(); });
$('#strict').addEventListener('change', function (e) { strict = e.target.checked; refresh(); });
$('#clrLayer').addEventListener('click', function () { FGM.clearPyr(layer); });
$('#clrAll').addEventListener('click', function () { searched = false; FGM.clearPyr(); });
$('#findBtn').addEventListener('click', function () {
  searched = true; renderResults();
  $('#pyrResults').scrollIntoView({ behavior: FGM.RM ? 'auto' : 'smooth', block: 'nearest' });
});
$('#pyrResults').addEventListener('click', function (e) {
  var o = e.target.closest('[data-open]');
  if (o) FGM.openPD(o.getAttribute('data-open'), last.map(function (m) { return m.fragrance; }));
});
/* нота могла змінитися з вікна аромату — перемальовуємо;
   якщо нота прийшла звідти, перемикаємось на її шар */
FGM.on('pyr', function (d) {
  if (d && d.source === 'product' && d.layer) layer = d.layer;
  renderAll();
});

renderAll();
});
