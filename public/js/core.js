/* =====================================================================
   Fragomania — спільні функції для всіх сторінок.
   Підключається після js/constants.js, перед модулями сторінки.
   - FGM.api(): запити до сервера
   - FGM.module(fn): реєструє модуль; він запуститься, коли дані завантажаться
   - wish list (на сервері) і піраміда користувача (у localStorage)
   - toast, плавна поява блоків, шаблони флакона
   ===================================================================== */
(function (FGM) {
"use strict";

var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

function esc(t) {
  return String(t).replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
  });
}
/* українська множина: plural(5,'аромат','аромати','ароматів') */
function plural(n, a, b, c) {
  var m = n % 10, h = n % 100;
  return m === 1 && h !== 11 ? a : (m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c);
}

/* ---------- localStorage ---------- */
function load(k, def) {
  try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? def : v; }
  catch (e) { return def; }
}
function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

/* ---------- запити до сервера ----------
   Кожен браузер отримує свій випадковий id сесії, щоб у кожного був свій wish list. */
var SESSION_ID = load('fgm-session', null);
if (!SESSION_ID) { SESSION_ID = 'usr_' + Math.random().toString(36).slice(2, 10); save('fgm-session', SESSION_ID); }

function api(url, body) {
  var opts = { headers: { 'X-Session-Id': SESSION_ID } };
  if (body !== undefined) {
    opts.method = 'POST';
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  return fetch(url, opts).then(function (r) {
    return r.json().then(function (data) {
      if (!r.ok) throw new Error(data.error || ('HTTP ' + r.status));
      return data;
    });
  });
}

/* ---------- події між модулями ----------
   FGM.emit('wish')  -> FGM.on('wish', fn) */
function on(name, fn) { document.addEventListener('fgm:' + name, function (e) { fn(e.detail); }); }
function emit(name, detail) { document.dispatchEvent(new CustomEvent('fgm:' + name, { detail: detail })); }

/* родини, які є серед ароматів поточної теми (для фільтрів) */
function famsHere() {
  return FGM.FAMS.filter(function (x) { return FGM.F.some(function (f) { return f.fam === x; }); });
}

/* ---------- посилання ---------- */
function src(f) { return f.img; }
function pageUrl(f) { return '/fragrance.html?id=' + encodeURIComponent(f.id); }

/* ---------- wish list (зберігається на сервері) ---------- */
var wish = [];
function inWish(id) { return wish.indexOf(id) > -1; }
function toggleWish(id) {
  var added = !inWish(id);
  return api('/api/wishlist/toggle', { id: id }).then(function (res) {
    wish.length = 0; Array.prototype.push.apply(wish, res.items);
    updateWishCount();
    emit('wish', { id: id, added: added });
    var f = FGM.byId[id];
    toast(added ? f.name + ' додано до списку бажань' : f.name + ' прибрано зі списку бажань');
  }).catch(function () { toast('Не вдалося зберегти. Перевір, чи працює сервер.'); });
}
function updateWishCount() { var c = $('#wcount'); if (c) c.textContent = wish.length; }

/* ---------- піраміда користувача (localStorage) ---------- */
var PB = { top: [], heart: [], base: [] };
function layerOf(n) {
  for (var i = 0; i < 3; i++) if (PB[FGM.LKEYS[i]].indexOf(n) > -1) return FGM.LKEYS[i];
  return null;
}
/* додає ноту в шар; якщо вона вже була в цьому шарі — прибирає; якщо в іншому — переносить */
function toggleNote(n, l, source) {
  var cur = layerOf(n);
  if (cur) PB[cur].splice(PB[cur].indexOf(n), 1);
  if (cur !== l) PB[l].push(n);
  save('fgm-pyr', PB);
  emit('pyr', { note: n, layer: l, added: cur !== l, source: source });
  return cur !== l;
}
function clearPyr(l) {
  if (l) PB[l] = []; else FGM.LKEYS.forEach(function (k) { PB[k] = []; });
  save('fgm-pyr', PB);
  emit('pyr', {});
}

/* ---------- toast ---------- */
var toastT;
function toast(msg) {
  var t = $('#toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(function () { t.classList.remove('show'); }, 2200);
}
function go(sel) { var t = $(sel); if (t) t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }

/* ---------- плавна поява блоків ---------- */
var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
  es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
}, { threshold: .06 }) : null;
function reveal(root) {
  $$('.reveal', root).forEach(function (el) { if (io && !RM) io.observe(el); else el.classList.add('on'); });
}

/* ---------- шаблони флакона ---------- */
var SIL = '<svg viewBox="0 0 200 250" aria-hidden="true"><ellipse cx="100" cy="240" rx="60" ry="5" fill="#000" opacity=".1"/>' +
  '<rect x="56" y="110" width="88" height="126" rx="22" fill="#2a2a2a"/><rect x="82" y="66" width="36" height="40" rx="3" fill="#222"/></svg>';
var MOLD = '<svg class="mold" viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden="true"><path d="M6 120V45C6 27 26 13 50 7C74 13 94 27 94 45V120"/></svg>';
var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 14.6 3.5 8.9A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.5 1.9c0 5.7-8.5 11.6-8.5 11.6Z"/></svg>';

