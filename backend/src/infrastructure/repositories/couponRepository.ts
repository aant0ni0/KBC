import { Pool } from "pg";
import { CouponRow, RuleRow } from "./types";

export async function findCouponByCode(
	pool: Pool,
	code: string
): Promise<CouponRow | null> {
	const result = await pool.query<CouponRow>(
		`SELECT id, code, discount_amount, discount_percent, description
     FROM coupons
     WHERE code = $1`,
		[code]
	);

	return result.rows[0] ?? null;
}

export async function findRulesByCouponId(
	pool: Pool,
	couponId: number
): Promise<RuleRow[]> {
	const result = await pool.query<RuleRow>(
		`SELECT id, coupon_id, type, value, item_id
     FROM rules
     WHERE coupon_id = $1`,
		[couponId]
	);

	return result.rows;
}
