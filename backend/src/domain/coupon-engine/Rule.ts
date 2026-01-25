export interface TransactionContext {
    totalAmount: number;
    itemIds: string[];
    transactionDate: Date;
}

export interface ValidationRule {
    isValid(context: TransactionContext): boolean;
    getErrorMessage(): string;
}