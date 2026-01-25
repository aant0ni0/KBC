export interface CouponRow {
	id: number;
	code: string;
	discount_amount: string;
	discount_percent: string;
	description: string | null;
}

export interface RuleRow {
	id: number;
	coupon_id: number;
	type: "MinimumValueRule" | "RequiredItemRule" | "DateExpiryRule";
	value: string | null;
	item_id: string | null;
}
