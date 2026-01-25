import { ValidationRule } from '../coupon-engine/Rule';

export class Coupon {
    constructor(
        public code: string,
        public discountAmount: number, // Np. 10.00 (zł)
        public discountPercent: number, // Np. 0.20 (20%)
        public rules: ValidationRule[] // Zestaw reguł, które muszą być spełnione
    ) {}
}