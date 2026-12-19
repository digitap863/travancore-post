import { Router } from "express";
import { getDashboardStatsHandler } from "../../controllers/admin/dashboard.controller.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";

const router = Router();

router.use(requireAuth, requireRole("admin", "editor"));

router.get("/stats", getDashboardStatsHandler);

export default router;
