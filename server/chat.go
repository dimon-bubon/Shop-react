package main

import (
	"fmt"
	"net/http"
	"strings"
	"time"
	"unicode"
)

// Чат-помощник отвечает по ключевым словам: ищет в вопросе слова из списка и отдаёт готовый ответ.
// Тексты собраны из страниц сайта; телефон, адрес и цены берутся из data/site.json.
// Чтобы подключить живого оператора, замените chatReply запросом к нему.

type ChatLink struct {
	To    string `json:"to"`
	Label string `json:"label"`
}

type ChatReply struct {
	Text string    `json:"text"`
	Link *ChatLink `json:"link"`
}

type chatTopic struct {
	ID       string
	Keywords []string
	Text     string
	Link     *ChatLink
}

func link(to, label string) *ChatLink { return &ChatLink{To: to, Label: label} }

// loyaltyText описывает уровни программы лояльности по списку tiers из loyalty.go.
func loyaltyText() string {
	parts := []string{}
	for _, tier := range tiers {
		if tier.MinSpent == 0 {
			parts = append(parts, fmt.Sprintf("«%s» — %d%% от суммы заказа", tier.Name, tier.CashbackPercent))
		} else {
			parts = append(parts, fmt.Sprintf("«%s» (от %d руб. покупок) — %d%%", tier.Name, tier.MinSpent, tier.CashbackPercent))
		}
	}
	return "Зарегистрированным покупателям мы начисляем бонусы за заказы: " + strings.Join(parts, ", ") +
		". Уровень растёт вместе с суммой покупок, бонусы и уровень видно в личном кабинете."
}

