import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import { AnchorLink } from '../components/Links';
import { usePageTitle } from '../hooks/usePageTitle';

export default function Contacts() {
  usePageTitle('Контакты');

  return (
    <>
      <Breadcrumbs items={[{ label: 'Контакты' }]} />

      <section className="section">
        <h1>Контакты</h1>
        <p>Здесь размещается контактная информация учебного интернет-магазина.</p>

        <ul>
          <li>Телефон: +7 (900) 000-00-00</li>
          <li>E-mail: info@example.com</li>
          <li>Адрес: г. Москва, учебный проект</li>
          <li>Часы работы: пн–пт, 9:00–18:00</li>
        </ul>
      </section>

      <section className="section" id="feedback">
        <h2>Обратная связь</h2>
        <p>
          Быстрее всего ответим в чате поддержки — кнопка в правом нижнем углу. Чтобы оставить заявку, откройте
          страницу оформления или нажмите «Заказать» в каталоге. Ответы на частые вопросы собраны на главной странице.
        </p>
        <div className="cta-box__actions">
          <Link className="button" to="/order">Оформить заявку</Link>
          <AnchorLink className="button button--secondary" anchor="faq">Частые вопросы</AnchorLink>
        </div>
      </section>
    </>
  );
}
