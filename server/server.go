package main

import (
	"net/http"
	"strings"
	"time"
)

// Server — сайт и API магазина.
type Server struct {
	store    *Store
	catalog  *Catalog
	site     Site
	sessions *Sessions
	topics   []chatTopic
	fallback ChatReply
}

func NewServer(store *Store) (*Server, error) {
	catalog, err := LoadCatalog()
	if err != nil {
		return nil, err
	}
	site, err := LoadSite()
	if err != nil {
		return nil, err
	}
	return &Server{
		store:    store,
		catalog:  catalog,
		site:     site,
		sessions: NewSessions(),
		topics:   buildTopics(site),
		fallback: buildFallback(site),
	}, nil
}

// Routes собирает все адреса: API под /api/, остальное — файлы сайта из siteDir.
func (s *Server) Routes(siteDir string) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("/api/health", s.handleHealth)
	mux.HandleFunc("/api/products", s.handleProducts)
	mux.HandleFunc("/api/auth/register", s.handleRegister)
	mux.HandleFunc("/api/auth/login", s.handleLogin)
	mux.HandleFunc("/api/auth/logout", s.handleLogout)
	mux.HandleFunc("/api/auth/me", s.handleMe)
	mux.HandleFunc("/api/profile", s.handleProfile)
	mux.HandleFunc("/api/orders", s.handleOrders)
	mux.HandleFunc("/api/loyalty", s.handleLoyalty)
	mux.HandleFunc("/api/chat", s.handleChat)
	mux.HandleFunc("/api/", func(w http.ResponseWriter, r *http.Request) {
		writeError(w, http.StatusNotFound, "такого метода API нет")
	})
	mux.Handle("/", staticHandler(siteDir))
	return securityHeaders(mux)
}

func (s *Server) handleHealth(w http.ResponseWriter, r *http.Request) {
	if !requireMethod(w, r, http.MethodGet) {
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"status":   "ok",
		"time":     time.Now().Format(time.RFC3339),
		"products": len(s.catalog.List),
	})
}

// staticHandler раздаёт только файлы сайта. Остальное в папке проекта (исходники, файл с данными
// покупателей server/data/store.json) недоступно по адресу в браузере.
func staticHandler(siteDir string) http.Handler {
	files := http.FileServer(http.Dir(siteDir))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		path := r.URL.Path
		allowed := path == "/" || path == "/index.html" || path == "/favicon.svg" ||
			strings.HasPrefix(path, "/assets/") || strings.HasPrefix(path, "/images/")
		if !allowed {
			http.NotFound(w, r)
			return
		}
		files.ServeHTTP(w, r)
	})
}

func securityHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Referrer-Policy", "same-origin")
		next.ServeHTTP(w, r)
	})
}
