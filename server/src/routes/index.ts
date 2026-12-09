import { Router, type Request, type Response } from "express";
import mongoose from "mongoose";
import adminCategoryRoutes from "./adminCategory.routes.js";
import adminSubcategoryRoutes from "./adminSubcategory.routes.js";
import adminTagRoutes from "./adminTag.routes.js";
import adminUserRoutes from "./adminUser.routes.js";
import authRoutes from "./auth.routes.js";
import categoryRoutes from "./category.routes.js";
import tagRoutes from "./tag.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/categories", categoryRoutes);
router.use("/tags", tagRoutes);
router.use("/admin/categories", adminCategoryRoutes);
router.use("/admin/subcategories", adminSubcategoryRoutes);
router.use("/admin/tags", adminTagRoutes);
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
