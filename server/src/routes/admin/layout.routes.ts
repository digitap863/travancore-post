import { Router } from "express";
import { listLayoutsHandler } from "../../controllers/admin/slot.controller.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/", listLayoutsHandler);

export default router;
