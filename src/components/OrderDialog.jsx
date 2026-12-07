import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useOrderDialog } from '../context/OrderDialogContext';
import { useForm } from '../hooks/useForm';
import { useOrders } from '../hooks/useOrders';
import { formatPhone, formatPrice, todayISO } from '../utils/format';
import { email, minLength, notPast, phone, required } from '../utils/validators';
import { Agreement, SelectField, TextArea, TextField } from './Fields';
import { CloseIcon } from './Icons';

// Модальное окно «Оформление заказа» на нативном <dialog>:
// Esc, затемнение и блокировка прокрутки страницы обеспечивает браузер.
export default function OrderDialog() {
  const { product, nonce, closeOrder } = useOrderDialog();
  const dialogRef = useRef(null);
  const pressedOnBackdrop = useRef(false);

  // Пока окно плавно закрывается (0,2 с), его содержимое ещё нужно; потом форма убирается из DOM,
  // чтобы скрытая копия формы не оставалась на странице.
  const [lingering, setLingering] = useState(null);
  useEffect(() => {
    if (product) {
      setLingering(product);
      return undefined;
    }
    const timer = window.setTimeout(() => setLingering(null), 300);
    return () => window.clearTimeout(timer);
  }, [product]);
  const shown = product ?? lingering;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (product && !dialog.open) {
      dialog.showModal();
      dialog.querySelector('[data-autofocus]')?.focus();
    }
    if (!product && dialog.open) dialog.close();
  }, [product, nonce]);

  return (
    <dialog
      ref={dialogRef}
      className="order-dialog"
      aria-labelledby={shown ? 'order-dialog-title' : undefined} // заголовок есть в DOM только пока окно открыто
      onClose={closeOrder} // срабатывает и при закрытии клавишей Esc
      // Закрываем по клику на затемнение. Запоминаем, где нажали кнопку мыши, чтобы выделение
      // текста с выходом за границы окна не закрывало его.
      onPointerDown={(event) => {
        pressedOnBackdrop.current = event.target === dialogRef.current;
      }}
      onClick={(event) => {
        if (pressedOnBackdrop.current && event.target === dialogRef.current) closeOrder();
      }}
    >
      {shown && <OrderDialogContent key={nonce} product={shown} onClose={closeOrder} />}
    </dialog>
  );
}

function OrderDialogContent({ product, onClose }) {
  const { user } = useAuth();
  const { addOrder } = useOrders();
  const [order, setOrder] = useState(null); // после отправки — созданный заказ
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const successButton = useRef(null);
  const today = useMemo(() => todayISO(), []);

  const rules = useMemo(
    () => ({
      name: [required(), minLength(2)],
      email: [required(), email()],
      phone: [required(), phone()],
      date: [notPast(today)],
      topic: [required('Выберите значение из списка')],
      agreement: [required('Подтвердите согласие на обработку данных')],
    }),
    [today]
  );

  const form = useForm({
    // Если пользователь вошёл в аккаунт, контакты подставляются из профиля
    initialValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      date: '',
      topic: product.kind === 'service' ? 'consultation' : 'product',
      comment: '',
      agreement: false,
    },
    rules,
    masks: { phone: formatPhone },
    onSubmit: async (values) => {
      setSending(true);
      setError('');
      try {
        // Цену сервер возьмёт из своего каталога — отправляем только id и количество
        const created = await addOrder({
          items: [{ id: product.id, qty: 1 }],
          contact: { name: values.name.trim(), email: values.email.trim(), phone: values.phone },
          contactDate: values.date || '',
          topic: values.topic,
          comment: values.comment.trim(),
          delivery: '',
          address: '',
        });
        setOrder(created);
      } catch (e) {
        setError(e.message);
      } finally {
        setSending(false);
      }
    },
  });

  useEffect(() => {
    if (order) successButton.current?.focus();
  }, [order]);

  return (
    <div className="order-dialog__inner">
      <div className="order-dialog__head">
        <h2 className="order-dialog__title" id="order-dialog-title">{product.kind === 'service' ? 'Запись на занятие' : 'Оформление заказа'}</h2>
        <button className="order-dialog__close" type="button" onClick={onClose} aria-label="Закрыть окно">
          <CloseIcon width={22} height={22} />
        </button>
      </div>

      <p className="order-dialog__product">
        <span>{product.kind === 'service' ? 'Занятие:' : 'Товар:'}</span> <strong>{product.title}</strong> <span>— {formatPrice(product.price)}</span>
      </p>

      {order ? (
        <div className="order-dialog__success" role="status">
          <p className="order-dialog__success-icon" aria-hidden="true">&#10003;</p>
          <h3 className="order-dialog__success-title">{product.kind === 'service' ? 'Вы записаны!' : 'Заказ оформлен!'}</h3>
          <p>
            Заказ №{order.number}: «{product.title}». Мы свяжемся с вами, чтобы подтвердить детали.{order.points > 0 && ` Начислено бонусов: ${order.points}.`}
          </p>
          <button className="button" type="button" onClick={onClose} ref={successButton}>
            Закрыть
          </button>
        </div>
      ) : (
        <form className="order-form" onSubmit={form.handleSubmit} ref={form.formRef} noValidate>
          {error && <p className="form-error" role="alert">{error}</p>}
          <TextField
            form={form}
            name="name"
            label="Имя"
            required
            placeholder="Введите ваше имя"
            autoComplete="given-name"
            data-autofocus
          />
          <TextField
            form={form}
            name="email"
            type="email"
            label="E-mail"
            required
            placeholder="example@mail.ru"
            autoComplete="email"
          />
          <TextField
            form={form}
            name="phone"
            type="tel"
            inputMode="tel"
            label="Телефон"
            required
            placeholder="+7 (900) 123-45-67"
            hint="Формат: +7 (900) 123-45-67"
            autoComplete="tel"
          />
          <TextField form={form} name="date" type="date" label="Удобная дата для звонка" min={today} />
          <SelectField form={form} name="topic" label="Тема обращения" required>
            <option value="">Выберите тему</option>
            <option value="product">Заказ товара</option>
            <option value="consultation">Запись на мастер-класс</option>
            <option value="delivery">Вопрос по доставке</option>
          </SelectField>
          <TextArea
            form={form}
            name="comment"
            label="Комментарий"
            rows={3}
            placeholder="Укажите дополнительную информацию"
          />
          <Agreement form={form} />

          <p className="order-dialog__note">
            <span className="form-field__required" aria-hidden="true">*</span> — обязательные поля
          </p>

          <div className="form-actions">
            <button className="button button--secondary" type="button" onClick={onClose}>
              Отмена
            </button>
            <button className="button" type="submit" disabled={sending}>
              {sending ? 'Отправляем…' : product.kind === 'service' ? 'Записаться' : 'Оформить заказ'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
