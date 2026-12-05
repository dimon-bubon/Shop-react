// Хеш пароля для учебного личного кабинета.
// ВАЖНО: настоящего сервера в проекте нет, все данные лежат в localStorage браузера.
// Хеширование здесь нужно, чтобы пароль не хранился открытым текстом; безопасностью
// настоящей авторизации это не заменяет — её делает backend.

const toHex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');

export function randomSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

export async function hashPassword(password, salt) {
  const text = `${salt}:${password}`;

  // SHA-256 доступен на https и localhost
  if (globalThis.crypto?.subtle) {
    const data = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return toHex(new Uint8Array(digest));
  }

  // Запасной вариант для http по IP-адресу: простой 32-битный хеш (только для демонстрации)
  let hash = 5381;
  for (let i = 0; i < text.length; i += 1) {
    hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
  }
  return `weak-${(hash >>> 0).toString(16)}`;
}
