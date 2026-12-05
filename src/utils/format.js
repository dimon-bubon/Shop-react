// Небольшие функции форматирования для всего сайта.

// formatPrice (1500 -> «1 500 руб.») живёт в product.js вместе с остальными функциями товара
export { formatPrice } from './product';

// 4.6 -> «4,6»
export const formatRating = (value) =>
  Number(value).toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// plural(24, ['отзыв', 'отзыва', 'отзывов']) -> «отзыва»
export function plural(n, [one, few, many]) {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (last > 1 && last < 5) return few;
  if (last === 1) return one;
  return many;
}

export const withCount = (n, forms) => `${n} ${plural(n, forms)}`;

// '2026-09-28' -> «28 сентября 2026»
export function formatDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  return date
    .toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
    .replace(/\s?г\.$/, '');
}

// ISO-строка -> «28 сентября 2026, 14:05»
export function formatDateTime(iso) {
  const date = new Date(iso);
  const time = date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  return `${formatDate(date)}, ${time}`;
}

// Маска телефона +7 (900) 000-00-00 (та же логика, что была в main.js макета)
export function formatPhone(value) {
  let digits = value.replace(/\D/g, '');

  // Первая 7 или 8 — код страны, он уже есть в маске
  if (digits.startsWith('7') || digits.startsWith('8')) {
    digits = digits.slice(1);
  }
  digits = digits.slice(0, 10);

  if (digits.length === 0) return '';

  // Закрывающие символы добавляем только при следующей цифре, чтобы их можно было стереть Backspace
  let result = '+7 (' + digits.slice(0, 3);
  if (digits.length > 3) result += ') ' + digits.slice(3, 6);
  if (digits.length > 6) result += '-' + digits.slice(6, 8);
  if (digits.length > 8) result += '-' + digits.slice(8, 10);
  return result;
}

// Сегодняшняя дата в формате YYYY-MM-DD по местному времени (не UTC)
export function todayISO() {
  const now = new Date(Date.now() - new Date().getTimezoneOffset() * 60000);
  return now.toISOString().slice(0, 10);
}
