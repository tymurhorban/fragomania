/* =====================================================================
   Fragomania — вирівнювання фото флаконів під формат сайту.

   Усі фото на сайті мають бути як оригінальні з дизайну:
   полотно 800×960, білий фон, флакон по центру, висотою ~70% кадру,
   «стоїть» на відстані ~8% від нижнього краю.

   Скрипт: прибирає білий фон довкола флакона → масштабує флакон →
   ставить його на біле полотно 800×960 → зберігає .webp →
   оновлює шлях до фото в data/fragrances.json.

   Запуск (потрібен пакет sharp: npm install):
     node scripts/normalize-images.js pdm-layton.jpg creed-aventus.jpg
     node scripts/normalize-images.js --all-jpg     ← усі .jpg у public/images
   ===================================================================== */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..');
const IMG_DIR = path.join(ROOT, 'public/images');
const DATA_PATH = path.join(ROOT, 'data/fragrances.json');

/* розміри, зняті з оригінальних фото дизайну */
const CANVAS = { width: 800, height: 960 };
const BOTTLE_MAX = { width: 480, height: 672 };   // 60% ширини, 70% висоти
const BOTTOM_GAP = 72;                            // ~8% знизу
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 };

async function normalize(file) {
  const src = path.join(IMG_DIR, file);
  const outName = file.replace(/\.(jpe?g|png|webp)$/i, '') + '.webp';
  const out = path.join(IMG_DIR, outName);

  /* 1. прибираємо білі поля довкола флакона */
  const bottle = await sharp(src)
    .flatten({ background: WHITE })
    .trim({ background: '#ffffff', threshold: 18 })
    .resize(BOTTLE_MAX.width, BOTTLE_MAX.height, { fit: 'inside', kernel: 'lanczos3' })
    .toBuffer({ resolveWithObject: true });

  /* 2. ставимо на біле полотно: по центру, з відступом знизу */
  const { width, height } = bottle.info;
  const left = Math.round((CANVAS.width - width) / 2);
  const top = CANVAS.height - BOTTOM_GAP - height;

  const result = await sharp({ create: { ...CANVAS, channels: 3, background: WHITE } })
    .composite([{ input: bottle.data, left, top }])
    .webp({ quality: 86 })
    .toBuffer();
  fs.writeFileSync(out, result);
  if (out !== src) fs.unlinkSync(src);
  return { from: file, to: outName, bottle: `${width}x${height}` };
}

(async () => {
  let files = process.argv.slice(2);
  if (files[0] === '--all-jpg') files = fs.readdirSync(IMG_DIR).filter((f) => /\.jpe?g$/i.test(f));
  if (!files.length) {
    console.log('Вкажи файли з public/images або --all-jpg');
    process.exit(1);
  }

  const list = JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));
  for (const file of files) {
    const r = await normalize(file);
    /* оновлюємо шлях у базі */
    list.forEach((f) => { if (f.img === '/images/' + r.from) f.img = '/images/' + r.to; });
    console.log(`${r.from} → ${r.to} (флакон ${r.bottle})`);
  }
  fs.writeFileSync(DATA_PATH, JSON.stringify(list, null, 2), 'utf-8');
  console.log('Готово. Шляхи в data/fragrances.json оновлено.');
})().catch((e) => { console.error(e.message); process.exit(1); });
