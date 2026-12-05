import { MAX_QTY } from '../data/products';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { CartIcon } from './Icons';

// Кнопка «В корзину». Когда товар уже в корзине, превращается в счётчик «− 2 +».
export default function CartControl({ product }) {
  const { qtyOf, addItem, setQty } = useCart();
  const { notify } = useToast();
  const qty = qtyOf(product.id);

  if (qty === 0) {
    return (
      <button
        className="button button--secondary cart-add"
        type="button"
        onClick={() => {
          addItem(product.id);
          notify(`«${product.title}» добавлен в корзину`);
        }}
      >
        <CartIcon width={16} height={16} /> В корзину
      </button>
    );
  }

  return (
    <div className="qty-stepper" role="group" aria-label={`В корзине: ${product.title}`}>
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
  );
}
