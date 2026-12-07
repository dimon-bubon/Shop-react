import { Link } from '../router';
import { CATEGORIES } from '../data/products';
import { SITE } from '../data/site';
import { LogoMark } from './Logo';

export default function Footer() {
  return (
    <footer className="site-footer" id="contacts">
      <div className="site-footer__inner">
        <div className="site-footer__about">
          <p className="site-logo" aria-hidden="true">
            <LogoMark />
            <span>{SITE.name}</span>
          </p>
          <p className="site-footer__lead">
            Обжариваем кофе небольшими партиями, подбираем чай у проверенных поставщиков и учим заваривать дома.
          </p>
        </div>

        <nav aria-label="Каталог в подвале">
          <h2>Каталог</h2>
          <ul>
            {CATEGORIES.map((category) => (
              <li key={category.id}>
                <Link to="/catalog" state={{ category: category.id }}>
                  {category.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Информация в подвале">
          <h2>Покупателям</h2>
          <ul>
            <li><Link to="/about">О нас</Link></li>
            <li><Link to="/delivery">Доставка и оплата</Link></li>
            <li><Link to="/contacts">Контакты</Link></li>
            <li><Link to="/account">Личный кабинет</Link></li>
          </ul>
        </nav>

        <div>
          <h2>Контакты</h2>
          <ul>
            <li><a href={SITE.phoneHref}>{SITE.phone}</a></li>
            <li><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li>{SITE.address}</li>
            <li>{SITE.hours}</li>
          </ul>
        </div>
      </div>

      <p className="site-footer__bottom">
        &copy; {SITE.year} {SITE.name}. Все права защищены.
      </p>
    </footer>
  );
}
