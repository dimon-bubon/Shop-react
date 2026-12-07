import { useEffect, useMemo, useState } from 'react';
import { Link } from '../router';
import { api } from '../api';
import Breadcrumbs from '../components/Breadcrumbs';
import { Agreement, TextField } from '../components/Fields';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useForm } from '../hooks/useForm';
import { orderStatusLabel } from '../hooks/useOrders';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatDate, formatDateTime, formatPhone, formatPrice } from '../utils/format';
import { email, minLength, password, phone, required, sameAs } from '../utils/validators';

export default function Account() {
  const { user } = useAuth();
  usePageTitle(user ? 'Личный кабинет' : 'Вход и регистрация');

  return (
    <>
      <Breadcrumbs items={[{ label: 'Личный кабинет' }]} />
      {user ? <Cabinet user={user} /> : <AuthPanel />}
    </>
  );
}

/* ---------- Вход и регистрация ---------- */

function AuthPanel() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'

  return (
    <section className="auth" aria-labelledby="auth-title">
      <h1 id="auth-title">Личный кабинет</h1>
      <p className="auth__lead">
        Войдите, чтобы видеть историю заказов и не вводить контакты каждый раз.
      </p>

      <div className="tabs" role="group" aria-label="Вход или регистрация">
        <button type="button" className="tabs__button" aria-pressed={mode === 'login'} onClick={() => setMode('login')}>
          Вход
        </button>
        <button type="button" className="tabs__button" aria-pressed={mode === 'register'} onClick={() => setMode('register')}>
          Регистрация
        </button>
      </div>

      {mode === 'login' ? <LoginForm /> : <RegisterForm />}

      <p className="auth__note">
        Данные профиля и заказов хранятся на сервере магазина.
      </p>
    </section>
  );
}

function LoginForm() {
  const { login } = useAuth();
  const { notify } = useToast();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const rules = useMemo(() => ({ email: [required(), email()], password: [required()] }), []);
  const form = useForm({
    initialValues: { email: '', password: '' },
    rules,
    onSubmit: async (values) => {
      setPending(true);
      setError('');
      const result = await login(values);
      setPending(false);
      if (result.ok) notify('Вы вошли в личный кабинет');
      else setError(result.error);
    },
  });

  return (
    <form className="auth__form" onSubmit={form.handleSubmit} ref={form.formRef} noValidate>
      {error && <p className="form-error" role="alert">{error}</p>}
      <TextField form={form} name="email" type="email" label="E-mail" required autoComplete="email" placeholder="example@mail.ru" />
      <TextField form={form} name="password" type="password" label="Пароль" required autoComplete="current-password" />
      <button className="button" type="submit" disabled={pending}>
        {pending ? 'Входим…' : 'Войти'}
      </button>
    </form>
  );
}

function RegisterForm() {
  const { register } = useAuth();
  const { notify } = useToast();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const rules = useMemo(
    () => ({
      name: [required(), minLength(2)],
      email: [required(), email()],
      phone: [phone()],
      password: [required(), password()],
      password2: [required('Повторите пароль'), sameAs('password', 'Пароли не совпадают')],
      agreement: [required('Подтвердите согласие на обработку данных')],
    }),
    []
  );
  const form = useForm({
    initialValues: { name: '', email: '', phone: '', password: '', password2: '', agreement: false },
    rules,
    masks: { phone: formatPhone },
    onSubmit: async (values) => {
      setPending(true);
      setError('');
      const result = await register(values);
      setPending(false);
      if (result.ok) notify('Аккаунт создан, добро пожаловать!');
      else setError(result.error);
    },
  });

  return (
    <form className="auth__form" onSubmit={form.handleSubmit} ref={form.formRef} noValidate>
      {error && <p className="form-error" role="alert">{error}</p>}
      <TextField form={form} name="name" label="Имя" required autoComplete="name" placeholder="Как вас зовут" />
      <TextField form={form} name="email" type="email" label="E-mail" required autoComplete="email" placeholder="example@mail.ru" />
      <TextField
        form={form}
        name="phone"
        type="tel"
        inputMode="tel"
        label="Телефон"
        autoComplete="tel"
        placeholder="+7 (900) 123-45-67"
      />
      <TextField form={form} name="password" type="password" label="Пароль" required autoComplete="new-password" hint="Не короче 6 символов" />
      <TextField form={form} name="password2" type="password" label="Повторите пароль" required autoComplete="new-password" />
      <Agreement form={form} />
      <button className="button" type="submit" disabled={pending}>
        {pending ? 'Создаём аккаунт…' : 'Зарегистрироваться'}
      </button>
    </form>
  );
}

/* ---------- Личный кабинет ---------- */

function Cabinet({ user }) {
  const { logout } = useAuth();
  const { notify } = useToast();
  const [tab, setTab] = useState('profile'); // 'profile' | 'orders'

  return (
    <section className="cabinet" aria-labelledby="cabinet-title">
      <div className="cabinet__head">
        <div>
          <h1 id="cabinet-title">Здравствуйте, {user.name.split(' ')[0]}!</h1>
          <p className="cabinet__meta">{user.email} · с нами с {formatDate(user.createdAt)}</p>
        </div>
        <button
          className="button button--secondary"
          type="button"
          onClick={() => {
            logout();
            notify('Вы вышли из личного кабинета');
          }}
        >
          Выйти
        </button>
      </div>

      <LoyaltyCard />

      <div className="tabs" role="group" aria-label="Разделы кабинета">
        <button type="button" className="tabs__button" aria-pressed={tab === 'profile'} onClick={() => setTab('profile')}>
          Профиль
        </button>
        <button type="button" className="tabs__button" aria-pressed={tab === 'orders'} onClick={() => setTab('orders')}>
          Мои заказы
        </button>
      </div>

      {tab === 'profile' ? <ProfileForm user={user} /> : <OrdersList />}
    </section>
  );
}

