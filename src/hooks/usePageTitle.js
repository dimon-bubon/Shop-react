import { useEffect } from 'react';
import { SITE } from '../data/site';

// Заголовок вкладки браузера и meta description для каждой страницы
export function usePageTitle(title, description = SITE.description) {
  useEffect(() => {
    document.title = title ? `${title} — ${SITE.name}` : SITE.fullName;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);
}
