import { useCallback, useRef, useState } from 'react';
import { validateField } from '../utils/validators';

// Форма с проверкой полей — поведение:
//  • при отправке проверяются все поля сразу, фокус уходит на первое неверное;
//  • поле, уже подсвеченное как ошибочное, перепроверяется при каждом вводе;
//  • при уходе из заполненного поля формат проверяется сразу.
//
// rules:  { имя_поля: [правило, правило, ...] }  (см. utils/validators.js)
// masks:  { имя_поля: (значение) => отформатированное значение } — необязательно
export function useForm({ initialValues, rules, masks = {}, onSubmit }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const formRef = useRef(null);

  const setField = useCallback((name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  }, []);

  const validateOne = useCallback(
    (name, value, all) => {
      const error = validateField(rules[name], value, all);
      setErrors((prev) => ({ ...prev, [name]: error }));
      return error;
    },
    [rules]
  );

  const handleChange = (event) => {
    const { name, type, checked } = event.target;
    let value = type === 'checkbox' ? checked : event.target.value;
    if (masks[name]) value = masks[name](value);

    const next = { ...values, [name]: value };
    setValues(next);

    // Если поле уже помечено ошибкой — перепроверяем во время ввода
    if (errors[name]) validateOne(name, value, next);
    // Условные поля (например, адрес при смене способа получения) пересчитываем целиком
    if (type === 'radio' || type === 'checkbox') {
      Object.keys(errors).forEach((key) => {
        if (key !== name && errors[key]) validateOne(key, next[key], next);
      });
    }
  };

  const handleBlur = (event) => {
    const { name, type, value } = event.target;
    if (type !== 'checkbox' && type !== 'radio' && value) {
      validateOne(name, values[name], values);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = {};
    Object.keys(rules).forEach((name) => {
      nextErrors[name] = validateField(rules[name], values[name], values);
    });
    setErrors(nextErrors);

    const firstInvalid = Object.keys(rules).find((name) => nextErrors[name]);
    if (firstInvalid) {
      // Переводим фокус на первое неверное поле
      const element = formRef.current?.querySelector(`[name="${firstInvalid}"]`);
      element?.focus();
      return;
    }

    onSubmit(values);
  };

<<<<<<< HEAD
=======
  // Проверка только части полей — для пошаговых форм (мастер отзыва).
  // Возвращает true, если всё верно; иначе подсвечивает ошибки и ставит фокус на первое неверное поле.
  const validateFields = (names) => {
    const next = {};
    names.forEach((name) => {
      next[name] = validateField(rules[name], values[name], values);
    });
    setErrors((prev) => ({ ...prev, ...next }));
    const firstInvalid = names.find((name) => next[name]);
    if (firstInvalid) formRef.current?.querySelector(`[name="${firstInvalid}"]`)?.focus();
    return !firstInvalid;
  };

>>>>>>> 4e7bd65 (Done)
  const reset = useCallback(
    (nextValues = initialValues) => {
      setValues(nextValues);
      setErrors({});
    },
    [initialValues]
  );

<<<<<<< HEAD
  return { values, errors, setField, handleChange, handleBlur, handleSubmit, reset, formRef };
=======
  return { values, errors, setField, handleChange, handleBlur, handleSubmit, validateFields, reset, formRef };
>>>>>>> 4e7bd65 (Done)
}
