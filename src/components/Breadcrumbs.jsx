import { Link } from '../router';

// items: [{ label, to? }] — последний элемент без to считается текущей страницей.
// «Главная» + <span> с «/» между пунктами (разделитель рисует CSS).
export default function Breadcrumbs({ items }) {
  return (
    <nav className="breadcrumbs" aria-label="Хлебные крошки">
      <Link to="/">Главная</Link>
      {items.map((item) =>
        item.to ? (
          <span key={item.label}>
            <Link to={item.to}>{item.label}</Link>
          </span>
        ) : (
          <span key={item.label} aria-current="page">
            {item.label}
          </span>
        )
      )}
    </nav>
  );
}
