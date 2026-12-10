<<<<<<< HEAD
import { Fragment, useMemo, useState } from 'react';
import { Link, useParams } from '../router';
import Breadcrumbs from '../components/Breadcrumbs';
import CartControl from '../components/CartControl';
import { Agreement, TextArea, TextField } from '../components/Fields';
import { ScrollLink } from '../components/Links';
import { RatingValue, Stars } from '../components/Rating';
import ResponsiveImage, { SIZES } from '../components/ResponsiveImage';
import Stock from '../components/Stock';
import { useAuth } from '../context/AuthContext';
import { useOrderDialog } from '../context/OrderDialogContext';
import { categoryLabel, getProduct } from '../data/products';
import { SITE } from '../data/site';
import { useForm } from '../hooks/useForm';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatDate, formatRating, withCount } from '../utils/format';
import { calcSavings, formatPrice, getBadge, getProductStatus, getShortDescription } from '../utils/product';
import { minLength, required } from '../utils/validators';
=======
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from '../router';
import Breadcrumbs from '../components/Breadcrumbs';
import CartControl from '../components/CartControl';
import CompareButton from '../components/CompareButton';
import FavoriteButton from '../components/FavoriteButton';
import { ScrollLink } from '../components/Links';
import { RatingValue, Stars } from '../components/Rating';
import RecentlyViewed from '../components/RecentlyViewed';
import Review from '../components/Review';
import ReviewWizard from '../components/ReviewWizard';
import ResponsiveImage, { SIZES } from '../components/ResponsiveImage';
import Stock from '../components/Stock';
import { useOrderDialog } from '../context/OrderDialogContext';
import { categoryLabel, getProduct } from '../data/products';
import { SITE } from '../data/site';
import { usePageTitle } from '../hooks/usePageTitle';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import { useProductReviews } from '../hooks/useReviews';
import { formatRating, withCount } from '../utils/format';
import { calcSavings, formatPrice, getBadge, getProductStatus, getShortDescription } from '../utils/product';
import { REVIEW_SORTS, prepareReviews } from '../utils/reviews';
>>>>>>> 4e7bd65 (Done)
import NotFound from './NotFound';

const REVIEW_FORMS = ['отзыв', 'отзыва', 'отзывов'];
const VISIBLE_REVIEWS = 3;

export default function Product() {
  const { productId } = useParams();
  const product = getProduct(productId);

  if (!product) {
    return <NotFound title="Товар не найден" text="Возможно, ссылка устарела. Выберите товар в каталоге." />;
  }
  // key — при переходе к другому товару страница создаётся заново (галерея и форма сбрасываются)
  return <ProductView key={product.id} product={product} />;
}

