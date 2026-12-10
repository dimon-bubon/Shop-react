import { Link } from '../router';
import Breadcrumbs from '../components/Breadcrumbs';
import ProductCard from '../components/ProductCard';
import RecentlyViewed from '../components/RecentlyViewed';
import { getProduct } from '../data/products';
import { useToast } from '../context/ToastContext';
import { useFavorites } from '../hooks/useFavorites';
import { usePageTitle } from '../hooks/usePageTitle';
import { withCount } from '../utils/format';

export default function Favorites() {
  usePageTitle('Избранное');
  const { ids, clear } = useFavorites();
  const { notify } = useToast();
  const items = ids.map(getProduct);

  return (
    <>
      <Breadcrumbs items={[{ label: 'Избранное' }]} />
      <h1 className="page-title">Избранное</h1>

      {items.length === 0 ? (
        <section className="empty-state" aria-labelledby="fav-empty-title">
          <h2 id="fav-empty-title">В избранном пока пусто</h2>
          <p>Нажмите на сердечко на карточке товара — он сохранится здесь, даже если вы закроете сайт.</p>
          <Link className="button" to="/catalog">Перейти в каталог</Link>
        </section>
      ) : (
        <section className="section" aria-label="Избранные товары">
          <div className="fav-toolbar">
            <p role="status">В избранном {withCount(items.length, ['товар', 'товара', 'товаров'])}</p>
            <button
              className="button button--secondary"
              type="button"
              onClick={() => {
                clear();
                notify('Избранное очищено');
              }}
            >
              Очистить избранное
            </button>
          </div>
          <div className="products-grid">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} orderMode="link" headingLevel="h2" />
            ))}
          </div>
        </section>
      )}

      <RecentlyViewed />
    </>
  );
}
