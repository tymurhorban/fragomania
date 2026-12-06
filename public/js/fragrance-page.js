/* =====================================================================
   Fragomania — окрема сторінка аромату (fragrance.html?id=...).
   Читає id з адреси, показує картку аромату і схожі аромати з тієї ж родини.
   ===================================================================== */
FGM.module(function () {
"use strict";
var $ = FGM.$;
var page = $('#page');

function currentId() { return new URLSearchParams(location.search).get('id'); }

/* аромат не знайдено */
function notFound() {
  document.title = 'Аромат не знайдено — Fragomania';
  $('#crumbName').textContent = 'Не знайдено';
  page.innerHTML = '<div class="notfound"><span class="cap">404</span><h1>Такого аромату немає</h1>' +
    '<p>Можливо, посилання застаріло. Подивись увесь каталог.</p><a class="btn solid" href="index.html#fragrances">До каталогу</a></div>';
  $('#related').hidden = true;
}

var id = currentId();
if (!FGM.byId[id]) { notFound(); return; }

page.innerHTML = '<div class="fp">' + FGM.productMarkup(false) + '</div>';
var pd = FGM.Product(page, {
  onSimilar: function () { FGM.go('#related'); },
  /* стрілки гортають аромати і змінюють адресу без перезавантаження */
  onStep: function (newId) { history.replaceState(null, '', '?id=' + encodeURIComponent(newId)); show(newId); }
});

function renderRelated(f) {
  var rel = FGM.F.filter(function (x) { return x.fam === f.fam && x.id !== f.id; });
  $('#relLead').textContent = FGM.FAM_UA[f.fam] + ' аромати, як і ' + f.name + '.';
  $('#relGrid').innerHTML = rel.length ? rel.map(FGM.cardHTML).join('') : '<p class="empty">Інших ароматів цієї родини поки немає.</p>';
}

function show(newId) {
  var f = FGM.byId[newId];
  document.title = f.name + ' · ' + f.house + ' — Fragomania';
  $('#crumbName').textContent = f.name;
  renderRelated(f);
}

/* у сітці схожих: серце — у wish list, клік по картці — перехід на сторінку */
$('#relGrid').addEventListener('click', function (e) {
  var w = e.target.closest('[data-wish]'); if (w) { FGM.toggleWish(w.getAttribute('data-wish')); return; }
  var o = e.target.closest('[data-open]'); if (o) location.href = FGM.pageUrl(FGM.byId[o.getAttribute('data-open')]);
});
FGM.on('wish', function () { renderRelated(FGM.byId[pd.id]); });

pd.fill(id);
show(id);
FGM.reveal(document);
});
