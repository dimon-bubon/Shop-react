import { createContext, useCallback, useContext, useMemo, useState } from 'react';

// Окно «Оформление заказа» одно на весь сайт; любая кнопка «Заказать» открывает его для своего товара.
// nonce увеличивается при каждом открытии — по нему форма в окне создаётся заново (пустая).
const OrderDialogContext = createContext(null);

export function OrderDialogProvider({ children }) {
  const [state, setState] = useState({ product: null, nonce: 0 });

  const openOrder = useCallback(
    (product) => setState((prev) => ({ product, nonce: prev.nonce + 1 })),
    []
  );
  const closeOrder = useCallback(() => setState((prev) => ({ ...prev, product: null })), []);

  const value = useMemo(
    () => ({ product: state.product, nonce: state.nonce, openOrder, closeOrder }),
    [state, openOrder, closeOrder]
  );
  return <OrderDialogContext.Provider value={value}>{children}</OrderDialogContext.Provider>;
}

export const useOrderDialog = () => useContext(OrderDialogContext);
