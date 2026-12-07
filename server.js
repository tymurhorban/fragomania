/* =====================================================================
   Fragomania — сервер (Node.js + Express).
   Запуск: npm install, потім npm start → http://localhost:3000
   Віддає сайт із папки public/ і API для каталогу, підбору та wish list.
   Дані зберігаються в JSON-файлах у папці data/.
   ===================================================================== */
const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;
/* пароль адмінки: задається змінною середовища ADMIN_PASSWORD */
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'fragomania';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const DATA_PATH = path.join(__dirname, 'data/fragrances.json');
const WISH_PATH = path.join(__dirname, 'data/wishlists.json');
const IMG_DIR = path.join(__dirname, 'public/images');

const FAMS = ['Incense', 'Amber', 'Woody', 'Leather', 'Floral', 'Aromatic', 'Aquatic'];
const FAM_UA = { Incense: 'Ладанні', Amber: 'Амброві', Woody: 'Деревні', Leather: 'Шкіряні', Floral: 'Квіткові', Aromatic: 'Ароматичні', Aquatic: 'Морські' };
/* теми сайту («зали»), див. public/js/moods.js. Аромат без поля moods — лише в Замку */
const MOODS = ['castle', 'church', 'sea', 'forest', 'party', 'date', 'work'];
const SEASONS = ['Cold', 'Warm', 'Any'];
const LKEYS = ['top', 'heart', 'base'];

const readJSON = (p, def) => { try { return JSON.parse(fs.readFileSync(p, 'utf-8')); } catch (e) { return def; } };
const writeJSON = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2), 'utf-8');
const readFragrances = () => readJSON(DATA_PATH, []);
const writeFragrances = (list) => writeJSON(DATA_PATH, list);
const allNotes = (f) => [...f.top, ...f.heart, ...f.base];
const moodsOf = (f) => (Array.isArray(f.moods) && f.moods.length ? f.moods : ['castle']);
/* лишає аромати однієї теми; якщо тему не передали або вона невідома — весь каталог */
const byMood = (list, mood) => (MOODS.includes(mood) ? list.filter((f) => moodsOf(f).includes(mood)) : list);
const clamp = (v, min, max, def) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def; };

/* ---------- id з назви: транслітерація, щоб кирилиця не давала порожній id ---------- */
const TR = { а:'a',б:'b',в:'v',г:'h',ґ:'g',д:'d',е:'e',є:'ie',ж:'zh',з:'z',и:'y',і:'i',ї:'i',й:'i',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ь:'',ю:'iu',я:'ia',ё:'e',ы:'y',э:'e',ъ:'' };
function slugify(str) {
  return str.toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')       // é → e
    .replace(/[а-яёіїєґ]/g, (c) => TR[c] || '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/* ---------- захист адмінських запитів ---------- */
function requireAdmin(req, res, next) {
  if (req.headers['x-admin-password'] === ADMIN_PASSWORD) return next();
  res.status(401).json({ error: 'Невірний пароль адміністратора' });
}

/* ---------- завантаження фото: лише зображення до 5 МБ ---------- */
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, IMG_DIR),
    filename: (req, file, cb) => {
      const ext = (path.extname(file.originalname) || '.webp').toLowerCase();
      cb(null, `flacon-${Date.now()}${ext}`);
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /^image\/(jpeg|png|webp)$/.test(file.mimetype))
});
/* прибирає старе завантажене фото, щоб не накопичувалося сміття */
function removeUploaded(img) {
  if (img && img.startsWith('/images/flacon-')) {
    fs.unlink(path.join(IMG_DIR, path.basename(img)), () => {});
  }
}

/* =====================================================================
   ПУБЛІЧНЕ API
   ===================================================================== */

// 1. Метадані: кількість, доми, усі ноти по шарах (?mood= — лише одна тема)
app.get('/api/meta', (req, res) => {
  const list = byMood(readFragrances(), req.query.mood);
  const houses = [...new Set(list.map((f) => f.house))].map((name) => ({
    name,
    count: list.filter((f) => f.house === name).length
  }));
  const noteAll = new Set();
  const noteBy = { top: new Set(), heart: new Set(), base: new Set() };
  list.forEach((f) => LKEYS.forEach((l) => f[l].forEach((n) => { noteBy[l].add(n); noteAll.add(n); })));
  res.json({
    total: list.length,
    houses,
    notes: { all: [...noteAll].sort(), top: [...noteBy.top].sort(), heart: [...noteBy.heart].sort(), base: [...noteBy.base].sort() }
  });
});

