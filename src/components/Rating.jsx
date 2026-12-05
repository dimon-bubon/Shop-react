import { formatRating } from '../utils/format';

// Звёзды закрашиваются через CSS-переменную --rating (см. .rating в style.css)
export function Stars({ value }) {
  return (
    <span className="rating" style={{ '--rating': value }} aria-hidden="true">
      ★★★★★
    </span>
  );
}

export function RatingValue({ value }) {
  return (
    <>
      <span className="visually-hidden">Рейтинг </span>
      {formatRating(value)}
      <span className="visually-hidden"> из 5</span>
    </>
  );
}
