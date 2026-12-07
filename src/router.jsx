// Мини-роутер на hash-адресах: index.html#/catalog, index.html#/product/coffee-ethiopia.
//
// Зачем свой, а не react-router-dom: сайт собирается в один обычный скрипт и открывается двойным щелчком
// по index.html, без сервера и без установки пакетов. Hash-адреса работают и при открытии файла,
// и на любом хостинге (GitHub Pages и т. д.), потому что сервер видит только index.html.
//
// API повторяет react-router-dom, поэтому при желании его можно подключить обратно, поменяв только импорты:
//   HashRouter, Routes, Route, Outlet, Link, NavLink, useLocation, useParams.
import { Children, createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const LocationContext = createContext(null);
const OutletContext = createContext({ element: null, params: {} });

// Текущее положение: путь, state (произвольные данные, переданные ссылкой) и ключ перехода
function readLocation() {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  const [pathname, search = ''] = hash.split('?');
  const saved = window.history.state || {};
  return { pathname: pathname || '/', search: search ? `?${search}` : '', state: saved.state ?? null, key: saved.key ?? 'default' };
}

export function HashRouter({ children }) {
  const [location, setLocation] = useState(readLocation);

  // Кнопки «назад/вперёд» и ручное изменение адреса
  useEffect(() => {
    const update = () => setLocation(readLocation());
    window.addEventListener('popstate', update);
    window.addEventListener('hashchange', update);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener('hashchange', update);
    };
  }, []);

  const navigate = useCallback((to, { state = null } = {}) => {
    const key = Math.random().toString(36).slice(2);
    window.history.pushState({ state, key }, '', `#${to}`);
    setLocation(readLocation());
  }, []);

  const value = useMemo(() => ({ location, navigate }), [location, navigate]);
  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export const useLocation = () => useContext(LocationContext).location;
export const useParams = () => useContext(OutletContext).params;

// <Route> сам ничего не рисует — это описание маршрута для <Routes>
export function Route() {
  return null;
}

// Сравнивает шаблон маршрута ('/product/:productId') с путём и возвращает параметры или null
function matchPath(pattern, pathname) {
  if (pattern === undefined || pattern === '*') return {};
  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = pathname.split('/').filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;

  const params = {};
  for (let i = 0; i < patternParts.length; i += 1) {
    if (patternParts[i].startsWith(':')) params[patternParts[i].slice(1)] = decodeURIComponent(pathParts[i]);
    else if (patternParts[i] !== pathParts[i]) return null;
  }
  return params;
}

// Ищет подходящий маршрут; маршрут без path с вложенными — это «обёртка» (Layout)
function matchRoutes(children, pathname, parentParams = {}) {
  const routes = Children.toArray(children).filter(Boolean);
  const ordered = [...routes.filter((r) => r.props.path !== '*'), ...routes.filter((r) => r.props.path === '*')];

  for (const route of ordered) {
    const { path, element, children: nested } = route.props;

    if (path === undefined && nested) {
      const inner = matchRoutes(nested, pathname, parentParams);
      if (inner) return { element, params: parentParams, child: inner };
      continue;
    }
    const params = matchPath(path, pathname);
    if (params) return { element, params: { ...parentParams, ...params }, child: null };
  }
  return null;
}

function renderMatch(match) {
  if (!match) return null;
  const inner = match.child ? renderMatch(match.child) : null;
  return <OutletContext.Provider value={{ element: inner, params: match.params }}>{match.element}</OutletContext.Provider>;
}

export function Routes({ children }) {
  const { pathname } = useLocation();
  return renderMatch(matchRoutes(children, pathname));
}

// Место, куда обёртка (Layout) подставляет страницу
export function Outlet() {
  return useContext(OutletContext).element;
}

export function Link({ to, state, children, onClick, ...rest }) {
  const { navigate } = useContext(LocationContext);

  const handleClick = (event) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    // Ctrl/Cmd/Shift-клик и средняя кнопка — браузер сам откроет ссылку в новой вкладке
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to, { state });
  };

  return (
    <a href={`#${to}`} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}

// Ссылка меню: у активной появляется aria-current="page" (на него опирается CSS)
export function NavLink({ to, end = false, children, ...rest }) {
  const { pathname } = useLocation();
  const active = end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);
  return (
    <Link to={to} aria-current={active ? 'page' : undefined} {...rest}>
      {children}
    </Link>
  );
}
