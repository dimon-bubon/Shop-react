import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api';

// Личный кабинет работает через сервер: пароли хранятся на сервере в виде хеша, а браузер получает
// только cookie сессии (HttpOnly — скрипты страницы её прочитать не могут).
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // При загрузке спрашиваем сервер, вошёл ли покупатель. Нет сервера — значит, не вошёл.
  useEffect(() => {
    let cancelled = false;
    api('/api/auth/me')
      .then((data) => !cancelled && setUser(data.user))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // register и login возвращают { ok: true } или { ok: false, error }
  const register = useCallback(async ({ name, email, phone, password }) => {
    try {
      const data = await api('/api/auth/register', { method: 'POST', body: { name, email, phone, password } });
      setUser(data.user);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }, []);

  const login = useCallback(async ({ email, password }) => {
    try {
      const data = await api('/api/auth/login', { method: 'POST', body: { email, password } });
      setUser(data.user);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } catch {
      /* сервер недоступен — всё равно выходим на этой странице */
    }
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (patch) => {
    const data = await api('/api/profile', { method: 'PATCH', body: patch });
    setUser(data.user);
  }, []);

  const value = useMemo(
    () => ({ user, register, login, logout, updateProfile }),
    [user, register, login, logout, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
