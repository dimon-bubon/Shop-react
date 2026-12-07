package main

import "errors"

// Tier — уровень программы лояльности.
type Tier struct {
	Name            string
	MinSpent        int // с какой суммы покупок (руб.) начинается уровень, включительно
	CashbackPercent int // сколько процентов от суммы заказа возвращается бонусами
}

// Уровни по возрастанию. Уровень зависит от того, сколько покупатель потратил за всё время.
var tiers = []Tier{
	{Name: "Базовый", MinSpent: 0, CashbackPercent: 3},
	{Name: "Серебряный", MinSpent: 10000, CashbackPercent: 5},
	{Name: "Золотой", MinSpent: 30000, CashbackPercent: 7},
}

// LoyaltyResult — итог расчёта программы лояльности для одного заказа.
type LoyaltyResult struct {
	Tier            string // уровень на момент заказа — по нему начисляются бонусы
	CashbackPercent int    // процент бонусов этого уровня
	Points          int    // бонусы за заказ (1 бонус = 1 руб.), дробная часть отбрасывается
	TotalAfter      int    // сколько потрачено всего с учётом этого заказа
	NewTier         string // уровень после заказа
	NextTier        string // следующий уровень; пусто, если уровень уже максимальный
	ToNextTier      int    // сколько ещё потратить до следующего уровня; 0, если он максимальный
}

// tierFor возвращает уровень для суммы покупок за всё время.
func tierFor(totalSpent int) Tier {
	current := tiers[0]
	for _, tier := range tiers {
		if totalSpent >= tier.MinSpent {
			current = tier
		}
	}
	return current
}

// CalcLoyalty считает бонусы за заказ и показывает, как заказ меняет уровень покупателя.
//
//    totalSpent  — сколько покупатель потратил раньше, до этого заказа (руб.)
//    orderAmount — сумма текущего заказа (руб.)
//
// Бонусы начисляются по уровню, который был ДО заказа: заказ, который переводит покупателя
// на новый уровень, ещё считается по старому проценту, а новый уровень действует со следующего.
func CalcLoyalty(totalSpent, orderAmount int) (LoyaltyResult, error) {
	if totalSpent < 0 || orderAmount < 0 {
		return LoyaltyResult{}, errors.New("суммы не могут быть отрицательными")
	}

	current := tierFor(totalSpent)
	totalAfter := totalSpent + orderAmount

	result := LoyaltyResult{
		Tier:            current.Name,
		CashbackPercent: current.CashbackPercent,
		Points:          orderAmount * current.CashbackPercent / 100,
		TotalAfter:      totalAfter,
		NewTier:         tierFor(totalAfter).Name,
	}

	// Ищем первый уровень, до которого ещё не дотянули
	for _, tier := range tiers {
		if tier.MinSpent > totalAfter {
			result.NextTier = tier.Name
			result.ToNextTier = tier.MinSpent - totalAfter
			break
		}
	}

	return result, nil
}
