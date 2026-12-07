package main

// Проверки серверной части. Запуск из папки server:   go test -v
// В режиме -v каждая проверка печатает в консоль, что именно проверялось и что получилось.

import (
	"bytes"
	"encoding/hex"
	"encoding/json"
	"net/http"
	"net/http/cookiejar"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"testing"
)

// ---------- Вспомогательные функции ----------

// newTestServer поднимает настоящий HTTP-сервер на свободном порту (данные только в памяти)
// и клиент, который запоминает cookie — как браузер.
func newTestServer(t *testing.T) (*httptest.Server, *http.Client) {
	t.Helper()

	siteDir := t.TempDir()
	if err := os.WriteFile(filepath.Join(siteDir, "index.html"), []byte("<h1>Ольха</h1>"), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(siteDir, "secret.txt"), []byte("секрет"), 0o644); err != nil {
		t.Fatal(err)
	}

	store, err := OpenStore("")
	if err != nil {
		t.Fatal(err)
	}
	server, err := NewServer(store)
	if err != nil {
		t.Fatal(err)
	}
	ts := httptest.NewServer(server.Routes(siteDir))
	t.Cleanup(ts.Close)

	jar, err := cookiejar.New(nil)
	if err != nil {
		t.Fatal(err)
	}
	return ts, &http.Client{Jar: jar}
}

// call отправляет запрос и возвращает код ответа и тело, разобранное как JSON-объект.
func call(t *testing.T, client *http.Client, method, url string, body any) (int, map[string]any) {
	t.Helper()

	payload := []byte{}
	if body != nil {
		data, err := json.Marshal(body)
		if err != nil {
			t.Fatal(err)
		}
		payload = data
	}
	req, err := http.NewRequest(method, url, bytes.NewReader(payload))
	if err != nil {
		t.Fatal(err)
	}
	if method != http.MethodGet {
		req.Header.Set("Content-Type", "application/json")
	}
	resp, err := client.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()

	var result map[string]any
	_ = json.NewDecoder(resp.Body).Decode(&result)
	return resp.StatusCode, result
}

// get достаёт значение из вложенного JSON: get(body, "order", "total").
func get(m map[string]any, path ...string) any {
	var current any = m
	for _, key := range path {
		object, ok := current.(map[string]any)
		if !ok {
			return nil
		}
		current = object[key]
	}
	return current
}

func num(v any) int {
	f, _ := v.(float64)
	return int(f)
}

func str(v any) string {
	s, _ := v.(string)
	return s
}

func register(t *testing.T, client *http.Client, base, email string) {
	t.Helper()
	status, body := call(t, client, http.MethodPost, base+"/api/auth/register", map[string]any{
		"name": "Иван Петров", "email": email, "phone": "+7 (900) 123-45-67", "password": "secret1",
	})
	if status != http.StatusCreated {
		t.Fatalf("регистрация: код %d, ответ %v", status, body)
	}
}

func orderPayload(items ...map[string]any) map[string]any {
	list := []any{}
	for _, item := range items {
		list = append(list, item)
	}
	return map[string]any{
		"items":    list,
		"contact":  map[string]any{"name": "Иван Петров", "email": "ivan@example.com", "phone": "+7 (900) 123-45-67"},
		"delivery": "delivery",
		"address":  "Москва, ул. Ленина, 1",
		"comment":  "",
		"topic":    "product",
	}
}

// ---------- 1. Скидка ----------

func TestCalcDiscount(t *testing.T) {
	cases := []struct {
		name     string
		price    int
		oldPrice int
		percent  int
		savings  int
	}{
		{"Колумбия Уила: 890 вместо 1090", 890, 1090, 18, 200},
		{"Шу Пуэр: 1890 вместо 2190", 1890, 2190, 14, 300},
		{"старой цены нет", 990, 0, 0, 0},
		{"цена не изменилась", 1200, 1200, 0, 0},
		{"новая цена выше старой", 1500, 1000, 0, 0},
		{"ровно половина", 500, 1000, 50, 500},
		{"округление вверх: 66,7 %", 1000, 3000, 67, 2000},
	}
	for _, c := range cases {
		got, err := CalcDiscount(c.price, c.oldPrice)
		if err != nil {
			t.Errorf("%s: неожиданная ошибка: %v", c.name, err)
			continue
		}
		if got.Percent != c.percent || got.Savings != c.savings {
			t.Errorf("%s: получили %d%% и %d руб., ожидали %d%% и %d руб.", c.name, got.Percent, got.Savings, c.percent, c.savings)
			continue
		}
		t.Logf("✓ %s → скидка %d%%, экономия %d руб.", c.name, got.Percent, got.Savings)
	}

	if _, err := CalcDiscount(-1, 100); err == nil {
		t.Error("отрицательная цена должна давать ошибку")
	} else {
		t.Logf("✓ отрицательная цена → ошибка: %v", err)
	}
}

