// Режим разработки: пересобирает сайт при каждом изменении файлов в src и открывает его на
// http://localhost:5173. Запросы к API (/api/...) пересылаются на сервер Go (localhost:8080),
// поэтому вход, заказы и бонусы работают так же, как в готовом сайте. После правки кода обновите страницу.
//
// Запуск: сначала сервер (cd server && go run .), затем в другом терминале npm run dev
import http from 'node:http';
import { context } from 'esbuild';

const API_PORT = Number(process.env.API_PORT ?? 8080);
const PORT = Number(process.env.PORT ?? 5173);

const ctx = await context({
  entryPoints: { app: 'src/main.jsx' },
  outdir: 'assets',
  bundle: true,
  format: 'iife',
  jsx: 'automatic',
  sourcemap: true,
  define: { 'process.env.NODE_ENV': '"development"' },
  logLevel: 'info',
});

await ctx.watch();
// Внутренний сервер esbuild: раздаёт файлы сайта и свежую сборку из памяти (порт выбирается сам)
const { port: filesPort } = await ctx.serve({ servedir: '.', host: '127.0.0.1' });

function forward(req, res, port) {
  const upstream = http.request(
    { host: '127.0.0.1', port, path: req.url, method: req.method, headers: req.headers },
    (response) => {
      res.writeHead(response.statusCode, response.headers);
      response.pipe(res);
    }
  );
  upstream.on('error', () => {
    res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Сервер на Go не запущен. Запустите его: cd server && go run .' }));
  });
  req.pipe(upstream);
}

http
  .createServer((req, res) => forward(req, res, req.url.startsWith('/api/') ? API_PORT : filesPort))
  .listen(PORT, 'localhost', () => {
    console.log(`\nСайт: http://localhost:${PORT}   (запросы /api идут на localhost:${API_PORT}; остановить: Ctrl+C)`);
  });
