import { Link } from '../router';
import { categoryLabel } from '../data/products';
import { useOrderDialog } from '../context/OrderDialogContext';
import { formatPrice, getBadge } from '../utils/product';
import { withCount } from '../utils/format';
<<<<<<< HEAD
import CartControl from './CartControl';
=======
import { useRatingStats } from '../hooks/useReviews';
import CartControl from './CartControl';
import CompareButton from './CompareButton';
import FavoriteButton from './FavoriteButton';
>>>>>>> 4e7bd65 (Done)
import { RatingValue, Stars } from './Rating';
import ResponsiveImage, { SIZES } from './ResponsiveImage';
import Stock from './Stock';

// Карточка товара.
// orderMode="dialog" — «Заказать» открывает модальное окно (главная страница);
// orderMode="link"   — «Заказать» ведёт на страницу оформления заказа (каталог).
// headingLevel — тег заголовка карточки: на главной это h3 (под h2 «Популярные товары»),
// в каталоге h2 (под h1), чтобы уровни заголовков не пропускались.
export default function ProductCard({ product, orderMode = 'dialog', headingLevel: Heading = 'h3' }) {
  const { openOrder } = useOrderDialog();
  const isService = product.kind === 'service';
  const orderLabel = isService ? 'Записаться' : 'Заказать';
  const modifier = product.oldPrice ? ' product-card--discount' : '';
  const badge = getBadge(product);
<<<<<<< HEAD
=======
  const stats = useRatingStats(product);
>>>>>>> 4e7bd65 (Done)

  return (
    <article className={`product-card${modifier}`}>
      {badge && <span className={`product-card__badge product-card__badge--${badge.type}`}>{badge.text}</span>}

<<<<<<< HEAD
=======
      <div className="product-card__tools">
        <FavoriteButton product={product} />
        <CompareButton product={product} />
      </div>

>>>>>>> 4e7bd65 (Done)
      <div className="product-card__media">
        <ResponsiveImage
          className="product-card__img"
          name={product.images[0].name}
          alt={product.cardAlt}
          sizes={orderMode === 'link' ? SIZES.cardCatalog : SIZES.cardHome}
        />
      </div>

      <p className="product-card__category">{categoryLabel(product.category)}</p>
      <Heading className="product-card__title">
        <Link to={`/product/${product.id}`}>{product.title}</Link>
      </Heading>

      <p className="product-card__rating">
<<<<<<< HEAD
        <Stars value={product.rating} />
        <span className="product-card__rating-value">
          <RatingValue value={product.rating} />
        </span>
        <span className="product-card__rating-count">
          ({withCount(product.reviewsCount, ['отзыв', 'отзыва', 'отзывов'])})
=======
        <Stars value={stats.rating} />
        <span className="product-card__rating-value">
          <RatingValue value={stats.rating} />
        </span>
        <span className="product-card__rating-count">
          ({withCount(stats.count, ['отзыв', 'отзыва', 'отзывов'])})
>>>>>>> 4e7bd65 (Done)
        </span>
      </p>

      <p className="product-card__description">{product.description}</p>

      <p className="product-card__price">
        Цена: <strong>{formatPrice(product.price)}</strong>
        {product.oldPrice && (
          <s className="product-card__price-old">
            <span className="visually-hidden">Старая цена: </span>
            {formatPrice(product.oldPrice)}
          </s>
        )}
      </p>
      <Stock product={product} />

      <div className="product-card__actions">
        <Link className="button button--secondary" to={`/product/${product.id}`}>
          Подробнее
        </Link>
        <CartControl product={product} />
        {orderMode === 'dialog' ? (
          <button className="button product-card__button" type="button" onClick={() => openOrder(product)}>
            {orderLabel}
          </button>
        ) : (
          <Link className="button" to={`/order/${product.id}`}>
            {orderLabel}
          </Link>
        )}
      </div>
    </article>
  );
}
