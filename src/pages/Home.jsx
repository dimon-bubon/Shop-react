import { Link } from '../router';
import { AnchorLink } from '../components/Links';
import ProductCard from '../components/ProductCard';
<<<<<<< HEAD
=======
import RecentlyViewed from '../components/RecentlyViewed';
>>>>>>> 4e7bd65 (Done)
import { CATEGORIES, getProduct, products } from '../data/products';
import { SITE } from '../data/site';
import { usePageTitle } from '../hooks/usePageTitle';
import { withCount } from '../utils/format';

const IMAGES = './images';

// Что показываем в блоке «Популярное»
const POPULAR_IDS = ['coffee-ethiopia', 'coffee-colombia', 'gear-dripper'];

const CATEGORY_TEXT = {
  coffee: 'Свежая обжарка под фильтр и эспрессо',
  tea: 'Улуны, зелёные и тёмные чаи',
  gear: 'Воронки, кофемолки, чайники',
  classes: 'Занятия в нашем зале',
};

// Вопросы и ответы — данными, а не копированием <details> много раз
const FAQ = [
  {
    q: 'Как оформить заказ?',
    a: (
      <>
        Добавьте товары в <Link to="/cart">корзину</Link> и нажмите «Оформить заказ» либо нажмите «Заказать» на
        карточке товара. Укажите контакты и способ получения — администратор подтвердит заказ по телефону.
      </>
    ),
  },
  {
    q: 'Сколько стоит доставка и как быстро приходит заказ?',
    a: (
      <>
        Кофе и чай отправляем в течение двух дней. По Москве курьер привозит заказ за 1–2 рабочих дня, а от{' '}
        {SITE.freeDeliveryFrom} руб. доставка бесплатная. Все способы, сроки и цены — на странице{' '}
        <Link to="/delivery">«Доставка и оплата»</Link>.
      </>
    ),
  },
  {
    q: 'Как оплатить заказ?',
    a: 'Оплатить можно при получении картой или наличными, онлайн банковской картой или по счёту (для организаций).',
  },
  {
    q: 'Как долго хранится кофе и когда его лучше пить?',
    a: 'На каждой пачке указана дата обжарки. Лучше всего кофе раскрывается в течение месяца после обжарки; в закрытой пачке с клапаном он хранится до шести месяцев.',
  },
  {
    q: 'Можно ли выбрать помол?',
    a: 'Да. Напишите способ заваривания в комментарии к заказу — мы смелем кофе под него. Свежемолотый кофе лучше выпить в течение двух недель.',
  },
  {
    q: 'Можно ли вернуть товар?',
    a: (
      <>
        Посуду и оборудование можно вернуть в течение 14 дней, если они не использовались. Кофе и чай надлежащего
        качества возврату не подлежат, но если с товаром что-то не так — напишите нам, и мы заменим его или вернём
        деньги. Подробности в разделе{' '}
        <AnchorLink to="/delivery" anchor="returns">«Возврат и обмен»</AnchorLink>.
      </>
    ),
  },
  {
    q: 'Как записаться на мастер-класс?',
    a: (
      <>
        Откройте раздел «Мастер-классы» в <Link to="/catalog" state={{ category: 'classes' }}>каталоге</Link> и нажмите
        «Записаться». Администратор свяжется с вами и подтвердит дату. Занятия проходят в нашем зале по адресу{' '}
        {SITE.address}. Записаться на другую дату можно не позднее чем за 24 часа.
      </>
    ),
  },
  {
    q: 'Как связаться с магазином?',
    a: (
      <>
        Напишите в чат (кнопка в правом нижнем углу), позвоните по телефону {SITE.phone} или напишите на{' '}
        {SITE.email}. Мы на связи {SITE.hours}. Все контакты — на странице <Link to="/contacts">«Контакты»</Link>.
      </>
    ),
  },
];

