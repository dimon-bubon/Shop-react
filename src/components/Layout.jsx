import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import ChatWidget from './ChatWidget';
import Header from './Header';
import OrderDialog from './OrderDialog';

// После перехода на другую страницу: либо к нужному якорю (state.anchor), либо наверх.
function ScrollManager() {
  const location = useLocation();

  useEffect(() => {
    const anchor = location.state?.anchor;
    if (!anchor) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      return undefined;
    }
    // Ждём, пока страница отрисуется, затем прокручиваем к разделу
    const timer = window.setTimeout(() => {
      document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
    return () => window.clearTimeout(timer);
  }, [location.key, location.state]);

  return null;
}

// Кнопка «Наверх»: появляется после прокрутки на 400 px (как в макете)
function ToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY >= 400);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <button
      className={`to-top${visible ? '' : ' to-top--hidden'}`}
      type="button"
      aria-label="Наверх"
      title="Наверх"
      tabIndex={visible ? 0 : -1}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <svg className="to-top__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}

export default function Layout() {
  return (
    <>
      <ScrollManager />
      <Header />
      <main>
        <Outlet />
      </main>
      <footer id="contacts">
        <p>&copy; 2026 Учебный проект. Все права защищены.</p>
        <p>Дисциплина: Фронтенд и бэкенд разработка</p>
      </footer>
      <OrderDialog />
      <ToTop />
      <ChatWidget />
    </>
  );
}
