package main

import (
	"encoding/json"
	"net/http"
	"regexp"
	"strings"
	"unicode/utf8"
)

// apiError — тело ответа при ошибке: {"error": "текст для пользователя"}.
type apiError struct {
	Error string `json:"error"`
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(value)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, apiError{Error: message})
}

// requireMethod пропускает запрос, только если метод разрешён; иначе отвечает 405.
func requireMethod(w http.ResponseWriter, r *http.Request, allowed ...string) bool {
	for _, method := range allowed {
		if r.Method == method {
			return true
		}
	}
	w.Header().Set("Allow", strings.Join(allowed, ", "))
	writeError(w, http.StatusMethodNotAllowed, "этот метод не поддерживается")
	return false
}

// decodeJSON читает тело запроса. Требует Content-Type: application/json — так браузер не отправит
// такой запрос с чужого сайта обычной формой — и ограничивает размер тела мегабайтом.
func decodeJSON(w http.ResponseWriter, r *http.Request, dst any) bool {
	if !strings.HasPrefix(r.Header.Get("Content-Type"), "application/json") {
		writeError(w, http.StatusUnsupportedMediaType, "ожидается Content-Type: application/json")
		return false
	}
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
	if err := json.NewDecoder(r.Body).Decode(dst); err != nil {
		writeError(w, http.StatusBadRequest, "некорректный JSON")
		return false
	}
	return true
}

var (
	emailPattern = regexp.MustCompile(`^[^\s@]+@[^\s@]+\.[^\s@]{2,}$`)
	phonePattern = regexp.MustCompile(`^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$`)
)

func validEmail(s string) bool { return emailPattern.MatchString(s) }

// validPhone принимает номер в формате, который выдаёт маска на сайте: +7 (900) 123-45-67.
func validPhone(s string) bool { return phonePattern.MatchString(s) }

// runeLen считает символы, а не байты: русская буква занимает 2 байта.
func runeLen(s string) int { return utf8.RuneCountInString(s) }
