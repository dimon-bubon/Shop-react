// Обращения к серверу магазина (Go). Сайт и API живут на одном адресе, поэтому пути относительные: /api/...
//
// Сервер нужен для входа, заказов, бонусов и ответов чата. Каталог, корзина и тема работают и без него —
// например, если открыть index.html двойным щелчком по файлу.

const NO_SERVER =
  'Нет связи с сервером. Запустите его командой «go run .» в папке server и откройте http://localhost:8080';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status; // 0 — до сервера не достучались
  }
}

export async function api(path, { method = 'GET', body } = {}) {
  // При открытии файла (file://) адрес /api/... ведёт в никуда — сразу говорим, что нужен сервер
  if (window.location.protocol === 'file:') throw new ApiError(NO_SERVER, 0);

  let response;
  try {
    response = await fetch(path, {
      method,
      credentials: 'same-origin', // cookie сессии отправляется автоматически
      headers: method === 'GET' ? undefined : { 'Content-Type': 'application/json' },
      body: method === 'GET' ? undefined : JSON.stringify(body ?? {}),
    });
  } catch {
    throw new ApiError(NO_SERVER, 0);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    /* ответ без тела */
  }

  if (!response.ok) throw new ApiError(data?.error ?? `Ошибка сервера (${response.status})`, response.status);
  return data;
}
