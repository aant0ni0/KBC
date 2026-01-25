import { ValidationRule } from "../domain/coupon-engine/Rule";

export class Coupon {
    constructor(
        public code: string,
        public discountAmount: number,
        public discountPercent: number,
        public rules: ValidationRule[]
    ) {}
}