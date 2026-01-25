import express from "express";
import cors from "cors";
import couponRoutes from './routes/couponRoutes';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  
  app.get("/", (_req, res) => {
    res.json({ status: "ok", service: "kbc-backend" });
  });
  app.use('/api/coupons', couponRoutes);
  return app;
}
