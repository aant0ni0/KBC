import { MinimumValueRule } from "../MinimumValueRule";
import { TransactionContext } from "../../Rule";

describe("MinimumValueRule", () => {
	it("passes when cart total meets minimum value", () => {
		const rule = new MinimumValueRule(100);
		const context: TransactionContext = {
			totalAmount: 120,
			itemIds: [],
			transactionDate: new Date(),
		};

		const result = rule.isValid(context);
		expect(result).toBe(true);
	});

	it("fails when cart total is below minimum value", () => {
		const rule = new MinimumValueRule(100);
		const context: TransactionContext = {
			totalAmount: 50,
			itemIds: [],
			transactionDate: new Date(),
		};

		const result = rule.isValid(context);
		expect(result).toBe(false);

	});
});
