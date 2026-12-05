import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { withCount } from '../utils/format';
import { AnchorLink } from './Links';
import { CartIcon, CloseIcon, MenuIcon, UserIcon } from './Icons';
import ThemeToggle from './ThemeToggle';

export default function Header() {
  const { user } = useAuth();
  const { count } = useCart();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Меню закрывается при переходе на другую страницу или к якорю
  useEffect(() => setMenuOpen(false), [location.key]);

  // ...и по клавише Esc
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => event.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header>
      <div className="site-header">
        <Link className="site-logo" to="/">
          ShopProject
        </Link>

        <div className="site-header__actions">
          <ThemeToggle />

          <Link
            className="icon-button"
            to="/cart"
            aria-label={count ? `Корзина, ${withCount(count, ['товар', 'товара', 'товаров'])}` : 'Корзина, пока пуста'}
          >
            <CartIcon />
            {count > 0 && <span className="icon-button__badge" data-testid="cart-badge">{count}</span>}
          </Link>

          <NavLink
            className="icon-button icon-button--wide"
            to="/account"
            aria-label={user ? `Личный кабинет: ${user.name}` : 'Войти в личный кабинет'}
          >
            <UserIcon />
            <span className="icon-button__label">{user ? user.name.split(' ')[0] : 'Войти'}</span>
          </NavLink>

          {/* Кнопка меню видна только на телефонах (до 768px) */}
          <button
            className="icon-button menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
            <span className="menu-toggle__label">Меню</span>
          </button>
        </div>

        <nav className={`site-nav${menuOpen ? ' site-nav--open' : ''}`} id="site-menu" aria-label="Основная навигация">
          <ul className="site-nav__list">
            <li><NavLink to="/" end>Главная</NavLink></li>
            <li><NavLink to="/catalog">Каталог</NavLink></li>
            <li><NavLink to="/about">О магазине</NavLink></li>
            <li><NavLink to="/delivery">Доставка</NavLink></li>
            <li><NavLink to="/contacts">Контакты</NavLink></li>
            <li><AnchorLink anchor="advantages">Преимущества</AnchorLink></li>
            <li><AnchorLink anchor="popular">Популярные товары</AnchorLink></li>
            <li><AnchorLink anchor="faq">Вопросы</AnchorLink></li>
            <li><AnchorLink anchor="contacts">Обратная связь</AnchorLink></li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