// ---------- 2. Программа лояльности ----------

func TestCalcLoyalty(t *testing.T) {
	cases := []struct {
		name       string
		spent      int
		order      int
		tier       string
		points     int
		newTier    string
		nextTier   string
		toNextTier int
	}{
		{"новый покупатель", 0, 2870, "Базовый", 86, "Базовый", "Серебряный", 7130},
		{"заказ переводит на Серебряный", 9500, 1290, "Базовый", 38, "Серебряный", "Золотой", 19210},
		{"серебряный остаётся серебряным", 12000, 3990, "Серебряный", 199, "Серебряный", "Золотой", 14010},
		{"заказ переводит на Золотой", 29900, 9800, "Серебряный", 490, "Золотой", "", 0},
		{"золотой уровень", 45000, 2400, "Золотой", 168, "Золотой", "", 0},
		{"граница 10 000 включительно", 10000, 1000, "Серебряный", 50, "Серебряный", "Золотой", 19000},
		{"заказ на 0 руб.", 5000, 0, "Базовый", 0, "Базовый", "Серебряный", 5000},
	}
	for _, c := range cases {
		got, err := CalcLoyalty(c.spent, c.order)
		if err != nil {
			t.Errorf("%s: неожиданная ошибка: %v", c.name, err)
			continue
		}
		if got.Tier != c.tier || got.Points != c.points || got.NewTier != c.newTier || got.NextTier != c.nextTier || got.ToNextTier != c.toNextTier {
			t.Errorf("%s: получили %+v", c.name, got)
			continue
		}
		t.Logf("✓ %s → уровень %s, бонусов %d, после заказа %s", c.name, got.Tier, got.Points, got.NewTier)
	}

	if _, err := CalcLoyalty(-1, 1000); err == nil {
		t.Error("отрицательная сумма покупок должна давать ошибку")
	}
	if _, err := CalcLoyalty(1000, -1); err == nil {
		t.Error("отрицательный заказ должен давать ошибку")
	}
}

// ---------- 3. Пароли ----------

func TestPBKDF2(t *testing.T) {
	// Эталонные значения PBKDF2-HMAC-SHA256 для пароля "password" и соли "salt"
	vectors := []struct {
		rounds int
		want   string
	}{
		{1, "120fb6cffcf8b32c43e7225256c4f837a86548c92ccc35480805987cb70be17b"},
		{2, "ae4d0c95af6b46d32d0adff928f06dd02a303f8ef3c251dfd6e2d85a95474c43"},
		{4096, "c5e478d59288c841aa530db6845c4c8d962893a001ce4e11a4963873aa98134a"},
	}
	for _, v := range vectors {
		got := hex.EncodeToString(pbkdf2SHA256([]byte("password"), []byte("salt"), v.rounds, 32))
		if got != v.want {
			t.Errorf("итераций %d: получили %s", v.rounds, got)
			continue
		}
		t.Logf("✓ PBKDF2, итераций %d — совпадает с эталоном", v.rounds)
	}

	// Ключ длиннее одного блока SHA-256 (40 байт) считается из двух блоков
	long := hex.EncodeToString(pbkdf2SHA256([]byte("password"), []byte("salt"), 2, 40))
	wantLong := "ae4d0c95af6b46d32d0adff928f06dd02a303f8ef3c251dfd6e2d85a95474c43830651afcb5c862f"
	if long != wantLong {
		t.Errorf("ключ 40 байт: получили %s", long)
	} else {
		t.Log("✓ PBKDF2, ключ из двух блоков — совпадает с эталоном")
	}

	a := hashPassword("secret1", "0011")
	b := hashPassword("secret1", "0022")
	if a == b {
		t.Error("с разной солью хеши должны отличаться")
	} else {
		t.Log("✓ одинаковые пароли с разной солью дают разные хеши")
	}
}

