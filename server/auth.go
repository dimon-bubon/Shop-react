package main

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"net/http"
	"strings"
	"sync"
	"time"
)

const (
	sessionCookie = "olkha_session"
	sessionTTL    = 30 * 24 * time.Hour
	pbkdf2Rounds  = 100000 // число итераций: чем больше, тем дороже подбор пароля
)

// ---------- Пароли ----------

// pbkdf2SHA256 — PBKDF2 с HMAC-SHA256 (RFC 8018). Во встроенной библиотеке Go он появился только
// в версии 1.24, поэтому реализован здесь (проверяется тестом на эталонных значениях).
func pbkdf2SHA256(password, salt []byte, rounds, keyLen int) []byte {
	prf := hmac.New(sha256.New, password)
	hashLen := prf.Size()
	blocks := (keyLen + hashLen - 1) / hashLen

	var out []byte
	for block := 1; block <= blocks; block++ {
		prf.Reset()
		prf.Write(salt)
		prf.Write([]byte{byte(block >> 24), byte(block >> 16), byte(block >> 8), byte(block)})
		u := prf.Sum(nil)

		t := make([]byte, len(u))
		copy(t, u)
		for i := 1; i < rounds; i++ {
			prf.Reset()
			prf.Write(u)
			u = prf.Sum(nil)
			for j := range t {
				t[j] ^= u[j]
			}
		}
		out = append(out, t...)
	}
	return out[:keyLen]
}

func randomHex(n int) (string, error) {
	buf := make([]byte, n)
	if _, err := rand.Read(buf); err != nil {
		return "", err
	}
	return hex.EncodeToString(buf), nil
}

// hashPassword возвращает хеш пароля с указанной солью (в виде hex-строки).
func hashPassword(password, saltHex string) string {
	salt, err := hex.DecodeString(saltHex)
	if err != nil {
		salt = []byte(saltHex)
	}
	return hex.EncodeToString(pbkdf2SHA256([]byte(password), salt, pbkdf2Rounds, 32))
}

// ---------- Сессии ----------

type sessionData struct {
	UserID  string
	Expires time.Time
}

// Sessions хранит вошедших покупателей в памяти: после перезапуска сервера входить нужно заново.
type Sessions struct {
	mu    sync.Mutex
	items map[string]sessionData
}

func NewSessions() *Sessions {
	return &Sessions{items: map[string]sessionData{}}
}

func (s *Sessions) Create(userID string) (string, error) {
	token, err := randomHex(32)
	if err != nil {
		return "", err
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	s.items[token] = sessionData{UserID: userID, Expires: time.Now().Add(sessionTTL)}
	return token, nil
}

func (s *Sessions) Get(token string) (string, bool) {
	s.mu.Lock()
	defer s.mu.Unlock()
	data, ok := s.items[token]
	if !ok {
		return "", false
	}
	if time.Now().After(data.Expires) {
		delete(s.items, token)
		return "", false
	}
	return data.UserID, true
}

func (s *Sessions) Delete(token string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	delete(s.items, token)
}

// setSessionCookie ставит (или при maxAge < 0 удаляет) cookie сессии.
// HttpOnly — скрипты на странице не могут прочитать cookie. Для публикации в интернете
// добавьте Secure: true и раздавайте сайт по HTTPS.
func setSessionCookie(w http.ResponseWriter, token string, maxAge int) {
	http.SetCookie(w, &http.Cookie{
		Name:     sessionCookie,
		Value:    token,
		Path:     "/",
		MaxAge:   maxAge,
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
	})
}

// currentUser возвращает покупателя, чья сессия указана в cookie запроса.
func (s *Server) currentUser(r *http.Request) (User, bool) {
	cookie, err := r.Cookie(sessionCookie)
	if err != nil {
		return User{}, false
	}
	userID, ok := s.sessions.Get(cookie.Value)
	if !ok {
		return User{}, false
	}
	return s.store.UserByID(userID)
}

// startSession открывает сессию и ставит cookie.
func (s *Server) startSession(w http.ResponseWriter, userID string) bool {
	token, err := s.sessions.Create(userID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "не удалось открыть сессию")
		return false
	}
	setSessionCookie(w, token, int(sessionTTL.Seconds()))
	return true
}

// ---------- Обработчики ----------

type userResponse struct {
	User *PublicUser `json:"user"`
}

