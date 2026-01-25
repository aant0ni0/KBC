import { DateExpiryRule } from "../DateExpiryRule";
import { TransactionContext } from "../../Rule";

describe("DateExpiryRule", () => {
    it("passes when transaction date is before expiration date", () => {
        const rule = new DateExpiryRule("2025-12-31");
        const context: TransactionContext = {
            totalAmount: 100,
            itemIds: [],
            transactionDate: new Date("2025-12-20"),
        };

        const result = rule.isValid(context);
        expect(result).toBe(true);
    });

    it("passes when transaction is on the same day as expiration", () => {
        const rule = new DateExpiryRule("2025-12-31");
        const context: TransactionContext = {
            totalAmount: 100,
            itemIds: [],
            transactionDate: new Date("2025-12-31T20:00:00"),
        };

        const result = rule.isValid(context);
        expect(result).toBe(true);
    });

    it("fails when transaction date is after expiration date", () => {
        const rule = new DateExpiryRule("2025-12-31");
        const context: TransactionContext = {
            totalAmount: 100,
            itemIds: [],
            transactionDate: new Date("2026-01-01T00:00:01"),
        };

        const result = rule.isValid(context);
        expect(result).toBe(false);
    });

    it("fails when date format is invalid", () => {
        const rule = new DateExpiryRule("invalid-date");
        const context: TransactionContext = {
            totalAmount: 100,
            itemIds: [],
            transactionDate: new Date(),
        };

        const result = rule.isValid(context);
        expect(result).toBe(false);
    });
});