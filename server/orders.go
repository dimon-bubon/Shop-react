package main

import (
	"log"
	"net/http"
	"strings"
)

const maxQty = 20 // максимум штук одной позиции в заказе

type orderRequest struct {
	Items []struct {
		ID  string `json:"id"`
		Qty int    `json:"qty"`
	} `json:"items"`
	Contact     Contact `json:"contact"`
	Delivery    string  `json:"delivery"`
	Address     string  `json:"address"`
	Comment     string  `json:"comment"`
	Topic       string  `json:"topic"`
	ContactDate string  `json:"contactDate"`
}

func (s *Server) handleOrders(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodPost:
		s.createOrder(w, r)
	case http.MethodGet:
		s.listOrders(w, r)
	default:
		requireMethod(w, r, http.MethodGet, http.MethodPost)
	}
}

// createOrder принимает от браузера только id товаров и количество. Названия, цены и скидки
// берутся из каталога на сервере, поэтому подменить цену в запросе нельзя.
func (s *Server) createOrder(w http.ResponseWriter, r *http.Request) {
	var in orderRequest
	if !decodeJSON(w, r, &in) {
		return
	}

	if len(in.Items) == 0 {
		writeError(w, http.StatusBadRequest, "В заказе нет товаров")
		return
	}

	// Повторяющиеся позиции складываем, порядок сохраняем
	ids := []string{}
	qtyByID := map[string]int{}
	for _, item := range in.Items {
		if item.Qty < 1 || item.Qty > maxQty {
			writeError(w, http.StatusBadRequest, "Количество каждой позиции — от 1 до 20")
			return
		}
		if _, seen := qtyByID[item.ID]; !seen {
			ids = append(ids, item.ID)
		}
		qtyByID[item.ID] += item.Qty
	}

	items := make([]OrderItem, 0, len(ids))
	total, savings := 0, 0
	for _, id := range ids {
		product, ok := s.catalog.Get(id)
		if !ok {
			writeError(w, http.StatusBadRequest, "Неизвестный товар: "+id)
			return
		}
		qty := qtyByID[id]
		if qty > maxQty {
			writeError(w, http.StatusBadRequest, "Количество каждой позиции — от 1 до 20")
			return
		}
		discount, err := CalcDiscount(product.Price, product.OldPrice)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "не удалось рассчитать скидку")
			return
		}
		items = append(items, OrderItem{ID: product.ID, Title: product.Title, Price: product.Price, Qty: qty})
		total += product.Price * qty
		savings += discount.Savings * qty
	}

	contact := Contact{
		Name:  strings.TrimSpace(in.Contact.Name),
		Email: strings.ToLower(strings.TrimSpace(in.Contact.Email)),
		Phone: strings.TrimSpace(in.Contact.Phone),
	}
	delivery := strings.TrimSpace(in.Delivery)
	address := strings.TrimSpace(in.Address)
	comment := strings.TrimSpace(in.Comment)
	topic := strings.TrimSpace(in.Topic)

	switch {
	case runeLen(contact.Name) < 2:
		writeError(w, http.StatusBadRequest, "Имя: минимум 2 символа")
		return
	case !validEmail(contact.Email):
		writeError(w, http.StatusBadRequest, "Введите корректный e-mail, например example@mail.ru")
		return
	case !validPhone(contact.Phone):
		writeError(w, http.StatusBadRequest, "Введите номер полностью: +7 (900) 123-45-67")
		return
	case delivery != "" && delivery != "delivery" && delivery != "pickup":
		writeError(w, http.StatusBadRequest, "Неизвестный способ получения")
		return
	case delivery == "delivery" && runeLen(address) < 5:
		writeError(w, http.StatusBadRequest, "Укажите адрес доставки")
		return
	case runeLen(comment) > 1000:
		writeError(w, http.StatusBadRequest, "Комментарий: максимум 1000 символов")
		return
	}
	if delivery != "delivery" {
		address = ""
	}
	if topic != "consultation" && topic != "delivery" {
		topic = "product"
	}

	userID := ""
	if user, ok := s.currentUser(r); ok {
		userID = user.ID
	}

	order, err := s.store.PlaceOrder(userID, NewOrder{
		Items:       items,
		Total:       total,
		Savings:     savings,
		Contact:     contact,
		Delivery:    delivery,
		Address:     address,
		Comment:     comment,
		Topic:       topic,
		ContactDate: strings.TrimSpace(in.ContactDate),
	})
	if err != nil {
		log.Printf("не удалось сохранить заказ: %v", err)
		writeError(w, http.StatusInternalServerError, "Не удалось оформить заказ, попробуйте ещё раз")
		return
	}

	log.Printf("заказ №%d: %d руб., бонусов %d, покупатель %q", order.Number, order.Total, order.Points, userID)
	writeJSON(w, http.StatusCreated, map[string]Order{"order": order})
}

func (s *Server) listOrders(w http.ResponseWriter, r *http.Request) {
	user, ok := s.currentUser(r)
	if !ok {
		writeError(w, http.StatusUnauthorized, "Войдите в личный кабинет")
		return
	}
	writeJSON(w, http.StatusOK, map[string][]Order{"orders": s.store.OrdersOf(user.ID)})
}

// ---------- Лояльность ----------

type loyaltyResponse struct {
	Tier            string `json:"tier"`
	CashbackPercent int    `json:"cashbackPercent"`
	Points          int    `json:"points"`
	TotalSpent      int    `json:"totalSpent"`
	NextTier        string `json:"nextTier"`
	ToNextTier      int    `json:"toNextTier"`
}

// handleLoyalty показывает уровень покупателя, накопленные бонусы и сколько осталось до следующего уровня.
func (s *Server) handleLoyalty(w http.ResponseWriter, r *http.Request) {
	if !requireMethod(w, r, http.MethodGet) {
		return
	}
	user, ok := s.currentUser(r)
	if !ok {
		writeError(w, http.StatusUnauthorized, "Войдите в личный кабинет")
		return
	}
	// Заказ на 0 руб.: считаем только текущий уровень и остаток до следующего
	status, err := CalcLoyalty(user.TotalSpent, 0)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "не удалось рассчитать уровень")
		return
	}
	writeJSON(w, http.StatusOK, loyaltyResponse{
		Tier:            status.Tier,
		CashbackPercent: status.CashbackPercent,
		Points:          user.Points,
		TotalSpent:      user.TotalSpent,
		NextTier:        status.NextTier,
		ToNextTier:      status.ToNextTier,
	})
}

// ---------- Каталог ----------

func (s *Server) handleProducts(w http.ResponseWriter, r *http.Request) {
	if !requireMethod(w, r, http.MethodGet) {
		return
	}
	views := make([]ProductView, 0, len(s.catalog.List))
	for _, product := range s.catalog.List {
		discount, _ := CalcDiscount(product.Price, product.OldPrice)
		views = append(views, ProductView{Product: product, DiscountPercent: discount.Percent, Savings: discount.Savings})
	}
	writeJSON(w, http.StatusOK, views)
}
