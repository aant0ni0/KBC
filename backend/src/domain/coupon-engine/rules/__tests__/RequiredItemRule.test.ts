import { RequiredItemRule } from "../RequiredItemRule";
import { TransactionContext } from "../../Rule";

describe("RequiredItemRule", () => {
	it("passes when required item is present", () => {
		const rule = new RequiredItemRule("burger", "Burger required");
		const context: TransactionContext = {
			totalAmount: 100,
			itemIds: ["burger", "fries"],
			transactionDate: new Date(),
		};

		const result = rule.isValid(context);
		expect(result).toBe(true);
	});

	it("fails when required item is missing", () => {
		const rule = new RequiredItemRule("burger", "Burger required");
		const context: TransactionContext = {
			totalAmount: 100,
			itemIds: ["fries"],
			transactionDate: new Date(),
		};

		const result = rule.isValid(context);
		expect(result).toBe(false);
	});
});
