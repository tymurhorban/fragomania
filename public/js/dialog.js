/* =====================================================================
   Fragomania — спливаюче вікно аромату на головній сторінці.
   FGM.openPD(id, list) відкриває аромат id; стрілки гортають list.
   ===================================================================== */
FGM.module(function () {
"use strict";
var dlg = FGM.$('#pd');
if (!dlg) return;
dlg.innerHTML = FGM.productMarkup(true);

var pd = FGM.Product(dlg, {
  onSimilar: function (f) {
    close();
    FGM.catalog.showFamily(f.fam);
  }
});

function open(id, list) {
  pd.setList((list || []).map(function (f) { return f.id; }));
  pd.fill(id);
  if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
}
function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }

FGM.$('[data-act="close"]', dlg).addEventListener('click', close);
/* клік по темному фону закриває вікно */
dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
/* стрілки на клавіатурі гортають аромати */
document.addEventListener('keydown', function (e) {
  if (!dlg.open || (e.target && e.target.tagName === 'INPUT')) return;
  if (e.key === 'ArrowRight') pd.step(1);
  if (e.key === 'ArrowLeft') pd.step(-1);
});

FGM.openPD = open;
FGM.closePD = close;
});
