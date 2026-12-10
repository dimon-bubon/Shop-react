import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from './router';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { OrderDialogProvider } from './context/OrderDialogContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { products } from './data/products';
import { runProductDemo } from './utils/productDemo';

import './styles/style.css'; // базовые стили (БЭМ, CSS-переменные)
import './styles/theme.css'; // тёмная тема и плавное переключение
import './styles/features.css'; // корзина, кабинет, чат, фильтры
import './styles/brand.css'; // фирменный стиль: шрифты, логотип, подвал
<<<<<<< HEAD
=======
import './styles/extras.css'; // избранное, сравнение, мастер отзывов
>>>>>>> 4e7bd65 (Done)
import './styles/responsive.css'; // адаптивные стили (Mobile First) — подключаются последними

// Результаты функций товара — в консоль браузера (F12 → Console)
runProductDemo(products);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <CartProvider>
              <OrderDialogProvider>
                <App />
              </OrderDialogProvider>
            </CartProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </HashRouter>
  </StrictMode>
);
