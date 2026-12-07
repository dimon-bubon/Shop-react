import { useMemo, useState } from 'react';
import { Link, useParams } from '../router';
import Breadcrumbs from '../components/Breadcrumbs';
import { Agreement, SelectField, TextArea, TextField } from '../components/Fields';
import { CATEGORIES, MAX_QTY, getProduct, products } from '../data/products';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useForm } from '../hooks/useForm';
import { useOrders } from '../hooks/useOrders';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatPhone, formatPrice, withCount } from '../utils/format';
import { email, integer, max, min, minLength, phone, required, when } from '../utils/validators';

// Страница оформления заказа работает в двух режимах:
//   /order и /order/:id  — один товар или услуга (выбор из списка + количество);
//   /order/cart          — оформление всей корзины.
export default function Order() {
  const { productId } = useParams();
  const isCartMode = productId === 'cart';
  usePageTitle(isCartMode ? 'Оформление заказа из корзины' : 'Оформление заказа');

  return <OrderForm key={productId ?? 'single'} isCartMode={isCartMode} preselected={getProduct(productId)} />;
}

function OrderForm({ isCartMode, preselected }) {
  const { user } = useAuth();
  const cart = useCart();
  const { addOrder } = useOrders();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState(null); // созданный заказ — тогда показываем экран «Заказ оформлен»

  const isDelivery = (all) => all.delivery === 'delivery';

  const rules = useMemo(
    () => ({
      product: [when(() => !isCartMode, required('Выберите значение из списка'))],
      quantity: [when(() => !isCartMode, required()), when(() => !isCartMode, integer()), when(() => !isCartMode, min(1)), when(() => !isCartMode, max(MAX_QTY))],
      name: [required(), minLength(2)],
      phone: [required(), phone()],
      email: [required(), email()],
      address: [when(isDelivery, required()), when(isDelivery, minLength(5))],
      agreement: [required('Подтвердите согласие на обработку данных')],
    }),
    [isCartMode]
  );

  const initialValues = {
    product: preselected?.id ?? '',
    quantity: '1',
    name: user?.name ?? '',
    phone: user?.phone ?? '',
    email: user?.email ?? '',
    delivery: 'delivery',
    address: user?.address ?? '',
    comment: '',
    agreement: false,
  };

  const form = useForm({
    initialValues,
    rules,
    masks: { phone: formatPhone },
    onSubmit: async (values) => {
      // Серверу нужны только id и количество: цены, скидку и бонусы он считает сам
      const items = isCartMode
        ? cart.lines.map(({ product, qty }) => ({ id: product.id, qty }))
        : [{ id: values.product, qty: Number(values.quantity) }];

      setSending(true);
      setError('');
      try {
        const created = await addOrder({
          items,
          contact: { name: values.name.trim(), email: values.email.trim(), phone: values.phone },
          delivery: values.delivery,
          address: values.delivery === 'delivery' ? values.address.trim() : '',
          comment: values.comment.trim(),
          topic: 'product',
        });
        if (isCartMode) cart.clear();
        setOrder(created);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (e) {
        setError(e.message);
      } finally {
        setSending(false);
      }
    },
  });

  // Предварительная сумма
  const selected = getProduct(form.values.product);
  const quantity = Number(form.values.quantity);
  const total = isCartMode
    ? cart.total
    : selected && Number.isInteger(quantity) && quantity > 0
      ? selected.price * quantity
      : null;

  const cartIsEmpty = isCartMode && cart.lines.length === 0 && !order;

  return (
    <>
      <Breadcrumbs
        items={
          isCartMode
            ? [{ label: 'Корзина', to: '/cart' }, { label: 'Оформление заказа' }]
            : [{ label: 'Оформление заказа' }]
        }
      />

      <div className="order-layout">
        <section className="order-box" aria-labelledby="order-title">
          <h1 id="order-title">Оформление заказа</h1>

          {order ? (
            <div className="order-done" role="status">
              <p className="order-dialog__success-icon" aria-hidden="true">&#10003;</p>
              <h2>Заказ оформлен!</h2>
              <p>
                Заказ №{order.number}:{' '}
                {order.items.length === 1
                  ? `«${order.items[0].title}», количество — ${order.items[0].qty}.`
                  : `${withCount(order.items.length, ['позиция', 'позиции', 'позиций'])} на сумму ${formatPrice(order.total)}.`}{' '}
                Мы свяжемся с вами, чтобы подтвердить детали.{order.points > 0 && ` Начислено бонусов: ${order.points}.`}
              </p>
              <div className="order-done__actions">
                {user && <Link className="button" to="/account">Мои заказы</Link>}
                <Link className={`button${user ? ' button--secondary' : ''}`} to="/catalog">Вернуться в каталог</Link>
                <Link className="button button--secondary" to="/">На главную</Link>
              </div>
              {!user && (
                <p className="order-summary__note">
                  Войдите в <Link to="/account">личный кабинет</Link> — следующие заказы будут сохраняться в вашей истории.
                </p>
              )}
            </div>
          ) : cartIsEmpty ? (
            <div className="empty-state">
              <h2>Корзина пуста</h2>
              <p>Добавьте товары в корзину, чтобы оформить заказ.</p>
              <Link className="button" to="/catalog">Перейти в каталог</Link>
            </div>
          ) : (
            <>
              <p className="order-box__lead">
                {isCartMode
                  ? 'Проверьте состав заказа и оставьте контакты — администратор свяжется с вами и подтвердит заказ.'
                  : 'Выберите товар или услугу и оставьте контакты — администратор свяжется с вами и подтвердит заказ.'}
              </p>

              <form onSubmit={form.handleSubmit} ref={form.formRef} noValidate>
                {error && <p className="form-error" role="alert">{error}</p>}
                {isCartMode ? (
                  <ul className="order-lines" aria-label="Состав заказа">
                    {cart.lines.map(({ product, qty }) => (
                      <li key={product.id}>
                        <span>{product.title} × {qty}</span>
                        <span>{formatPrice(product.price * qty)}</span>
                      </li>
                    ))}
                    <li className="order-lines__edit">
                      <Link to="/cart">Изменить состав корзины</Link>
                    </li>
                  </ul>
                ) : (
                  <div className="form-row form-row--wide-first">
                    <SelectField form={form} name="product" label="Товар или услуга" required>
                      <option value="">Выберите из каталога</option>
                      {CATEGORIES.map((category) => (
                        <optgroup label={category.label} key={category.id}>
                          {products
                            .filter((product) => product.category === category.id)
                            .map((product) => (
                              <option value={product.id} key={product.id}>
                                {product.title} — {formatPrice(product.price)}
                              </option>
                            ))}
                        </optgroup>
                      ))}
                    </SelectField>
                    <TextField
                      form={form}
                      name="quantity"
                      type="number"
                      label="Количество"
                      required
                      min={1}
                      max={MAX_QTY}
                      step={1}
                      inputMode="numeric"
                    />
                  </div>
                )}

                <div className="form-row">
                  <TextField form={form} name="name" label="Имя" required placeholder="Введите ваше имя" autoComplete="given-name" />
                  <TextField
                    form={form}
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    label="Телефон"
                    required
                    placeholder="+7 (900) 123-45-67"
                    autoComplete="tel"
                  />
                </div>

                <TextField form={form} name="email" type="email" label="E-mail" required placeholder="example@mail.ru" autoComplete="email" />

                <div className="form-field form-field--choice">
                  <fieldset className="choice-group">
                    <legend>Способ получения</legend>
                    <div className="choice-group__options">
                      <label className="choice">
                        <input
                          className="choice__input"
                          type="radio"
                          name="delivery"
                          value="delivery"
                          checked={form.values.delivery === 'delivery'}
                          onChange={form.handleChange}
                        />{' '}
                        Доставка
                      </label>
                      <label className="choice">
                        <input
                          className="choice__input"
                          type="radio"
                          name="delivery"
                          value="pickup"
                          checked={form.values.delivery === 'pickup'}
                          onChange={form.handleChange}
                        />{' '}
                        Самовывоз
                      </label>
                    </div>
                  </fieldset>
                </div>

                {form.values.delivery === 'delivery' && (
                  <TextField
                    form={form}
                    name="address"
                    label="Адрес доставки"
                    required
                    placeholder="Город, улица, дом, квартира"
                    autoComplete="street-address"
                  />
                )}

                <TextArea
                  form={form}
                  name="comment"
                  label="Комментарий"
                  rows={3}
                  placeholder="Удобное время для связи, пожелания по заказу"
                />

                <Agreement form={form} />

                <p className="order-dialog__note">
                  <span className="form-field__required" aria-hidden="true">*</span> — обязательные поля
                </p>

                <div className="form-actions">
                  <button className="button button--secondary" type="button" onClick={() => form.reset(initialValues)}>
                    Очистить
                  </button>
                  <button className="button" type="submit" disabled={sending}>
                    {sending ? 'Отправляем…' : 'Оформить заказ'}
                  </button>
                </div>
              </form>
            </>
          )}
        </section>

        <aside className="order-aside" aria-label="Сведения о заказе">
          <div className="order-summary">
            <h2>Предварительная сумма</h2>
            <p className="order-summary__total">
              <output data-testid="order-total">{total === null ? '—' : formatPrice(total)}</output>
            </p>
            <p className="order-summary__note">Стоимость доставки рассчитаем при подтверждении заказа.</p>
          </div>

          <section className="order-box" aria-labelledby="steps-title">
            <h2 id="steps-title">Как проходит заказ</h2>
            <ol className="steps">
              <li className="steps__item">
                <h3 className="steps__title">Заказ</h3>
                <p className="steps__text">Вы оформляете заказ на этой странице.</p>
              </li>
              <li className="steps__item">
                <h3 className="steps__title">Подтверждение</h3>
                <p className="steps__text">Администратор связывается с вами в течение дня.</p>
              </li>
              <li className="steps__item">
                <h3 className="steps__title">Отправка</h3>
                <p className="steps__text">Отправляем кофе и чай в течение двух дней.</p>
              </li>
            </ol>
          </section>
        </aside>
      </div>
    </>
  );
}
