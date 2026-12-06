/* =====================================================================
   Fragomania — сторінка статті журналу (journal/*.html).
   Малює картки ароматів, згаданих у статті:
   <div class="grid" data-mention="vlad,chergui"></div>
   ===================================================================== */
FGM.module(function () {
"use strict";
FGM.$$('[data-mention]').forEach(function (box) {
  var ids = box.getAttribute('data-mention').split(',').map(function (s) { return s.trim(); })
    .filter(function (id) { return FGM.byId[id]; });
  function render() { box.innerHTML = ids.map(function (id) { return FGM.cardHTML(FGM.byId[id]); }).join(''); }
  box.addEventListener('click', function (e) {
    var w = e.target.closest('[data-wish]'); if (w) { FGM.toggleWish(w.getAttribute('data-wish')); return; }
    var o = e.target.closest('[data-open]'); if (o) location.href = FGM.pageUrl(FGM.byId[o.getAttribute('data-open')]);
  });
  FGM.on('wish', render);
  render();
});
});
