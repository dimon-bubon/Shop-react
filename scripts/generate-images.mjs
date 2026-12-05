// Готовит адаптивные изображения из исходных SVG (папка images-src) в public/images:
//   product-*.svg  -> product-<имя>-480|640|960.webp и .jpg   (для srcset)
//   hero-*.svg     -> hero-mobile|tablet|desktop.webp и .jpg  (для <picture>)
// Запуск: npm install && npm run images
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SRC = 'images-src';
const OUT = 'public/images';
const PRODUCT_WIDTHS = [480, 640, 960];

fs.mkdirSync(OUT, { recursive: true });

async function save(svgPath, width, outBase) {
  const image = sharp(svgPath, { density: 144 }).resize({ width });
  await image.clone().webp({ quality: 80 }).toFile(`${outBase}.webp`);
  await image.clone().jpeg({ quality: 82, mozjpeg: true }).toFile(`${outBase}.jpg`);
}

for (const file of fs.readdirSync(SRC).filter((name) => name.endsWith('.svg'))) {
  const name = path.basename(file, '.svg');
  const svgPath = path.join(SRC, file);

  if (name.startsWith('hero-')) {
    const { width } = await sharp(svgPath).metadata(); // hero отдаём в «родном» размере
    await save(svgPath, width, path.join(OUT, name));
  } else {
    for (const width of PRODUCT_WIDTHS) {
      await save(svgPath, width, path.join(OUT, `${name}-${width}`));
    }
  }
}
console.log('Готово: изображения в', OUT);
