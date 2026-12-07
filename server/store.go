package main

import (
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"sort"
	"sync"
	"time"
)

// ErrEmailTaken возвращается при регистрации с уже занятым e-mail.
var ErrEmailTaken = errors.New("e-mail уже зарегистрирован")

// User — покупатель. Пароль не хранится: только соль и хеш PBKDF2.
type User struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	Email        string `json:"email"`
	Phone        string `json:"phone"`
	Address      string `json:"address"`
	Salt         string `json:"salt"`
	PasswordHash string `json:"passwordHash"`
	TotalSpent   int    `json:"totalSpent"` // сколько потрачено за всё время (руб.) — по этому считается уровень
	Points       int    `json:"points"`     // накопленные бонусы
	CreatedAt    string `json:"createdAt"`
}

// PublicUser — то, что отдаётся браузеру: без соли и хеша пароля.
type PublicUser struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	Email     string `json:"email"`
	Phone     string `json:"phone"`
	Address   string `json:"address"`
	CreatedAt string `json:"createdAt"`
}

func (u User) Public() PublicUser {
	return PublicUser{ID: u.ID, Name: u.Name, Email: u.Email, Phone: u.Phone, Address: u.Address, CreatedAt: u.CreatedAt}
}

// Contact — контакты покупателя в заказе.
type Contact struct {
	Name  string `json:"name"`
	Email string `json:"email"`
	Phone string `json:"phone"`
}

// OrderItem — позиция заказа. Название и цена записываются на момент заказа.
type OrderItem struct {
	ID    string `json:"id"`
	Title string `json:"title"`
	Price int    `json:"price"`
	Qty   int    `json:"qty"`
}

// Order — оформленный заказ.
type Order struct {
	Number      int         `json:"number"`
	UserID      string      `json:"userId"` // пусто, если заказ оформил гость
	CreatedAt   string      `json:"createdAt"`
	Items       []OrderItem `json:"items"`
	Total       int         `json:"total"`   // сумма товаров по текущим ценам, руб.
	Savings     int         `json:"savings"` // сколько сэкономил покупатель благодаря скидкам, руб.
	Points      int         `json:"points"`  // начисленные бонусы
	Status      string      `json:"status"`
	Contact     Contact     `json:"contact"`
	Delivery    string      `json:"delivery"`
	Address     string      `json:"address"`
	Comment     string      `json:"comment"`
	Topic       string      `json:"topic"`
	ContactDate string      `json:"contactDate"`
}

// NewOrder — проверенные данные для создания заказа (цены уже взяты из каталога).
type NewOrder struct {
	Items       []OrderItem
	Total       int
	Savings     int
	Contact     Contact
	Delivery    string
	Address     string
	Comment     string
	Topic       string
	ContactDate string
}

// Store хранит пользователей и заказы в памяти и записывает их в JSON-файл после каждого изменения.
// Если path пустой, данные живут только в памяти (так работают тесты).
type Store struct {
	mu     sync.Mutex
	path   string
	Users  []User  `json:"users"`
	Orders []Order `json:"orders"`
}

func OpenStore(path string) (*Store, error) {
	store := &Store{path: path}
	if path == "" {
		return store, nil
	}
	data, err := os.ReadFile(path)
	if errors.Is(err, os.ErrNotExist) {
		return store, nil // файла ещё нет — начинаем с чистого листа
	}
	if err != nil {
		return nil, err
	}
	if len(data) > 0 {
		if err := json.Unmarshal(data, store); err != nil {
			return nil, err
		}
	}
	return store, nil
}

// save записывает данные на диск. Вызывать только при захваченном s.mu.
// Сначала пишем во временный файл и переименовываем: при сбое старый файл останется целым.
func (s *Store) save() error {
	if s.path == "" {
		return nil
	}
	data, err := json.MarshalIndent(s, "", "  ")
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(s.path), 0o755); err != nil {
		return err
	}
	tmp := s.path + ".tmp"
	if err := os.WriteFile(tmp, data, 0o600); err != nil {
		return err
	}
	return os.Rename(tmp, s.path)
}

func (s *Store) AddUser(user User) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	for _, existing := range s.Users {
		if existing.Email == user.Email {
			return ErrEmailTaken
		}
	}
	s.Users = append(s.Users, user)
	return s.save()
}

func (s *Store) UserByEmail(email string) (User, bool) {
	s.mu.Lock()
	defer s.mu.Unlock()
	for _, user := range s.Users {
		if user.Email == email {
			return user, true
		}
	}
	return User{}, false
}

func (s *Store) UserByID(id string) (User, bool) {
	s.mu.Lock()
	defer s.mu.Unlock()
	for _, user := range s.Users {
		if user.ID == id {
			return user, true
		}
	}
	return User{}, false
}

func (s *Store) UpdateProfile(id, name, phone, address string) (User, bool, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	for i := range s.Users {
		if s.Users[i].ID == id {
			s.Users[i].Name = name
			s.Users[i].Phone = phone
			s.Users[i].Address = address
			return s.Users[i], true, s.save()
		}
	}
	return User{}, false, nil
}

// PlaceOrder создаёт заказ. Если заказ оформил вошедший покупатель, в той же операции
// начисляются бонусы по программе лояльности и растёт сумма его покупок.
func (s *Store) PlaceOrder(userID string, in NewOrder) (Order, error) {
	s.mu.Lock()
	defer s.mu.Unlock()

	last := 1000
	for _, existing := range s.Orders {
		if existing.Number > last {
			last = existing.Number
		}
	}

	order := Order{
		Number:      last + 1,
		CreatedAt:   time.Now().Format(time.RFC3339),
		Items:       in.Items,
		Total:       in.Total,
		Savings:     in.Savings,
		Status:      "new",
		Contact:     in.Contact,
		Delivery:    in.Delivery,
		Address:     in.Address,
		Comment:     in.Comment,
		Topic:       in.Topic,
		ContactDate: in.ContactDate,
	}

	if userID != "" {
		for i := range s.Users {
			if s.Users[i].ID != userID {
				continue
			}
			loyalty, err := CalcLoyalty(s.Users[i].TotalSpent, in.Total)
			if err != nil {
				return Order{}, err
			}
			order.UserID = userID
			order.Points = loyalty.Points
			s.Users[i].TotalSpent += in.Total
			s.Users[i].Points += loyalty.Points
			break
		}
	}

	s.Orders = append(s.Orders, order)
	if err := s.save(); err != nil {
		return Order{}, err
	}
	return order, nil
}

// OrdersOf возвращает заказы покупателя, самые новые первыми.
func (s *Store) OrdersOf(userID string) []Order {
	s.mu.Lock()
	defer s.mu.Unlock()
	result := []Order{}
	for _, order := range s.Orders {
		if order.UserID == userID {
			result = append(result, order)
		}
	}
	sort.Slice(result, func(i, j int) bool { return result[i].Number > result[j].Number })
	return result
}
