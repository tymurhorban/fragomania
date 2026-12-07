/* =====================================================================
   Fragomania — підбір аромату за вподобаннями (секція #preferences).
   Сервер дає кожному аромату бал 0–100:
     родина 40 + солодкість 20 + інтенсивність 20 + пора року 20.
   ===================================================================== */
FGM.module(function () {
"use strict";
var $ = FGM.$, esc = FGM.esc;
if (!$('#results')) return;

var P = { fams: ['Amber', 'Leather'], sweet: 4, int: 4, season: 'Cold' };
/* залишаємо лише ті родини, що є в поточній темі */
P.fams = P.fams.filter(function (f) { return FGM.famsHere().indexOf(f) > -1; });

function renderControls() {
  $('#pfams').innerHTML = FGM.famsHere().map(function (f) {
    return '<button class="chip" type="button" data-pf="' + f + '" aria-pressed="' + (P.fams.indexOf(f) > -1) + '">' + FGM.FAM_UA[f] + '</button>';
  }).join('');
  $('#pseason').innerHTML = ['Cold', 'Warm', 'Any'].map(function (s) {
    return '<button class="chip" type="button" data-ps="' + s + '" aria-pressed="' + (P.season === s) + '">' + FGM.SEAS[s] + '</button>';
  }).join('');
  $('#sweetv').textContent = P.sweet + ' / 5';
  $('#intv').textContent = P.int + ' / 5';
}

/* бал рахує сервер: POST /api/match/preferences */
var top = [], reqNo = 0;
function renderResults() {
  var my = ++reqNo;
  FGM.api('/api/match/preferences', { fams: P.fams, sweet: P.sweet, int: P.int, season: P.season, mood: FGM.mood }).then(function (res) {
    if (my !== reqNo) return;
    top = res.matches;
    $('#results').innerHTML = '<p class="cap" style="margin-bottom:8px">Найкращий збіг</p>' + top.map(function (x) {
      var f = x.fragrance;
      return '<button class="res" type="button" data-open="' + esc(f.id) + '">' + FGM.thumb(f, 'mini') +
        '<div style="min-width:0"><span class="cap">' + esc(f.house) + '</span><h3>' + esc(f.name) + '</h3>' +
        '<small>' + esc(f.top[0]) + ', ' + esc(f.heart[0]) + ', ' + esc(f.base[0]) + '</small>' +
        '<div class="bar"><i style="width:' + x.score + '%"></i></div></div><span class="pct">' + x.score + '%</span></button>';
    }).join('');
  }).catch(function () {
    $('#results').innerHTML = '<p class="empty">Не вдалося отримати підбір. Перевір, чи працює сервер.</p>';
  });
}
function update() { renderControls(); renderResults(); }

$('#pfams').addEventListener('click', function (e) {
  var b = e.target.closest('[data-pf]'); if (!b) return;
  var f = b.getAttribute('data-pf'), i = P.fams.indexOf(f);
  if (i > -1) P.fams.splice(i, 1); else P.fams.push(f);
  update();
});
$('#pseason').addEventListener('click', function (e) {
  var b = e.target.closest('[data-ps]'); if (!b) return;
  P.season = b.getAttribute('data-ps'); update();
});
$('#sweet').addEventListener('input', function (e) { P.sweet = +e.target.value; update(); });
$('#intn').addEventListener('input', function (e) { P.int = +e.target.value; update(); });
$('#results').addEventListener('click', function (e) {
  var b = e.target.closest('[data-open]');
  if (b) FGM.openPD(b.getAttribute('data-open'), top.map(function (x) { return x.fragrance; }));
});

$('#sweet').value = P.sweet; $('#intn').value = P.int;
update();
});
