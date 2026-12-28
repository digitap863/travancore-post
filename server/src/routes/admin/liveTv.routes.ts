import { Router } from "express";
import {
  createAdminLiveTvHandler,
  deleteAdminLiveTvHandler,
  getAdminLiveTvHandler,
  updateAdminLiveTvHandler,
} from "../../controllers/admin/liveTv.controller.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/", getAdminLiveTvHandler);
router.post("/", createAdminLiveTvHandler);
router.patch("/:id", updateAdminLiveTvHandler);
router.delete("/:id", deleteAdminLiveTvHandler);

export default router;
