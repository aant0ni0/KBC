import { Coupon } from '../../models/Coupon';
import { MinimumValueRule } from './rules/MinimumValueRule';
import { RequiredItemRule } from './rules/RequiredItemRule';
import { DateExpiryRule } from './rules/DateExpiryRule';
import { RuleRow } from "../../infrastructure/repositories/types";
import { findCouponByCode, findRulesByCouponId } from "../../infrastructure/repositories/couponRepository";
import { pool } from "../../infrastructure/database";
import { CouponValidator } from './CouponValidator';

export class CouponService {
    static mapRules(ruleRows: RuleRow[]) {
        return ruleRows
            .map((rule) => {
                switch (rule.type) {
                    case "MinimumValueRule":
                        return new MinimumValueRule(Number(rule.value));
                    case "RequiredItemRule":
                        return new RequiredItemRule(rule.item_id ?? "", rule.value ?? "");
                    case "DateExpiryRule":
                        return rule.value ? new DateExpiryRule(rule.value) : null;
                    default:
                        return null;
                }
            })
            .filter((r): r is MinimumValueRule | RequiredItemRule | DateExpiryRule => r !== null);
    }

    static calculateDiscount(coupon: Coupon, totalAmount: number): number {
        return coupon.discountPercent > 0 
            ? totalAmount * coupon.discountPercent 
            : coupon.discountAmount;
    }

    static async processCoupon(code: string, total: number, itemIds: string[]) {
        const couponRow = await findCouponByCode(pool, code);
        if (!couponRow) {
            throw new Error("COUPON_NOT_FOUND");
        }

        const ruleRows = await findRulesByCouponId(pool, couponRow.id);
        const rules = this.mapRules(ruleRows);

        const coupon = new Coupon(
            couponRow.code,
            Number(couponRow.discount_amount),
            Number(couponRow.discount_percent),
            rules
        );

        const validationResult = CouponValidator.validate(coupon.rules, {
            totalAmount: total,
            itemIds: itemIds,
            transactionDate: new Date(),
        });

        if (!validationResult.valid) {
            throw new Error(`VALIDATION_ERROR: ${validationResult.message}`);
        }

        const discountValue = this.calculateDiscount(coupon, total);
        const finalPrice = Math.max(0, total - discountValue);

        return {
            originalPrice: total,
            finalPrice,
            discountValue
        };
    }
}