func buildTopics(site Site) []chatTopic {
	return []chatTopic{
		{
			ID:       "delivery",
			Keywords: []string{"доставк", "курьер", "привез", "срок", "пункт выдач", "самовывоз", "транспортн", "отправ"},
			Text: fmt.Sprintf("Кофе и чай отправляем в течение двух дней. Курьер по Москве — 1–2 рабочих дня, %d руб. (от %d руб. бесплатно). "+
				"Пункт выдачи — 2–4 рабочих дня, %d руб. Самовывоз бесплатный (%s). "+
				"Транспортной компанией по России — 3–7 рабочих дней по тарифу перевозчика.",
				site.CourierPrice, site.FreeDeliveryFrom, site.PickupPointPrice, site.Address),
			Link: link("/delivery", "Доставка и оплата"),
		},
		{
			ID:       "payment",
			Keywords: []string{"оплат", "заплат", "карт", "наличн", "безнал", "счет", "платить", "платеж"},
			Text: "Оплатить заказ можно при получении (наличными или картой), онлайн банковской картой после подтверждения заказа администратором " +
				"или по счёту — для организаций, счёт придёт на e-mail.",
			Link: link("/delivery", "Способы оплаты"),
		},
		{
			ID:       "returns",
			Keywords: []string{"возврат", "вернуть", "обмен", "обменять", "не подошел", "не подошла", "деньги назад", "брак"},
			Text: "Посуду и оборудование можно вернуть в течение 14 дней, если они не использовались. Кофе и чай надлежащего качества возврату не подлежат, " +
				fmt.Sprintf("но если с товаром что-то не так — напишите на %s номер заказа и фото, и мы заменим его или вернём деньги в течение 5 рабочих дней.", site.Email),
			Link: link("/delivery", "Возврат и обмен"),
		},
		{
			ID:       "preorder",
			Keywords: []string{"под заказ", "нет в наличии", "наличи", "на складе"},
			Text:     "«Под заказ» значит, что позиции сейчас нет на складе: мы обжарим кофе или привезём товар за 3–5 дней. Срок указан на карточке товара.",
			Link:     link("/catalog", "Каталог"),
		},
		{
			ID:       "fresh",
			Keywords: []string{"свеж", "дата обжарк", "обжарк", "срок годности", "хранить", "хранение", "помол", "смолоть", "молоть"},
			Text: "Дата обжарки указана на каждой пачке. Лучше всего кофе раскрывается в течение месяца после обжарки, в закрытой пачке он хранится до шести месяцев. " +
				"Если нужен помол — напишите способ заваривания в комментарии к заказу, и мы смелем кофе под него.",
			Link: link("/catalog", "Кофе в каталоге"),
		},
		{
			ID:       "services",
			Keywords: []string{"мастер-класс", "мастер класс", "мастеркласс", "занятие", "курс", "обучен", "записаться", "запись", "бариста"},
			Text: fmt.Sprintf("Мастер-классы и курсы проходят в нашем зале: %s. Откройте в каталоге категорию «Мастер-классы» и нажмите «Записаться» — ", site.Address) +
				"администратор свяжется с вами и подтвердит дату. Перенести запись можно не позднее чем за 24 часа.",
			Link: link("/catalog", "Мастер-классы"),
		},
		{
			ID:       "order",
			Keywords: []string{"оформить", "заказать", "купить", "как заказ", "сделать заказ"},
			Text: "Добавьте товары в корзину и нажмите «Оформить заказ» либо нажмите «Заказать» на карточке товара. " +
				"Укажите контакты — администратор свяжется с вами и подтвердит заказ.",
			Link: link("/cart", "Открыть корзину"),
		},
		{
			ID:       "contacts",
			Keywords: []string{"контакт", "телефон", "позвонить", "почт", "e-mail", "email", "адрес", "режим работ", "часы работ", "график", "когда работа", "во сколько", "где находит"},
			Text:     fmt.Sprintf("Телефон: %s. E-mail: %s. Адрес: %s. Работаем %s.", site.Phone, site.Email, site.Address, site.Hours),
			Link:     link("/contacts", "Контакты"),
		},
		{
			ID:       "loyalty",
			Keywords: []string{"лояльн", "бонус", "кэшбэк", "кешбэк", "кэшбек", "кешбек", "накопительн"},
			Text:     loyaltyText(),
			Link:     link("/account", "Личный кабинет"),
		},
		{
			ID:       "cart",
			Keywords: []string{"корзин", "сохран", "отложить"},
			Text: "Корзина сохраняется в вашем браузере: товары останутся, даже если закрыть сайт и вернуться позже. " +
				"Открыть её можно значком корзины в шапке сайта.",
			Link: link("/cart", "Корзина"),
		},
		{
			ID:       "account",
			Keywords: []string{"кабинет", "аккаунт", "регистрац", "зарегистр", "войти", "вход", "логин", "профиль"},
			Text:     "В личном кабинете можно изменить контактные данные, посмотреть свои заказы и бонусы. Войти или зарегистрироваться можно по ссылке ниже.",
			Link:     link("/account", "Личный кабинет"),
		},
		{
			ID:       "discount",
			Keywords: []string{"скидк", "акци", "дешевл", "распродаж"},
			Text:     "Товары со скидкой отмечены значком на карточке, рядом показана старая цена. Все они — в каталоге.",
			Link:     link("/catalog", "Каталог"),
		},
		{
			ID:       "theme",
			Keywords: []string{"тёмн", "темн", "ночн", "светл", "тема", "тему"},
			Text:     "Тему оформления переключает кнопка с солнцем или луной в шапке сайта. Ваш выбор запоминается.",
		},
		{
			ID:       "human",
			Keywords: []string{"менеджер", "оператор", "человек", "живой", "сотрудник", "жалоб", "администратор"},
			Text: fmt.Sprintf("Я автоматический помощник и не заменяю администратора. Администратор отвечает по телефону %s и на %s (%s). ", site.Phone, site.Email, site.Hours) +
				"Можно оформить заказ — администратор свяжется сам.",
			Link: link("/order", "Оформить заказ"),
		},
		{
			ID:       "hello",
			Keywords: []string{"привет", "здравствуй", "добрый день", "добрый вечер", "доброе утро", "хай"},
			Text:     "Здравствуйте! Чем могу помочь? Выберите тему ниже или задайте вопрос.",
		},
		{
			ID:       "thanks",
			Keywords: []string{"спасибо", "благодар", "до свидания"},
			Text:     "Пожалуйста! Если появятся вопросы — пишите в любое время.",
		},
	}
}

