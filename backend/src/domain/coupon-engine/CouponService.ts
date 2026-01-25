import { Coupon } from '../../models/Coupon';
import { MinimumValueRule } from './rules/MinimumValueRule';
import { RequiredItemRule } from './rules/RequiredItemRule';
import { DateExpiryRule } from './rules/DateExpiryRule';
import { CouponValidator } from './CouponValidator';
import { TransactionContext } from './Rule';
import { RuleRow } from "../../infrastructure/repositories/types";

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
        if (coupon.discountPercent > 0) {
            return totalAmount * coupon.discountPercent;
        }
        return coupon.discountAmount;
    }
}