function ProductView({ product }) {
  // Краткое описание товара — в meta description страницы (его показывают поисковики)
  usePageTitle(product.title, getShortDescription(product, 150));
  const { openOrder } = useOrderDialog();
<<<<<<< HEAD
  const isService = product.kind === 'service';
  const savings = calcSavings(product.price, product.oldPrice);

=======
  const { mine, stats, add, remove } = useProductReviews(product);
  const { push } = useRecentlyViewed();
  const isService = product.kind === 'service';
  const savings = calcSavings(product.price, product.oldPrice);

  // Запоминаем просмотр для блока «Вы недавно смотрели»
  useEffect(() => push(product.id), [product.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const onDeleteReview = (id) => {
    if (window.confirm('Удалить ваш отзыв?')) remove(id);
  };

>>>>>>> 4e7bd65 (Done)
  // Условия зависят от того, что мы продаём: услугу, посуду или продукты (кофе и чай)
  const conditions = isService
    ? [
        ['Формат', 'очно, в нашем зале'],
        ['Адрес', SITE.address],
        ['Оплата', 'на месте или онлайн'],
        ['Перенос', 'не позднее чем за 24 часа'],
      ]
    : [
        ['Доставка', 'отправка в течение двух дней'],
        ['Самовывоз', SITE.address],
        ['Оплата', 'при получении или онлайн'],
        ['Возврат', product.category === 'gear' ? 'в течение 14 дней' : 'при браке — замена или возврат денег'],
      ];

  const specs = [
    ['Категория', categoryLabel(product.category)],
    ['Артикул', product.sku],
    ['Цена', formatPrice(product.price)],
    ['Наличие', getProductStatus(product).label],
    ...product.specs,
  ];

  return (
    <>
      <Breadcrumbs items={[{ label: 'Каталог', to: '/catalog' }, { label: product.title }]} />

      <article className="product">
        <Gallery product={product} />

        <div className="product__info">
          <p className="product__category">{categoryLabel(product.category)}</p>
          <h1 className="product__title">{product.title}</h1>

          <p className="product__meta">
            <span>
<<<<<<< HEAD
              <Stars value={product.rating} />{' '}
              <ScrollLink to="reviews">
                <RatingValue value={product.rating} /> <span aria-hidden="true">·</span>{' '}
                {withCount(product.reviewsCount, REVIEW_FORMS)}
=======
              <Stars value={stats.rating} />{' '}
              <ScrollLink to="reviews">
                <RatingValue value={stats.rating} /> <span aria-hidden="true">·</span>{' '}
                {withCount(stats.count, REVIEW_FORMS)}
>>>>>>> 4e7bd65 (Done)
              </ScrollLink>
            </span>
            <span>Артикул: {product.sku}</span>
          </p>

          <div className="product__price-box">
            <p className="product__price">
              {formatPrice(product.price)}
              {product.oldPrice && (
                <s className="product-card__price-old product__price-old">
                  {' '}
                  <span className="visually-hidden">Старая цена: </span>
                  {formatPrice(product.oldPrice)}
                </s>
              )}
            </p>
            {savings > 0 && <p className="product__savings">Вы экономите {formatPrice(savings)}</p>}
            <Stock product={product} long />
          </div>

          <p className="product__lead">{product.lead}</p>

          <ul className="product__features">
            {product.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>

          <div className="product__actions">
            <CartControl product={product} />
            <button className="button" type="button" onClick={() => openOrder(product)}>
              {isService ? 'Записаться' : 'Заказать'}
            </button>
            <Link className="button button--secondary" to="/contacts">Задать вопрос</Link>
          </div>

<<<<<<< HEAD
=======
          <div className="product__tools">
            <FavoriteButton product={product} variant="full" />
            <CompareButton product={product} variant="full" />
          </div>

>>>>>>> 4e7bd65 (Done)
          <aside className="product__aside" aria-labelledby="delivery-title">
            <h2 id="delivery-title">{isService ? 'Запись и оплата' : 'Доставка и оплата'}</h2>
            <dl className="info-list">
              {conditions.map(([term, value]) => (
                <Fragment key={term}>
                  <dt>{term}</dt>
                  <dd>{value}</dd>
                </Fragment>
              ))}
            </dl>
          </aside>
        </div>
      </article>

      <nav className="product-tabs" aria-label="Разделы карточки товара">
        <ScrollLink to="description">Описание</ScrollLink>
        <ScrollLink to="specs">Характеристики</ScrollLink>
<<<<<<< HEAD
        <ScrollLink to="reviews">Отзывы ({product.reviewsCount})</ScrollLink>
=======
        <ScrollLink to="reviews">Отзывы ({stats.count})</ScrollLink>
>>>>>>> 4e7bd65 (Done)
      </nav>

      <section className="section" id="description">
        <h2>Описание</h2>
        {product.about.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {product.includes.length > 0 && (
          <>
            <p>Что входит:</p>
            <ul className="product-features-list">
              {product.includes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="section" id="specs">
        {/* Обёртка: если таблице не хватает ширины, прокручивается она, а не вся страница */}
        <div className="table-wrapper">
          <table className="product-table">
            <caption>Характеристики товара</caption>
            <thead>
              <tr>
                <th scope="col">Параметр</th>
                <th scope="col">Значение</th>
              </tr>
            </thead>
            <tbody>
              {specs.map(([name, value]) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

<<<<<<< HEAD
      <Reviews product={product} />
=======
      <Reviews product={product} stats={stats} mine={mine} onDelete={onDeleteReview} onPublish={add} />

      <RecentlyViewed excludeId={product.id} />
>>>>>>> 4e7bd65 (Done)
    </>
  );
}

// Галерея на радиокнопках: CSS (:has(:checked)) переключает кадры без JavaScript
function Gallery({ product }) {
  const { images } = product;
  const many = images.length > 1;
  const badge = getBadge(product);

  return (
    <div className="gallery">
      {many &&
        images.map((image, index) => (
          <input
            key={image.name}
            className="gallery__radio"
            type="radio"
            name="gallery"
            id={`gallery-${index + 1}`}
            defaultChecked={index === 0}
          />
        ))}

      <div className="gallery__stage">
        {badge && <span className={`gallery__badge gallery__badge--${badge.type}`}>{badge.text}</span>}
        {images.map((image, index) => (
          <figure className={`gallery__slide gallery__slide--${index + 1}`} key={image.name}>
            <ResponsiveImage
              name={image.name}
              alt={image.alt}
              sizes={SIZES.gallery}
              loading={index === 0 ? 'eager' : 'lazy'}
            />
          </figure>
        ))}
      </div>

      {many && (
        <div className="gallery__thumbs">
          {images.map((image, index) => (
            <label className={`gallery__thumb gallery__thumb--${index + 1}`} htmlFor={`gallery-${index + 1}`} key={image.name}>
              <ResponsiveImage name={image.name} alt={image.thumb} sizes={SIZES.thumb} />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

<<<<<<< HEAD
function Review({ review }) {
  return (
    <li>
      <article className="review">
        <div className="review__head">
          <span className="review__avatar" aria-hidden="true">{review.author[0]}</span>
          <div className="review__who">
            <h3 className="review__author">{review.author}</h3>
            <p className="review__meta">
              <time dateTime={review.date}>{formatDate(review.date)}</time> ·{' '}
              <span className="review__verified">Проверенная покупка</span>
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
            {review.pros && (
              <div><dt>Достоинства:</dt> <dd>{review.pros}</dd></div>
            )}
            {review.cons && (
              <div><dt>Недостатки:</dt> <dd>{review.cons}</dd></div>
            )}
          </dl>
        )}
      </article>
    </li>
  );
}

function Reviews({ product }) {
  const { reviews, breakdown } = product;
  const first = reviews?.slice(0, VISIBLE_REVIEWS) ?? [];
  const rest = reviews?.slice(VISIBLE_REVIEWS) ?? [];
  const total = breakdown ? breakdown.reduce((sum, n) => sum + n, 0) : 0;
=======
function Reviews({ product, stats, mine, onDelete, onPublish }) {
  const { reviews, breakdown } = { reviews: product.reviews, breakdown: stats.breakdown };
  const [sort, setSort] = useState('new');
  const [stars, setStars] = useState('all');

  // Свои отзывы идут первыми, затем отзывы из каталога; дальше — сортировка и фильтр по оценке
  const all = useMemo(
    () => [...mine.map((review) => ({ ...review, mine: true })), ...(reviews ?? [])],
    [mine, reviews]
  );
  const shown = useMemo(() => prepareReviews(all, sort, stars), [all, sort, stars]);
  const first = shown.slice(0, VISIBLE_REVIEWS);
  const rest = shown.slice(VISIBLE_REVIEWS);
  const total = breakdown ? breakdown.reduce((sum, n) => sum + n, 0) : 0;

  const renderReview = (review) => (
    <li key={review.id ?? review.author + review.date}>
      <Review review={review} mine={Boolean(review.mine)} onDelete={onDelete} />
    </li>
  );
>>>>>>> 4e7bd65 (Done)

  return (
    <section className="section reviews" id="reviews" aria-labelledby="reviews-title">
      <h2 id="reviews-title">Отзывы покупателей</h2>

      <div className="reviews__summary">
        <div className="reviews__score">
          <p className="reviews__score-value">
            <span className="visually-hidden">Средняя оценка </span>
<<<<<<< HEAD
            {formatRating(product.rating)}
          </p>
          <Stars value={product.rating} />
          <p className="reviews__score-count">на основе {withCount(product.reviewsCount, REVIEW_FORMS)}</p>
=======
            {formatRating(stats.rating)}
          </p>
          <Stars value={stats.rating} />
          <p className="reviews__score-count">на основе {withCount(stats.count, REVIEW_FORMS)}</p>
>>>>>>> 4e7bd65 (Done)
        </div>

        {breakdown && (
          <ul className="rating-bars" aria-label="Распределение оценок">
            {breakdown.map((count, index) => (
              <li className="rating-bars__row" key={index}>
                <span>{5 - index} ★</span>
                <span className="rating-bars__track">
<<<<<<< HEAD
                  <span className="rating-bars__fill" style={{ '--value': `${Math.round((count / total) * 100)}%` }} />
=======
                  <span className="rating-bars__fill" style={{ '--value': `${total ? Math.round((count / total) * 100) : 0}%` }} />
>>>>>>> 4e7bd65 (Done)
                </span>
                <span className="rating-bars__count">{count}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

<<<<<<< HEAD
      {reviews ? (
        <ul className="reviews__list">
          {first.map((review) => (
            <Review review={review} key={review.author + review.date} />
          ))}
        </ul>
      ) : (
        <p className="reviews__empty">Подробные отзывы об этом товаре появятся позже. Вы можете оставить свой.</p>
      )}

=======
      {all.length > 1 && (
        <div className="reviews__toolbar">
          <div className="reviews__control">
            <label htmlFor="reviews-sort">Сортировка</label>
            <select id="reviews-sort" value={sort} onChange={(event) => setSort(event.target.value)}>
              {Object.entries(REVIEW_SORTS).map(([id, item]) => (
                <option key={id} value={id}>{item.label}</option>
              ))}
            </select>
          </div>
          <div className="reviews__control">
            <label htmlFor="reviews-stars">Оценка</label>
            <select id="reviews-stars" value={stars} onChange={(event) => setStars(event.target.value)}>
              <option value="all">Любая</option>
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>{value} ★</option>
              ))}
            </select>
          </div>
          <p className="reviews__shown" role="status">Показано: {shown.length} из {all.length}</p>
        </div>
      )}

      {all.length === 0 && (
        <p className="reviews__empty">Подробных отзывов об этом товаре пока нет. Вы можете оставить первый.</p>
      )}

      {all.length > 0 && shown.length === 0 && (
        <div className="reviews__empty">
          <p>Нет отзывов с такой оценкой.</p>
          <button className="button button--secondary" type="button" onClick={() => setStars('all')}>
            Показать все отзывы
          </button>
        </div>
      )}

      {first.length > 0 && <ul className="reviews__list">{first.map(renderReview)}</ul>}

>>>>>>> 4e7bd65 (Done)
      {rest.length > 0 && (
        <details className="reviews__more">
          <summary className="button button--secondary">
            <span className="reviews__more-show">Показать ещё отзывы</span>
            <span className="reviews__more-hide">Скрыть дополнительные отзывы</span>
          </summary>
<<<<<<< HEAD
          <ul className="reviews__list">
            {rest.map((review) => (
              <Review review={review} key={review.author + review.date} />
            ))}
          </ul>
        </details>
      )}

      <ReviewForm />
    </section>
  );
}

function RatingInput({ form }) {
  const error = form.errors.rating;
  return (
    <div className="form-field form-field--rating">
      <fieldset className="star-input" aria-describedby="review-rating-error">
        <legend>
          Ваша оценка <span className="form-field__required" aria-hidden="true">*</span>
        </legend>
        <div className="star-input__options">
          {[5, 4, 3, 2, 1].map((value) => (
            <Fragment key={value}>
              <input
                className="star-input__radio"
                type="radio"
                name="rating"
                id={`rating-${value}`}
                value={String(value)}
                checked={form.values.rating === String(value)}
                onChange={form.handleChange}
                aria-invalid={error ? 'true' : undefined}
              />
              <label className="star-input__label" htmlFor={`rating-${value}`} title={`${value} из 5`}>
                ★<span className="visually-hidden">{value} из 5</span>
              </label>
            </Fragment>
          ))}
        </div>
      </fieldset>
      <p className="form-field__error" id="review-rating-error" aria-live="polite">{error}</p>
    </div>
  );
}

function ReviewForm() {
  const { user } = useAuth();
  const [sent, setSent] = useState(false);
  const rules = useMemo(
    () => ({
      name: [required(), minLength(2)],
      rating: [required('Выберите оценку')],
      text: [required(), minLength(10)],
      agreement: [required('Подтвердите согласие на обработку данных')],
    }),
    []
  );

  const form = useForm({
    initialValues: { name: user?.name ?? '', rating: '', text: '', agreement: false },
    rules,
    onSubmit: () => {
      // Серверной части пока нет, поэтому отзыв никуда не отправляется — показываем сообщение об успехе
      form.reset({ name: user?.name ?? '', rating: '', text: '', agreement: false });
      setSent(true);
    },
  });

  return (
    <details className="review-form">
      <summary>Написать отзыв</summary>
      <div className="review-form__body">
        <form onSubmit={form.handleSubmit} ref={form.formRef} onInput={() => setSent(false)} noValidate>
          <TextField form={form} name="name" label="Имя" required placeholder="Как вас зовут" autoComplete="given-name" />
          <RatingInput form={form} />
          <TextArea
            form={form}
            name="text"
            label="Отзыв"
            required
            rows={4}
            maxLength={1000}
            placeholder="Расскажите, что понравилось и что можно улучшить"
          />
          <Agreement form={form} />
          <button className="button" type="submit">Отправить отзыв</button>
          {sent && (
            <p className="success-message" role="status">
              Спасибо! Отзыв отправлен на модерацию.
            </p>
          )}
        </form>
      </div>
    </details>
  );
}
=======
          <ul className="reviews__list">{rest.map(renderReview)}</ul>
        </details>
      )}

      <ReviewWizard
        product={product}
        onPublish={(values) => {
          onPublish(values);
          // Чтобы новый отзыв сразу был виден, а не прятался за фильтром
          setSort('new');
          setStars('all');
        }}
      />
    </section>
  );
}
>>>>>>> 4e7bd65 (Done)
