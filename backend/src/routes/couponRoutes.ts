import express, { Request, Response, Router } from 'express';
import { Coupon } from '../models/Coupon';
import { CouponValidator } from '../domain/coupon-engine/CouponValidator';
import { CouponService } from '../domain/coupon-engine/CouponService';
import { pool } from '../infrastructure/database';
import { findCouponByCode, findRulesByCouponId } from "../infrastructure/repositories/couponRepository";

const router: Router = express.Router();

router.post("/validate", async (req: Request, res: Response) => {
    const { couponCode, cartTotal, cartItemIds } = req.body ?? {};

    if (!couponCode || typeof cartTotal !== "number" || !Array.isArray(cartItemIds)) {
        return res.status(400).json({ success: false, message: "Invalid input data" });
    }

    try {
        const couponRow = await findCouponByCode(pool, couponCode);
        if (!couponRow) {
            return res.status(404).json({ success: false, message: "Taki kupon nie istnieje." });
        }

        const ruleRows = await findRulesByCouponId(pool, couponRow.id);

        const rules = CouponService.mapRules(ruleRows);
        const coupon = new Coupon(
            couponRow.code,
            Number(couponRow.discount_amount),
            Number(couponRow.discount_percent),
            rules
        );

        const context = {
            totalAmount: cartTotal,
            itemIds: cartItemIds,
            transactionDate: new Date(),
        };

        const validationResult = CouponValidator.validate(coupon.rules, context);
        if (!validationResult.valid) {
            return res.status(400).json({ success: false, message: validationResult.message });
        }

        const discountValue = CouponService.calculateDiscount(coupon, cartTotal);
        const finalPrice = Math.max(0, cartTotal - discountValue);

        return res.json({
            success: true,
            message: "Kupon został zastosowany!",
            originalPrice: cartTotal,
            finalPrice,
            discountValue,
        });
    } catch (err) {
        console.error("Error:", err);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
});

export default router;