func (s *Server) handleRegister(w http.ResponseWriter, r *http.Request) {
	if !requireMethod(w, r, http.MethodPost) {
		return
	}
	var in struct {
		Name     string `json:"name"`
		Email    string `json:"email"`
		Phone    string `json:"phone"`
		Password string `json:"password"`
	}
	if !decodeJSON(w, r, &in) {
		return
	}

	name := strings.TrimSpace(in.Name)
	email := strings.ToLower(strings.TrimSpace(in.Email))
	phone := strings.TrimSpace(in.Phone)

	switch {
	case runeLen(name) < 2:
		writeError(w, http.StatusBadRequest, "Имя: минимум 2 символа")
		return
	case !validEmail(email):
		writeError(w, http.StatusBadRequest, "Введите корректный e-mail, например example@mail.ru")
		return
	case phone != "" && !validPhone(phone):
		writeError(w, http.StatusBadRequest, "Введите номер полностью: +7 (900) 123-45-67")
		return
	case runeLen(in.Password) < 6:
		writeError(w, http.StatusBadRequest, "Пароль: минимум 6 символов")
		return
	}

	salt, err := randomHex(16)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "не удалось создать аккаунт")
		return
	}
	id, err := randomHex(8)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "не удалось создать аккаунт")
		return
	}

	user := User{
		ID:           "u" + id,
		Name:         name,
		Email:        email,
		Phone:        phone,
		Salt:         salt,
		PasswordHash: hashPassword(in.Password, salt),
		CreatedAt:    time.Now().Format(time.RFC3339),
	}
	if err := s.store.AddUser(user); err != nil {
		if err == ErrEmailTaken {
			writeError(w, http.StatusConflict, "Пользователь с таким e-mail уже зарегистрирован")
			return
		}
		writeError(w, http.StatusInternalServerError, "не удалось сохранить аккаунт")
		return
	}

	if !s.startSession(w, user.ID) {
		return
	}
	public := user.Public()
	writeJSON(w, http.StatusCreated, userResponse{User: &public})
}

func (s *Server) handleLogin(w http.ResponseWriter, r *http.Request) {
	if !requireMethod(w, r, http.MethodPost) {
		return
	}
	var in struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if !decodeJSON(w, r, &in) {
		return
	}

	const failure = "Неверный e-mail или пароль" // одно сообщение для «нет такого e-mail» и «неверный пароль»
	user, ok := s.store.UserByEmail(strings.ToLower(strings.TrimSpace(in.Email)))
	if !ok {
		hashPassword(in.Password, "00") // тратим столько же времени, чтобы по скорости ответа нельзя было угадать e-mail
		writeError(w, http.StatusUnauthorized, failure)
		return
	}
	hash := hashPassword(in.Password, user.Salt)
	if subtle.ConstantTimeCompare([]byte(hash), []byte(user.PasswordHash)) != 1 {
		writeError(w, http.StatusUnauthorized, failure)
		return
	}

	if !s.startSession(w, user.ID) {
		return
	}
	public := user.Public()
	writeJSON(w, http.StatusOK, userResponse{User: &public})
}

func (s *Server) handleLogout(w http.ResponseWriter, r *http.Request) {
	if !requireMethod(w, r, http.MethodPost) {
		return
	}
	if cookie, err := r.Cookie(sessionCookie); err == nil {
		s.sessions.Delete(cookie.Value)
	}
	setSessionCookie(w, "", -1)
	writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
}

// handleMe отвечает {"user": null}, если покупатель не вошёл, — сайт спрашивает об этом при каждой загрузке.
func (s *Server) handleMe(w http.ResponseWriter, r *http.Request) {
	if !requireMethod(w, r, http.MethodGet) {
		return
	}
	user, ok := s.currentUser(r)
	if !ok {
		writeJSON(w, http.StatusOK, userResponse{User: nil})
		return
	}
	public := user.Public()
	writeJSON(w, http.StatusOK, userResponse{User: &public})
}

func (s *Server) handleProfile(w http.ResponseWriter, r *http.Request) {
	if !requireMethod(w, r, http.MethodPatch) {
		return
	}
	user, ok := s.currentUser(r)
	if !ok {
		writeError(w, http.StatusUnauthorized, "Войдите в личный кабинет")
		return
	}
	var in struct {
		Name    string `json:"name"`
		Phone   string `json:"phone"`
		Address string `json:"address"`
	}
	if !decodeJSON(w, r, &in) {
		return
	}

	name := strings.TrimSpace(in.Name)
	phone := strings.TrimSpace(in.Phone)
	address := strings.TrimSpace(in.Address)

	switch {
	case runeLen(name) < 2:
		writeError(w, http.StatusBadRequest, "Имя: минимум 2 символа")
		return
	case phone != "" && !validPhone(phone):
		writeError(w, http.StatusBadRequest, "Введите номер полностью: +7 (900) 123-45-67")
		return
	case address != "" && runeLen(address) < 5:
		writeError(w, http.StatusBadRequest, "Адрес: минимум 5 символов")
		return
	}

	updated, found, err := s.store.UpdateProfile(user.ID, name, phone, address)
	if err != nil || !found {
		writeError(w, http.StatusInternalServerError, "не удалось сохранить профиль")
		return
	}
	public := updated.Public()
	writeJSON(w, http.StatusOK, userResponse{User: &public})
}
