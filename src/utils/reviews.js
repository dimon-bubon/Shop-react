// Расчёты по отзывам: пересчёт рейтинга с учётом отзывов покупателя, сортировка и фильтр.

// Рейтинг и число отзывов товара вместе с отзывами, оставленными на этом сайте.
// Берём среднее взвешенное: исходный рейтинг × исходное число отзывов + оценки новых.
export function ratingStats(product, mine = []) {
  const baseCount = product.reviewsCount ?? 0;
  const count = baseCount + mine.length;
  const sum = (product.rating ?? 0) * baseCount + mine.reduce((total, review) => total + review.rating, 0);
  const rating = count > 0 ? Math.round((sum / count) * 10) / 10 : 0;

  // Распределение оценок: [5★, 4★, 3★, 2★, 1★]
  const base = product.breakdown ?? (mine.length > 0 ? [0, 0, 0, 0, 0] : null);
  const breakdown = base ? base.map((n, index) => n + mine.filter((review) => review.rating === 5 - index).length) : null;

  return { rating, count, breakdown };
}

export const REVIEW_SORTS = {
  new: { label: 'Сначала новые', compare: (a, b) => b.date.localeCompare(a.date) },
  high: { label: 'Сначала с высокой оценкой', compare: (a, b) => b.rating - a.rating || b.date.localeCompare(a.date) },
  low: { label: 'Сначала с низкой оценкой', compare: (a, b) => a.rating - b.rating || b.date.localeCompare(a.date) },
};

// stars: 'all' или число 1–5. Array.sort устойчивый: при равенстве порядок сохраняется
// (поэтому свежие отзывы покупателя, добавленные в начало списка, остаются выше).
export function prepareReviews(reviews, sort, stars) {
  const filtered = stars === 'all' ? reviews : reviews.filter((review) => review.rating === Number(stars));
  return [...filtered].sort(REVIEW_SORTS[sort].compare);
}

export const RATING_WORDS = { 1: 'Ужасно', 2: 'Плохо', 3: 'Нормально', 4: 'Хорошо', 5: 'Отлично' };
