import { Link } from '../router';
import { SITE } from '../data/site';

// Знак — лист ольхи: две дуги и черешок. Рисуется линиями цвета текста, поэтому подстраивается под тему.
export function LogoMark({ size = 28 }) {
  return (
    <svg
      className="site-logo__mark"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M16 28V12" />
      <path d="M16 14C8 14 4 9 4 4c8 0 12 4 12 10z" />
      <path d="M16 20c7 0 11-4 12-10-8 0-12 4-12 10z" />
    </svg>
  );
}

export default function Logo() {
  return (
<<<<<<< HEAD
    <Link className="site-logo" to="/">
      <LogoMark />
      <span>{SITE.name}</span>
=======
    <Link className="site-logo" to="/" aria-label={SITE.name}>
      <LogoMark />
      <span className="site-logo__name">{SITE.name}</span>
>>>>>>> 4e7bd65 (Done)
      <span className="site-logo__tag">{SITE.tagline}</span>
    </Link>
  );
}
