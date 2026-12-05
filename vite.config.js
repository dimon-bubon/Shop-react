import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' — сайт работает из любой папки, в том числе на GitHub Pages
// (https://<логин>.github.io/<репозиторий>/). Маршруты — через HashRouter (#/catalog),
// поэтому серверу не нужны специальные настройки для прямых ссылок.
export default defineConfig({
  base: './',
  plugins: [react()],
});
