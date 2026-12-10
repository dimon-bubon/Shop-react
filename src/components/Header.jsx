import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from '../router';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
<<<<<<< HEAD
import { withCount } from '../utils/format';
import { AnchorLink } from './Links';
import Logo from './Logo';
import { CartIcon, CloseIcon, MenuIcon, UserIcon } from './Icons';
=======
import { useCompare } from '../hooks/useCompare';
import { useFavorites } from '../hooks/useFavorites';
import { withCount } from '../utils/format';
import { AnchorLink } from './Links';
import Logo from './Logo';
import { CartIcon, CloseIcon, HeartIcon, MenuIcon, ScalesIcon, UserIcon } from './Icons';
>>>>>>> 4e7bd65 (Done)
import ThemeToggle from './ThemeToggle';

export default function Header() {
  const { user } = useAuth();
  const { count } = useCart();
<<<<<<< HEAD
=======
  const favorites = useFavorites();
  const compare = useCompare();
>>>>>>> 4e7bd65 (Done)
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
        <Logo />

        <div className="site-header__actions">
          <ThemeToggle />

<<<<<<< HEAD
=======
          {compare.count > 0 && (
            <NavLink className="icon-button" to="/compare" aria-label={`Сравнение, товаров: ${compare.count}`}>
              <ScalesIcon />
              <span className="icon-button__badge">{compare.count}</span>
            </NavLink>
          )}

          <NavLink
            className="icon-button"
            to="/favorites"
            aria-label={favorites.count ? `Избранное, товаров: ${favorites.count}` : 'Избранное, пока пусто'}
          >
            <HeartIcon />
            {favorites.count > 0 && <span className="icon-button__badge">{favorites.count}</span>}
          </NavLink>

>>>>>>> 4e7bd65 (Done)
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
            <li><NavLink to="/about">О нас</NavLink></li>
            <li><NavLink to="/delivery">Доставка и оплата</NavLink></li>
            <li><NavLink to="/contacts">Контакты</NavLink></li>
            <li><AnchorLink anchor="faq">Вопросы и ответы</AnchorLink></li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
