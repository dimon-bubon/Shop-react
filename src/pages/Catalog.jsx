import { useEffect, useMemo, useState } from 'react';
import { useLocation } from '../router';
import Breadcrumbs from '../components/Breadcrumbs';
import ProductCard from '../components/ProductCard';
import { CATEGORIES, PRICE_RANGES, categoryLabel, products } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
<<<<<<< HEAD
import { getProductStatus } from '../utils/product';
=======
import { useAllReviews } from '../hooks/useReviews';
import { getProductStatus } from '../utils/product';
import { ratingStats } from '../utils/reviews';
>>>>>>> 4e7bd65 (Done)

const SORTS = {
  default: { label: 'По умолчанию', compare: null },
  'price-asc': { label: 'Сначала дешевле', compare: (a, b) => a.price - b.price },
  'price-desc': { label: 'Сначала дороже', compare: (a, b) => b.price - a.price },
<<<<<<< HEAD
  rating: { label: 'По рейтингу', compare: (a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount },
=======
  rating: { label: 'По рейтингу', compare: (a, b, stat) => stat(b).rating - stat(a).rating || stat(b).count - stat(a).count },
>>>>>>> 4e7bd65 (Done)
  title: { label: 'По названию', compare: (a, b) => a.title.localeCompare(b.title, 'ru') },
};

const INITIAL = { query: '', category: 'all', price: 'all', available: false, sort: 'default' };

// Подходит ли товар под фильтры. skip — какой фильтр не учитывать:
// так считаются счётчики рядом с вариантами («Услуги — 3» не зависит от выбранной категории).
function matches(product, filters, skip) {
  if (skip !== 'query' && filters.query.trim()) {
    const haystack = `${product.title} ${product.description} ${categoryLabel(product.category)}`.toLowerCase();
    const words = filters.query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.every((word) => haystack.includes(word))) return false;
  }
  if (skip !== 'category' && filters.category !== 'all' && product.category !== filters.category) return false;
  if (skip !== 'price' && filters.price !== 'all') {
    const range = PRICE_RANGES.find((item) => item.id === filters.price);
    if (!range.test(product.price)) return false;
  }
  if (skip !== 'available' && filters.available && getProductStatus(product).code === 'order') return false;
  return true;
}

export default function Catalog() {
  usePageTitle('Каталог', 'Кофе, чай, посуда для заваривания и мастер-классы. Фильтры по категории и цене.');
  const location = useLocation();
  // Ссылки с главной и из подвала открывают каталог сразу с нужной категорией (state.category)
  const [filters, setFilters] = useState(() => ({ ...INITIAL, category: location.state?.category ?? 'all' }));
  const [filtersOpen, setFiltersOpen] = useState(false); // на телефоне и планшете панель свёрнута
<<<<<<< HEAD
=======
  const [allReviews] = useAllReviews(); // оценки покупателей влияют на сортировку по рейтингу
>>>>>>> 4e7bd65 (Done)
  const set = (patch) => setFilters((prev) => ({ ...prev, ...patch }));

  // Если каталог уже открыт, а пользователь нажал ссылку на категорию — применяем её
  useEffect(() => {
    const category = location.state?.category;
    if (category) setFilters({ ...INITIAL, category });
  }, [location.key]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeCount = [
    filters.query.trim() !== '',
    filters.category !== 'all',
    filters.price !== 'all',
    filters.available,
  ].filter(Boolean).length;
  const isFiltered = activeCount > 0;

  const visible = useMemo(() => {
    const list = products.filter((product) => matches(product, filters));
    const { compare } = SORTS[filters.sort];
<<<<<<< HEAD
    return compare ? [...list].sort(compare) : list;
  }, [filters]);
=======
    const stat = (product) => ratingStats(product, allReviews?.[product.id] ?? []);
    return compare ? [...list].sort((a, b) => compare(a, b, stat)) : list;
  }, [filters, allReviews]);