func buildFallback(site Site) ChatReply {
	return ChatReply{
		Text: "Не нашёл ответ на этот вопрос. Попробуйте выбрать тему кнопками ниже или спросите иначе. " +
			fmt.Sprintf("Если нужен администратор — позвоните %s или напишите на %s (%s).", site.Phone, site.Email, site.Hours),
		Link: link("/contacts", "Контакты"),
	}
}

var statusKeywords = []string{"статус", "где мой заказ", "где заказ", "отслед", "мои заказ", "мой заказ"}

// normalizeText приводит вопрос к виду для поиска: нижний регистр, «ё» → «е», без знаков препинания.
func normalizeText(text string) string {
	lower := strings.ReplaceAll(strings.ToLower(text), "ё", "е")
	var b strings.Builder
	for _, r := range lower {
		if unicode.IsLetter(r) || unicode.IsDigit(r) || r == '@' || r == '.' || r == '-' {
			b.WriteRune(r)
		} else {
			b.WriteRune(' ')
		}
	}
	return strings.Join(strings.Fields(b.String()), " ")
}

var ruMonths = [12]string{"января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"}

// orderDate превращает время из RFC 3339 в «6 декабря 2026».
func orderDate(createdAt string) string {
	t, err := time.Parse(time.RFC3339, createdAt)
	if err != nil {
		return createdAt
	}
	return fmt.Sprintf("%d %s %d", t.Day(), ruMonths[int(t.Month())-1], t.Year())
}

func statusReply(user *User, last *Order) ChatReply {
	if user == nil {
		return ChatReply{
			Text: "Чтобы посмотреть статус заказа, войдите в личный кабинет — там собраны все ваши заказы.",
			Link: link("/account", "Войти"),
		}
	}
	if last == nil {
		return ChatReply{
			Text: "У вас пока нет заказов. Выберите что-нибудь в каталоге и оформите заказ.",
			Link: link("/catalog", "Каталог"),
		}
	}
	return ChatReply{
		Text: fmt.Sprintf("Ваш последний заказ №%d от %s: принят, ждёт подтверждения. Остальные заказы — в личном кабинете.", last.Number, orderDate(last.CreatedAt)),
		Link: link("/account", "Мои заказы"),
	}
}

// chatReply подбирает ответ. quickID — id темы, если покупатель нажал кнопку быстрого вопроса.
func (s *Server) chatReply(message, quickID string, user *User, last *Order) ChatReply {
	if quickID == "status" {
		return statusReply(user, last)
	}
	if quickID != "" {
		for _, topic := range s.topics {
			if topic.ID == quickID {
				return ChatReply{Text: topic.Text, Link: topic.Link}
			}
		}
	}

	text := normalizeText(message)
	if text == "" {
		return s.fallback
	}
	for _, keyword := range statusKeywords {
		if strings.Contains(text, keyword) {
			return statusReply(user, last)
		}
	}

	// Побеждает тема с наибольшим числом совпавших ключевых слов (многословные весят больше)
	var best *chatTopic
	bestScore := 0
	for i := range s.topics {
		score := 0
		for _, keyword := range s.topics[i].Keywords {
			if strings.Contains(text, keyword) {
				score += len(strings.Fields(keyword))
			}
		}
		if score > bestScore {
			best = &s.topics[i]
			bestScore = score
		}
	}
	if best != nil {
		return ChatReply{Text: best.Text, Link: best.Link}
	}
	return s.fallback
}

func (s *Server) handleChat(w http.ResponseWriter, r *http.Request) {
	if !requireMethod(w, r, http.MethodPost) {
		return
	}
	var in struct {
		Message string `json:"message"`
		QuickID string `json:"quickId"`
	}
	if !decodeJSON(w, r, &in) {
		return
	}
	if runeLen(in.Message) > 300 {
		writeError(w, http.StatusBadRequest, "Сообщение: максимум 300 символов")
		return
	}

	var user *User
	var last *Order
	if found, ok := s.currentUser(r); ok {
		user = &found
		orders := s.store.OrdersOf(found.ID)
		if len(orders) > 0 {
			last = &orders[0]
		}
	}
	writeJSON(w, http.StatusOK, s.chatReply(in.Message, in.QuickID, user, last))
}