/* мініатюра у формі арки; cls = 'ph' (картка) або 'mini' (рядок списку) */
function thumb(f, cls, extra) {
  return '<div class="' + cls + ' archmask' + (f.img ? ' ready' : '') + '">' +
    (f.img ? '<img src="' + esc(src(f)) + '" alt="" loading="lazy" decoding="async">' : '<div class="sil">' + SIL + '</div>') +
    (extra || '') + '</div>';
}
function shotHTML(f) {
  return f.img ? '<img src="' + esc(src(f)) + '" alt="' + esc(f.house + ' ' + f.name) + '">' : '<div class="sil">' + SIL + '</div>';
}
/* картка аромату в сітці каталогу */
function cardHTML(f) {
  var w = inWish(f.id);
  return '<article class="card">' +
    '<button class="open" type="button" data-open="' + esc(f.id) + '" aria-label="Відкрити ' + esc(f.house + ' ' + f.name) + '">' +
    thumb(f, 'ph', MOLD + '<span class="hint cap">Відкрити &middot; колір</span>') +
    '<div class="meta"><span class="cap">' + esc(f.house) + ' &middot; ' + f.year + '</span><h3>' + esc(f.name) + '</h3>' +
    '<p class="notes">' + esc(f.top[0]) + ' &middot; ' + esc(f.heart[0]) + ' &middot; ' + esc(f.base[0]) + '</p></div></button>' +
    '<button class="heart" type="button" data-wish="' + esc(f.id) + '" aria-pressed="' + w + '" aria-label="' + (w ? 'Прибрати з' : 'Додати до') + ' списку бажань: ' + esc(f.name) + '">' + HEART + '</button></article>';
}

/* анімація «поворот флакона» */
function turn(el) {
  if (!el || RM || el.tagName !== 'IMG') return;
  el.classList.remove('turn'); void el.offsetWidth; el.classList.add('turn');
}
/* нахил флакона за курсором */
function tilt(host) {
  if (!host) return;
  host.addEventListener('pointermove', function (e) {
    if (RM || e.pointerType === 'touch') return;
    var r = host.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    host.style.setProperty('--ry', (x * 16).toFixed(1) + 'deg');
    host.style.setProperty('--rx', (-y * 10).toFixed(1) + 'deg');
  });
  host.addEventListener('pointerleave', function () {
    host.style.setProperty('--ry', '0deg'); host.style.setProperty('--rx', '0deg');
  });
}

/* ---------- експорт ---------- */
FGM.$ = $; FGM.$$ = $$; FGM.RM = RM;
FGM.esc = esc; FGM.plural = plural; FGM.load = load; FGM.save = save; FGM.api = api;
FGM.on = on; FGM.emit = emit;
FGM.src = src; FGM.pageUrl = pageUrl;
FGM.wish = wish; FGM.inWish = inWish; FGM.toggleWish = toggleWish;
FGM.PB = PB; FGM.layerOf = layerOf; FGM.toggleNote = toggleNote; FGM.clearPyr = clearPyr;
FGM.toast = toast; FGM.go = go; FGM.reveal = reveal;
FGM.thumb = thumb; FGM.shotHTML = shotHTML; FGM.cardHTML = cardHTML; FGM.MOLD = MOLD; FGM.HEART = HEART;
FGM.turn = turn; FGM.tilt = tilt; FGM.famsHere = famsHere;

/* =====================================================================
   ЗАПУСК: модулі реєструються через FGM.module(fn), а запускаються,
   коли з сервера прийдуть аромати і wish list.
   ===================================================================== */
var modules = [];
FGM.module = function (fn) { modules.push(fn); };

/* довідники, які рахуються з каталогу.
   byId має УСІ аромати (wish list показує їх з будь-якої теми),
   а F, доми й ноти — лише аромати поточної теми (js/moods.js). */
function indexCatalog(all) {
  var list = FGM.inMood ? all.filter(FGM.inMood) : all;
  FGM.ALL = all;
  FGM.F = list;
  FGM.byId = {};
  FGM.HOUSES = [];
  FGM.NOTE_ALL = [];
  FGM.NOTE_BY = { top: [], heart: [], base: [] };
  all.forEach(function (f) { FGM.byId[f.id] = f; });
  list.forEach(function (f) {
    if (FGM.HOUSES.indexOf(f.house) < 0) FGM.HOUSES.push(f.house);
    FGM.LKEYS.forEach(function (l) {
      f[l].forEach(function (n) {
        if (FGM.NOTE_BY[l].indexOf(n) < 0) FGM.NOTE_BY[l].push(n);
        if (FGM.NOTE_ALL.indexOf(n) < 0) FGM.NOTE_ALL.push(n);
      });
    });
  });
  FGM.NOTE_ALL.sort();
  FGM.LKEYS.forEach(function (l) { FGM.NOTE_BY[l].sort(); });
}
FGM.allNotes = function (f) { return f.top.concat(f.heart, f.base); };

/* сервер не відповідає (наприклад, сторінку відкрили просто з диска) */
function showOffline() {
  var box = document.createElement('div');
  box.className = 'offline';
  box.innerHTML = '<b>Сервер не запущено.</b> Відкрий термінал у папці проєкту, виконай <code>npm start</code> і перейди на <a href="http://localhost:3000">http://localhost:3000</a>.';
  document.body.insertBefore(box, document.body.firstChild);
}

function boot() {
  reveal(document);
  Promise.all([api('/api/fragrances'), api('/api/wishlist')]).then(function (r) {
    indexCatalog(r[0].items);
    Array.prototype.push.apply(wish, r[1].items);
    updateWishCount();
    var s = load('fgm-pyr', null);
    if (s) FGM.LKEYS.forEach(function (l) {
      if (Array.isArray(s[l])) PB[l] = s[l].filter(function (n) { return FGM.NOTE_ALL.indexOf(n) > -1; });
    });
    modules.forEach(function (fn) {
      try { fn(); } catch (e) { console.error(e); }
    });
  }).catch(function (e) { console.error(e); showOffline(); });
}
/* модулі підключаються після core.js, тому стартуємо, коли сторінка повністю розібрана */
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
})(window.FGM);