function ProfileForm({ user }) {
  const { updateProfile } = useAuth();
  const { notify } = useToast();

  const rules = useMemo(
    () => ({ name: [required(), minLength(2)], phone: [phone()], address: [minLength(5)] }),
    []
  );
  const form = useForm({
    initialValues: { name: user.name, phone: user.phone ?? '', address: user.address ?? '' },
    rules,
    masks: { phone: formatPhone },
    onSubmit: async (values) => {
      try {
        await updateProfile({ name: values.name.trim(), phone: values.phone, address: values.address.trim() });
        notify('Данные сохранены');
      } catch (error) {
        notify(error.message);
      }
    },
  });

  return (
    <form className="cabinet__panel" onSubmit={form.handleSubmit} ref={form.formRef} noValidate>
      <h2>Контактные данные</h2>
      <p className="cabinet__hint">Они подставляются при оформлении заказа.</p>

      <div className="form-field">
        <label htmlFor="profile-email">E-mail</label>
        <input id="profile-email" type="email" value={user.email} readOnly aria-describedby="profile-email-hint" />
        <small id="profile-email-hint">E-mail используется для входа, изменить его нельзя.</small>
      </div>

      <TextField form={form} name="name" label="Имя" required autoComplete="name" />
      <TextField form={form} name="phone" type="tel" inputMode="tel" label="Телефон" autoComplete="tel" placeholder="+7 (900) 123-45-67" />
      <TextField form={form} name="address" label="Адрес доставки" autoComplete="street-address" placeholder="Город, улица, дом, квартира" />

      <button className="button" type="submit">Сохранить</button>
    </form>
  );
}

// Программа лояльности: уровень, бонусы и сколько осталось до следующего уровня (считает сервер)
function LoyaltyCard() {
  const [loyalty, setLoyalty] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api('/api/loyalty')
      .then((data) => !cancelled && setLoyalty(data))
      .catch(() => {}); // нет связи с сервером — просто не показываем блок
    return () => {
      cancelled = true;
    };
  }, []);

  if (!loyalty) return null;

  return (
    <section className="loyalty" aria-labelledby="loyalty-title">
      <h2 className="loyalty__title" id="loyalty-title">Программа лояльности</h2>
      <p className="loyalty__tier">
        Уровень «{loyalty.tier}»: бонусы {loyalty.cashbackPercent}% от суммы заказа
      </p>
      <p className="loyalty__points">
        <strong>{loyalty.points}</strong> бонусов
      </p>
      {loyalty.nextTier ? (
        <>
          <progress
            className="loyalty__bar"
            max={loyalty.totalSpent + loyalty.toNextTier}
            value={loyalty.totalSpent}
            aria-label="Прогресс до следующего уровня"
          />
          <p className="loyalty__next">
            До уровня «{loyalty.nextTier}» осталось {formatPrice(loyalty.toNextTier)}
          </p>
        </>
      ) : (
        <p className="loyalty__next">Вы достигли максимального уровня</p>
      )}
    </section>
  );
}

function OrdersList() {
  const { addItem } = useCart();
  const { notify } = useToast();
  const [orders, setOrders] = useState(null); // null — ещё загружаем
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    api('/api/orders')
      .then((data) => !cancelled && setOrders(data.orders))
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return <p className="form-error" role="alert">{error}</p>;
  }
  if (orders === null) {
    return <p role="status">Загружаем заказы…</p>;
  }
  if (orders.length === 0) {
    return (
      <div className="empty-state">
        <h2>Заказов пока нет</h2>
        <p>Когда вы оформите заказ, находясь в аккаунте, он появится здесь.</p>
        <Link className="button" to="/catalog">Перейти в каталог</Link>
      </div>
    );
  }

  return (
    <ul className="orders">
      {orders.map((order) => (
        <li key={order.number}>
          <article className="order-card">
            <div className="order-card__head">
              <h2 className="order-card__title">Заказ №{order.number}</h2>
              <p className="order-card__date">{formatDateTime(order.createdAt)}</p>
              <span className="order-card__status">{orderStatusLabel[order.status] ?? 'В обработке'}</span>
            </div>

            <ul className="order-card__items">
              {order.items.map((item) => (
                <li key={item.id}>
                  <span>{item.title} × {item.qty}</span>
                  <span>{formatPrice(item.price * item.qty)}</span>
                </li>
              ))}
            </ul>

            <p className="order-card__meta">
              {order.delivery === 'delivery' && `Доставка: ${order.address}`}
              {order.delivery === 'pickup' && 'Самовывоз'}
              {!order.delivery && `Контакты: ${order.contact.phone}`}
            </p>

            {order.points > 0 && <p className="order-card__meta">Начислено бонусов: {order.points}</p>}
            {order.savings > 0 && <p className="order-card__meta">Вы сэкономили {formatPrice(order.savings)}</p>}

            <div className="order-card__foot">
              <p className="order-card__total">
                Итого: <strong>{formatPrice(order.total)}</strong>
              </p>
              <button
                className="button button--secondary"
                type="button"
                onClick={() => {
                  order.items.forEach((item) => addItem(item.id, item.qty));
                  notify('Товары из заказа добавлены в корзину');
                }}
              >
                Повторить заказ
              </button>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
