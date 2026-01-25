import { ValidationRule, TransactionContext } from '../Rule';

export class MinimumValueRule implements ValidationRule {
    constructor(private minAmount: number) {}

    isValid(context: TransactionContext): boolean {
        return context.totalAmount >= this.minAmount;
    }

    getErrorMessage(): string {
        return `Minimalna wartość zamówienia dla tego kuponu to ${this.minAmount.toFixed(2)} PLN.`;
    }
}