import { useState } from 'react';
import { Link } from '../router';
import Breadcrumbs from '../components/Breadcrumbs';
import CartControl from '../components/CartControl';
import ResponsiveImage, { SIZES } from '../components/ResponsiveImage';
import { Stars } from '../components/Rating';
import { categoryLabel, getProduct } from '../data/products';
import { MAX_COMPARE, useCompare } from '../hooks/useCompare';
import { usePageTitle } from '../hooks/usePageTitle';
import { useAllReviews } from '../hooks/useReviews';
import { formatRating, withCount } from '../utils/format';
import { formatPrice, getProductStatus } from '../utils/product';
import { ratingStats } from '../utils/reviews';

export default function Compare() {
  usePageTitle('Сравнение товаров');
  const { ids, remove, clear } = useCompare();
  const [allReviews] = useAllReviews();
  const [onlyDiff, setOnlyDiff] = useState(false);
  const items = ids.map(getProduct);

  // Строки таблицы: общие параметры и объединение характеристик всех товаров
  const rows = [
    { name: 'Цена', get: (p) => formatPrice(p.price) },
    {
      name: 'Рейтинг',
      get: (p) => {
        const s = ratingStats(p, allReviews?.[p.id] ?? []);
        return s.count ? `${formatRating(s.rating)} (${withCount(s.count, ['отзыв', 'отзыва', 'отзывов'])})` : 'нет отзывов';
      },
      stars: (p) => ratingStats(p, allReviews?.[p.id] ?? []).rating,
    },
    { name: 'Наличие', get: (p) => getProductStatus(p).label },
    { name: 'Категория', get: (p) => categoryLabel(p.category) },
  ];
  const specNames = [...new Set(items.flatMap((p) => p.specs.map(([name]) => name)))];
  specNames.forEach((name) =>
    rows.push({ name, get: (p) => p.specs.find(([n]) => n === name)?.[1] ?? '—' })
  );
  const visibleRows =
    onlyDiff && items.length > 1 ? rows.filter((row) => new Set(items.map(row.get)).size > 1) : rows;

  return (
    <>
      <Breadcrumbs items={[{ label: 'Сравнение' }]} />
      <h1 className="page-title">Сравнение товаров</h1>

      {items.length === 0 ? (
        <section className="empty-state" aria-labelledby="cmp-empty-title">
          <h2 id="cmp-empty-title">Сравнивать пока нечего</h2>
          <p>Нажмите на значок весов на карточках товаров — можно выбрать до {MAX_COMPARE} штук.</p>
          <Link className="button" to="/catalog">Перейти в каталог</Link>
        </section>
      ) : (
        <section className="section compare" aria-label="Таблица сравнения">
          <div className="fav-toolbar">
            <label className="compare__diff">
              <input type="checkbox" checked={onlyDiff} onChange={(e) => setOnlyDiff(e.target.checked)} /> Только отличия
            </label>
            <button className="button button--secondary" type="button" onClick={clear}>Очистить сравнение</button>
          </div>
          {items.length === 1 && (
            <p className="compare__hint">Добавьте ещё товар из <Link to="/catalog">каталога</Link>, чтобы увидеть разницу.</p>
          )}

          <div className="table-wrapper">
            <table className="compare-table">
              <caption className="visually-hidden">Сравнение выбранных товаров</caption>
              <thead>
                <tr>
                  <td />
                  {items.map((p) => (
                    <th scope="col" key={p.id}>
                      <Link className="compare-table__media" to={`/product/${p.id}`}>
                        <ResponsiveImage name={p.images[0].name} alt="" sizes={SIZES.thumb} />
                      </Link>
                      <Link to={`/product/${p.id}`}>{p.title}</Link>
                      <button className="link-button link-button--danger" type="button" onClick={() => remove(p.id)}>
                        Убрать<span className="visually-hidden"> {p.title}</span>
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => (
                  <tr key={row.name}>
                    <th scope="row">{row.name}</th>
                    {items.map((p) => (
                      <td key={p.id}>
                        {row.stars && <Stars value={row.stars(p)} />} {row.get(p)}
                      </td>
                    ))}
                  </tr>
                ))}
                {visibleRows.length === 0 && (
                  <tr><td colSpan={items.length + 1}>Все параметры совпадают.</td></tr>
                )}
                <tr>
                  <th scope="row">Покупка</th>
                  {items.map((p) => (
                    <td key={p.id}><CartControl product={p} /></td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
