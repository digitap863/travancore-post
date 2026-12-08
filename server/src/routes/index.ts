import { Router, type Request, type Response } from "express";
import mongoose from "mongoose";
import adminUserRoutes from "./adminUser.routes.js";
import authRoutes from "./auth.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/admin/users", adminUserRoutes);

router.get("/health", (_req: Request, res: Response) => {
  const dbStates: Record<number, string> = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };

  res.status(200).json({
    success: true,
    data: {
      status: "ok",
      database: dbStates[mongoose.connection.readyState] ?? "unknown",
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
