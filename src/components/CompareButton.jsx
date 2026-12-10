import { MAX_COMPARE, useCompare } from '../hooks/useCompare';
import { useToast } from '../context/ToastContext';
import { ScalesIcon } from './Icons';

// Кнопка «Сравнить»: добавляет товар в список сравнения (до трёх штук)
export default function CompareButton({ product, variant = 'icon' }) {
  const { has, toggle } = useCompare();
  const { notify } = useToast();
  const active = has(product.id);

  const onClick = () => {
    const result = toggle(product.id);
    if (result === 'full') notify(`Сравнивать можно до ${MAX_COMPARE} товаров — уберите один из списка`);
    else notify(result === 'added' ? `«${product.title}» добавлен к сравнению` : `«${product.title}» убран из сравнения`);
  };

  if (variant === 'full') {
    return (
      <button
        className={`button button--secondary tool-button${active ? ' tool-button--on' : ''}`}
        type="button"
        aria-pressed={active}
        onClick={onClick}
      >
        <ScalesIcon width={16} height={16} /> {active ? 'В сравнении' : 'Сравнить'}
      </button>
    );
  }

  const label = active ? `Убрать из сравнения: ${product.title}` : `Сравнить: ${product.title}`;
  return (
    <button
      className={`round-button${active ? ' round-button--on' : ''}`}
      type="button"
      aria-pressed={active}
      aria-label={label}
      title={active ? 'Убрать из сравнения' : 'Сравнить'}
      onClick={onClick}
    >
      <ScalesIcon width={18} height={18} />
    </button>
  );
}
