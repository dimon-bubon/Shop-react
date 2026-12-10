import { useCallback, useMemo } from 'react';
import { ratingStats } from '../utils/reviews';
import { todayISO } from '../utils/format';
import { useLocalStorage } from './useLocalStorage';

// Отзывы, написанные на сайте, хранятся в браузере: { [id товара]: [отзыв, ...] }, свежие — первыми.
// Они показываются в карточке товара вместе с отзывами из каталога и меняют его рейтинг.
const KEY = 'shop.reviews.v1';
const EMPTY = {};
const EMPTY_LIST = [];

const isReview = (item) =>
  item && typeof item.id === 'string' && typeof item.author === 'string' && typeof item.text === 'string' &&
  Number.isInteger(item.rating) && item.rating >= 1 && item.rating <= 5 && typeof item.date === 'string';

export const useAllReviews = () => useLocalStorage(KEY, EMPTY);

const listFor = (all, productId) => {
  const list = all && typeof all === 'object' ? all[productId] : null;
  return Array.isArray(list) ? list.filter(isReview) : EMPTY_LIST;
};

// Рейтинг товара с учётом отзывов покупателя (для карточек в каталоге)
export function useRatingStats(product) {
  const [all] = useAllReviews();
  return useMemo(() => ratingStats(product, listFor(all, product.id)), [all, product]);
}

// Отзывы одного товара: свои отзывы, пересчитанный рейтинг и действия
export function useProductReviews(product) {
  const [all, setAll] = useAllReviews();
  const mine = useMemo(() => listFor(all, product.id), [all, product.id]);
  const stats = useMemo(() => ratingStats(product, mine), [product, mine]);

  const add = useCallback(
    ({ author, rating, text, pros, cons }) => {
      const review = {
        id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        author: author.trim(),
        rating: Number(rating),
        date: todayISO(),
        text: text.trim(),
        ...(pros?.trim() && { pros: pros.trim() }),
        ...(cons?.trim() && { cons: cons.trim() }),
      };
      setAll((prev) => {
        const base = prev && typeof prev === 'object' ? prev : {};
        return { ...base, [product.id]: [review, ...listFor(base, product.id)] };
      });
      return review;
    },
    [product.id, setAll]
  );

  const remove = useCallback(
    (reviewId) =>
      setAll((prev) => {
        const base = prev && typeof prev === 'object' ? prev : {};
        return { ...base, [product.id]: listFor(base, product.id).filter((review) => review.id !== reviewId) };
      }),
    [product.id, setAll]
  );

  return { mine, stats, add, remove };
}