export default function Home() {
  usePageTitle('', SITE.description);
  const popular = POPULAR_IDS.map(getProduct).filter(Boolean);

  return (
    <>
      <section className="hero hero--with-media">
        <div className="hero__content">
          <p className="hero__eyebrow">Кофе и чай в Москве</p>
          <h1 className="hero__title">Кофе и чай, которые хочется пить каждый день</h1>
          <p>
            Обжариваем кофе небольшими партиями, подбираем чай у проверенных поставщиков и учим готовить вкусно дома.
            Доставка по Москве за 1–2 дня и по всей России.
          </p>
          <div className="hero__actions">
            <Link className="button" to="/catalog">
              Смотреть каталог
            </Link>
            <Link className="button button--secondary" to="/catalog" state={{ category: 'classes' }}>
              Записаться на мастер-класс
            </Link>
          </div>
        </div>

        {/* <picture>: для каждого размера экрана — свой кадр (WebP и запасной JPEG) */}
        <picture className="hero__media">
          <source media="(min-width: 1200px)" srcSet={`${IMAGES}/hero-desktop.webp`} type="image/webp" />
          <source media="(min-width: 1200px)" srcSet={`${IMAGES}/hero-desktop.jpg`} type="image/jpeg" />
          <source media="(min-width: 768px)" srcSet={`${IMAGES}/hero-tablet.webp`} type="image/webp" />
          <source media="(min-width: 768px)" srcSet={`${IMAGES}/hero-tablet.jpg`} type="image/jpeg" />
          <source srcSet={`${IMAGES}/hero-mobile.webp`} type="image/webp" />
          <img
            className="hero__image"
            src={`${IMAGES}/hero-mobile.jpg`}
            alt="Кофе, чай и посуда для заваривания на тёплом фоне"
            width="640"
            height="360"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      </section>

      <section className="section" id="categories" aria-labelledby="categories-title">
        <h2 id="categories-title">Каталог</h2>
        <ul className="categories">
          {CATEGORIES.map((category) => {
            const count = products.filter((product) => product.category === category.id).length;
            return (
              <li key={category.id}>
                <Link className="category-tile" to="/catalog" state={{ category: category.id }}>
                  <span className="category-tile__title">{category.label}</span>
                  <span className="category-tile__text">{CATEGORY_TEXT[category.id]}</span>
                  <span className="category-tile__count">{withCount(count, ['позиция', 'позиции', 'позиций'])}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="section" id="popular">
        <h2>Популярное</h2>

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

<<<<<<< HEAD
=======
      <RecentlyViewed />

>>>>>>> 4e7bd65 (Done)
      <section className="section" id="advantages">
        <h2>Почему «{SITE.name}»</h2>

        <div className="advantages">
          <div className="advantages__item">
            <h3>Свежая обжарка</h3>
            <p>Обжариваем небольшими партиями и указываем дату на каждой пачке.</p>
          </div>
          <div className="advantages__item">
            <h3>Доставка по России</h3>
            <p>Курьером по Москве за 1–2 дня, в другие города — транспортной компанией.</p>
          </div>
          <div className="advantages__item">
            <h3>Поможем выбрать</h3>
            <p>Подскажем кофе или чай под ваш вкус и способ заваривания — в чате или по телефону.</p>
          </div>
        </div>
      </section>

      <section className="section faq" id="faq" aria-labelledby="faq-title">
        <div className="faq__layout">
          <div className="faq__intro">
            <h2 id="faq-title">Вопросы и ответы</h2>
            <p>Собрали ответы на вопросы, которые покупатели задают чаще всего. Не нашли свой — напишите нам.</p>
            <div className="cta-box__actions">
              <Link className="button" to="/contacts">Задать вопрос</Link>
              <Link className="button button--secondary" to="/delivery">Доставка и оплата</Link>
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
        <h2>О нас</h2>
        <p>
          «{SITE.name}» — небольшая обжарка и чайная лавка в Москве. Мы выбираем зёрна и листья, которые нравятся нам
          самим, и рассказываем, как приготовить их дома так, чтобы получилось вкусно. Для тех, кто хочет разобраться
          глубже, проводим мастер-классы в нашем зале.
        </p>
        <p>
          <Link to="/about">Подробнее о магазине</Link>
        </p>
      </section>
    </>
  );
}
