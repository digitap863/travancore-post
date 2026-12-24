import { Router } from "express";
import {
  deleteAdminLiveTvHandler,
  getAdminLiveTvHandler,
  upsertAdminLiveTvHandler,
} from "../../controllers/admin/liveTv.controller.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/", getAdminLiveTvHandler);
router.put("/", upsertAdminLiveTvHandler);
router.delete("/", deleteAdminLiveTvHandler);

export default router;
