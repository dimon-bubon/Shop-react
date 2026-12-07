import { Link } from '../router';
import Breadcrumbs from '../components/Breadcrumbs';
import { AnchorLink } from '../components/Links';
import { products } from '../data/products';
import { SITE } from '../data/site';
import { usePageTitle } from '../hooks/usePageTitle';

export default function About() {
  usePageTitle('О нас', `${SITE.name} — небольшая обжарка и чайная лавка в Москве. Кофе, чай, посуда и мастер-классы.`);

  return (
    <>
      <Breadcrumbs items={[{ label: 'О нас' }]} />

      <section className="hero">
        <h1>О нас</h1>
        <p className="page-lead">
          «{SITE.name}» — небольшая обжарка и чайная лавка в Москве. Мы собираем в одном месте кофе, чай, посуду для
          заваривания и мастер-классы, чтобы вкусный напиток дома был простым делом.
        </p>
      </section>

      <section className="section" id="who">
        <h2>Кто мы</h2>
        <p>
          Мы выбираем зёрна и листья, которые нравятся нам самим, и обжариваем кофе небольшими партиями, чтобы он
          доезжал до вас свежим. Чай подбираем у проверенных поставщиков, а посуду и оборудование — только то, чем
          пользуемся сами.
        </p>
        <p>
          В нашем зале проходят мастер-классы: можно попробовать разные способы заваривания, разобраться во вкусе и
          задать вопросы тем, кто делает это каждый день.
        </p>
      </section>

      <section className="section" id="numbers" aria-labelledby="numbers-title">
        <h2 id="numbers-title">«{SITE.name}» в цифрах</h2>
        <ul className="stats">
          <li className="stats__item">
            <span className="stats__value">{products.length}</span>
            <span className="stats__label">позиций в каталоге</span>
          </li>
          <li className="stats__item">
            <span className="stats__value">2 дня</span>
            <span className="stats__label">от обжарки до отправки</span>
          </li>
          <li className="stats__item">
            <span className="stats__value">1–2 дня</span>
            <span className="stats__label">доставка по Москве</span>
          </li>
          <li className="stats__item">
            <span className="stats__value">до 8</span>
            <span className="stats__label">человек в группе на мастер-классе</span>
          </li>
        </ul>
      </section>

      <section className="section" id="principles">
        <h2>Наши принципы</h2>

        <div className="advantages">
          <div className="advantages__item">
            <h3>Свежесть</h3>
            <p>Дата обжарки указана на каждой пачке, а кофе под заказ мы обжариваем специально для вас.</p>
          </div>
          <div className="advantages__item">
            <h3>Честные описания</h3>
            <p>Пишем, чем пахнет и каким бывает на вкус, и показываем настоящие оценки покупателей.</p>
          </div>
          <div className="advantages__item">
            <h3>Помощь с выбором</h3>
            <p>Если сомневаетесь — напишите в чат, мы подскажем, что подойдёт именно вам.</p>
          </div>
        </div>
      </section>

      <section className="section" id="how" aria-labelledby="how-title">
        <h2 id="how-title">Как мы работаем</h2>
        <ol className="steps">
          <li className="steps__item">
            <h3 className="steps__title">Вы выбираете</h3>
            <p className="steps__text">Добавьте товары в корзину или нажмите «Заказать» на карточке.</p>
          </li>
          <li className="steps__item">
            <h3 className="steps__title">Мы подтверждаем</h3>
            <p className="steps__text">Администратор позвонит, уточнит детали заказа и способ получения.</p>
          </li>
          <li className="steps__item">
            <h3 className="steps__title">Отправляем заказ</h3>
            <p className="steps__text">Кофе и чай отправляем в течение двух дней, мастер-классы назначаем на удобную дату.</p>
          </li>
          <li className="steps__item">
            <h3 className="steps__title">Остаёмся на связи</h3>
            <p className="steps__text">Подскажем, как заваривать, и поможем, если что-то пойдёт не так.</p>
          </li>
        </ol>
      </section>

      <aside className="aside-info">
        <h2>Остались вопросы?</h2>
        <p>Ответы на самые частые вопросы собраны на главной странице. Если не нашли свой — напишите нам.</p>
        <div className="cta-box__actions">
          <AnchorLink className="button" anchor="faq">Вопросы и ответы</AnchorLink>
          <Link className="button button--secondary" to="/contacts">Контакты</Link>
        </div>
      </aside>
    </>
  );
}
