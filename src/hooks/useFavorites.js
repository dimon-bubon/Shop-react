import { useIdList } from './useIdList';

// «Избранное» — список id товаров, который хранится в браузере
export const useFavorites = () => useIdList('shop.favorites.v1');
