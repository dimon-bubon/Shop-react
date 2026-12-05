import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import { usePageTitle } from '../hooks/usePageTitle';

export default function NotFound({ title = 'Страница не найдена', text = 'Такой страницы нет или она переехала. Вернитесь на главную или откройте каталог.' }) {
  usePageTitle(title);

  return (
    <>
      <Breadcrumbs items={[{ label: title }]} />
      <section className="section empty-state">
        <h1>{title}</h1>
        <p>{text}</p>
        <div className="cta-box__actions">
          <Link className="button" to="/">На главную</Link>
          <Link className="button button--secondary" to="/catalog">Каталог</Link>
        </div>
      </section>
    </>
  );
}
