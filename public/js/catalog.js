/* =====================================================================
   Fragomania — каталог (секція #fragrances на головній).
   Пошук, фільтри і сортування виконує сервер:
   GET /api/fragrances?q=&house=&fam=&sort=
   ===================================================================== */
FGM.module(function () {
"use strict";
var $ = FGM.$, esc = FGM.esc, plural = FGM.plural;
if (!$('#grid')) return;

var st = { house: null, fam: null, q: '', sort: 'house' };
var current = FGM.F.slice();
var reqNo = 0;   // номер запиту: показуємо лише відповідь на останній

function renderFam() {
  $('#famchips').innerHTML = ['All'].concat(FGM.famsHere()).map(function (f) {
    var on = f === 'All' ? !st.fam : st.fam === f;
    return '<button class="chip" type="button" data-f="' + f + '" aria-pressed="' + on + '">' + (f === 'All' ? 'Всі' : FGM.FAM_UA[f]) + '</button>';
  }).join('');
}

function renderGrid() {
  var n = current.length, total = FGM.F.length;
  $('#shown').textContent = n + ' з ' + total + ' ' + plural(total, 'аромату', 'ароматів', 'ароматів');
  $('#active').innerHTML = st.house ? '<button class="tag" type="button" data-clr="house">' + esc(st.house) + ' &times;</button>' : '';
  $('#grid').innerHTML = n ? current.map(FGM.cardHTML).join('')
    : '<p class="empty">Нічого не знайшлося. Спробуй іншу назву, ноту або прибери фільтр.</p>';
}

/* запит до сервера з поточними фільтрами */
function load() {
  renderFam();
  var p = new URLSearchParams();
  if (FGM.mood) p.set('mood', FGM.mood);
  if (st.house) p.set('house', st.house);
  if (st.fam) p.set('fam', st.fam);
  if (st.q.trim()) p.set('q', st.q.trim());
  p.set('sort', st.sort);
  var my = ++reqNo;
  return FGM.api('/api/fragrances?' + p.toString()).then(function (res) {
    if (my !== reqNo) return;
    current = res.items;
    renderGrid();
  }).catch(function () {
    $('#grid').innerHTML = '<p class="empty">Не вдалося завантажити каталог. Перевір, чи працює сервер.</p>';
  });
}

/* ---------- події ---------- */
$('#famchips').addEventListener('click', function (e) {
  var b = e.target.closest('[data-f]'); if (!b) return;
  var f = b.getAttribute('data-f'); st.fam = f === 'All' ? null : f; load();
});
$('#active').addEventListener('click', function (e) { if (e.target.closest('[data-clr]')) { st.house = null; load(); } });
var qt;
$('#q').addEventListener('input', function (e) {
  st.q = e.target.value;
  clearTimeout(qt); qt = setTimeout(load, 180);   // не шлемо запит на кожну літеру
});
$('#sort').addEventListener('change', function (e) { st.sort = e.target.value; load(); });
$('#grid').addEventListener('click', function (e) {
  var w = e.target.closest('[data-wish]'); if (w) { FGM.toggleWish(w.getAttribute('data-wish')); return; }
  var o = e.target.closest('[data-open]'); if (o) FGM.openPD(o.getAttribute('data-open'), current);
});
FGM.on('wish', renderGrid);

/* ---------- API для інших модулів ---------- */
FGM.catalog = {
  /* показати лише аромати одного дому (з секції Houses) */
  showHouse: function (h) { st.house = h; load(); FGM.go('#fragrances'); },
  /* «Схожі аромати» з вікна аромату */
  showFamily: function (fam) {
    st.fam = fam; st.house = null; st.q = ''; $('#q').value = '';
    load(); FGM.go('#fragrances');
  }
};

load();
});
