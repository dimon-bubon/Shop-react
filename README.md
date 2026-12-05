# ShopProject — React-версия учебного магазина

HTML/CSS-макет (`kr1-html-css-shop`) перенесён на **React** и дополнен пятью возможностями:

| Возможность | Где смотреть |
|---|---|
| **Плавная смена темы** (светлая / тёмная) | кнопка с луной/солнцем в шапке; `context/ThemeContext.jsx`, `styles/theme.css` |
| **Личный кабинет** (регистрация, вход, профиль, история заявок) | `/account`; `context/AuthContext.jsx`, `pages/Account.jsx` |
| **Корзина с сохранёнными товарами** | значок корзины в шапке, `/cart`; `context/CartContext.jsx` |
| **Чат поддержки** | кнопка внизу справа; `components/ChatWidget.jsx`, `data/chatKnowledge.js` |
| **Фильтрация товаров** (поиск, категория, цена, наличие, сортировка) | `/catalog`; `pages/Catalog.jsx` |

## Практическое занятие №12 и доработки

Сайт дополнен требованиями практического занятия №12 (адаптивная вёрстка) и пунктами, выделенными на фото
заданий (адаптивные изображения, доступность, основы JavaScript).

| Требование | Где в проекте |
|---|---|
| Адаптивная вёрстка, Mobile First, медиазапросы | `src/styles/responsive.css` (подключается последним) |
| Адаптивные страницы: шапка с меню-«бургером», hero, сетка 1/2/3 колонки, каталог с боковым фильтром | `responsive.css`, `components/Header.jsx`, `pages/Home.jsx`, `pages/Catalog.jsx` |
| Responsive images: `srcset`, `sizes`, `<picture>`, WebP + JPEG, `width`/`height`, `loading="lazy"` | `components/ResponsiveImage.jsx`, hero в `pages/Home.jsx`, `npm run images` |
| Адаптивные формы и таблицы | `responsive.css` (разделы 8–9), `.table-wrapper` |
| Проверка адаптивности (320–1440 px) | `docs/responsive-check.md`, `docs/screenshots/` |
| Изображения и альтернативные описания, ARIA только где нужно | `docs/accessibility-audit.md` |
| Lighthouse-аудит доступности и сохранение отчёта | инструкция в `docs/lighthouse/README.md` — **отчёт нужно снять самому** |
| Строки, числа, логические значения, объект; арифметические, сравнения и логические операторы | `src/data/products.js`, `src/utils/product.js` |
| Функции: форматирование цены, скидка, статус товара, краткое описание | `formatPrice`, `calcDiscount`, `getProductStatus`, `getShortDescription` в `src/utils/product.js` |
| Вывод результатов функций в консоль | `src/utils/productDemo.js` — откройте F12 → Console → группа «[ShopProject] Функции для товаров» |

Функции товара работают и на странице: бейдж «Скидка −21%» и строка «Вы экономите 400 руб.» вычисляются
(`calcDiscount`, `calcSavings`), подпись «Под заказ, 3–5 дней» строит `getProductStatus`, а краткое описание
попадает в `meta description` страницы товара.

Картинки лежат в `public/images`, их исходники (SVG) — в `images-src`. После изменения исходников выполните
`npm run images` (нужен пакет `sharp`, ставится вместе с `npm install`).

## Запуск

```bash
npm install
npm run dev       # разработка: http://localhost:5173
npm run build     # сборка в папку dist/
npm run preview   # посмотреть собранный сайт
```

Нужен Node.js 18+. Маршруты работают через `HashRouter` (адреса вида `…/#/catalog`), поэтому сайт
без настроек открывается на GitHub Pages: достаточно выложить содержимое `dist/`.

## Как это устроено

```
src/
  main.jsx              точка входа: роутер + провайдеры
  App.jsx               таблица маршрутов
  data/                 products.js (каталог), chatKnowledge.js (ответы чата)
  context/              Theme, Cart, Auth, Toast, OrderDialog — общее состояние
  hooks/                useLocalStorage, useForm, useOrders, usePageTitle
  utils/                product (цена, скидка, статус, описание), productDemo (вывод в консоль),
                        validators, format, storage, crypto
  components/           Header, ProductCard, OrderDialog, ChatWidget, поля форм…
  pages/                Home, Catalog, Product, Cart, Order, Account, About, Delivery, Contacts
  styles/
    style.css           CSS из макета (БЭМ, переменные) — почти без изменений
    theme.css           тёмная тема и плавное переключение
    features.css        стили корзины, кабинета, чата, фильтров
    responsive.css      адаптивные стили (Mobile First)
```

### Тема
Весь сайт покрашен через CSS-переменные, поэтому тёмная тема — это другой набор значений в
`:root[data-theme="dark"]`. На время переключения на `<html>` ставится класс `theme-transition`,
который включает `transition` для цветов (≈0,45 с). Выбор сохраняется в `localStorage`; пока его нет,
берётся системная настройка. Для тех, кто отключил анимацию в системе, тема меняется мгновенно.

### Данные без сервера
Backend в проекте нет, поэтому всё хранится в `localStorage` браузера (`utils/storage.js`):
корзина, аккаунты, заявки, история чата. Пароль хранится как хеш SHA-256 с солью, но это учебная
имитация — настоящая авторизация делается на сервере. Чат отвечает по ключевым словам: ответы
собраны из текстов сайта. Чтобы подключить живого оператора, замените `getReply()` в
`ChatWidget.jsx` на запрос к серверу.

### Сдача через Git (по заданию практики)

```bash
git checkout -b feature/responsive-layout
git add .
git commit -m "feat: адаптивная вёрстка, responsive images, аудит доступности"
git push -u origin feature/responsive-layout
```

Затем откройте Pull Request на GitHub и опишите в нём изменения (список — в этом README).

### Что изменилось по сравнению с макетом
- Страницы товаров есть у всех 12 позиций (данные в `data/products.js`); для товаров 2–12 описания,
  характеристики и списки комплектации написаны для демонстрации.
- Заявки (из окна «Заказать» и со страницы оформления) сохраняются; у вошедшего пользователя они
  попадают в личный кабинет, а контакты подставляются из профиля.
- Оформление всей корзины — `/order/cart`.
- Якорные ссылки меню («Вопросы», «Преимущества»…) работают через `AnchorLink`, потому что при
  `HashRouter` обычные `href="#faq"` ломали бы маршрут.
- Кнопка «Наверх» стала `<button>` и поднята над кнопкой чата.
