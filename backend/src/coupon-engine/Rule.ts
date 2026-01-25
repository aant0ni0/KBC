// Kontekst transakcji - dane, które przesyła aplikacja mobilna
export interface TransactionContext {
    totalAmount: number;     // Suma koszyka
    itemIds: string[];       // Lista ID produktów w koszyku
    transactionDate: Date;   // Data transakcji
}

// Interfejs, który musi spełnić każda nowa reguła (np. sprawdzanie wieku, daty, kwoty)
export interface ValidationRule {
    isValid(context: TransactionContext): boolean;
    getErrorMessage(): string;
}