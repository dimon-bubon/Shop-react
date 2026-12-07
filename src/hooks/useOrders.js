import { useCallback } from 'react';
import { api } from '../api';

// Заказы хранятся на сервере. Браузер отправляет только id товаров и количество:
// названия, цены, скидки и бонусы сервер считает сам.
export const orderStatusLabel = { new: 'Принят, ждёт подтверждения' };

export function useOrders() {
  // payload: { items: [{id, qty}], contact: {name, email, phone}, delivery, address, comment, topic, contactDate }
  // Возвращает созданный заказ или бросает ApiError с текстом для покупателя.
  const addOrder = useCallback(async (payload) => {
    const data = await api('/api/orders', { method: 'POST', body: payload });
    return data.order;
  }, []);

  return { addOrder };
}
