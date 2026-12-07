// Мини-хранилище поверх localStorage.
// Все данные сайта (корзина, пользователи, заказы, чат) читаются и пишутся здесь,
// а компоненты подписываются на изменения через useLocalStorage (hooks/useLocalStorage.js).

const cache = new Map(); // key -> { raw, value } — чтобы возвращать один и тот же объект, пока данные не менялись
const memory = new Map(); // запасное хранилище, если localStorage недоступен (например, режим инкогнито)
const subscribers = new Map(); // key -> Set<callback>

function readRaw(key) {
  if (memory.has(key)) return memory.get(key);
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function readKey(key, fallback) {
  const raw = readRaw(key);
  const cached = cache.get(key);
  if (cached && cached.raw === raw) return cached.value;

  let value = fallback;
  if (raw !== null) {
    try {
      value = JSON.parse(raw);
    } catch {
      value = fallback;
    }
  }
  cache.set(key, { raw, value });
  return value;
}

export function writeKey(key, value) {
  const raw = JSON.stringify(value);
  try {
    window.localStorage.setItem(key, raw);
    memory.delete(key);
  } catch {
    memory.set(key, raw);
  }
  subscribers.get(key)?.forEach((callback) => callback());
}

export function removeKey(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* localStorage недоступен — ничего страшного */
  }
  memory.delete(key);
  subscribers.get(key)?.forEach((callback) => callback());
}

export function subscribeKey(key, callback) {
  if (!subscribers.has(key)) subscribers.set(key, new Set());
  subscribers.get(key).add(callback);

  // Изменения из другой вкладки браузера
  const onStorage = (event) => {
    if (event.key === key || event.key === null) callback();
  };
  window.addEventListener('storage', onStorage);

  return () => {
    subscribers.get(key)?.delete(callback);
    window.removeEventListener('storage', onStorage);
  };
}
