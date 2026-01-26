import { Request, Response, NextFunction } from 'express';

export const validateCouponRequest = (req: Request, res: Response, next: NextFunction) => {
    const { couponCode, cartTotal, cartItemIds } = req.body ?? {};

    if (!couponCode || typeof couponCode !== 'string' || !couponCode.trim()) {
        return res.status(400).json({ success: false, message: "Invalid or missing couponCode" });
    }

    if (typeof cartTotal !== "number" || cartTotal < 0) {
        return res.status(400).json({ success: false, message: "Invalid or missing cartTotal" });
    }

    if (!Array.isArray(cartItemIds)) {
        return res.status(400).json({ success: false, message: "cartItemIds must be an array" });
    }

    next();
};