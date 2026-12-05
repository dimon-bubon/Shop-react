import { Link } from 'react-router-dom';

// items: [{ label, to? }] — последний элемент без to считается текущей страницей.
// Разметка как в макете: «Главная» + <span> с «/» (его рисует CSS).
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
