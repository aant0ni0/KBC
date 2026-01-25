import { ValidationRule, TransactionContext } from './Rule';

export interface ValidationResult {
    valid: boolean;
    message?: string;
}

export class CouponValidator {
    static validate(rules: ValidationRule[], context: TransactionContext): ValidationResult {
        for (const rule of rules) {
            const isRuleSatisfied = rule.isValid(context);
            
            if (!isRuleSatisfied) {
                return { 
                    valid: false, 
                    message: rule.getErrorMessage() 
                };
            }
        }

        return { valid: true };
    }
}