>>>>>>> 4e7bd65 (Done)

  const countFor = (skip, test) =>
    products.filter((product) => matches(product, filters, skip) && test(product)).length;

  const resetFilters = () => setFilters(INITIAL);

  return (
    <>
      <Breadcrumbs items={[{ label: 'Каталог' }]} />

      <div className="catalog-layout">
        <aside className={`catalog-filters${filtersOpen ? ' is-open' : ''}`} aria-label="Фильтры каталога">
          {/* Кнопка видна только на экранах уже 1024px; на широких панель всегда открыта */}
          <button
            className="button button--secondary catalog-filters__toggle"
            type="button"
            aria-expanded={filtersOpen}
            aria-controls="catalog-filters-panel"
            onClick={() => setFiltersOpen((open) => !open)}
          >
            <span>
              Фильтры{isFiltered && <span className="tabs__count">{activeCount}</span>}
            </span>
            <span aria-hidden="true">{filtersOpen ? '▴' : '▾'}</span>
          </button>

          <div className="catalog-filters__panel" id="catalog-filters-panel">
          <h2 className="catalog-filters__title">Фильтры</h2>

          <form className="filters-form" onSubmit={(event) => event.preventDefault()} onReset={resetFilters}>
            <fieldset>
              <legend>Поиск</legend>
              <label className="visually-hidden" htmlFor="catalog-search">Поиск по названию и описанию</label>
              <input
                id="catalog-search"
                className="filters-form__search"
                type="search"
                placeholder="Например, эфиопия"
                value={filters.query}
                onChange={(event) => set({ query: event.target.value })}
              />
            </fieldset>

            <fieldset>
              <legend>Категория</legend>

              <label className="filters-form__option">
                <input
                  type="radio"
                  name="category"
                  value="all"
                  checked={filters.category === 'all'}
                  onChange={() => set({ category: 'all' })}
                />
                Весь каталог
                <span className="filters-form__count">{countFor('category', () => true)}</span>
              </label>
              {CATEGORIES.map((category) => (
                <label className="filters-form__option" key={category.id}>
                  <input
                    type="radio"
                    name="category"
                    value={category.id}
                    checked={filters.category === category.id}
                    onChange={() => set({ category: category.id })}
                  />
                  {category.label}
                  <span className="filters-form__count">
                    {countFor('category', (product) => product.category === category.id)}
                  </span>
                </label>
              ))}
            </fieldset>

            <fieldset>
              <legend>Цена</legend>

              <label className="filters-form__option">
                <input
                  type="radio"
                  name="price"
                  value="all"
                  checked={filters.price === 'all'}
                  onChange={() => set({ price: 'all' })}
                />
                Любая цена
                <span className="filters-form__count">{countFor('price', () => true)}</span>
              </label>
              {PRICE_RANGES.map((range) => (
                <label className="filters-form__option" key={range.id}>
                  <input
                    type="radio"
                    name="price"
                    value={range.id}
                    checked={filters.price === range.id}
                    onChange={() => set({ price: range.id })}
                  />
                  {range.label}
                  <span className="filters-form__count">{countFor('price', (product) => range.test(product.price))}</span>
                </label>
              ))}
            </fieldset>

            <fieldset>
              <legend>Наличие</legend>
              <label className="filters-form__option">
                <input
                  type="checkbox"
                  name="available"
                  checked={filters.available}
                  onChange={(event) => set({ available: event.target.checked })}
                />
                Без товаров «под заказ»
                <span className="filters-form__count">
                  {countFor('available', (product) => getProductStatus(product).code !== 'order')}
                </span>
              </label>
            </fieldset>

            <button className="button button--secondary" type="reset" disabled={!isFiltered}>
              Сбросить фильтры
            </button>
          </form>
          </div>
        </aside>

        <section className="catalog-products">
          <h1>Каталог</h1>

          <div className="catalog-toolbar">
            <p className="catalog-products__count" role="status">
              Найдено: {visible.length} из {products.length}
            </p>
            <div className="catalog-toolbar__sort">
              <label htmlFor="catalog-sort">Сортировка</label>
              <select id="catalog-sort" value={filters.sort} onChange={(event) => set({ sort: event.target.value })}>
                {Object.entries(SORTS).map(([id, sort]) => (
                  <option key={id} value={id}>{sort.label}</option>
                ))}
              </select>
            </div>
          </div>

          {visible.length > 0 ? (
            <div className="products-grid">
              {visible.map((product) => (
                <ProductCard key={product.id} product={product} orderMode="link" headingLevel="h2" />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h2>Ничего не найдено</h2>
              <p>Попробуйте изменить запрос или убрать часть фильтров.</p>
              <button className="button" type="button" onClick={resetFilters}>
                Сбросить фильтры
              </button>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
