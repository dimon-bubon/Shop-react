import { useFavorites } from '../hooks/useFavorites';
import { useToast } from '../context/ToastContext';
import { HeartIcon } from './Icons';

// Кнопка-сердечко «В избранное». variant="icon" — круглая на карточке, variant="full" — с подписью на странице товара.
export default function FavoriteButton({ product, variant = 'icon' }) {
  const { has, toggle } = useFavorites();
  const { notify } = useToast();
  const active = has(product.id);

  const onClick = () => {
    const result = toggle(product.id);
    notify(result === 'added' ? `«${product.title}» добавлен в избранное` : `«${product.title}» убран из избранного`);
  };

  if (variant === 'full') {
    return (
      <button
        className={`button button--secondary tool-button${active ? ' tool-button--on' : ''}`}
        type="button"
        aria-pressed={active}
        onClick={onClick}
      >
        <HeartIcon width={16} height={16} /> {active ? 'В избранном' : 'В избранное'}
      </button>
    );
  }

  const label = active ? `Убрать из избранного: ${product.title}` : `Добавить в избранное: ${product.title}`;
  return (
    <button
      className={`round-button round-button--fav${active ? ' round-button--on' : ''}`}
      type="button"
      aria-pressed={active}
      aria-label={label}
      title={active ? 'Убрать из избранного' : 'В избранное'}
      onClick={onClick}
    >
      <HeartIcon width={18} height={18} />
    </button>
  );
}
