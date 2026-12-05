import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import { AnchorLink } from '../components/Links';
import { products } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';

export default function About() {
  usePageTitle('О магазине');

  return (
    <>
      <Breadcrumbs items={[{ label: 'О магазине' }]} />

      <section className="hero">
        <h1>О магазине</h1>
        <p className="page-lead">
          ShopProject — учебный интернет-магазин. Мы собрали в одном каталоге наборы, аксессуары, материалы и
          онлайн-услуги и стараемся, чтобы заказ был понятным от первой заявки до получения.
        </p>
      </section>

      <section className="section" id="who">
        <h2>Кто мы</h2>
        <p>
          Проект создан как учебный: на нём отрабатываются вёрстка, структура многостраничного сайта и работа с формами.
          При этом мы относимся к нему как к настоящему магазину: продумываем карточки товаров, условия доставки и
          ответы на вопросы покупателей.
        </p>
      </section>

      <section className="section" id="numbers" aria-labelledby="numbers-title">
        <h2 id="numbers-title">ShopProject в цифрах</h2>
        <ul className="stats">
          <li className="stats__item">
            <span className="stats__value">2026</span>
            <span className="stats__label">год запуска</span>
          </li>
          <li className="stats__item">
            <span className="stats__value">{products.length}</span>
            <span className="stats__label">позиций в каталоге</span>
          </li>
          <li className="stats__item">
            <span className="stats__value">1 день</span>
            <span className="stats__label">до отправки заказа</span>
          </li>
          <li className="stats__item">
            <span className="stats__value">14 дней</span>
            <span className="stats__label">на возврат товара</span>
          </li>
        </ul>
      </section>

      <section className="section" id="principles">
        <h2>Наши принципы</h2>

        <div className="advantages">
          <div className="advantages__item">
            <h3>Понятные условия</h3>
            <p>Цена, наличие и сроки указаны на карточке товара и в разделе доставки.</p>
          </div>
          <div className="advantages__item">
            <h3>Честные отзывы</h3>
            <p>Показываем оценки покупателей и распределение по звёздам, без скрытых данных.</p>
          </div>
          <div className="advantages__item">
            <h3>Быстрая поддержка</h3>
            <p>Отвечаем на вопросы в течение рабочего дня по телефону и e-mail.</p>
          </div>
        </div>
      </section>

      <section className="section" id="how" aria-labelledby="how-title">
        <h2 id="how-title">Как мы работаем</h2>
        <ol className="steps">
          <li className="steps__item">
            <h3 className="steps__title">Вы оставляете заявку</h3>
            <p className="steps__text">Через кнопку «Заказать» в каталоге, корзину или на странице оформления заявки.</p>
          </li>
          <li className="steps__item">
            <h3 className="steps__title">Мы подтверждаем детали</h3>
            <p className="steps__text">Менеджер уточняет количество, способ получения и удобное время для связи.</p>
          </li>
          <li className="steps__item">
            <h3 className="steps__title">Отправляем заказ</h3>
            <p className="steps__text">Заказы отправляются в день подтверждения, услуги проходят онлайн.</p>
          </li>
          <li className="steps__item">
            <h3 className="steps__title">Остаёмся на связи</h3>
            <p className="steps__text">Помогаем с вопросами после покупки и принимаем возвраты в течение 14 дней.</p>
          </li>
        </ol>
      </section>

      <aside className="aside-info">
        <h2>Остались вопросы?</h2>
        <p>Ответы на самые частые вопросы собраны на главной странице. Если не нашли нужный — напишите нам.</p>
        <div className="cta-box__actions">
          <AnchorLink className="button" anchor="faq">Частые вопросы</AnchorLink>
          <Link className="button button--secondary" to="/contacts">Контакты</Link>
        </div>
      </aside>
    </>
  );
}
