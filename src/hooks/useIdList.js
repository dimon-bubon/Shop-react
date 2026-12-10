import { useCallback, useMemo } from 'react';
import { getProduct } from '../data/products';
import { useLocalStorage } from './useLocalStorage';

const EMPTY = [];

// Список id товаров в localStorage: основа для «Избранного» и «Сравнения».
// Id, которых уже нет в каталоге, и испорченные данные отбрасываются.
// max — предел длины списка (null — без ограничения).
export function useIdList(storageKey, max = null) {
  const [stored, setStored] = useLocalStorage(storageKey, EMPTY);

  const ids = useMemo(
    () => (Array.isArray(stored) ? stored : []).filter((id) => typeof id === 'string' && getProduct(id)),
    [stored]
  );

  const has = useCallback((id) => ids.includes(id), [ids]);

  // Возвращает 'added' | 'removed' | 'full' — по результату вызывающий покажет подходящее уведомление
  const toggle = useCallback(
    (id) => {
      if (ids.includes(id)) {
        setStored(ids.filter((item) => item !== id));
        return 'removed';
      }
      if (max !== null && ids.length >= max) return 'full';
      setStored([...ids, id]);
      return 'added';
    },
    [ids, max, setStored]
  );

  const remove = useCallback((id) => setStored(ids.filter((item) => item !== id)), [ids, setStored]);
  const clear = useCallback(() => setStored(EMPTY), [setStored]);

  return { ids, count: ids.length, has, toggle, remove, clear };
}