// ---------- 4. Регистрация, вход, профиль ----------

func TestAuthFlow(t *testing.T) {
	ts, client := newTestServer(t)

	status, body := call(t, client, http.MethodGet, ts.URL+"/api/auth/me", nil)
	if status != 200 || get(body, "user") != nil {
		t.Fatalf("до входа ожидали user: null, получили %d %v", status, body)
	}
	t.Log("✓ до входа /api/auth/me отвечает user: null")

	register(t, client, ts.URL, "Ivan@Example.com")
	status, body = call(t, client, http.MethodGet, ts.URL+"/api/auth/me", nil)
	if status != 200 || str(get(body, "user", "email")) != "ivan@example.com" {
		t.Fatalf("после регистрации ожидали покупателя ivan@example.com, получили %v", body)
	}
	if get(body, "user", "passwordHash") != nil || get(body, "user", "salt") != nil {
		t.Fatal("хеш пароля и соль не должны попадать в ответ")
	}
	t.Log("✓ регистрация открывает сессию; e-mail приведён к нижнему регистру; хеш пароля не отдаётся")

	status, body = call(t, client, http.MethodPost, ts.URL+"/api/auth/register", map[string]any{
		"name": "Другой", "email": "ivan@example.com", "password": "secret1",
	})
	if status != http.StatusConflict {
		t.Errorf("повторная регистрация: ожидали 409, получили %d %v", status, body)
	} else {
		t.Logf("✓ повторная регистрация → 409: %s", str(body["error"]))
	}

	status, _ = call(t, client, http.MethodPost, ts.URL+"/api/auth/register", map[string]any{
		"name": "Тест", "email": "short@example.com", "password": "123",
	})
	if status != http.StatusBadRequest {
		t.Errorf("короткий пароль: ожидали 400, получили %d", status)
	} else {
		t.Log("✓ короткий пароль → 400")
	}

	call(t, client, http.MethodPost, ts.URL+"/api/auth/logout", map[string]any{})
	_, body = call(t, client, http.MethodGet, ts.URL+"/api/auth/me", nil)
	if get(body, "user") != nil {
		t.Error("после выхода сессия должна закрыться")
	} else {
		t.Log("✓ выход закрывает сессию")
	}

	status, body = call(t, client, http.MethodPost, ts.URL+"/api/auth/login", map[string]any{"email": "ivan@example.com", "password": "wrong!"})
	if status != http.StatusUnauthorized {
		t.Errorf("неверный пароль: ожидали 401, получили %d", status)
	} else {
		t.Logf("✓ неверный пароль → 401: %s", str(body["error"]))
	}

	status, _ = call(t, client, http.MethodPost, ts.URL+"/api/auth/login", map[string]any{"email": "IVAN@example.com", "password": "secret1"})
	if status != http.StatusOK {
		t.Fatalf("вход с верным паролем: ожидали 200, получили %d", status)
	}
	t.Log("✓ вход с верным паролем → 200")

	status, body = call(t, client, http.MethodPatch, ts.URL+"/api/profile", map[string]any{
		"name": "Иван Сидоров", "phone": "+7 (900) 111-22-33", "address": "Москва, ул. Ленина, 1",
	})
	if status != http.StatusOK || str(get(body, "user", "name")) != "Иван Сидоров" {
		t.Errorf("профиль: получили %d %v", status, body)
	} else {
		t.Log("✓ профиль обновляется")
	}

	status, _ = call(t, client, http.MethodPatch, ts.URL+"/api/profile", map[string]any{"name": "И", "phone": "", "address": ""})
	if status != http.StatusBadRequest {
		t.Errorf("слишком короткое имя в профиле: ожидали 400, получили %d", status)
	} else {
		t.Log("✓ слишком короткое имя в профиле → 400")
	}

	anonymous, _ := cookiejar.New(nil)
	status, _ = call(t, &http.Client{Jar: anonymous}, http.MethodPatch, ts.URL+"/api/profile", map[string]any{"name": "Хакер", "phone": "", "address": ""})
	if status != http.StatusUnauthorized {
		t.Errorf("профиль без входа: ожидали 401, получили %d", status)
	} else {
		t.Log("✓ профиль без входа → 401")
	}
}

// ---------- 5. Заказы, скидка и лояльность ----------

