import { useCallback, useSyncExternalStore } from 'react';
import { readKey, subscribeKey, writeKey } from '../utils/storage';

// Как useState, но значение хранится в localStorage и одинаково во всех компонентах и вкладках.
// ВАЖНО: fallback должен быть константой уровня модуля (const EMPTY = []), а не новым объектом
// на каждый рендер — иначе React решит, что данные постоянно меняются.
export function useLocalStorage(key, fallback) {
  const subscribe = useCallback((callback) => subscribeKey(key, callback), [key]);
  const getSnapshot = useCallback(() => readKey(key, fallback), [key, fallback]);
  const value = useSyncExternalStore(subscribe, getSnapshot, () => fallback);

  const setValue = useCallback(
    (next) => {
      const current = readKey(key, fallback);
      writeKey(key, typeof next === 'function' ? next(current) : next);
    },
    [key, fallback]
  );

  return [value, setValue];
}
