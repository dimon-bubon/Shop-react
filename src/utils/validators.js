// Правила проверки полей. Тексты ошибок — те же, что были в макете (js/main.js).
// Каждое правило получает (value, allValues) и возвращает текст ошибки или null.

const isEmpty = (value) => value === undefined || value === null || String(value).trim() === '';

export const required = (message = 'Заполните это поле') => (value) =>
  value === false || isEmpty(value) ? message : null;

export const minLength = (min) => (value) =>
  !isEmpty(value) && String(value).trim().length < min ? `Минимум символов: ${min}` : null;

export const email = () => (value) =>
  !isEmpty(value) && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value).trim())
    ? 'Введите корректный e-mail, например example@mail.ru'
    : null;

export const phone = () => (value) =>
  !isEmpty(value) && !/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(value)
    ? 'Введите номер полностью: +7 (900) 000-00-00'
    : null;

// Дата связи не может быть в прошлом. Строки YYYY-MM-DD сравниваются как текст.
export const notPast = (todayISO) => (value) =>
  !isEmpty(value) && value < todayISO ? 'Выберите сегодняшнюю или будущую дату' : null;

export const integer = () => (value) =>
  !isEmpty(value) && !/^\d+$/.test(String(value).trim()) ? 'Введите целое число' : null;

export const min = (limit) => (value) =>
  !isEmpty(value) && Number(value) < limit ? `Минимальное значение: ${limit}` : null;

export const max = (limit) => (value) =>
  !isEmpty(value) && Number(value) > limit ? `Максимальное значение: ${limit}` : null;

// Правило, которое работает только при выполнении условия (например, адрес — только для доставки)
export const when = (condition, rule) => (value, all) => (condition(all) ? rule(value, all) : null);

// Пароль: не короче 6 символов
export const password = () => (value) =>
  !isEmpty(value) && String(value).length < 6 ? 'Минимум символов: 6' : null;

export const sameAs = (field, message) => (value, all) =>
  value !== all[field] ? message : null;

// Прогоняет значение через список правил, возвращает первую ошибку
export function validateField(rules, value, all) {
  for (const rule of rules ?? []) {
    const error = rule(value, all);
    if (error) return error;
  }
  return null;
}
