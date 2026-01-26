import { Request, Response } from 'express';
import { CouponService } from '../domain/coupon-engine/CouponService';

export class CouponController {
    static async validate(req: Request, res: Response) {
        const { couponCode, cartTotal, cartItemIds } = req.body;

        try {
            const result = await CouponService.processCoupon(couponCode, cartTotal, cartItemIds);

            return res.json({
                success: true,
                message: "Kupon został zastosowany!",
                ...result
            });

        } catch (err: any) {
            console.error("Coupon processing error:", err.message);

            if (err.message === "COUPON_NOT_FOUND") {
                return res.status(404).json({ success: false, message: "Taki kupon nie istnieje." });
            }

            if (err.message.startsWith("VALIDATION_ERROR:")) {
                return res.status(400).json({ success: false, message: err.message.replace("VALIDATION_ERROR: ", "") });
            }

            return res.status(500).json({ success: false, message: "Internal server error" });
        }
    }
}