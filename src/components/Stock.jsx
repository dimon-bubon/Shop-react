import { getProductStatus } from '../utils/product';

// Статус наличия: «В наличии» / «Под заказ, 3–5 дней» / «Запись открыта».
// Текст и тип статуса вычисляет getProductStatus (utils/product.js).
export default function Stock({ product, long = false }) {
  const status = getProductStatus(product);
  const modifier = status.code === 'order' ? 'stock--order' : 'stock--in';
  return <p className={`stock ${modifier}`}>{long ? status.details : status.label}</p>;
}
