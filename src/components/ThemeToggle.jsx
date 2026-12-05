import { useTheme } from '../context/ThemeContext';
import { MoonIcon, SunIcon } from './Icons';

// Переключатель темы. Обе иконки лежат друг на друге; какая видна — решает CSS по [data-theme],
// поэтому смена иконки тоже плавная (поворот + прозрачность).
export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      className="icon-button theme-toggle"
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
      title={isDark ? 'Светлая тема' : 'Тёмная тема'}
    >
      <SunIcon className="theme-toggle__icon theme-toggle__icon--sun" />
      <MoonIcon className="theme-toggle__icon theme-toggle__icon--moon" />
    </button>
  );
}
