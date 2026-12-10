import { useId } from 'react';
import { Link } from '../router';
import { getProduct } from '../data/products';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import { formatPrice } from '../utils/product';
import ResponsiveImage, { SIZES } from './ResponsiveImage';

// Блок «Вы недавно смотрели». excludeId — товар, страницу которого открыли сейчас.
export default function RecentlyViewed({ excludeId }) {
  const titleId = useId();
  const { ids, clear } = useRecentlyViewed();
  const items = ids.filter((id) => id !== excludeId).slice(0, 4).map(getProduct);

  if (items.length === 0) return null;

  return (
    <section className="section recent" aria-labelledby={titleId}>
      <div className="recent__head">
        <h2 id={titleId}>Вы недавно смотрели</h2>
        <button className="link-button" type="button" onClick={clear}>Очистить</button>
      </div>
      <ul className="recent__list">
        {items.map((product) => (
          <li key={product.id}>
            <Link className="recent-card" to={`/product/${product.id}`}>
              <span className="recent-card__media">
                <ResponsiveImage name={product.images[0].name} alt="" sizes={SIZES.thumb} />
              </span>
              <span className="recent-card__title">{product.title}</span>
              <span className="recent-card__price">{formatPrice(product.price)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
