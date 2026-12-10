import { SITE } from '../data/site';

// Кнопки мессенджеров: Telegram, ВКонтакте и Max. Ссылки лежат в data/site.js.
const ITEMS = [
  { id: 'telegram', label: 'Telegram', href: SITE.telegramUrl },
  { id: 'vk', label: 'ВКонтакте', href: SITE.vkUrl },
  { id: 'max', label: 'Max', href: SITE.maxUrl },
];

export default function Messengers({ className = '' }) {
  return (
    <ul className={`messengers ${className}`.trim()} aria-label="Мы в мессенджерах">
      {ITEMS.map((item) => (
        <li key={item.id}>
          <a className={`messengers__link messengers__link--${item.id}`} href={item.href} target="_blank" rel="noopener noreferrer">
            {item.label}
            <span className="visually-hidden"> (откроется в новой вкладке)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
