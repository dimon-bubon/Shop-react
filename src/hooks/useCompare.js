import { useIdList } from './useIdList';

export const MAX_COMPARE = 3; // больше трёх колонок на телефоне не прочитать

// «Сравнение» — до трёх товаров
export const useCompare = () => useIdList('shop.compare.v1', MAX_COMPARE);
