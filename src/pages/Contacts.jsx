import { Link } from '../router';
import Breadcrumbs from '../components/Breadcrumbs';
import { AnchorLink } from '../components/Links';
import { SITE } from '../data/site';
import { usePageTitle } from '../hooks/usePageTitle';

export default function Contacts() {
  usePageTitle('Контакты', `Телефон, e-mail, адрес и часы работы магазина «${SITE.name}».`);

  return (
    <>
      <Breadcrumbs items={[{ label: 'Контакты' }]} />

      <section className="section">
        <h1>Контакты</h1>
        <p>Заходите в гости, звоните или пишите — отвечаем на все вопросы о кофе, чае и мастер-классах.</p>

        <ul className="contact-cards">
          <li>
            <span className="contact-cards__label">Телефон</span>
            <a className="contact-cards__value" href={SITE.phoneHref}>{SITE.phone}</a>
          </li>
          <li>
            <span className="contact-cards__label">E-mail</span>
            <a className="contact-cards__value" href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </li>
          <li>
            <span className="contact-cards__label">Адрес</span>
            <span className="contact-cards__value">{SITE.address}</span>
          </li>
          <li>
            <span className="contact-cards__label">Часы работы</span>
            <span className="contact-cards__value">{SITE.hours}</span>
          </li>
        </ul>
      </section>

      <section className="section" id="feedback">
        <h2>Написать нам</h2>
        <p>
          Быстрее всего ответим в чате — кнопка в правом нижнем углу. Чтобы сделать заказ, откройте каталог или
          нажмите «Заказать» на карточке товара. Ответы на частые вопросы собраны на главной странице.
        </p>
        <div className="cta-box__actions">
          <Link className="button" to="/catalog">Перейти в каталог</Link>
          <AnchorLink className="button button--secondary" anchor="faq">Вопросы и ответы</AnchorLink>
        </div>
      </section>
    </>
  );
}
