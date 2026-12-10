import { Link } from '../router';
import { SITE } from '../data/site';
import { LogoMark } from './Logo';
import Messengers from './Messengers';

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

        <nav aria-label="Информация в подвале">
          <h2>Покупателям</h2>
          <ul>
            <li><Link to="/catalog">Каталог</Link></li>
            <li><Link to="/delivery">Доставка и оплата</Link></li>
            <li><Link to="/about">О нас</Link></li>
            <li><Link to="/contacts">Контакты</Link></li>
          </ul>
        </nav>

        <div>
          <h2>Контакты</h2>
          <ul className="footer-contacts">
            <li>
              <span className="footer-contacts__label">Адрес</span>
              {SITE.address}
            </li>
            <li>
              <span className="footer-contacts__label">Телефон</span>
              <a href={SITE.phoneHref}>{SITE.phone}</a>
            </li>
            <li>
              <span className="footer-contacts__label">Время работы</span>
              {SITE.hours}
            </li>
            <li>
              <span className="footer-contacts__label">Почта</span>
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            </li>
          </ul>
          <Messengers className="messengers--footer" />
        </div>
      </div>

      <p className="site-footer__bottom">
        &copy; {SITE.year} {SITE.name}. Все права защищены.
      </p>
    </footer>
  );
}
