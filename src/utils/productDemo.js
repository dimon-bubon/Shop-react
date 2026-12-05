// Вывод результатов работы функций из product.js в консоль браузера.
// Откройте DevTools (F12) → Console → раскройте группу «[ShopProject] Функции для товаров».

import { calcDiscount, calcSavings, formatPrice, getBadge, getProductStatus, getShortDescription } from './product';

// Короткое представление значения для таблицы типов
const preview = (value) => {
  if (Array.isArray(value)) return `[${value.length} элемент(а/ов)]`;
  if (value !== null && typeof value === 'object') return '{…}';
  return String(value);
};

export function runProductDemo(products) {
  const sale = products.find((item) => item.oldPrice) ?? products[0];
  const first = products[0];

  console.groupCollapsed('%c[ShopProject] Функции для товаров', 'color:#0057b8;font-weight:bold');

  // 1. Типы данных: строки, числа, логические значения, объект
  console.log('1) Объект товара:', first);
  console.table(
    Object.entries(first)
      .filter(([, value]) => ['string', 'number', 'boolean'].includes(typeof value))
      .map(([field, value]) => ({ поле: field, тип: typeof value, значение: preview(value) }))
  );

  // 2. Арифметические операторы
  console.log('2) Арифметические операторы');
  console.log(`   ${sale.oldPrice} - ${sale.price} =`, sale.oldPrice - sale.price, '(экономия)');
  console.log(`   ${sale.price} * 3 =`, sale.price * 3, '(три штуки)');
  console.log(`   ${sale.price} / 2 =`, sale.price / 2, '(половина)');
  console.log(`   ${sale.price} % 1000 =`, sale.price % 1000, '(остаток от деления)');

  // 3. Операторы сравнения и логические операторы
  console.log('3) Сравнение и логика');
  console.log(`   price > 1000:`, first.price > 1000);
  console.log(`   price === 1000:`, first.price === 1000);
  console.log(`   inStock && price < 2000:`, first.inStock && first.price < 2000);
  console.log(`   isHit || isNew:`, Boolean(first.isHit || first.isNew));
  console.log(`   !inStock:`, !first.inStock);

  // 4. Результаты функций
  console.log('4) Функции');
  console.log(`   formatPrice(${sale.price}) →`, formatPrice(sale.price));
  console.log(`   formatPrice('abc') →`, formatPrice('abc'));
  console.log(`   calcDiscount(${sale.price}, ${sale.oldPrice}) →`, `${calcDiscount(sale.price, sale.oldPrice)}%`);
  console.log(`   calcSavings(${sale.price}, ${sale.oldPrice}) →`, formatPrice(calcSavings(sale.price, sale.oldPrice)));
  console.log(`   getProductStatus('${first.title}') →`, getProductStatus(first));
  console.log(`   getShortDescription('${first.title}', 40) →`, getShortDescription(first, 40));

  // 5. Все товары каталога одной таблицей
  console.log('5) Каталог');
  console.table(
    products.map((item) => ({
      товар: item.title,
      цена: formatPrice(item.price),
      скидка: `${calcDiscount(item.price, item.oldPrice)}%`,
      бейдж: getBadge(item)?.text ?? '—',
      статус: getProductStatus(item).label,
      описание: getShortDescription(item, 60),
    }))
  );

  console.groupEnd();
}
