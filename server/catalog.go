package main

import (
	_ "embed"
	"encoding/json"
)

// Каталог и данные магазина встроены в программу из JSON-файлов. Их создаёт команда
// `npm run export-data` из src/data/products.js и src/data/site.js, поэтому цены на сайте и на сервере
// всегда совпадают, а сервер никогда не берёт цену из запроса браузера.

//go:embed data/products.json
var productsJSON []byte

//go:embed data/site.json
var siteJSON []byte

// Product — товар или услуга из каталога.
type Product struct {
	ID       string `json:"id"`
	Title    string `json:"title"`
	Category string `json:"category"`
	Price    int    `json:"price"`
	OldPrice int    `json:"oldPrice"` // 0 — старой цены нет
	Kind     string `json:"kind"`     // "product" или "service"
	InStock  bool   `json:"inStock"`
	LeadTime string `json:"leadTime"`
}

// ProductView — товар для ответа API: плюс рассчитанная скидка.
type ProductView struct {
	Product
	DiscountPercent int `json:"discountPercent"`
	Savings         int `json:"savings"`
}

// Site — данные магазина, которые попадают в ответы чата.
type Site struct {
	Name             string `json:"name"`
	Phone            string `json:"phone"`
	Email            string `json:"email"`
	Address          string `json:"address"`
	Hours            string `json:"hours"`
	CourierPrice     int    `json:"courierPrice"`
	FreeDeliveryFrom int    `json:"freeDeliveryFrom"`
	PickupPointPrice int    `json:"pickupPointPrice"`
}

// Catalog — каталог в памяти с быстрым поиском по id.
type Catalog struct {
	List []Product
	byID map[string]Product
}

func LoadCatalog() (*Catalog, error) {
	var list []Product
	if err := json.Unmarshal(productsJSON, &list); err != nil {
		return nil, err
	}
	byID := make(map[string]Product, len(list))
	for _, product := range list {
		byID[product.ID] = product
	}
	return &Catalog{List: list, byID: byID}, nil
}

func (c *Catalog) Get(id string) (Product, bool) {
	product, ok := c.byID[id]
	return product, ok
}

func LoadSite() (Site, error) {
	var site Site
	err := json.Unmarshal(siteJSON, &site)
	return site, err
}
