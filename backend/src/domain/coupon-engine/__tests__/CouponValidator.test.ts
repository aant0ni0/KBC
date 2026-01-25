import { CouponValidator } from "../CouponValidator";
import { MinimumValueRule } from "../rules/MinimumValueRule";
import { TransactionContext } from "../Rule";

describe("CouponValidator", () => {
	it("returns valid when all rules pass", () => {
		const rules = [new MinimumValueRule(100)];
		const context: TransactionContext = {
			totalAmount: 150,
			itemIds: [],
			transactionDate: new Date(),
		};

		const result = CouponValidator.validate(rules, context);

		expect(result.valid).toBe(true);
	});

	it("returns invalid when any rule fails", () => {
		const rules = [new MinimumValueRule(100)];
		const context: TransactionContext = {
			totalAmount: 50,
			itemIds: [],
			transactionDate: new Date(),
		};

		const result = CouponValidator.validate(rules, context);

		expect(result.valid).toBe(false);
		expect(result.message).toBeDefined();
	});
});
