// Адаптивное изображение: <picture> + srcset + sizes.
//
// Для каждой картинки подготовлено 3 ширины (480, 640, 960 px) в двух форматах:
//   WebP — меньше по размеру, его выберут современные браузеры;
//   JPEG — запасной вариант (<img> внутри <picture>).
// Файлы лежат в папке images и создаются командой `npm run images` из SVG в папке images-src.
//
// srcset говорит браузеру, какие файлы есть, а sizes — какую ширину изображение займёт на странице.
// По этим двум подсказкам браузер сам выбирает файл с учётом ширины экрана и плотности пикселей.

const WIDTHS = [480, 640, 960];
const BASE = './images'; // папка с картинками лежит рядом с index.html

const srcSet = (name, ext) => WIDTHS.map((width) => `${BASE}/${name}-${width}.${ext} ${width}w`).join(', ');

// Реальная ширина картинки в карточке товара (карточка — это сетка из 1, 2 или 3 колонок):
//   до 640px      — 1 колонка:   ширина экрана − поля страницы (32) − отступы и рамка карточки (34)
//   640–1023px    — 2 колонки:   (ширина − поля − зазор 24) / 2 − отступы карточки
//   от 1024px     — 3 колонки (на главной) или 3 колонки справа от фильтра шириной 280px (в каталоге)
export const SIZES = {
  cardHome:
    '(max-width: 639px) calc(100vw - 66px), (max-width: 1023px) calc(50vw - 62px), min(350px, calc((100vw - 80px) / 3 - 34px))',
  cardCatalog:
    '(max-width: 639px) calc(100vw - 66px), (max-width: 1023px) calc(50vw - 62px), min(250px, calc((100vw - 352px) / 3 - 34px))',
  // Галерея: одна колонка до 900px, дальше — левая колонка сетки 1.1fr / 1fr (не шире ≈612px)
  gallery:
    '(max-width: 767px) calc(100vw - 32px), (max-width: 899px) calc(100vw - 48px), min(612px, calc((100vw - 80px) * 0.5238))',
  thumb: '96px',
};

export default function ResponsiveImage({
  name, // имя файла без ширины и расширения, например 'product-1'
  alt,
  sizes,
  className,
  width = 640,
  height = 480,
  loading = 'lazy', // ниже первого экрана картинки грузятся по мере прокрутки
}) {
  return (
    <picture>
      <source type="image/webp" srcSet={srcSet(name, 'webp')} sizes={sizes} />
      <img
        className={className}
        src={`${BASE}/${name}-640.jpg`}
        srcSet={srcSet(name, 'jpg')}
        sizes={sizes}
        alt={alt}
        width={width} // width и height резервируют место, страница не «прыгает» при загрузке
        height={height}
        loading={loading}
        decoding="async"
      />
    </picture>
  );
}
