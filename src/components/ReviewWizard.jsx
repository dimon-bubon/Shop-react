import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useForm } from '../hooks/useForm';
import { todayISO } from '../utils/format';
import { RATING_WORDS } from '../utils/reviews';
import { minLength, required } from '../utils/validators';
import { Agreement, TextArea, TextField } from './Fields';
import Review from './Review';

// Мастер отзыва: три шага — оценка, текст, публикация. Каждый шаг проверяется отдельно,
// а на последнем виден предпросмотр. Опубликованный отзыв сохраняется у товара (см. hooks/useReviews.js).
const STEPS = [
  { title: 'Оценка', fields: ['rating'] },
  { title: 'Отзыв', fields: ['text'] },
  { title: 'Публикация', fields: ['name', 'agreement'] },
];
const LAST = STEPS.length - 1;

function RatingInput({ form }) {
  const error = form.errors.rating;
  const current = Number(form.values.rating);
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
        {current > 0 && <p className="wizard__rating-word" aria-live="polite">{RATING_WORDS[current]}</p>}
      </fieldset>
      <p className="form-field__error" id="review-rating-error" aria-live="polite">{error}</p>
    </div>
  );
}

export default function ReviewWizard({ product, onPublish }) {
  const { user } = useAuth();
  const { notify } = useToast();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const headingRef = useRef(null);
  const firstRender = useRef(true);

  const initial = useMemo(
    () => ({ rating: '', text: '', pros: '', cons: '', name: user?.name ?? '', agreement: false }),
    [user]
  );
  const rules = useMemo(
    () => ({
      rating: [required('Выберите оценку')],
      text: [required(), minLength(10)],
      name: [required(), minLength(2)],
      agreement: [required('Подтвердите согласие на обработку данных')],
    }),
    []
  );

  const form = useForm({
    initialValues: initial,
    rules,
    onSubmit: (values) => {
      onPublish({ ...values, author: values.name });
      form.reset(initial);
      setStep(0);
      setOpen(false);
      notify('Спасибо! Ваш отзыв опубликован');
    },
  });

  // После перехода на другой шаг фокус — на заголовок шага (читалка экрана объявит его)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const onSubmit = (event) => {
    if (step < LAST) {
      event.preventDefault();
      if (form.validateFields(STEPS[step].fields)) setStep(step + 1);
      return;
    }
    form.handleSubmit(event);
  };

  const { values } = form;
  const preview = {
    author: values.name.trim() || 'Ваше имя',
    rating: Number(values.rating) || 5,
    date: todayISO(),
    text: values.text.trim(),
    pros: values.pros.trim(),
    cons: values.cons.trim(),
  };

  return (
    <details className="review-form" open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>Написать отзыв</summary>
      <div className="review-form__body">
        <form className="wizard" onSubmit={onSubmit} ref={form.formRef} noValidate>
          <ol className="wizard__steps" aria-label="Шаги отзыва">
            {STEPS.map((item, index) => (
              <li
                key={item.title}
                className={`wizard__step${index < step ? ' is-done' : ''}${index === step ? ' is-current' : ''}`}
                aria-current={index === step ? 'step' : undefined}
              >
                <span className="wizard__num" aria-hidden="true">{index < step ? '✓' : index + 1}</span>
                {item.title}
              </li>
            ))}
          </ol>

          <h3 className="wizard__title" tabIndex={-1} ref={headingRef}>
            Шаг {step + 1} из {STEPS.length}: {['Поставьте оценку', 'Расскажите о товаре', 'Проверьте и опубликуйте'][step]}
          </h3>

          {step === 0 && <RatingInput form={form} />}

          {step === 1 && (
            <>
              <TextArea
                form={form}
                name="text"
                label="Отзыв"
                required
                rows={4}
                maxLength={1000}
                hint={`${values.text.length} из 1000 символов`}
                placeholder="Расскажите, что понравилось и что можно улучшить"
              />
              <TextField form={form} name="pros" label="Достоинства" maxLength={150} placeholder="Например, свежесть, аромат" />
              <TextField form={form} name="cons" label="Недостатки" maxLength={150} placeholder="Необязательно" />
            </>
          )}

          {step === 2 && (
            <>
              <TextField form={form} name="name" label="Имя" required placeholder="Как вас зовут" autoComplete="given-name" maxLength={40} />
              <Agreement form={form} />
              <p className="wizard__preview-label">Так отзыв увидят другие покупатели:</p>
              <Review review={preview} mine preview />
            </>
          )}

          <div className="wizard__nav">
            {step > 0 && (
              <button className="button button--secondary" type="button" onClick={() => setStep(step - 1)}>
                Назад
              </button>
            )}
            <button className="button" type="submit">
              {step < LAST ? 'Далее' : 'Опубликовать отзыв'}
            </button>
          </div>
        </form>
      </div>
    </details>
  );
}
