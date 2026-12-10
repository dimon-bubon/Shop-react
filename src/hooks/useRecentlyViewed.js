import { useCallback, useMemo } from 'react';
import { getProduct } from '../data/products';
import { useLocalStorage } from './useLocalStorage';

const KEY = 'shop.recent.v1';
const LIMIT = 8;
const EMPTY = [];

// «Вы недавно смотрели»: последний просмотренный товар — первый в списке, повторы схлопываются
export function useRecentlyViewed() {
  const [stored, setStored] = useLocalStorage(KEY, EMPTY);

  const ids = useMemo(
    () => (Array.isArray(stored) ? stored : []).filter((id) => typeof id === 'string' && getProduct(id)),
    [stored]
  );

  const push = useCallback(
    (id) => {
      const current = Array.isArray(stored) ? stored : [];
      if (current[0] === id) return; // уже первый — лишний раз не пишем
      setStored([id, ...current.filter((item) => item !== id)].slice(0, LIMIT));
    },
    [stored, setStored]
  );

  const clear = useCallback(() => setStored(EMPTY), [setStored]);

  return { ids, push, clear };
}
