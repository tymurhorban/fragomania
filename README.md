# Fragomania

Довідник темних ароматів: каталог парфумів, конструктор піраміди нот, підбір аромату за вподобаннями, список бажань, бутіки, журнал і адмін-панель для керування каталогом.

Навчальний командний проєкт.
**Бекенд:** Node.js + Express, дані в JSON-файлах.
**Фронтенд:** HTML, CSS, JavaScript без фреймворків.

## Як запустити

1. Встанови [Node.js](https://nodejs.org) (версія LTS, 18 або новіша).
2. Відкрий термінал у папці проєкту і виконай:
   ```
   npm install
   npm start
   ```
3. Відкрий у браузері:
   - сайт: http://localhost:3000
   - адмінка: http://localhost:3000/admin.html (пароль за замовчуванням: `fragomania`)

Щоб задати свій пароль адмінки (PowerShell):
```
$env:ADMIN_PASSWORD="мій-пароль"; npm start
```

> Сторінки не працюють, якщо відкрити `index.html` подвійним кліком: дані приходять із сервера. Сайт покаже підказку «Сервер не запущено».

## Живий сайт (Render)

Сайт розгортається на [Render](https://render.com) з цього репозиторію за файлом `render.yaml`.
Після кожного `git push` у гілку `main` Render сам оновлює сайт.

Обмеження безкоштовного тарифу:
- сайт «засинає» через 15 хв без відвідувачів, і перше відкриття після цього триває до хвилини;
- аромати, додані через адмінку, і wish list-и зникають, коли сервер перезапускається. Постійні аромати додавайте в `data/fragrances.json` і відправляйте через `git push`.

## Сторінки

| Сторінка | Адреса | Що там |
|---|---|---|
| Головна | `/` | hero, доми, каталог, піраміда нот, вподобання, wish list, бутіки, журнал |
| Аромат | `/fragrance.html?id=vlad` | окрема сторінка аромату + схожі аромати |
| Бутіки | `/boutiques.html?city=lviv` | міста, карта, форма «Повідомити мене» |
| Статті | `/journal/*.html` | три статті журналу Chronicles |
| Адмінка | `/admin.html` | вхід за паролем, додавання/видалення ароматів, фото |

## Структура

```
fragomania/
├── server.js               СЕРВЕР: API + роздача папки public/
├── package.json            залежності (express, multer) і команда npm start
├── data/
│   ├── fragrances.json     БАЗА: усі аромати
│   └── wishlists.json      wish list кожного відвідувача
├── public/                 усе, що бачить браузер
│   ├── index.html, fragrance.html, boutiques.html, admin.html
│   ├── journal/            статті журналу
│   ├── css/style.css       стилі
│   ├── images/             фото флаконів і favicon
│   └── js/
│       ├── constants.js    довідники: родини, сезони, шари піраміди
│       ├── core.js         запити до API, запуск модулів, wish list, піраміда, toast
│       ├── product.js      картка аромату (у вікні і на окремій сторінці)
│       ├── dialog.js       спливаюче вікно аромату на головній
│       ├── hero.js         верх головної: туман, обраний аромат, доми
│       ├── catalog.js      каталог: пошук, фільтри, сортування
│       ├── pyramid.js      конструктор піраміди нот
│       ├── preferences.js  підбір за вподобаннями
│       ├── wishlist.js     список бажань
│       ├── fragrance-page.js, boutiques.js, article.js
├── scripts/normalize-images.js  вирівнювання фото флаконів під формат сайту
└── docs/test-cases.md      тест-кейси
```

## API

| Метод | Адреса | Що робить |
|---|---|---|
| GET | `/api/meta` | кількість ароматів, доми, усі ноти |
| GET | `/api/fragrances?q=&house=&fam=&sort=` | каталог з пошуком, фільтрами і сортуванням (`house`, `name`, `new`, `old`) |
| GET | `/api/fragrances/:id` | один аромат |
| POST | `/api/match/pyramid` | підбір за пірамідою: `{pyramid:{top,heart,base}, strict}` |
| POST | `/api/match/preferences` | підбір за вподобаннями: `{fams, sweet, int, season}` |
| GET | `/api/wishlist` | wish list (заголовок `X-Session-Id`) |
| POST | `/api/wishlist/toggle` | додати/прибрати: `{id}` |
| POST | `/api/admin/login` | перевірка пароля 🔒 |
| POST | `/api/fragrances` | додати аромат (форма + фото) 🔒 |
| POST | `/api/fragrances/:id/image` | замінити фото 🔒 |
| DELETE | `/api/fragrances/:id` | видалити аромат 🔒 |

🔒 означає, що потрібен заголовок `X-Admin-Password`.

### Як фронтенд отримує дані

`core.js` при відкритті сторінки завантажує `/api/fragrances` і `/api/wishlist`, а потім запускає модулі, зареєстровані через `FGM.module(function () {...})`.
Модулі спілкуються подіями:

```js
FGM.emit('wish', {...});          // хтось змінив wish list
FGM.on('wish', function () {...}); // каталог, wish list і вікно аромату перемальовуються
```

Wish list зберігається на сервері окремо для кожного браузера (випадковий `X-Session-Id`), а піраміда нот лежить у `localStorage` браузера.

## Як додати аромат

Найпростіше через адмінку: http://localhost:3000/admin.html.
Або вручну: додай об'єкт у `data/fragrances.json`, а фото поклади в `public/images/`:

```json
{
  "id": "my-perfume", "house": "House", "name": "Name", "conc": "Eau de Parfum",
  "year": 2024, "nose": "", "fam": "Woody",
  "top": ["..."], "heart": ["..."], "base": ["..."],
  "sweet": 3, "int": 4, "season": "Cold",
  "desc": "Опис українською.", "img": "/images/my-perfume.webp"
}
```
`fam`: Incense | Amber | Woody | Leather | Floral. `season`: Cold | Warm | Any. `sweet` від 0 до 5, `int` від 1 до 5.

### Фото флакона

Усі фото мають однаковий формат: 800×960, білий фон, флакон по центру (~70% висоти кадру). Інакше в арці флакон виглядатиме завеликим або обрізаним.
Будь-яке фото можна вирівняти автоматично. Скрипт прибере білі поля, підбере розмір флакона, збереже `.webp` і оновить шлях у `data/fragrances.json`:

```
node scripts/normalize-images.js my-perfume.jpg
```

## Розподіл ролей

| Роль | Зона відповідальності |
|---|---|
| Дизайнер | макет, `public/css/style.css`, мобільна версія, вигляд адмінки |
| Програміст 1 (бекенд) | `server.js`, API, `data/`, адмінка |
| Програміст 2 (фронтенд) | `public/js/*`, сторінки аромату, бутіків і журналу |
| Тестувальник | `docs/test-cases.md`, перевірка в браузерах і на телефоні, баг-репорти в GitHub Issues |
| Тім лід | дошка задач (GitHub Projects), рев'ю pull request-ів, презентація |
