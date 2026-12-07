// Рисует временные картинки-заглушки в images-src/placeholders (по одной на каждое фото из каталога).
// Они нужны только пока в images-src/photos нет настоящих фотографий: как только вы добавите
// фото с тем же именем и выполните `npm run images`, заглушка перестанет использоваться.
//
// Запуск: node scripts/make-placeholders.mjs
import fs from 'node:fs';

const OUT = 'images-src/placeholders';
fs.mkdirSync(OUT, { recursive: true });

// Цвета фона по категориям (тёплые, под фирменную палитру)
const PALETTE = {
  coffee: ['#f3e3d0', '#d9b48a', '#5a3a22'],
  tea: ['#e4eddc', '#a9c49a', '#2f5d46'],
  gear: ['#e9e6e1', '#bdb6ab', '#3b3631'],
  classes: ['#f6e6d8', '#e0b08a', '#7a3f1d'],
};

// Пиктограммы категорий, рисуются в системе координат 0..100
const ICONS = {
  // кофейные зёрна
  coffee: (c) => `
    <g fill="${c}">
      <ellipse cx="38" cy="52" rx="17" ry="24" transform="rotate(-28 38 52)"/>
      <ellipse cx="64" cy="46" rx="15" ry="21" transform="rotate(24 64 46)" opacity=".85"/>
      <ellipse cx="55" cy="72" rx="13" ry="18" transform="rotate(70 55 72)" opacity=".7"/>
    </g>
    <g fill="none" stroke="#fffdf9" stroke-width="2.4" stroke-linecap="round">
      <path d="M31 36q10 14 2 34" transform="rotate(-28 38 52)"/>
      <path d="M59 31q9 12 1 28" transform="rotate(24 64 46)"/>
    </g>`,
  // чайные листья
  tea: (c) => `
    <g fill="${c}">
      <path d="M50 82V46"/>
      <path d="M50 52C28 52 16 38 16 20c22 0 34 14 34 32z"/>
      <path d="M50 66c20 0 33-12 36-30-22 0-36 12-36 30z" opacity=".85"/>
    </g>
    <path d="M50 84V40" stroke="#fffdf9" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  // воронка и чашка
  gear: (c) => `
    <g fill="${c}">
      <path d="M22 24h56L60 56H40z"/>
      <rect x="38" y="58" width="24" height="6" rx="3"/>
      <path d="M30 70h40v6a12 12 0 0 1-12 12H42a12 12 0 0 1-12-12z"/>
    </g>
    <path d="M32 34h36" stroke="#fffdf9" stroke-width="2.4" stroke-linecap="round"/>`,
  // чашка с паром
  classes: (c) => `
    <g fill="${c}">
      <path d="M24 46h46v14a22 22 0 0 1-22 22h-2a22 22 0 0 1-22-22z"/>
      <path d="M70 52h6a8 8 0 0 1 0 16h-8" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
      <rect x="18" y="86" width="58" height="4" rx="2"/>
    </g>
    <g fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" opacity=".7">
      <path d="M38 38c-4-6 4-8 0-14"/><path d="M50 38c-4-6 4-8 0-14"/><path d="M62 38c-4-6 4-8 0-14"/>
    </g>`,
};

// имя файла -> [категория, вариант композиции]
const IMAGES = {
  'coffee-ethiopia': ['coffee', 0], 'coffee-ethiopia-2': ['coffee', 1], 'coffee-ethiopia-3': ['gear', 2],
  'coffee-colombia': ['coffee', 0], 'coffee-kenya': ['coffee', 0],
  'tea-dahongpao': ['tea', 0], 'tea-sencha': ['tea', 0], 'tea-puer': ['tea', 0],
  'gear-dripper': ['gear', 0], 'gear-grinder': ['gear', 0], 'gear-kettle': ['gear', 0],
  'class-brew': ['classes', 0], 'class-tea': ['classes', 0], 'class-barista': ['classes', 0],
};

function card(name, [category, variant]) {
  const [bg1, bg2, ink] = PALETTE[category];
  // Небольшие отличия по имени файла, чтобы заглушки одной категории не были одинаковыми
  const h = [...name].reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const shift = variant * 18 + (h % 5) * 24;
  const tilt = (h % 13) - 6;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></linearGradient></defs>
  <rect width="800" height="600" fill="url(#g)"/>
  <circle cx="${660 - shift}" cy="110" r="150" fill="#fffdf9" opacity=".28"/>
  <circle cx="${90 + shift}" cy="560" r="190" fill="#fffdf9" opacity=".2"/>
  <ellipse cx="400" cy="508" rx="190" ry="20" fill="${ink}" opacity=".16"/>
  <g transform="translate(400 300) rotate(${tilt}) scale(4.2) translate(-50 -50)" color="${ink}">${ICONS[category](ink)}</g>
</svg>
`;
}

