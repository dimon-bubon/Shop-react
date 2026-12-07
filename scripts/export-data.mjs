// Выгружает каталог и данные магазина из src/data в JSON для сервера на Go:
//   src/data/products.js -> server/data/products.json
//   src/data/site.js     -> server/data/site.json
// Так цены, названия, телефон и условия доставки хранятся в одном месте, а сервер им доверяет,
// а не берёт цены из браузера. Запускайте после правки каталога: npm run export-data
import fs from 'node:fs';
import { products } from '../src/data/products.js';
import { SITE } from '../src/data/site.js';

const catalog = products.map((product) => ({
  id: product.id,
  title: product.title,
  category: product.category,
  price: product.price,
  oldPrice: product.oldPrice ?? 0,
  kind: product.kind ?? 'product',
  inStock: product.kind === 'service' ? true : Boolean(product.inStock),
  leadTime: product.leadTime ?? '',
}));

const site = {
  name: SITE.name,
  phone: SITE.phone,
  email: SITE.email,
  address: SITE.address,
  hours: SITE.hours,
  courierPrice: SITE.courierPrice,
  freeDeliveryFrom: SITE.freeDeliveryFrom,
  pickupPointPrice: SITE.pickupPointPrice,
};

fs.mkdirSync('server/data', { recursive: true });
fs.writeFileSync('server/data/products.json', `${JSON.stringify(catalog, null, 2)}\n`);
fs.writeFileSync('server/data/site.json', `${JSON.stringify(site, null, 2)}\n`);
console.log(`Готово: ${catalog.length} товаров -> server/data/products.json, данные магазина -> server/data/site.json`);
