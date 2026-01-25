import express, { Request, Response, Router } from 'express';

import { Coupon } from '../models/Coupon';
import { MinimumValueRule } from '../coupon-engine/rules/MinimumValueRule';
import { RequiredItemRule } from '../coupon-engine/rules/RequiredItemRule';
import { CouponValidator } from '../coupon-engine/CouponValidator';
import { TransactionContext, ValidationRule } from '../coupon-engine/Rule';
import { Pool } from 'pg';

const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.POSTGRES_DB,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
});

const router: Router = express.Router();



// --- ENDPOINT ---

router.post('/validate', async (req: Request, res: Response) => {
    const { couponCode, cartTotal, cartItemIds } = req.body;
    console.log(`Otrzymano próbę użycia kuponu: ${couponCode}`);

    try {
        // 1. Pobierz kupon z bazy
        const couponResult = await pool.query(
            'SELECT * FROM coupons WHERE code = $1',
            [couponCode]
        );
        console.log(`${couponResult}`);
        if (couponResult.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Taki kupon nie istnieje.'
            });
        }
        const couponRow = couponResult.rows[0];
        console.debug('couponRow:', couponRow);

        // 2. Pobierz reguły dla kuponu
        const rulesResult = await pool.query(
            'SELECT * FROM rules WHERE coupon_id = $1',
            [couponRow.id]
        );
        console.debug('rules rows from db:', rulesResult.rows);
        const rules = rulesResult.rows.map(rule => {
            switch (rule.type) {
                case 'MinimumValueRule':
                    return new MinimumValueRule(Number(rule.value));
                case 'RequiredItemRule':
                    return new RequiredItemRule(rule.item_id, rule.value);
                default:
                    return null;
            }
        }).filter((r): r is MinimumValueRule | RequiredItemRule => r !== null);

        // 3. Zbuduj obiekt Coupon
        const coupon = new Coupon(
            couponRow.code,
            Number(couponRow.discount_amount),
            Number(couponRow.discount_percent),
            rules
        );

        // 4. Zbuduj kontekst walidacji
        const context: TransactionContext = {
            totalAmount: Number(cartTotal),
            itemIds: cartItemIds || [],
            transactionDate: new Date()
        };

        // 5. Walidacja reguł
        const validationResult = CouponValidator.validate(coupon.rules, context);
        if (!validationResult.valid) {
            return res.status(400).json({
                success: false,
                message: validationResult.message
            });
        }

        // 6. Oblicz nową cenę
        let finalPrice = context.totalAmount;
        let discountValue = 0;
        if (coupon.discountPercent > 0) {
            discountValue = context.totalAmount * coupon.discountPercent;
            finalPrice -= discountValue;
        } else {
            discountValue = coupon.discountAmount;
            finalPrice -= coupon.discountAmount;
        }
        if (finalPrice < 0) finalPrice = 0;

        // 7. Zwróć sukces
        return res.json({
            success: true,
            message: 'Kupon został zastosowany!',
            originalPrice: context.totalAmount,
            finalPrice: finalPrice,
            discountValue: discountValue
        });
    } catch (err: any) {
        console.error('Błąd walidacji kuponu:', err?.stack || err);
        const safeMessage = 'Błąd serwera podczas walidacji kuponu.';
        
        return res.status(500).json({ success: false, message: safeMessage, error: String(err) });

        // return res.status(500).json({ success: false, message: safeMessage });
    }
});

export default router;