func TestOrderFlow(t *testing.T) {
	ts, client := newTestServer(t)
	register(t, client, ts.URL, "buyer@example.com")

	// Заказ 1: Эфиопия 990 × 2 + Колумбия 890 × 1 (старая цена 1090). В запросе подсунута цена 1 руб. — сервер её игнорирует.
	status, body := call(t, client, http.MethodPost, ts.URL+"/api/orders", orderPayload(
		map[string]any{"id": "coffee-ethiopia", "qty": 2, "price": 1},
		map[string]any{"id": "coffee-colombia", "qty": 1},
	))
	if status != http.StatusCreated {
		t.Fatalf("заказ 1: код %d, ответ %v", status, body)
	}
	if num(get(body, "order", "total")) != 2870 || num(get(body, "order", "savings")) != 200 ||
		num(get(body, "order", "points")) != 86 || num(get(body, "order", "number")) != 1001 {
		t.Fatalf("заказ 1: ожидали сумму 2870, экономию 200, бонусов 86, номер 1001; получили %v", get(body, "order"))
	}
	t.Log("✓ заказ 1: сумма 2870 руб. (цена из запроса проигнорирована), экономия 200 руб., бонусов 86 (3 %), номер 1001")

	status, body = call(t, client, http.MethodGet, ts.URL+"/api/loyalty", nil)
	if status != 200 || str(body["tier"]) != "Базовый" || num(body["points"]) != 86 || num(body["totalSpent"]) != 2870 ||
		str(body["nextTier"]) != "Серебряный" || num(body["toNextTier"]) != 7130 {
		t.Fatalf("лояльность после заказа 1: %v", body)
	}
	t.Log("✓ лояльность: уровень Базовый, 86 бонусов, до «Серебряный» осталось 7130 руб.")

	// Заказ 2 на 7980 руб. (чайник × 2) уже по ставке Базового уровня, но переводит покупателя на Серебряный
	status, body = call(t, client, http.MethodPost, ts.URL+"/api/orders", orderPayload(map[string]any{"id": "gear-kettle", "qty": 2}))
	if status != http.StatusCreated || num(get(body, "order", "total")) != 7980 || num(get(body, "order", "points")) != 239 ||
		num(get(body, "order", "number")) != 1002 {
		t.Fatalf("заказ 2: код %d, ответ %v", status, get(body, "order"))
	}
	t.Log("✓ заказ 2: 7980 руб., бонусов 239 (по ставке уровня до заказа), номер 1002")

	_, body = call(t, client, http.MethodGet, ts.URL+"/api/loyalty", nil)
	if str(body["tier"]) != "Серебряный" || num(body["points"]) != 325 || num(body["totalSpent"]) != 10850 ||
		str(body["nextTier"]) != "Золотой" || num(body["toNextTier"]) != 19150 {
		t.Fatalf("лояльность после заказа 2: %v", body)
	}
	t.Log("✓ лояльность: уровень Серебряный, 325 бонусов, до «Золотой» осталось 19150 руб.")

	status, _ = call(t, client, http.MethodGet, ts.URL+"/api/orders", nil)
	if status != http.StatusOK {
		t.Fatalf("список заказов: код %d", status)
	}
	resp, err := client.Get(ts.URL + "/api/orders")
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	var list struct {
		Orders []Order `json:"orders"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&list); err != nil {
		t.Fatal(err)
	}
	if len(list.Orders) != 2 || list.Orders[0].Number != 1002 || list.Orders[1].Number != 1001 {
		t.Fatalf("список заказов: ожидали №1002 и №1001, получили %+v", list.Orders)
	}
	t.Log("✓ история заказов: два заказа, новые сверху")
}

func TestGuestOrder(t *testing.T) {
	ts, client := newTestServer(t)

	status, body := call(t, client, http.MethodPost, ts.URL+"/api/orders", orderPayload(map[string]any{"id": "tea-sencha", "qty": 1}))
	if status != http.StatusCreated || num(get(body, "order", "total")) != 760 || num(get(body, "order", "points")) != 0 || str(get(body, "order", "userId")) != "" {
		t.Fatalf("заказ гостя: код %d, ответ %v", status, get(body, "order"))
	}
	t.Log("✓ гость может оформить заказ, бонусы ему не начисляются")

	status, _ = call(t, client, http.MethodGet, ts.URL+"/api/orders", nil)
	if status != http.StatusUnauthorized {
		t.Errorf("история заказов без входа: ожидали 401, получили %d", status)
	}
	status, _ = call(t, client, http.MethodGet, ts.URL+"/api/loyalty", nil)
	if status != http.StatusUnauthorized {
		t.Errorf("лояльность без входа: ожидали 401, получили %d", status)
	}
	t.Log("✓ история заказов и лояльность без входа → 401")
}

func TestOrderValidation(t *testing.T) {
	ts, client := newTestServer(t)

	bad := func(name string, payload map[string]any) {
		status, body := call(t, client, http.MethodPost, ts.URL+"/api/orders", payload)
		if status != http.StatusBadRequest {
			t.Errorf("%s: ожидали 400, получили %d %v", name, status, body)
			return
		}
		t.Logf("✓ %s → 400: %s", name, str(body["error"]))
	}

	bad("пустой заказ", orderPayload())
	bad("неизвестный товар", orderPayload(map[string]any{"id": "no-such-product", "qty": 1}))
	bad("количество 0", orderPayload(map[string]any{"id": "tea-sencha", "qty": 0}))
	bad("количество 21", orderPayload(map[string]any{"id": "tea-sencha", "qty": 21}))
	bad("одна позиция дважды, сумма больше 20", orderPayload(
		map[string]any{"id": "tea-sencha", "qty": 15},
		map[string]any{"id": "tea-sencha", "qty": 15},
	))

	wrongPhone := orderPayload(map[string]any{"id": "tea-sencha", "qty": 1})
	wrongPhone["contact"] = map[string]any{"name": "Иван", "email": "ivan@example.com", "phone": "89001234567"}
	bad("телефон без маски", wrongPhone)

	noAddress := orderPayload(map[string]any{"id": "tea-sencha", "qty": 1})
	noAddress["address"] = ""
	bad("доставка без адреса", noAddress)

	// Неверный Content-Type
	resp, err := client.Post(ts.URL+"/api/orders", "text/plain", strings.NewReader("{}"))
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusUnsupportedMediaType {
		t.Errorf("не JSON: ожидали 415, получили %d", resp.StatusCode)
	} else {
		t.Log("✓ запрос не в JSON → 415")
	}
}

// ---------- 6. Каталог, чат, файлы сайта ----------

func TestProducts(t *testing.T) {
	ts, client := newTestServer(t)
	resp, err := client.Get(ts.URL + "/api/products")
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	var list []ProductView
	if err := json.NewDecoder(resp.Body).Decode(&list); err != nil {
		t.Fatal(err)
	}
	if len(list) != 12 {
		t.Fatalf("в каталоге ожидали 12 позиций, получили %d", len(list))
	}
	found := false
	for _, product := range list {
		if product.ID == "coffee-colombia" {
			found = true
			if product.DiscountPercent != 18 || product.Savings != 200 {
				t.Errorf("Колумбия: скидка %d%%, экономия %d", product.DiscountPercent, product.Savings)
			}
		}
	}
	if !found {
		t.Error("в каталоге нет coffee-colombia")
	}
	t.Logf("✓ каталог: %d позиций, у «Колумбия Уила» скидка 18 %% (экономия 200 руб.)", len(list))
}

func TestChat(t *testing.T) {
	ts, client := newTestServer(t)

	ask := func(message, quickID string) (string, string) {
		status, body := call(t, client, http.MethodPost, ts.URL+"/api/chat", map[string]any{"message": message, "quickId": quickID})
		if status != http.StatusOK {
			t.Fatalf("чат: код %d, ответ %v", status, body)
		}
		return str(body["text"]), str(get(body, "link", "to"))
	}

	text, to := ask("", "delivery")
	if !strings.Contains(text, "300 руб.") || to != "/delivery" {
		t.Errorf("быстрый ответ «Доставка»: %q (%s)", text, to)
	} else {
		t.Log("✓ быстрый ответ «Доставка» содержит цену курьера 300 руб. и ссылку на /delivery")
	}

	text, _ = ask("Можно вернуть товар?", "")
	if !strings.Contains(text, "14 дней") {
		t.Errorf("вопрос про возврат: %q", text)
	} else {
		t.Log("✓ вопрос «Можно вернуть товар?» → условия возврата (14 дней)")
	}

	text, _ = ask("Расскажите про бонусы и кэшбэк", "")
	if !strings.Contains(text, "Серебряный") {
		t.Errorf("вопрос про бонусы: %q", text)
	} else {
		t.Log("✓ вопрос про бонусы → описание программы лояльности")
	}

	text, _ = ask("qwerty zzz", "")
	if !strings.Contains(text, "Не нашёл ответ") {
		t.Errorf("непонятный вопрос: %q", text)
	} else {
		t.Log("✓ непонятный вопрос → запасной ответ")
	}

	text, _ = ask("Где мой заказ?", "")
	if !strings.Contains(text, "войдите") {
		t.Errorf("статус заказа гостю: %q", text)
	} else {
		t.Log("✓ статус заказа гостю → предложение войти")
	}

	register(t, client, ts.URL, "chat@example.com")
	call(t, client, http.MethodPost, ts.URL+"/api/orders", orderPayload(map[string]any{"id": "tea-sencha", "qty": 1}))
	text, _ = ask("Где мой заказ?", "")
	if !strings.Contains(text, "№1001") {
		t.Errorf("статус заказа покупателю: %q", text)
	} else {
		t.Log("✓ статус заказа вошедшему покупателю называет его заказ №1001")
	}
}

func TestStaticFilesAreLimited(t *testing.T) {
	ts, client := newTestServer(t)

	check := func(path string, want int) {
		resp, err := client.Get(ts.URL + path)
		if err != nil {
			t.Fatal(err)
		}
		defer resp.Body.Close()
		if resp.StatusCode != want {
			t.Errorf("GET %s: ожидали %d, получили %d", path, want, resp.StatusCode)
			return
		}
		t.Logf("✓ GET %s → %d", path, resp.StatusCode)
	}

	check("/", http.StatusOK)
	check("/index.html", http.StatusOK)
	check("/secret.txt", http.StatusNotFound) // файл есть в папке сайта, но не входит в разрешённые
	check("/data/store.json", http.StatusNotFound)
	check("/api/no-such-method", http.StatusNotFound)
}

// ---------- 7. Хранилище ----------

func TestStorePersistence(t *testing.T) {
	path := filepath.Join(t.TempDir(), "store.json")

	store, err := OpenStore(path)
	if err != nil {
		t.Fatal(err)
	}
	if err := store.AddUser(User{ID: "u1", Name: "Тест", Email: "t@example.com", Salt: "00", PasswordHash: "x"}); err != nil {
		t.Fatal(err)
	}
	if err := store.AddUser(User{ID: "u2", Name: "Тест 2", Email: "t@example.com"}); err != ErrEmailTaken {
		t.Fatalf("повторный e-mail: ожидали ErrEmailTaken, получили %v", err)
	}
	order, err := store.PlaceOrder("u1", NewOrder{Items: []OrderItem{{ID: "a", Title: "A", Price: 100, Qty: 2}}, Total: 200})
	if err != nil {
		t.Fatal(err)
	}
	if order.Number != 1001 || order.Points != 6 {
		t.Fatalf("заказ: ожидали №1001 и 6 бонусов, получили №%d и %d", order.Number, order.Points)
	}

	reopened, err := OpenStore(path)
	if err != nil {
		t.Fatal(err)
	}
	if len(reopened.Users) != 1 || len(reopened.Orders) != 1 || reopened.Users[0].TotalSpent != 200 || reopened.Users[0].Points != 6 {
		t.Fatalf("после перезапуска данные потерялись: %+v", reopened)
	}
	t.Log("✓ данные записываются в файл и читаются после перезапуска; повторный e-mail отклоняется")
}

func TestOrderNumbersAreUniqueUnderLoad(t *testing.T) {
	store, err := OpenStore("")
	if err != nil {
		t.Fatal(err)
	}

	const count = 50
	numbers := make(chan int, count)
	var wg sync.WaitGroup
	for i := 0; i < count; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			order, err := store.PlaceOrder("", NewOrder{Items: []OrderItem{{ID: "a", Title: "A", Price: 10, Qty: 1}}, Total: 10})
			if err == nil {
				numbers <- order.Number
			}
		}()
	}
	wg.Wait()
	close(numbers)

	seen := map[int]bool{}
	for number := range numbers {
		if seen[number] {
			t.Errorf("номер заказа %d выдан дважды", number)
		}
		seen[number] = true
	}
	if len(seen) != count {
		t.Errorf("ожидали %d разных номеров, получили %d", count, len(seen))
	}
	t.Logf("✓ %d одновременных заказов получили %d разных номеров", count, len(seen))
}
