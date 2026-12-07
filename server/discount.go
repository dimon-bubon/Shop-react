package main

import "errors"

// Discount — результат расчёта скидки.
type Discount struct {
	Percent int // скидка в процентах, округлённая до целого
	Savings int // сколько рублей экономит покупатель
}

// CalcDiscount считает скидку по текущей и старой цене товара (в рублях).
//
// Скидка есть, только если старая цена больше текущей. Если старой цены нет (0)
// или она не выше текущей, возвращается нулевая скидка без ошибки.
//
// Пример: цена 890, старая цена 1090 → экономия 200 руб., скидка 18 %.
func CalcDiscount(price, oldPrice int) (Discount, error) {
	if price < 0 || oldPrice < 0 {
		return Discount{}, errors.New("цена не может быть отрицательной")
	}
	if oldPrice <= price {
		return Discount{}, nil
	}

	savings := oldPrice - price

	// Процент, округлённый до ближайшего целого, считаем на целых числах — без ошибок float:
	// floor(savings*100/oldPrice + 0.5) = (savings*200 + oldPrice) / (2*oldPrice)
	percent := (savings*200 + oldPrice) / (2 * oldPrice)

	return Discount{Percent: percent, Savings: savings}, nil
}
