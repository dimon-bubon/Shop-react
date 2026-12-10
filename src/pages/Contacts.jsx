import { Link } from '../router';
import Breadcrumbs from '../components/Breadcrumbs';
import { AnchorLink } from '../components/Links';
import Messengers from '../components/Messengers';
import { SITE } from '../data/site';

const mapSrc = `https://yandex.ru/map-widget/v1/?mode=search&text=${encodeURIComponent(SITE.mapQuery)}&z=16`;
const mapLink = `https://yandex.ru/maps/?text=${encodeURIComponent(SITE.mapQuery)}`;
import { usePageTitle } from '../hooks/usePageTitle';

export default function Contacts() {
  usePageTitle('Контакты', `Телефон, e-mail, адрес и часы работы магазина «${SITE.name}».`);

  return (
    <>
      <Breadcrumbs items={[{ label: 'Контакты' }]} />

      {/* Блок 1: контакты */}
      <section className="section" aria-labelledby="contacts-title">
        <h1 id="contacts-title">Контакты</h1>
        <p>Заходите в гости, звоните или пишите — отвечаем на все вопросы о кофе, чае и мастер-классах.</p>

        <ul className="contact-cards">
          <li>
            <span className="contact-cards__label">Адрес</span>
            <span className="contact-cards__value">{SITE.address}</span>
          </li>
          <li>
            <span className="contact-cards__label">Телефон</span>
            <a className="contact-cards__value" href={SITE.phoneHref}>{SITE.phone}</a>
          </li>
          <li>
            <span className="contact-cards__label">Время работы</span>
            <span className="contact-cards__value">{SITE.hours}</span>
          </li>
          <li>
            <span className="contact-cards__label">Почта</span>
            <a className="contact-cards__value" href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </li>
        </ul>

        <Messengers />
      </section>

      {/* Блок 2: карта */}
      <section className="section" aria-labelledby="map-title">
        <h2 id="map-title">Как нас найти</h2>
        <div className="map">
          <iframe
            className="map__frame"
            title={`Карта: ${SITE.address}`}
            src={mapSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
        <p className="map__link">
          <a href={mapLink} target="_blank" rel="noopener noreferrer">
            Открыть в Яндекс Картах<span className="visually-hidden"> (откроется в новой вкладке)</span>
          </a>
        </p>
      </section>

      {/* Блок 3: написать нам */}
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