for (const [name, spec] of Object.entries(IMAGES)) fs.writeFileSync(`${OUT}/${name}.svg`, card(name, spec));

// Hero: три композиции для разных экранов (все 16:9)
const heroWrap = (w, h, inner, id) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6ead9"/><stop offset="1" stop-color="#dcc3a0"/></linearGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#${id})"/>
  <circle cx="${w * 0.84}" cy="${h * 0.2}" r="${h * 0.22}" fill="#fffdf9" opacity=".35"/>
  <circle cx="${w * 0.08}" cy="${h * 0.96}" r="${h * 0.3}" fill="#fffdf9" opacity=".25"/>${inner}
</svg>
`;
const cup = (x, y, s, ink = '#5a3a22') => `<g transform="translate(${x} ${y}) scale(${s})">
  <ellipse cx="60" cy="118" rx="64" ry="9" fill="${ink}" opacity=".18"/>
  <path d="M8 40h100v28a50 50 0 0 1-50 50h0A50 50 0 0 1 8 68z" fill="${ink}"/>
  <path d="M108 52h10a15 15 0 0 1 0 30h-14" fill="none" stroke="${ink}" stroke-width="9" stroke-linecap="round"/>
  <rect x="14" y="40" width="88" height="10" rx="5" fill="#8a5a36"/>
  <g fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round" opacity=".5"><path d="M38 28c-8-12 8-16 0-28"/><path d="M60 28c-8-12 8-16 0-28"/><path d="M82 28c-8-12 8-16 0-28"/></g>
</g>`;
const kettle = (x, y, s, ink = '#2f5d46') => `<g transform="translate(${x} ${y}) scale(${s})">
  <ellipse cx="62" cy="128" rx="58" ry="8" fill="${ink}" opacity=".18"/>
  <path d="M20 54h84l-8 66H28z" fill="${ink}"/>
  <path d="M104 70c26-4 40-20 52-42" fill="none" stroke="${ink}" stroke-width="9" stroke-linecap="round"/>
  <path d="M30 54a32 32 0 0 1 64 0" fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
  <rect x="48" y="36" width="28" height="12" rx="6" fill="#fffdf9" opacity=".7"/>
</g>`;
const leaf = (x, y, s, rot = 0, ink = '#2f5d46') => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="${ink}" opacity=".9">
  <path d="M0 0c30-34 70-30 90-8-24 36-62 40-90 8z"/><path d="M-6 8L84 -14" stroke="#fffdf9" stroke-width="3" fill="none"/>
</g>`;
const bean = (x, y, s, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><ellipse cx="0" cy="0" rx="18" ry="26" fill="#5a3a22"/><path d="M-4-22q10 22 0 44" stroke="#f6ead9" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;

fs.writeFileSync(`${OUT}/hero-mobile.svg`, heroWrap(640, 360, cup(210, 100, 1.7) + bean(120, 280, 1, -30) + bean(520, 270, 0.8, 40) + leaf(470, 90, 0.8, -20), 'hm'));
fs.writeFileSync(`${OUT}/hero-tablet.svg`, heroWrap(768, 432, cup(120, 120, 1.7) + kettle(430, 150, 1.5) + bean(60, 360, 1, -30) + bean(700, 340, 0.9, 40) + leaf(560, 70, 0.9, -20), 'ht'));
fs.writeFileSync(`${OUT}/hero-desktop.svg`, heroWrap(1040, 585, cup(140, 190, 2.1) + kettle(600, 210, 1.8) + leaf(420, 80, 1.1, -15) + leaf(860, 140, 1, 20) + bean(90, 480, 1.2, -30) + bean(470, 500, 1, 30) + bean(930, 470, 1.1, 60), 'hd'));

console.log('Заглушки готовы:', fs.readdirSync(OUT).length, 'файлов в', OUT);
