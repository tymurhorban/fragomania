/* =====================================================================
   Fragomania — теми сайту («зали»): Замок, Костел, Море, Темний ліс,
   Вечірка, Побачення, Робота.
   Тема змінює вигляд (кольори, шрифти, анімацію hero, тексти) і набір
   ароматів. Структура сторінок і всі функції лишаються ті самі.

   Підключається в <head> кожної сторінки, ДО css не обов'язково, але
   до першого кадру: так тема з'являється без мигання.
   - FGM.mood         поточна тема ('castle' за замовчуванням)
   - FGM.moodConf()   тексти, анімація, ноти й обрані аромати (feat) поточної теми
   - FGM.inMood(f)    чи належить аромат f до поточної теми
   Аромат належить до тем зі свого поля "moods" у data/fragrances.json;
   аромат без цього поля показується лише в Замку.
   ===================================================================== */
window.FGM = window.FGM || {};
(function (FGM) {
"use strict";

var MOODS = {
  castle: {
    feat: ['vlad', 'black-aoud', 'ombre-leather'],
    ua: 'Замок', en: 'Castle', note: 'мох, дим, шкіра й уд', sw: ['#0a0a0a', '#ece8df'], fx: ['fog', 'ash'],
    motto: 'Nocte florent odores', mottoUa: 'уночі аромати розквітають',
    intro: 'Довідник для тих, хто ходить нічними коридорами замку. Важкі аромати: <em>мох, дим, шкіра й уд</em> замість сонця.',
    marq: ['Leather', 'Oud', 'Moss', 'Smoke', 'Tobacco', 'Vetiver', 'Patchouli', 'Black cherry', 'Labdanum', 'Cypress'],
    icon: '<path d="M3 21h18"/><path d="M5 21V7.5h3V10h2V5.5l2-2 2 2V10h2V7.5h3V21"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/>'
  },
  church: {
    feat: ['reliqvia', 'vlad', 'amouage-memoir-woman'],
    ua: 'Костел', en: 'Church', note: 'мирра, ладан, лаванда', sw: ['#120d08', '#f1e2c0'], fx: ['embers', 'motes'],
    motto: 'Lux in tenebris', mottoUa: 'світло в темряві',
    intro: 'Для вечірньої служби під кам’яним склепінням. <em>Мирра, ладан, віск свічок і важка лаванда</em> в холодному повітрі.',
    marq: ['Myrrh', 'Incense', 'Lavender', 'Elemi', 'Candle wax', 'Labdanum', 'Benzoin', 'Iris', 'Fir balsam', 'Clove'],
    icon: '<path d="M12 1.5v4M10 3.5h4"/><path d="M6 21V11l6-5.5L18 11v10"/><path d="M3.5 21h17"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/><circle cx="12" cy="11.5" r="1.6"/>'
  },
  sea: {
    feat: ['zoologist-squid', 'creed-aventus', 'nishane-hacivat'],
    ua: 'Море', en: 'Sea', note: 'сіль, водорості, мінерали', sw: ['#0c1317', '#e3ecee'], fx: ['waves', 'bubbles'],
    motto: 'Mare profundum', mottoUa: 'глибоке море',
    intro: 'Для холодного узбережжя на світанку. <em>Сіль, водорості, мінеральна амбра й вітер</em>, що пахне глибиною.',
    marq: ['Sea notes', 'Seaweed', 'Salt', 'Bergamot', 'Mineral amber', 'Grapefruit', 'Ambergris', 'Black ink', 'Petitgrain', 'Driftwood'],
    icon: '<path d="M2 8.5c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2"/><path d="M2 13.5c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2"/><path d="M2 18.5c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2"/>'
  },
  forest: {
    feat: ['encre-noire', 'quando-rapita', 'byredo-black-saffron'],
    ua: 'Темний ліс', en: 'Dark forest', note: 'хвоя, смола, кипарис', sw: ['#0a110c', '#e2e7d6'], fx: ['needles', 'fireflies'],
    motto: 'In silva silentium', mottoUa: 'у лісі тиша',
    intro: 'Для темного лісу після дощу. <em>Хвоя, смола, кипарис і вологий мох</em> між старими ялинами.',
    marq: ['Pine needles', 'Fir balsam', 'Cypress', 'Vetiver', 'Moss', 'Juniper', 'Smoke', 'Guaiac wood', 'Cedar', 'Angelica'],
    icon: '<path d="M7.5 2.5 3 10h2.5L2.5 16h10l-3-6H12Z"/><path d="M7.5 16v5"/><path d="M17 6.5 13.5 12h2l-2.5 5h8l-2.5-5h2Z"/><path d="M17 17v4"/>'
  },
  party: {
    feat: ['lost-cherry', 'kilian-black-phantom', 'tobacco-vanille'],
    ua: 'Вечірка', en: 'Party', note: 'ваніль, ром, вишня', sw: ['#150a15', '#f7e7d3'], fx: ['sparkle', 'confetti'],
    motto: 'Carpe noctem', mottoUa: 'лови ніч',
    intro: 'Для ночі, яка тільки починається. <em>Ваніль, ром, вишня, тютюн і теплі спеції</em>, що тримаються до ранку.',
    marq: ['Vanilla', 'Rum', 'Black cherry', 'Tobacco', 'Cinnamon', 'Cognac', 'Coffee', 'Caramel', 'Praline', 'Tonka bean'],
    icon: '<path d="M4.5 3h8l-.7 4.2a3.3 3.3 0 0 1-6.6 0Z"/><path d="M8.5 10.6V20M5.5 20.5h6"/><path d="M18 3v4M16 5h4"/><path d="M19.5 12v2.5M18.25 13.25h2.5"/>'
  },
  date: {
    feat: ['hypnotic-poison', 'mfk-baccarat-rouge-540', 'black-opium-over-red'],
    ua: 'Побачення', en: 'Rendezvous', note: 'жасмин, троянда, мигдаль', sw: ['#13060a', '#f4e1e2'], fx: 'petals',
    motto: 'Amor vincit omnia', mottoUa: 'любов перемагає все',
    intro: 'Для вечора удвох. <em>Темна вишня, жасмин, троянда, шкіра й мигдаль</em>, що лишаються на шкірі після зустрічі.',
    marq: ['Jasmine', 'Rose', 'Black cherry', 'Almond', 'Vanilla', 'Leather', 'Saffron', 'Orchid', 'Musk', 'Sandalwood'],
    icon: '<path d="M12 20.5S4 15.6 4 9.8A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 8 2.2c0 5.8-8 10.7-8 10.7Z"/><path d="M12 7.6V12"/>'
  },
  work: {
    feat: ['creed-royal-oud', 'nishane-hacivat', 'giorno'],
    ua: 'Робота', en: 'Office', note: 'цитрус, ветивер, кедр', sw: ['#f3f1ec', '#1b202a'], fx: 'grid',
    motto: 'Ordo et dignitas', mottoUa: 'порядок і гідність',
    intro: 'Для зустрічей, де вирішують. <em>Цитрус, ветивер, кедр і чисте дерево</em>: стримано, статно й без зайвого.',
    marq: ['Bergamot', 'Vetiver', 'Cedar', 'Grapefruit', 'Iris', 'Ginger', 'Flint', 'Oakmoss', 'Petitgrain', 'Musk'],
    icon: '<rect x="3" y="7.5" width="18" height="12.5" rx="1.5"/><path d="M9 7.5V5.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M3 12.5h18"/><path d="M11 12.5v2h2v-2"/>'
  }
};
var KEYS = ['castle', 'church', 'sea', 'forest', 'party', 'date', 'work'];
var STORE = 'fgm-mood';
var root = document.documentElement;
var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- поточна тема: одразу, до першого кадру ---------- */
var mood = 'castle';
try { var saved = JSON.parse(localStorage.getItem(STORE) || 'null'); if (MOODS[saved]) mood = saved; } catch (e) {}
root.setAttribute('data-mood', mood);
/* після перемикання сторінка з'являється з темряви */
try { if (sessionStorage.getItem('fgm-mood-enter')) { sessionStorage.removeItem('fgm-mood-enter'); if (!RM) root.classList.add('mood-enter'); } } catch (e) {}

function moodsOf(f) { return Array.isArray(f.moods) && f.moods.length ? f.moods : ['castle']; }

FGM.MOODS = MOODS;
FGM.MKEYS = KEYS;
FGM.mood = mood;
FGM.moodConf = function () { return MOODS[mood]; };
FGM.moodsOf = moodsOf;
FGM.inMood = function (f) { return moodsOf(f).indexOf(mood) > -1; };

/* ---------- перемикання: затемнення → перезавантаження з новою темою ---------- */
function setMood(m) {
  if (!MOODS[m] || m === mood) return;
  try {
    localStorage.setItem(STORE, JSON.stringify(m));
    sessionStorage.setItem('fgm-mood-enter', '1');
  } catch (e) { return; }
  var v = document.getElementById('veil');
  if (v && !RM) { v.classList.add('on'); setTimeout(function () { location.reload(); }, 380); }
  else location.reload();
}
FGM.setMood = setMood;

/* ---------- меню під логотипом ---------- */
var CHEV = '<svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="m2 4 4 4 4-4"/></svg>';

function menuItems() {
  return KEYS.map(function (k) {
    var M = MOODS[k], on = k === mood;
    return '<button class="mood" type="button" role="menuitemradio" aria-checked="' + on + '" data-mood="' + k + '">' +
      '<i style="background:' + M.sw[0] + ';color:' + M.sw[1] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + M.icon + '</svg></i>' +
      '<b>' + M.ua + (on ? '<em>обрано</em>' : '') + '</b><small>' + M.note + '</small></button>';
  }).join('');
}

function buildMenu() {
  var brand = document.querySelector('header.top .brand');
  if (!brand) return;
  var href = brand.getAttribute('href') || '';
  var onHome = href.charAt(0) === '#';
  var wrap = document.createElement('div');
  wrap.className = 'moodwrap';
  wrap.innerHTML =
    '<button class="brand" type="button" id="moodBtn" aria-haspopup="true" aria-expanded="false" aria-controls="moodMenu">FRAGOMANIA' + CHEV + '</button>' +
    '<div class="moodmenu" id="moodMenu" role="menu" aria-label="Тема сайту" hidden>' +
      (onHome ? '' : '<a class="moodhome" role="menuitem" href="' + href + '">&larr; На головну</a>') +
      '<span class="cap">Обери залу</span><div class="moodlist">' + menuItems() + '</div>' +
    '</div>';
  brand.parentNode.replaceChild(wrap, brand);

  var btn = wrap.querySelector('#moodBtn'), menu = wrap.querySelector('#moodMenu');
  function open(state) {
    menu.hidden = !state;
    btn.setAttribute('aria-expanded', state);
    if (state) { var c = menu.querySelector('[aria-checked="true"]'); if (c) c.focus(); }
  }
  btn.addEventListener('click', function (e) { e.stopPropagation(); open(menu.hidden); });
  menu.addEventListener('click', function (e) {
    var b = e.target.closest('[data-mood]'); if (!b) return;
    var m = b.getAttribute('data-mood');
    open(false);
    if (m === mood) { btn.focus(); return; }
    setMood(m);
  });
  menu.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    var bs = Array.prototype.slice.call(menu.querySelectorAll('.mood')), i = bs.indexOf(document.activeElement);
    i = (i + (e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length;
    bs[i].focus();
  });
  document.addEventListener('click', function (e) { if (!menu.hidden && !e.target.closest('.moodwrap')) open(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { open(false); btn.focus(); } });

  var veil = document.createElement('div');
  veil.className = 'veil'; veil.id = 'veil'; veil.setAttribute('aria-hidden', 'true');
  document.body.appendChild(veil);
}

/* ---------- тексти теми: ставляться в елементи з цими id, якщо вони є на сторінці ---------- */
function fillTexts() {
  var M = MOODS[mood];
  function set(id, v, html) { var el = document.getElementById(id); if (el) el[html ? 'innerHTML' : 'textContent'] = v; }
  set('moodEye', 'Fragrance index · ' + M.en);
  set('mottoTxt', M.motto);
  set('intro', M.intro, true);
  set('footMotto', M.motto + ' · ' + M.mottoUa);
}

function ready() { buildMenu(); fillTexts(); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})(window.FGM);
