// Готовит адаптивные изображения для сайта в папку images.
//
// Для каждой картинки берётся настоящая фотография из images-src/photos (jpg, png, webp),
// а если её нет — временная заглушка из images-src/placeholders.
//   товары: <имя>-480|640|960.webp и .jpg   (для srcset, обрезка 4:3)
//   hero:   hero-mobile|tablet|desktop.webp и .jpg   (для <picture>, 16:9)
//           Для hero достаточно одной фотографии hero.jpg — из неё получатся все три размера.
//           Если нужны разные кадры для телефона, планшета и компьютера, положите hero-mobile.jpg и т. д.
//   preview.jpg — картинка для превью ссылки в соцсетях (1200×630), берётся из hero.
//
// Запуск: npm install && npm run images
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const PHOTOS = 'images-src/photos';
const PLACEHOLDERS = 'images-src/placeholders';
const OUT = 'images';
const PRODUCT_WIDTHS = [480, 640, 960];
const HERO_SIZES = { 'hero-mobile': [640, 360], 'hero-tablet': [768, 432], 'hero-desktop': [1040, 585] };
const EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.avif'];

fs.mkdirSync(OUT, { recursive: true });

const findPhoto = (name) => EXTENSIONS.map((ext) => path.join(PHOTOS, name + ext)).find((file) => fs.existsSync(file));

async function save(source, width, height, outBase) {
  const image = sharp(source, { density: 144 })
    .rotate() // учитываем поворот из EXIF у фотографий с телефона
    .resize({ width, height, fit: 'cover', position: 'attention' }); // обрезаем по самому «важному» месту кадра
  await image.clone().webp({ quality: 80 }).toFile(`${outBase}.webp`);
  await image.clone().jpeg({ quality: 82, mozjpeg: true }).toFile(`${outBase}.jpg`);
}

const names = fs
  .readdirSync(PLACEHOLDERS)
  .filter((file) => file.endsWith('.svg'))
  .map((file) => path.basename(file, '.svg'));

const usedPhotos = [];
const usedPlaceholders = [];

for (const name of names) {
  const placeholder = path.join(PLACEHOLDERS, `${name}.svg`);
  const isHero = name in HERO_SIZES;
  const photo = findPhoto(name) ?? (isHero ? findPhoto('hero') : undefined);
  const source = photo ?? placeholder;
  (photo ? usedPhotos : usedPlaceholders).push(name);

  if (isHero) {
    const [width, height] = HERO_SIZES[name];
    await save(source, width, height, path.join(OUT, name));
  } else {
    for (const width of PRODUCT_WIDTHS) {
      await save(source, width, Math.round((width * 3) / 4), path.join(OUT, `${name}-${width}`));
    }
  }
}

// Превью для соцсетей
const heroSource = findPhoto('hero-desktop') ?? findPhoto('hero') ?? path.join(PLACEHOLDERS, 'hero-desktop.svg');
await sharp(heroSource, { density: 144 }).rotate().resize({ width: 1200, height: 630, fit: 'cover', position: 'attention' }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(OUT, 'preview.jpg'));

console.log(`Готово: ${names.length} картинок в ${OUT}`);
console.log(`  с настоящими фото: ${usedPhotos.length}`);
if (usedPlaceholders.length) console.log(`  пока с заглушками (${usedPlaceholders.length}): ${usedPlaceholders.join(', ')}`);
