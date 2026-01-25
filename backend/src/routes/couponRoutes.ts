import express, { Request, Response, Router } from 'express';

import { Coupon } from '../models/Coupon';
import { MinimumValueRule } from '../domain/coupon-engine/rules/MinimumValueRule';
import { RequiredItemRule } from '../domain/coupon-engine/rules/RequiredItemRule';
import { CouponValidator } from '../domain/coupon-engine/CouponValidator';
import { TransactionContext, ValidationRule } from '../domain/coupon-engine/Rule';
import { Pool } from 'pg';
import {
    findCouponByCode,
    findRulesByCouponId,
} from "../infrastructure/repositories/couponRepository";
import { RuleRow } from "../infrastructure/repositories/types";
import { DateExpiryRule } from '../domain/coupon-engine/rules/DateExpiryRule';

const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.POSTGRES_DB,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
});

const router: Router = express.Router();

router.post("/validate", async (req: Request, res: Response) => {
    const { couponCode, cartTotal, cartItemIds } = req.body ?? {};

    if (typeof couponCode !== "string" || couponCode.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: "couponCode must be a non-empty string",
        });
    }

    if (typeof cartTotal !== "number" || Number.isNaN(cartTotal) || cartTotal < 0) {
        return res.status(400).json({
            success: false,
            message: "cartTotal must be a non-negative number",
        });
    }

    if (!Array.isArray(cartItemIds) || !cartItemIds.every((x) => typeof x === "string")) {
        return res.status(400).json({
            success: false,
            message: "cartItemIds must be an array of strings",
        });
    }

    try {
        const couponRow = await findCouponByCode(pool, couponCode);
        if (!couponRow) {
            return res.status(404).json({
                success: false,
                message: "Taki kupon nie istnieje.",
            });
        }

        const ruleRows = await findRulesByCouponId(pool, couponRow.id);

        const rules = ruleRows
            .map((rule: RuleRow) => {
                switch (rule.type) {
                    case "MinimumValueRule":
                        return new MinimumValueRule(Number(rule.value));
                    case "RequiredItemRule":
                        return new RequiredItemRule(
                            rule.item_id ?? "",
                            rule.value ?? ""
                        );
                    case "DateExpiryRule":
                        return rule.value ? new DateExpiryRule(rule.value) : null;
                    default:
                        return null;
                }
            })
            .filter(
                (r): r is MinimumValueRule | RequiredItemRule | DateExpiryRule => r !== null
            );

        const coupon = new Coupon(
            couponRow.code,
            Number(couponRow.discount_amount),
            Number(couponRow.discount_percent),
            rules
        );

        const context: TransactionContext = {
            totalAmount: cartTotal,
            itemIds: cartItemIds,
            transactionDate: new Date(),
        };

        const validationResult = CouponValidator.validate(coupon.rules, context);
        if (!validationResult.valid) {
            return res.status(400).json({
                success: false,
                message: validationResult.message,
            });
        }

        let discountValue = 0;

        if (coupon.discountPercent > 0) {
            discountValue = context.totalAmount * coupon.discountPercent;
        } else {
            discountValue = coupon.discountAmount;
        }

        const finalPrice = Math.max(0, context.totalAmount - discountValue);

        return res.json({
            success: true,
            message: "Kupon został zastosowany!",
            originalPrice: context.totalAmount,
            finalPrice,
            discountValue,
        });
    } catch (err) {
        console.error("Coupon validation error:", err);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
});

export default router;
