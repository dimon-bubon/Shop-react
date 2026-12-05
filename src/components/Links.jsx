import { Link } from 'react-router-dom';

// Сайт использует HashRouter: адрес выглядит как site/#/catalog.
// Поэтому обычные якоря (<a href="#faq">) здесь не работают — они сломали бы маршрут.
// Вместо них:
//  • AnchorLink — ссылка на раздел другой (или этой же) страницы: «/» + прокрутка к id;
//  • scrollToId — прокрутка к блоку на текущей странице.

export function scrollToId(id) {
  const element = document.getElementById(id);
  if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// <AnchorLink to="/" anchor="faq">Вопросы</AnchorLink>
export function AnchorLink({ to = '/', anchor, children, ...rest }) {
  return (
    <Link to={to} state={{ anchor }} {...rest}>
      {children}
    </Link>
  );
}

// Ссылка, которая прокручивает текущую страницу к блоку с нужным id
export function ScrollLink({ to, children, ...rest }) {
  return (
    <a
      href={`#${to}`}
      onClick={(event) => {
        event.preventDefault();
        scrollToId(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
