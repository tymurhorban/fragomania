/* =====================================================================
   Fragomania — список бажань (секція #wishlist).
   Дані зберігаються в localStorage під ключем 'fgm-wish' (див. core.js).
   ===================================================================== */
FGM.module(function () {
"use strict";
var $ = FGM.$, esc = FGM.esc;
var box = $('#wish');
if (!box) return;

function list() { return FGM.wish.map(function (id) { return FGM.byId[id]; }); }

function render() {
  if (!FGM.wish.length) {
    box.innerHTML = '<div class="wempty"><p>Тут поки порожньо. Натисни серце на будь-якому аромате в каталозі, і він з’явиться тут.</p><a class="btn solid" href="#fragrances">До каталогу</a></div>';
    return;
  }
  box.innerHTML = list().map(function (f) {
    return '<div class="wrow">' + FGM.thumb(f, 'mini') +
      '<button class="op" type="button" data-open="' + f.id + '"><span class="cap">' + esc(f.house) + '</span><h3>' + esc(f.name) + '</h3><small>' + esc(f.conc) + ' &middot; ' + f.year + '</small></button>' +
      '<button class="rm" type="button" data-rm="' + f.id + '">Прибрати</button></div>';
  }).join('');
}

box.addEventListener('click', function (e) {
  var r = e.target.closest('[data-rm]'); if (r) { FGM.toggleWish(r.getAttribute('data-rm')); return; }
  var o = e.target.closest('[data-open]'); if (o) FGM.openPD(o.getAttribute('data-open'), list());
});
FGM.on('wish', render);
render();
});
