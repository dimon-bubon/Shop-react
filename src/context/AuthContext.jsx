import { createContext, useCallback, useContext, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { hashPassword, randomSalt } from '../utils/crypto';

// Личный кабинет без сервера: пользователи и текущая сессия лежат в localStorage.
// Для учебного проекта этого достаточно; в реальном магазине здесь были бы запросы к backend.
const USERS_KEY = 'shop.users';
const SESSION_KEY = 'shop.session';
const EMPTY_USERS = [];

const AuthContext = createContext(null);

const normalizeEmail = (email) => email.trim().toLowerCase();

// Наружу отдаём пользователя без хеша и соли пароля
const toPublic = ({ passwordHash, salt, ...rest }) => rest; // eslint-disable-line no-unused-vars

export function AuthProvider({ children }) {
  const [users, setUsers] = useLocalStorage(USERS_KEY, EMPTY_USERS);
  const [sessionId, setSessionId] = useLocalStorage(SESSION_KEY, null);

  const currentUser = useMemo(
    () => (Array.isArray(users) ? users.find((user) => user.id === sessionId) : undefined),
    [users, sessionId]
  );
  const user = useMemo(() => (currentUser ? toPublic(currentUser) : null), [currentUser]);

  // Регистрация. Возвращает { ok: true } или { ok: false, error }
  const register = useCallback(
    async ({ name, email, phone, password }) => {
      const list = Array.isArray(users) ? users : [];
      const normalized = normalizeEmail(email);

      if (list.some((item) => item.email === normalized)) {
        return { ok: false, error: 'Пользователь с таким e-mail уже зарегистрирован' };
      }

      const salt = randomSalt();
      const newUser = {
        id: `u${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        name: name.trim(),
        email: normalized,
        phone: phone || '',
        address: '',
        salt,
        passwordHash: await hashPassword(password, salt),
        createdAt: new Date().toISOString(),
      };

      setUsers((prev) => [...(Array.isArray(prev) ? prev : []), newUser]);
      setSessionId(newUser.id);
      return { ok: true };
    },
    [users, setUsers, setSessionId]
  );

  const login = useCallback(
    async ({ email, password }) => {
      const found = (Array.isArray(users) ? users : []).find(
        (item) => item.email === normalizeEmail(email)
      );
      // Одно и то же сообщение для «нет такого e-mail» и «неверный пароль» — так принято
      const failure = { ok: false, error: 'Неверный e-mail или пароль' };
      if (!found) return failure;

      const hash = await hashPassword(password, found.salt);
      if (hash !== found.passwordHash) return failure;

      setSessionId(found.id);
      return { ok: true };
    },
    [users, setSessionId]
  );

  const logout = useCallback(() => setSessionId(null), [setSessionId]);

  const updateProfile = useCallback(
    (patch) => {
      if (!sessionId) return;
      setUsers((prev) =>
        (Array.isArray(prev) ? prev : []).map((item) =>
          item.id === sessionId ? { ...item, ...patch } : item
        )
      );
    },
    [sessionId, setUsers]
  );

  const value = useMemo(
    () => ({ user, register, login, logout, updateProfile }),
    [user, register, login, logout, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
