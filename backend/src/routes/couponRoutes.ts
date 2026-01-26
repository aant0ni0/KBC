import { Router } from 'express';
import { validateCouponRequest } from '../middleware/validateCouponRequest';
import { CouponController } from '../controllers/CouponController';

const router = Router();

// Definicja trasy: Ścieżka -> Middleware -> Kontroler
router.post("/validate", validateCouponRequest, CouponController.validate);

export default router;