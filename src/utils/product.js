// Функции для работы с данными товара.
//
// Здесь используются основы JavaScript из практического занятия:
//   • типы данных: строки (title), числа (price), логические значения (inStock), объект (product);
//   • арифметические операторы:  -  *  /  +  %
//   • операторы сравнения:       >  <  >=  ===  !==
//   • логические операторы:      &&  ||  !  ??
// Результат работы функций выводится на страницу (карточки, корзина) и в консоль браузера
// (см. productDemo.js — откройте DevTools → Console).

const CURRENCY = 'руб.';

/**
 * Форматирует цену: 1500 → «1 500 руб.»
 * @param {number} price — цена числом
 * @returns {string}
 */
export function formatPrice(price) {
  // Проверка типа и значения: логическое ИЛИ (||) объединяет условия
  if (typeof price !== 'number' || Number.isNaN(price) || price < 0) {
    return 'Цена не указана';
  }
  return `${price.toLocaleString('ru-RU')} ${CURRENCY}`;
}

/**
 * Считает скидку в процентах между старой и текущей ценой.
 * Пример: oldPrice 1900, price 1500 → (1 − 1500 / 1900) × 100 ≈ 21 %.
 * @returns {number} целое число процентов; 0, если скидки нет
 */
export function calcDiscount(price, oldPrice) {
  // Скидка есть, только если старая цена — число И она больше текущей (&& — логическое И)
  const hasDiscount = typeof oldPrice === 'number' && oldPrice > price;
  if (!hasDiscount) return 0;

  return Math.round((1 - price / oldPrice) * 100); // арифметика: деление, вычитание, умножение
}

/**
 * Сколько рублей экономит покупатель: старая цена минус текущая.
 */
export function calcSavings(price, oldPrice) {
  return calcDiscount(price, oldPrice) > 0 ? oldPrice - price : 0;
}

/**
 * Определяет статус товара по его полям.
 * @returns {{ code: 'in' | 'order' | 'open', label: string, details: string }}
 *   code    — для CSS-класса и фильтров;
 *   label   — короткая подпись на карточке;
 *   details — подробный текст на странице товара.
 */
export function getProductStatus(product) {
  const isService = product.kind === 'service';

  if (isService) {
    return { code: 'open', label: 'Запись открыта', details: 'Запись открыта, менеджер согласует время' };
  }
  if (product.inStock) {
    return { code: 'in', label: 'В наличии', details: 'В наличии, отправим в день заявки' };
  }

  // Товара нет на складе: срок поставки берём из объекта; ?? подставляет значение по умолчанию
  const leadTime = product.leadTime ?? '3–5 дней';
  return { code: 'order', label: `Под заказ, ${leadTime}`, details: `Под заказ, привезём за ${leadTime}` };
}

/**
 * Бейдж на карточке: скидка важнее «Новинки», «Новинка» — важнее «Хита».
 * @returns {{ type: 'sale' | 'new' | 'hit', text: string } | null}
 */
export function getBadge(product) {
  const discount = calcDiscount(product.price, product.oldPrice);

  if (discount > 0) return { type: 'sale', text: `Скидка −${discount}%` };
  if (product.isNew) return { type: 'new', text: 'Новинка' };
  if (product.isHit) return { type: 'hit', text: 'Хит' };
  return null;
}

/**
 * Формирует краткое описание: «Название: описание…», не длиннее maxLength символов.
 * Обрезает по границе слова и добавляет многоточие.
 */
export function getShortDescription(product, maxLength = 70) {
  const text = `${product.title}: ${product.description}`;
  if (text.length <= maxLength) return text;

  const cut = text.slice(0, maxLength - 1); // оставляем место под «…»
  const lastSpace = cut.lastIndexOf(' ');
  // Режем по последнему пробелу, если он не слишком близко к началу
  const body = lastSpace > maxLength / 2 ? cut.slice(0, lastSpace) : cut;

  return `${body.trimEnd().replace(/[.,;:—-]+$/, '')}…`;
}
