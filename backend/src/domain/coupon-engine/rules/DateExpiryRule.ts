import { ValidationRule, TransactionContext } from '../Rule';

export class DateExpiryRule implements ValidationRule {
    private readonly expirationDate: Date;

    constructor(expirationDateString: string) {
        this.expirationDate = new Date(expirationDateString);

        if (isNaN(this.expirationDate.getTime())) {
            console.error(`Invalid date format for DateExpiryRule: ${expirationDateString}`);
            this.expirationDate = new Date(0); 
        } else {
            this.expirationDate.setHours(23, 59, 59, 999);
        }
    }

    isValid(context: TransactionContext): boolean {
        return context.transactionDate.getTime() <= this.expirationDate.getTime();
    }

    getErrorMessage(): string {
        return `Ten kupon wygasł w dniu ${this.expirationDate.toLocaleDateString('pl-PL')}.`;
    }
}