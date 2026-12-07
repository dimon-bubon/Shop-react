import { Link } from '../router';
import Breadcrumbs from '../components/Breadcrumbs';
import { TrashIcon } from '../components/Icons';
import ResponsiveImage, { SIZES } from '../components/ResponsiveImage';
import { MAX_QTY, categoryLabel } from '../data/products';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { withCount } from '../utils/format';
import { formatPrice, getProductStatus } from '../utils/product';

export default function Cart() {
  usePageTitle('Корзина');
  const { lines, count, total, setQty, removeItem, clear } = useCart();
  const { notify } = useToast();

  return (
    <>
      <Breadcrumbs items={[{ label: 'Корзина' }]} />

      <h1 className="page-title">Корзина</h1>

      {lines.length === 0 ? (
        <section className="empty-state" aria-labelledby="cart-empty-title">
          <h2 id="cart-empty-title">В корзине пока пусто</h2>
          <p>Добавьте товары из каталога — они сохранятся здесь, даже если вы закроете сайт.</p>
          <Link className="button" to="/catalog">Перейти в каталог</Link>
        </section>
      ) : (
        <div className="cart-layout">
          <section aria-label="Товары в корзине">
            <ul className="cart-list">
              {lines.map(({ product, qty }) => (
                <li className="cart-item" key={product.id}>
                  <Link className="cart-item__media" to={`/product/${product.id}`} tabIndex={-1} aria-hidden="true">
                    <ResponsiveImage name={product.images[0].name} alt="" sizes={SIZES.thumb} />
                  </Link>

                  <div className="cart-item__info">
                    <p className="cart-item__category">{categoryLabel(product.category)}</p>
                    <h2 className="cart-item__title">
                      <Link to={`/product/${product.id}`}>{product.title}</Link>
                    </h2>
                    <p className="cart-item__price">{formatPrice(product.price)} за шт.</p>
                    {getProductStatus(product).code === 'order' && (
                      <p className="stock stock--order">{getProductStatus(product).label}</p>
                    )}
                  </div>

                  <div className="qty-stepper" role="group" aria-label={`Количество: ${product.title}`}>
                    <button type="button" aria-label="Уменьшить количество" onClick={() => setQty(product.id, qty - 1)}>
                      −
                    </button>
                    <output>{qty}</output>
                    <button
                      type="button"
                      aria-label="Увеличить количество"
                      disabled={qty >= MAX_QTY}
                      onClick={() => setQty(product.id, qty + 1)}
                    >
                      +
                    </button>
                  </div>

                  <p className="cart-item__total">{formatPrice(product.price * qty)}</p>

                  <button
                    className="icon-button cart-item__remove"
                    type="button"
                    aria-label={`Удалить «${product.title}» из корзины`}
                    title="Удалить"
                    onClick={() => {
                      removeItem(product.id);
                      notify(`«${product.title}» удалён из корзины`);
                    }}
                  >
                    <TrashIcon />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <aside className="cart-summary" aria-label="Итого">
            <h2>Ваш заказ</h2>
            <dl className="cart-summary__rows">
              <div>
                <dt>Позиций</dt>
                <dd>{lines.length}</dd>
              </div>
              <div>
                <dt>Всего штук</dt>
                <dd>{count}</dd>
              </div>
            </dl>
            <p className="cart-summary__total">
              <span>Итого</span>
              <strong data-testid="cart-total">{formatPrice(total)}</strong>
            </p>
            <p className="order-summary__note">
              Стоимость доставки рассчитаем при подтверждении заказа. В корзине {withCount(count, ['товар', 'товара', 'товаров'])}.
            </p>
            <Link className="button" to="/order/cart">Оформить заказ</Link>
            <button
              className="button button--secondary"
              type="button"
              onClick={() => {
                clear();
                notify('Корзина очищена');
              }}
            >
              Очистить корзину
            </button>
          </aside>
        </div>
      )}
    </>
  );
}
