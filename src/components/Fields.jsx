import { useId } from 'react';

// Поля форм. Разметка и классы те же, что в макете (.form-field, .form-field__error),
// а состояние и проверка приходят из хука useForm (объект form).

const Required = () => (
  <span className="form-field__required" aria-hidden="true">
    {' '}
    *
  </span>
);

function Wrapper({ id, label, required, error, hint, className = '', children }) {
  return (
    <div className={`form-field ${className}`.trim()}>
      <label htmlFor={id}>
        {label}
        {required && <Required />}
      </label>
      {children}
      {hint && <small id={`${id}-hint`}>{hint}</small>}
      <p className="form-field__error" id={`${id}-error`} aria-live="polite">
        {error}
      </p>
    </div>
  );
}

const describedBy = (id, hint) => [hint ? `${id}-hint` : null, `${id}-error`].filter(Boolean).join(' ');

export function TextField({ form, name, label, required, hint, type = 'text', className, ...rest }) {
  const id = useId();
  const error = form.errors[name];
  return (
    <Wrapper id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <input
        id={id}
        name={name}
        type={type}
        value={form.values[name] ?? ''}
        onChange={form.handleChange}
        onBlur={form.handleBlur}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy(id, hint)}
        {...rest}
      />
    </Wrapper>
  );
}

export function TextArea({ form, name, label, required, hint, className, ...rest }) {
  const id = useId();
  const error = form.errors[name];
  return (
    <Wrapper id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <textarea
        id={id}
        name={name}
        value={form.values[name] ?? ''}
        onChange={form.handleChange}
        onBlur={form.handleBlur}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy(id, hint)}
        {...rest}
      />
    </Wrapper>
  );
}

export function SelectField({ form, name, label, required, hint, className, children, ...rest }) {
  const id = useId();
  const error = form.errors[name];
  return (
    <Wrapper id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <select
        id={id}
        name={name}
        value={form.values[name] ?? ''}
        onChange={form.handleChange}
        onBlur={form.handleBlur}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy(id, hint)}
        {...rest}
      >
        {children}
      </select>
    </Wrapper>
  );
}

export function CheckField({ form, name, children, required }) {
  const id = useId();
  const error = form.errors[name];
  return (
    <div className="form-field form-field--checkbox">
      <label>
        <input
          id={id}
          name={name}
          type="checkbox"
          checked={Boolean(form.values[name])}
          onChange={form.handleChange}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={`${id}-error`}
        />{' '}
        {children}
        {required && <Required />}
      </label>
      <p className="form-field__error" id={`${id}-error`} aria-live="polite">
        {error}
      </p>
    </div>
  );
}

// Блок «Я согласен на обработку данных» — одинаковый во всех формах сайта
export const Agreement = ({ form }) => (
  <CheckField form={form} name="agreement" required>
    Я согласен на обработку данных
  </CheckField>
);
