import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'shop.theme';
const TRANSITION_MS = 500; // должно быть чуть больше времени перехода в theme.css

const ThemeContext = createContext(null);

const readSaved = () => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    return saved === 'light' || saved === 'dark' ? saved : null;
  } catch {
    return null;
  }
};

const systemTheme = () =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

// Меняет тему на странице. Плавность: на время смены на <html> вешается класс
// .theme-transition, и в theme.css все цвета получают transition.
// Постоянно transition не нужен — иначе он мешал бы hover-эффектам и прокрутке.
let timer = 0;
function applyTheme(theme, animate) {
  const root = document.documentElement;

  if (animate) {
    root.classList.add('theme-transition');
    window.clearTimeout(timer);
    timer = window.setTimeout(() => root.classList.remove('theme-transition'), TRANSITION_MS);
  }

  root.setAttribute('data-theme', theme);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#11151c' : '#ffffff');
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => readSaved() ?? systemTheme());

  // Первое применение — без анимации (inline-скрипт в index.html уже поставил тему)
  useEffect(() => {
    applyTheme(theme, false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Пока пользователь сам не выбирал тему, следуем за настройкой системы
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (readSaved()) return;
      const next = media.matches ? 'dark' : 'light';
      applyTheme(next, true);
      setTheme(next);
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
    setTheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* localStorage недоступен — тема останется до перезагрузки */
    }
  }, [theme]);

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
