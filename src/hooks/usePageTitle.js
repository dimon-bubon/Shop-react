import { useEffect } from 'react';

const SITE_NAME = 'Учебный интернет-магазин';
const DEFAULT_DESCRIPTION = 'Учебный интернет-магазин: наборы, аксессуары, материалы и онлайн-услуги.';

// Заголовок вкладки браузера и meta description для каждой страницы
export function usePageTitle(title, description = DEFAULT_DESCRIPTION) {
  useEffect(() => {
    document.title = title ? `${title} — ${SITE_NAME}` : SITE_NAME;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);
}
