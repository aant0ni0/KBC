import express, { Request, Response, Router } from 'express';
import { Coupon } from '../models/Coupon';
import { MinimumValueRule } from '../coupon-engine/rules/MinimumValueRule';
import { RequiredItemRule } from '../coupon-engine/rules/RequiredItemRule';
import { CouponValidator } from '../coupon-engine/CouponValidator';
import { TransactionContext } from '../coupon-engine/Rule';

const router: Router = express.Router();

// --- SYMULACJA BAZY DANYCH ---
// W prawdziwej aplikacji te dane pobrałbyś z bazy (np. PostgreSQL/Mongo)
// i mapował na obiekty reguł.
const availableCoupons: Record<string, Coupon> = {
    'LATO2026': new Coupon(
        'LATO2026',
        0,    // brak zniżki kwotowej
        0.15, // 15% zniżki
        [
            new MinimumValueRule(100), // Wymaga min. 100 zł
        ]
    ),
    'BURGER_PROMO': new Coupon(
        'BURGER_PROMO',
        20,   // 20 zł zniżki
        0,
        [
            new MinimumValueRule(50),
            new RequiredItemRule('item-burger-xxl', 'Burger XXL') // Wymaga konkretnego produktu
        ]
    )
};

// --- ENDPOINT ---
router.post('/validate', (req: Request, res: Response) => {
    // 1. Odbierz dane z body (z aplikacji mobilnej)
    const { couponCode, cartTotal, cartItemIds } = req.body;

    console.log(`Otrzymano próbę użycia kuponu: ${couponCode}`);

    // 2. Znajdź kupon
    const coupon = availableCoupons[couponCode];

    if (!coupon) {
        return res.status(404).json({ 
            success: false, 
            message: 'Taki kupon nie istnieje.' 
        });
    }

    // 3. Zbuduj kontekst walidacji
    const context: TransactionContext = {
        totalAmount: Number(cartTotal),
        itemIds: cartItemIds || [],
        transactionDate: new Date()
    };

    // 4. Uruchom silnik walidacji (Rule Engine)
    const validationResult = CouponValidator.validate(coupon.rules, context);

    if (!validationResult.valid) {
        // Kupon istnieje, ale warunki nie są spełnione
        return res.status(400).json({ 
            success: false, 
            message: validationResult.message 
        });
    }

    // 5. Oblicz nową cenę (prosta logika biznesowa)
    let finalPrice = context.totalAmount;
    let discountValue = 0;

    if (coupon.discountPercent > 0) {
        discountValue = context.totalAmount * coupon.discountPercent;
        finalPrice -= discountValue;
    } else {
        discountValue = coupon.discountAmount;
        finalPrice -= coupon.discountAmount;
    }

    // Zabezpieczenie przed ceną ujemną
    if (finalPrice < 0) finalPrice = 0;

    // 6. Zwróć sukces
    return res.json({
        success: true,
        message: 'Kupon został zastosowany!',
        originalPrice: context.totalAmount,
        finalPrice: finalPrice,
        discountValue: discountValue
    });
});

export default router;