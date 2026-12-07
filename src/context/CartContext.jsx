import { createContext, useCallback, useContext, useMemo } from 'react';
import { MAX_QTY, getProduct } from '../data/products';
import { useLocalStorage } from '../hooks/useLocalStorage';

// Корзина хранится в localStorage: товары остаются после перезагрузки страницы
// и закрытия браузера, а между вкладками корзина синхронизируется.
const STORAGE_KEY = 'shop.cart.v1';
const EMPTY = [];

const CartContext = createContext(null);

const clampQty = (qty) => Math.max(0, Math.min(MAX_QTY, Math.floor(Number(qty) || 0)));

export function CartProvider({ children }) {
  const [stored, setStored] = useLocalStorage(STORAGE_KEY, EMPTY);

  // Строки корзины: данные о товаре берём из каталога, в хранилище — только id и количество.
  // Если товар исчез из каталога или данные испорчены, строка пропускается.
  const lines = useMemo(
    () =>
      (Array.isArray(stored) ? stored : [])
        .map((item) => ({ product: getProduct(item?.id), qty: clampQty(item?.qty) }))
        .filter((line) => line.product && line.qty > 0),
    [stored]
  );

  const count = useMemo(() => lines.reduce((sum, line) => sum + line.qty, 0), [lines]);
  const total = useMemo(
    () => lines.reduce((sum, line) => sum + line.product.price * line.qty, 0),
    [lines]
  );

  const qtyOf = useCallback(
    (id) => lines.find((line) => line.product.id === id)?.qty ?? 0,
    [lines]
  );

  const setQty = useCallback(
    (id, qty) => {
      const next = clampQty(qty);
      setStored((prev) => {
        const list = Array.isArray(prev) ? prev : [];
        if (next === 0) return list.filter((item) => item.id !== id); // 0 штук = удалить
        return list.some((item) => item.id === id)
          ? list.map((item) => (item.id === id ? { ...item, qty: next } : item))
          : [...list, { id, qty: next }];
      });
    },
    [setStored]
  );

  const addItem = useCallback(
    (id, qty = 1) => {
      setStored((prev) => {
        const list = Array.isArray(prev) ? prev : [];
        const current = list.find((item) => item.id === id)?.qty ?? 0;
        const next = clampQty(current + qty);
        return list.some((item) => item.id === id)
          ? list.map((item) => (item.id === id ? { ...item, qty: next } : item))
          : [...list, { id, qty: next }];
      });
    },
    [setStored]
  );

  const removeItem = useCallback((id) => setQty(id, 0), [setQty]);
  const clear = useCallback(() => setStored(EMPTY), [setStored]);

  const value = useMemo(
    () => ({ lines, count, total, qtyOf, addItem, setQty, removeItem, clear }),
    [lines, count, total, qtyOf, addItem, setQty, removeItem, clear]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
