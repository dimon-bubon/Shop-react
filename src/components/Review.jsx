import { Stars } from './Rating';
import { formatDate } from '../utils/format';

// Один отзыв. mine — отзыв написан на этом сайте (его можно удалить); preview — предпросмотр в мастере.
export default function Review({ review, mine = false, preview = false, onDelete }) {
  return (
    <article className={`review${mine ? ' review--mine' : ''}`}>
      <div className="review__head">
        <span className="review__avatar" aria-hidden="true">{review.author[0]}</span>
        <div className="review__who">
          <h3 className="review__author">{review.author}</h3>
          <p className="review__meta">
            <time dateTime={review.date}>{formatDate(review.date)}</time> ·{' '}
            {mine ? (
              <span className="review__own">{preview ? 'Предпросмотр' : 'Ваш отзыв'}</span>
            ) : (
              <span className="review__verified">Проверенная покупка</span>
            )}
          </p>
        </div>
        <p className="review__rating">
          <Stars value={review.rating} />
          <span className="visually-hidden">Оценка {review.rating} из 5</span>
        </p>
      </div>
      <p className="review__text">{review.text}</p>
      {(review.pros || review.cons) && (
        <dl className="review__facts">
          {review.pros && <div><dt>Достоинства:</dt> <dd>{review.pros}</dd></div>}
          {review.cons && <div><dt>Недостатки:</dt> <dd>{review.cons}</dd></div>}
        </dl>
      )}
      {mine && onDelete && (
        <p className="review__actions">
          <button className="link-button link-button--danger" type="button" onClick={() => onDelete(review.id)}>
            Удалить отзыв
          </button>
        </p>
      )}
    </article>
  );
}