// 2. Каталог з пошуком, фільтрами і сортуванням: /api/fragrances?q=&house=&fam=&sort=&mood=
app.get('/api/fragrances', (req, res) => {
  const { house, fam, q = '', sort = 'house', mood } = req.query;
  const list = byMood(readFragrances(), mood);
  const housesOrder = [...new Set(list.map((f) => f.house))];
  const query = String(q).trim().toLowerCase();

  const filtered = list.filter((f) => {
    if (house && f.house !== house) return false;
    if (fam && f.fam !== fam) return false;
    if (query) {
      const hay = `${f.house} ${f.name} ${allNotes(f).join(' ')} ${FAM_UA[f.fam]} ${f.fam}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const sorters = {
    house: (a, b) => housesOrder.indexOf(a.house) - housesOrder.indexOf(b.house) || a.name.localeCompare(b.name),
    name: (a, b) => a.name.localeCompare(b.name),
    new: (a, b) => b.year - a.year,
    old: (a, b) => a.year - b.year
  };
  res.json({ items: filtered.sort(sorters[sort] || sorters.house) });
});

// 3. Один аромат: /api/fragrances/vlad
app.get('/api/fragrances/:id', (req, res) => {
  const item = readFragrances().find((f) => f.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Аромат не знайдено' });
  res.json({ item });
});

// 4. Підбір за пірамідою нот
app.post('/api/match/pyramid', (req, res) => {
  const { pyramid = {}, strict = false, mood } = req.body || {};
  const list = byMood(readFragrances(), mood);
  const matches = list
    .map((f) => {
      let tot = 0, pts = 0;
      const hits = [];
      LKEYS.forEach((l) => {
        (pyramid[l] || []).forEach((n) => {
          tot++;
          const how = f[l].includes(n) ? 'exact' : allNotes(f).includes(n) ? 'near' : 'miss';
          pts += how === 'exact' ? 1 : how === 'near' ? 0.5 : 0;
          hits.push({ n, l, how });
        });
      });
      const score = tot ? Math.round((pts / tot) * 100) : 0;
      const exact = tot > 0 && hits.every((h) => h.how === 'exact');
      return { fragrance: f, score, exact, hits };
    })
    .filter((m) => (strict ? m.exact : m.score > 0))
    .sort((a, b) => b.score - a.score || Number(b.exact) - Number(a.exact) || a.fragrance.name.localeCompare(b.fragrance.name));
  res.json({ matches });
});

// 5. Підбір за вподобаннями (бал 0–100: родина 40 + солодкість 20 + сила 20 + сезон 20)
app.post('/api/match/preferences', (req, res) => {
  const { fams = [], sweet = 3, int = 4, season = 'Cold', mood } = req.body || {};
  const matches = byMood(readFragrances(), mood)
    .map((f) => {
      const famScore = fams.length ? (fams.includes(f.fam) ? 40 : 0) : 20;
      const swScore = 20 * (1 - Math.abs(f.sweet - Number(sweet)) / 5);
      const itScore = 20 * (1 - Math.abs(f.int - Number(int)) / 4);
      const seScore = season === 'Any' ? 16 : f.season === season ? 20 : f.season === 'Any' ? 12 : 0;
      return { fragrance: f, score: Math.round(famScore + swScore + itScore + seScore) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
  res.json({ matches });
});

// 6. Список бажань. Користувача розрізняємо за заголовком X-Session-Id
const sessionId = (req) => String(req.headers['x-session-id'] || 'guest').slice(0, 40);
app.get('/api/wishlist', (req, res) => {
  const db = readJSON(WISH_PATH, {});
  const ids = new Set(readFragrances().map((f) => f.id));
  res.json({ items: (db[sessionId(req)] || []).filter((id) => ids.has(id)) });
});
app.post('/api/wishlist/toggle', (req, res) => {
  const { id } = req.body || {};
  if (!readFragrances().some((f) => f.id === id)) return res.status(404).json({ error: 'Аромат не знайдено' });
  const sid = sessionId(req);
  const db = readJSON(WISH_PATH, {});
  const set = new Set(db[sid] || []);
  set.has(id) ? set.delete(id) : set.add(id);
  db[sid] = [...set];
  writeJSON(WISH_PATH, db);
  res.json({ items: db[sid] });
});

/* =====================================================================
   АДМІН API (потрібен заголовок X-Admin-Password)
   ===================================================================== */

// перевірка пароля при вході в адмінку
app.post('/api/admin/login', requireAdmin, (req, res) => res.json({ ok: true }));

// 7. Додати парфум (форма з фото)
app.post('/api/fragrances', requireAdmin, upload.single('image'), (req, res) => {
  const b = req.body || {};
  const house = (b.house || '').trim(), name = (b.name || '').trim();
  if (!house || !name) {
    if (req.file) removeUploaded('/images/' + req.file.filename);
    return res.status(400).json({ error: 'Вкажи бренд і назву аромату' });
  }

  const list = readFragrances();
  const baseId = slugify(`${house}-${name}`) || 'perfume';
  let id = baseId, i = 2;
  while (list.some((f) => f.id === id)) id = `${baseId}-${i++}`;

  const parseNotes = (str) => String(str || '').split(',').map((s) => s.trim()).filter(Boolean);
  const notesOr = (str, def) => (parseNotes(str).length ? parseNotes(str) : [def]);

  const item = {
    id,
    house,
    name,
    conc: (b.conc || 'Eau de Parfum').trim(),
    year: clamp(b.year, 1800, new Date().getFullYear() + 1, new Date().getFullYear()),
    nose: (b.nose || '').trim(),
    fam: FAMS.includes(b.fam) ? b.fam : 'Woody',
    top: notesOr(b.top, 'Bergamot'),
    heart: notesOr(b.heart, 'Cedar'),
    base: notesOr(b.base, 'Amber'),
    sweet: clamp(b.sweet, 0, 5, 3),
    int: clamp(b.int, 1, 5, 3),
    season: SEASONS.includes(b.season) ? b.season : 'Any',
    desc: (b.desc || '').trim(),
    moods: (() => { const m = [].concat(b.moods || []).filter((x) => MOODS.includes(x)); return m.length ? [...new Set(m)] : ['castle']; })(),
    img: req.file ? `/images/${req.file.filename}` : ''
  };
  list.push(item);
  writeFragrances(list);
  res.status(201).json({ item });
});

// 8. Видалити парфум
app.delete('/api/fragrances/:id', requireAdmin, (req, res) => {
  const list = readFragrances();
  const target = list.find((f) => f.id === req.params.id);
  if (!target) return res.status(404).json({ error: 'Не знайдено' });
  writeFragrances(list.filter((f) => f.id !== req.params.id));
  removeUploaded(target.img);
  res.json({ ok: true });
});

// 9. Замінити фото
app.post('/api/fragrances/:id/image', requireAdmin, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Потрібне фото JPG, PNG або WEBP до 5 МБ' });
  const list = readFragrances();
  const item = list.find((f) => f.id === req.params.id);
  if (!item) { removeUploaded('/images/' + req.file.filename); return res.status(404).json({ error: 'Парфум не знайдено' }); }
  removeUploaded(item.img);
  item.img = `/images/${req.file.filename}`;
  writeFragrances(list);
  res.json({ item });
});

/* невідомий /api/... → JSON-помилка замість HTML */
app.use('/api', (req, res) => res.status(404).json({ error: 'Невідомий запит' }));
/* помилки (наприклад, завеликий файл) */
app.use((err, req, res, next) => {
  const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Файл більший за 5 МБ' : 'Помилка сервера';
  res.status(err.code === 'LIMIT_FILE_SIZE' ? 413 : 500).json({ error: msg });
});

app.listen(PORT, () => {
  console.log(`Сайт:    http://localhost:${PORT}`);
  console.log(`Адмінка: http://localhost:${PORT}/admin.html`);
});
