/* =====================================================================
   Fragomania — сторінка бутіків (boutiques.html?city=lviv).
   Перемикання міст, карта OpenStreetMap і форма «Повідомити мене».
   Підписки зберігаються лише в localStorage (навчальний проєкт, без сервера).
   ===================================================================== */
FGM.module(function () {
"use strict";
var $ = FGM.$, esc = FGM.esc;

var CITIES = [
  /* isOpen: true — бутік уже працює: показуємо маршрут замість підписки. Поки відкриття заплановане, isOpen не ставимо */
  { id: 'lviv',  name: 'Lviv',  type: 'Boutique · перша точка', lat: 49.8497, lon: 24.0222,
    area: 'ТРЦ Forum Lviv', format: 'Бутік із дегустаційним столом', open: '4 січня 2027',
    address: 'ТРЦ «Форум Львів», вул. Під Дубом, 7Б, Львів',
    desc: 'Перша точка Fragomania відкриється 4 січня 2027 у ТРЦ «Форум Львів»: темна вітрина з флаконами у вікнах-арках, дегустаційний стіл і консультант, який допоможе скласти власну піраміду нот.' },
  { id: 'kyiv',  name: 'Kyiv',  type: 'Atelier', lat: 50.4501, lon: 30.5234,
    area: 'Поділ', format: 'Ательє і зала для майстер-класів', open: 'Осінь 2027',
    desc: 'Простір, де можна скласти власну піраміду нот разом із парфумером і забрати пробник додому.' },
  { id: 'paris', name: 'Paris', type: 'Pop-up', lat: 48.8566, lon: 2.3522,
    area: 'Le Marais', format: 'Тимчасовий pop-up', open: '2028',
    desc: 'Короткий pop-up на кілька тижнів: темні аромати в місті, де народилася класична парфумерія.' },
  { id: 'milan', name: 'Milan', type: 'Pop-up', lat: 45.4642, lon: 9.19,
    area: 'Brera', format: 'Тимчасовий pop-up', open: '2028',
    desc: 'Pop-up під час тижня дизайну, поруч з італійськими нішевими домами з нашого каталогу.' }
];
var byCity = {}; CITIES.forEach(function (c) { byCity[c.id] = c; });

var subs = FGM.load('fgm-subs', {});
var cur = new URLSearchParams(location.search).get('city');
if (!byCity[cur]) cur = 'lviv';

function mapSrc(c) {
  /* для відкритого бутіка карта ближче, щоб було видно сам ТРЦ */
  var d = c.isOpen ? 0.006 : 0.02, h = c.isOpen ? 0.0033 : 0.011;
  return 'https://www.openstreetmap.org/export/embed.html?bbox=' + (c.lon - d) + ',' + (c.lat - h) + ',' + (c.lon + d) + ',' + (c.lat + h) +
    '&layer=mapnik&marker=' + c.lat + ',' + c.lon;
}

function renderTabs() {
  $('#shops').innerHTML = CITIES.map(function (c) {
    return '<button class="shop" type="button" role="tab" data-city="' + c.id + '" aria-selected="' + (c.id === cur) + '">' +
      '<h3>' + esc(c.name) + '</h3><span>' + esc(c.type) + '</span><em>' + (c.isOpen ? 'Open' : subs[c.id] ? 'Підписано' : 'Soon') + '</em></button>';
  }).join('');
}
function renderCity() {
  var c = byCity[cur];
  $('#cType').textContent = c.type;
  $('#cName').textContent = c.name;
  $('#cFacts').innerHTML =
    '<div><span class="cap">Район</span><span>' + esc(c.area) + '</span></div>' +
    '<div><span class="cap">Формат</span><span>' + esc(c.format) + '</span></div>' +
    '<div><span class="cap">' + (c.isOpen ? 'Відкрито' : 'Відкриття') + '</span><span>' + esc(c.open) + '</span></div>' +
    '<div><span class="cap">Адреса</span><span>' + (c.address ? esc(c.address) : 'З’явиться ближче до відкриття') + '</span></div>';
  $('#cDesc').textContent = c.desc;
  /* відкритий бутік: замість підписки — кнопка маршруту */
  $('#notify').hidden = !!c.isOpen;
  $('#route').hidden = !c.isOpen;
  if (c.isOpen) $('#route').href = 'https://www.openstreetmap.org/directions?to=' + c.lat + '%2C' + c.lon;
  $('#map').innerHTML = '<iframe title="Карта: ' + esc(c.name) + '" loading="lazy" src="' + mapSrc(c) + '"></iframe>';
  $('#email').value = subs[cur] || '';
  $('#err').textContent = '';
  document.title = c.name + ' · Бутіки — Fragomania';
}
function select(id) {
  cur = id;
  history.replaceState(null, '', '?city=' + id);
  renderTabs(); renderCity();
}

$('#shops').addEventListener('click', function (e) {
  var b = e.target.closest('[data-city]'); if (b) select(b.getAttribute('data-city'));
});

/* перевірка e-mail і «підписка» */
$('#notify').addEventListener('submit', function (e) {
  e.preventDefault();
  var v = $('#email').value.trim();
  if (!v) { $('#err').textContent = 'Введи адресу електронної пошти.'; return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { $('#err').textContent = 'Схоже, в адресі помилка. Приклад: name@mail.com'; return; }
  $('#err').textContent = '';
  subs[cur] = v; FGM.save('fgm-subs', subs);
  renderTabs();
  FGM.toast('Готово! Напишемо, щойно ' + byCity[cur].name + ' відкриється.');
});

renderTabs(); renderCity();
});
