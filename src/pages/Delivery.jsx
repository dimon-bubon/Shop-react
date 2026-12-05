import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import { AnchorLink } from '../components/Links';
import { usePageTitle } from '../hooks/usePageTitle';

const METHODS = [
  ['Курьер по Москве', '1–2 рабочих дня', '300 руб., от 3000 руб. — бесплатно'],
  ['Пункт выдачи', '2–4 рабочих дня', '150 руб.'],
  ['Самовывоз (г. Москва, учебный проект)', 'в день заявки', 'бесплатно'],
  ['Транспортная компания по России', '3–7 рабочих дней', 'по тарифу перевозчика'],
];

export default function Delivery() {
  usePageTitle('Доставка и оплата');

  return (
    <>
      <Breadcrumbs items={[{ label: 'Доставка и оплата' }]} />

      <section className="hero">
        <h1>Доставка и оплата</h1>
        <p className="page-lead">
          Отправляем заказы в день оформления заявки. Здесь собраны сроки, стоимость и способы оплаты, а также условия
          возврата.
        </p>
      </section>

      <section className="section" id="delivery-methods">
        <div className="table-wrapper table-scroll">
          <table className="data-table">
            <caption>Способы получения заказа</caption>
            <thead>
              <tr>
                <th scope="col">Способ</th>
                <th scope="col">Срок</th>
                <th scope="col">Стоимость</th>
              </tr>
            </thead>
            <tbody>
              {METHODS.map(([method, term, cost]) => (
                <tr key={method}>
                  <th scope="row">{method}</th>
                  <td>{term}</td>
                  <td>{cost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>Консультации и мастер-классы проходят онлайн, доставка для них не нужна.</p>
      </section>

      <section className="section" id="payment">
        <h2>Способы оплаты</h2>

        <div className="advantages">
          <div className="advantages__item">
            <h3>При получении</h3>
            <p>Оплата наличными или картой курьеру либо в пункте выдачи.</p>
          </div>
          <div className="advantages__item">
            <h3>Онлайн картой</h3>
            <p>Оплата банковской картой после подтверждения заявки менеджером.</p>
          </div>
          <div className="advantages__item">
            <h3>По счёту</h3>
            <p>Безналичный расчёт для организаций: пришлём счёт на e-mail.</p>
          </div>
        </div>
      </section>

      <section className="section" id="returns" aria-labelledby="returns-title">
        <h2 id="returns-title">Возврат и обмен</h2>
        <p>
          Товар можно вернуть в течение 14 дней после получения, если он не использовался и сохранил товарный вид.
        </p>

        <ol className="steps">
          <li className="steps__item">
            <h3 className="steps__title">Напишите нам</h3>
            <p className="steps__text">Отправьте на info@example.com номер заказа и причину возврата.</p>
          </li>
          <li className="steps__item">
            <h3 className="steps__title">Передайте товар</h3>
            <p className="steps__text">Привезите его на самовывоз или передайте курьеру.</p>
          </li>
          <li className="steps__item">
            <h3 className="steps__title">Получите деньги</h3>
            <p className="steps__text">Вернём оплату тем же способом в течение 5 рабочих дней.</p>
          </li>
        </ol>
      </section>

      <aside className="aside-info">
        <h2>Нужна помощь с выбором?</h2>
        <p>Посмотрите ответы на частые вопросы или оформите заявку — менеджер всё подскажет.</p>
        <div className="cta-box__actions">
          <Link className="button" to="/order">Оформить заявку</Link>
          <AnchorLink className="button button--secondary" anchor="faq">Частые вопросы</AnchorLink>
        </div>
      </aside>
    </>
  );
}
