/* =====================================================================
   Fragomania — картка аромату.
   Один і той самий блок використовується двічі:
   - у спливаючому вікні (dialog#pd) на головній сторінці,
   - на окремій сторінці fragrance.html.
   FGM.Product(root, opts) заповнює розмітку всередині root.
   ===================================================================== */
(function (FGM) {
"use strict";
var $ = FGM.$, esc = FGM.esc;

function dots5(n) { var s = ''; for (var i = 0; i < 5; i++) s += '<i' + (i < n ? ' class="on"' : '') + '></i>'; return s; }

/* opts: { list: [id...], onSimilar: fn(f), onStep: fn(id) } */
FGM.Product = function (root, opts) {
  opts = opts || {};
  var api = { id: null, list: FGM.F.map(function (f) { return f.id; }) };
  var q = function (s) { return $(s, root); };

  function fillWishBtn() {
    var b = q('[data-act="wish"]'), on = FGM.inWish(api.id);
    b.textContent = on ? 'У списку бажань ♥' : 'Додати до списку бажань';
    b.setAttribute('aria-pressed', on);
  }
  function fillPyr() {
    var f = FGM.byId[api.id];
    q('[data-slot="pyr"]').innerHTML = FGM.LKEYS.map(function (l) {
      return '<div class="pyr-row"><span class="cap">' + FGM.LAYERS[l].n + ' &middot; ' + FGM.LAYERS[l].k + '</span><div class="chips">' +
        f[l].map(function (n) {
          return '<button class="chip note" type="button" data-pn="' + esc(n) + '" data-pl="' + l + '" aria-pressed="' + (FGM.PB[l].indexOf(n) > -1) + '">' + esc(n) + '</button>';
        }).join('') + '</div></div>';
    }).join('');
  }

  api.fill = function (id) {
    var f = FGM.byId[id]; if (!f) return false;
    api.id = id;
    q('[data-slot="brand"]').textContent = f.house;
    q('[data-slot="name"]').textContent = f.name;
    q('[data-slot="sub"]').textContent = f.conc + ' · ' + f.year + (f.nose ? ' · Парфумер: ' + f.nose : '');
    q('[data-slot="desc"]').textContent = f.desc;
    fillPyr();
    q('[data-slot="stats"]').innerHTML =
      '<div class="stat"><span class="cap">Солодкість</span><div class="dots5" role="img" aria-label="' + f.sweet + ' з 5">' + dots5(f.sweet) + '</div></div>' +
      '<div class="stat"><span class="cap">Сила</span><div class="dots5" role="img" aria-label="' + f.int + ' з 5">' + dots5(f.int) + '</div></div>' +
      '<div class="stat"><span class="cap">Родина</span><b>' + FGM.FAM_UA[f.fam] + ', ' + FGM.SEAS[f.season].toLowerCase() + '</b></div>';
    fillWishBtn();
    var page = q('[data-act="page"]'); if (page) page.href = FGM.pageUrl(f);
    var sh = q('[data-slot="shot"]'); sh.innerHTML = FGM.shotHTML(f); FGM.turn(sh.firstChild);
    return true;
  };
  api.setList = function (ids) {
    api.list = ids && ids.length ? ids : FGM.F.map(function (f) { return f.id; });
  };
  api.step = function (d) {
    var i = api.list.indexOf(api.id);
    if (i < 0) { api.list = FGM.F.map(function (f) { return f.id; }); i = api.list.indexOf(api.id); }
    var n = api.list[(i + d + api.list.length) % api.list.length];
    api.fill(n);
    if (opts.onStep) opts.onStep(n);
  };

  /* кнопки */
  q('[data-act="prev"]').addEventListener('click', function () { api.step(-1); });
  q('[data-act="next"]').addEventListener('click', function () { api.step(1); });
  q('[data-act="spin"]').addEventListener('click', function () { FGM.turn(q('[data-slot="shot"]').firstChild); });
  q('[data-act="wish"]').addEventListener('click', function () { FGM.toggleWish(api.id); });
  q('[data-act="similar"]').addEventListener('click', function () { if (opts.onSimilar) opts.onSimilar(FGM.byId[api.id]); });
  /* натиск на ноту додає її до піраміди користувача */
  q('[data-slot="pyr"]').addEventListener('click', function (e) {
    var b = e.target.closest('[data-pn]'); if (!b) return;
    var n = b.getAttribute('data-pn'), l = b.getAttribute('data-pl');
    var added = FGM.toggleNote(n, l, 'product');
    FGM.toast(added ? n + ' додано до шару ' + FGM.LAYERS[l].k : n + ' прибрано з піраміди');
  });
  FGM.on('wish', function () { if (api.id) fillWishBtn(); });
  FGM.on('pyr', function () { if (api.id) fillPyr(); });
  FGM.tilt(q('.pd-stage'));
  return api;
};

/* спільна розмітка блоку (щоб не дублювати її в двох HTML-файлах) */
FGM.productMarkup = function (withClose) {
  var arrL = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg>';
  var arrR = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>';
  var spin = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.2 8A5.2 5.2 0 1 1 11.6 4.2M13.4 2.2v3.2h-3.2"/></svg>';
  return '<div class="pd-grid">' +
    '<div class="pd-stage"><div class="window">' +
      '<svg class="frame" viewBox="0 0 100 124" preserveAspectRatio="none" aria-hidden="true"><path d="M0 124V43C0 22 22 6 50 0C78 6 100 22 100 43V124"/></svg>' +
      '<div class="arch archmask"><div class="shot" data-slot="shot"></div></div></div>' +
      '<div class="pd-tools"><div class="grp">' +
        '<button class="arr" type="button" data-act="prev" aria-label="Попередній аромат">' + arrL + '</button>' +
        '<button class="arr" type="button" data-act="spin" aria-label="Повторити поворот">' + spin + '</button>' +
        '<button class="arr" type="button" data-act="next" aria-label="Наступний аромат">' + arrR + '</button>' +
      '</div><span class="cap">Веди курсором, щоб нахилити</span></div></div>' +
    '<div class="pd-info">' +
      '<div class="pd-head"><div style="min-width:0"><p class="cap" data-slot="brand"></p><h2 data-slot="name" id="pdName"></h2></div>' +
      (withClose ? '<button class="x" type="button" data-act="close" aria-label="Закрити"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13"/></svg></button>' : '') +
      '</div>' +
      '<p class="pd-sub" data-slot="sub"></p>' +
      '<p class="pd-desc" data-slot="desc"></p>' +
      '<div class="pyr-list" data-slot="pyr"></div>' +
      '<p class="pd-tip">Натисни ноту, щоб додати її до своєї піраміди.</p>' +
      '<div class="stats" data-slot="stats"></div>' +
      '<div class="pd-actions">' +
        '<button class="btn solid" type="button" data-act="wish"></button>' +
        '<button class="btn" type="button" data-act="similar">Схожі аромати</button>' +
        (withClose ? '<a class="btn" data-act="page" href="#">Окрема сторінка</a>' : '') +
      '</div></div></div>';
};
})(window.FGM);
