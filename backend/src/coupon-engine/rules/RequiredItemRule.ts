import { ValidationRule, TransactionContext } from '../Rule';

export class RequiredItemRule implements ValidationRule {
    constructor(private requiredItemId: string, private itemNameForError: string) {}

    isValid(context: TransactionContext): boolean {
        return context.itemIds.includes(this.requiredItemId);
    }

    getErrorMessage(): string {
        return `Twój koszyk musi zawierać produkt: ${this.itemNameForError}, aby skorzystać z kuponu.`;
    }
}