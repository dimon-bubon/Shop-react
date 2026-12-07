// Сервер интернет-магазина «Ольха»: раздаёт сайт и отвечает на запросы API
// (регистрация и вход, заказы, скидки, программа лояльности, чат).
//
// Запуск из папки server:   go run .
// Проверка в консоли:        go test -v
package main

import (
	"flag"
	"log"
	"net/http"
	"time"
)

// statusRecorder запоминает код ответа, чтобы записать его в журнал.
type statusRecorder struct {
	http.ResponseWriter
	status int
}

func (r *statusRecorder) WriteHeader(code int) {
	r.status = code
	r.ResponseWriter.WriteHeader(code)
}

// logRequests пишет в консоль каждый запрос: метод, адрес, код ответа и время. Сначала смотрите сюда,
// если что-то не работает: видно, дошёл ли запрос от сайта до сервера.
func logRequests(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		started := time.Now()
		recorder := &statusRecorder{ResponseWriter: w, status: http.StatusOK}
		next.ServeHTTP(recorder, r)
		log.Printf("%-6s %-24s %d  %v", r.Method, r.URL.Path, recorder.status, time.Since(started).Round(time.Millisecond))
	})
}

func main() {
	addr := flag.String("addr", "localhost:8080", "адрес и порт сервера")
	dataPath := flag.String("data", "data/store.json", "файл, где хранятся покупатели и заказы")
	siteDir := flag.String("site", "..", "папка сайта (где лежит index.html)")
	flag.Parse()

	store, err := OpenStore(*dataPath)
	if err != nil {
		log.Fatalf("не удалось открыть хранилище %s: %v", *dataPath, err)
	}
	server, err := NewServer(store)
	if err != nil {
		log.Fatalf("не удалось запустить сервер: %v", err)
	}

	log.Printf("Сервер «Ольха» запущен: http://%s", *addr)
	log.Printf("Сайт: %s, данные: %s (остановить: Ctrl+C)", *siteDir, *dataPath)
	log.Fatal(http.ListenAndServe(*addr, logRequests(server.Routes(*siteDir))))
}
