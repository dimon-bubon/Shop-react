// Собирает сайт в обычные файлы assets/app.js и assets/app.css.
// Они подключены в index.html классическим <script defer>, поэтому сайт открывается двойным щелчком
// по index.html — без сервера и без команд.
//
// Запуск: npm run build
import { build } from 'esbuild';
import fs from 'node:fs';

await build({
  entryPoints: { app: 'src/main.jsx' },
  outdir: 'assets',
  bundle: true,
  minify: true,
  format: 'iife', // один самодостаточный скрипт, не ES-модуль (модули не загружаются с file://)
  jsx: 'automatic',
  target: ['es2020', 'chrome90', 'safari15', 'firefox90'],
  define: { 'process.env.NODE_ENV': '"production"' },
  legalComments: 'none',
  logLevel: 'info',
});

const kb = (file) => `${(fs.statSync(file).size / 1024).toFixed(0)} КБ`;
console.log(`Готово: assets/app.js (${kb('assets/app.js')}), assets/app.css (${kb('assets/app.css')}). Откройте index.html.`);
