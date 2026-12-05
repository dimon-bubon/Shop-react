import { Link } from 'react-router-dom';
import { AnchorLink, ScrollLink } from '../components/Links';
import ProductCard from '../components/ProductCard';
import { products } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
import { withCount } from '../utils/format';

const IMAGES = `${import.meta.env.BASE_URL}images`;

// Вопросы и ответы — данными, а не копированием <details> восемь раз
const FAQ = [
  {
    q: 'Как оформить заказ?',
    a: (
      <>
        Нажмите «Заказать» на карточке товара, добавьте товары в <Link to="/cart">корзину</Link> или откройте страницу{' '}
        <Link to="/order">оформления заявки</Link>: выберите товар или услугу, укажите количество и контакты. Менеджер
        свяжется с вами и подтвердит заказ.
      </>
    ),
  },
  {
    q: 'Сколько стоит доставка и как быстро приходит заказ?',
    a: (
      <>
        Заказы отправляются в день оформления заявки. По Москве курьер привозит заказ за 1–2 рабочих дня, самовывоз
        бесплатный. Все способы, сроки и цены — на странице <Link to="/delivery">«Доставка и оплата»</Link>.
      </>
    ),
  },
  {
    q: 'Как оплатить заказ?',
    a: 'Оплатить можно при получении или онлайн банковской картой. Организациям доступен безналичный расчёт по счёту.',
  },
  {
    q: 'Можно ли вернуть товар?',
    a: (
      <>
        Да, в течение 14 дней после получения, если товар не использовался и сохранил товарный вид. Напишите на
        info@example.com — подскажем, как оформить возврат. Условия описаны в разделе{' '}
        <AnchorLink to="/delivery" anchor="returns">«Возврат и обмен»</AnchorLink>.
      </>
    ),
  },
  {
    q: 'Что значит «Под заказ»?',
    a: 'Этого товара сейчас нет на складе. Мы привезём его за 3–5 дней — срок указан на карточке товара.',
  },
  {
    q: 'Как записаться на консультацию или мастер-класс?',
    a: (
      <>
        Услуги собраны в <Link to="/catalog">каталоге</Link> в категории «Услуги». Нажмите «Записаться» — менеджер
        свяжется с вами и согласует удобное время. Занятия проходят онлайн.
      </>
    ),
  },
  {
    q: 'Как связаться с поддержкой?',
    a: (
      <>
        Напишите в чат поддержки (кнопка в правом нижнем углу), позвоните по телефону +7 (900) 000-00-00 или напишите на
        info@example.com. Мы отвечаем на вопросы в течение рабочего дня. Все контакты — на странице{' '}
        <Link to="/contacts">«Контакты»</Link>.
      </>
    ),
  },
];

export default function Home() {
  usePageTitle('');
  const popular = products.slice(0, 3);

  return (
    <>
      <section className="hero hero--with-media">
        <div className="hero__content">
          <h1 className="hero__title">Учебный интернет-магазин</h1>
          <p>
            Это стартовая страница учебного frontend-проекта. В дальнейшем на её основе будет разработан многостраничный
            сайт интернет-магазина или каталога услуг.
          </p>
          <ScrollLink className="button" to="popular">
            Перейти к товарам
          </ScrollLink>
        </div>

        {/* <picture>: для каждого размера экрана — своя композиция (WebP и запасной JPEG) */}
        <picture className="hero__media">
          <source media="(min-width: 1200px)" srcSet={`${IMAGES}/hero-desktop.webp`} type="image/webp" />
          <source media="(min-width: 1200px)" srcSet={`${IMAGES}/hero-desktop.jpg`} type="image/jpeg" />
          <source media="(min-width: 768px)" srcSet={`${IMAGES}/hero-tablet.webp`} type="image/webp" />
          <source media="(min-width: 768px)" srcSet={`${IMAGES}/hero-tablet.jpg`} type="image/jpeg" />
          <source srcSet={`${IMAGES}/hero-mobile.webp`} type="image/webp" />
          <img
            className="hero__image"
            src={`${IMAGES}/hero-mobile.jpg`}
            alt="Иллюстрация: полка с учебными наборами, корзина покупок и окно чата поддержки"
            width="640"
            height="360"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      </section>

      <section className="section" id="advantages">
        <h2>Преимущества</h2>

        <div className="advantages">
          <div className="advantages__item">
            <h3>Быстрая доставка</h3>
            <p>Отправляем заказы в день оформления заявки.</p>
          </div>
          <div className="advantages__item">
            <h3>Гарантия качества</h3>
            <p>Все учебные товары проходят проверку перед отправкой.</p>
          </div>
          <div className="advantages__item">
            <h3>Поддержка</h3>
            <p>Отвечаем на вопросы покупателей в течение рабочего дня.</p>
          </div>
        </div>
      </section>

      <section className="section" id="popular">
        <h2>Популярные товары</h2>

        <div className="products-grid">
          {popular.map((product) => (
            <ProductCard key={product.id} product={product} orderMode="dialog" />
          ))}
        </div>

        <p className="section__more">
          <Link className="button button--secondary" to="/catalog">
            Весь каталог — {withCount(products.length, ['позиция', 'позиции', 'позиций'])}
          </Link>
        </p>
      </section>

      <section className="section faq" id="faq" aria-labelledby="faq-title">
        <div className="faq__layout">
          <div className="faq__intro">
            <h2 id="faq-title">Частые вопросы</h2>
            <p>Собрали ответы на вопросы, которые покупатели задают чаще всего. Не нашли свой — напишите нам.</p>
            <div className="cta-box__actions">
              <Link className="button" to="/contacts">Задать вопрос</Link>
              <Link className="button button--secondary" to="/order">Оформить заявку</Link>
            </div>
          </div>

          <div className="faq__list">
            {FAQ.map((item, index) => (
              <details className="faq__item" name="faq" key={item.q} open={index === 0}>
                <summary className="faq__question">{item.q}</summary>
                <div className="faq__answer">
                  <p>{item.a}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="about">
        <h2>О проекте</h2>
        <p>
          В рамках данного проекта будет разработан многостраничный сайт интернет-магазина или каталога услуг. Проект
          будет постепенно расширяться на следующих практических занятиях.
        </p>
      </section>

      <aside className="aside-info">
        <h2>Информация для студентов</h2>
        <p>
          На следующих практических занятиях этот проект будет расширяться: появятся формы, модальное окно,
          дополнительные страницы, Flex/Grid, БЭМ-структура и адаптивная версия сайта.
        </p>
      </aside>
    </>
  );
}
