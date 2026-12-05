import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { OrderDialogProvider } from './context/OrderDialogContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { products } from './data/products';
import { runProductDemo } from './utils/productDemo';

import './styles/style.css'; // стили из HTML-макета (БЭМ, CSS-переменные)
import './styles/theme.css'; // тёмная тема и плавное переключение
import './styles/features.css'; // корзина, кабинет, чат, фильтры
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
