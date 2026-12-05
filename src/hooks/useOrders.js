import { useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocalStorage } from './useLocalStorage';

// Заявки (заказы). Без backend они сохраняются в localStorage; если пользователь вошёл
// в аккаунт, заявка привязывается к нему и появляется в личном кабинете.
const ORDERS_KEY = 'shop.orders';
const EMPTY = [];

export function useOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useLocalStorage(ORDERS_KEY, EMPTY);

  const myOrders = useMemo(
    () =>
      user
        ? (Array.isArray(orders) ? orders : [])
            .filter((order) => order.userId === user.id)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        : [],
    [orders, user]
  );

  // payload: { items: [{id, title, price, qty}], contact: {name, email, phone}, delivery, address, comment, topic }
  const addOrder = useCallback(
    (payload) => {
      let created;
      setOrders((prev) => {
        const list = Array.isArray(prev) ? prev : [];
        const lastNumber = list.reduce((max, order) => Math.max(max, order.number), 1000);
        created = {
          ...payload,
          number: lastNumber + 1,
          userId: user?.id ?? null,
          createdAt: new Date().toISOString(),
          total: payload.items.reduce((sum, item) => sum + item.price * item.qty, 0),
          status: 'new',
        };
        return [...list, created];
      });
      return created;
    },
    [user, setOrders]
  );

  return { myOrders, addOrder };
}

export const orderStatusLabel = { new: 'Принята, ждёт подтверждения менеджером' };
