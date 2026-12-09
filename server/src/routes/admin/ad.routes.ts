import { Router } from "express";
import {
  createAdHandler,
  deleteAdHandler,
  getAdminAdHandler,
  listAdminAdsHandler,
  pauseAdHandler,
  resumeAdHandler,
  updateAdHandler,
} from "../../controllers/admin/ad.controller.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";
import { createAdSchema, updateAdSchema } from "../../schemas/ad.schema.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.post("/", validateBody(createAdSchema), createAdHandler);
router.get("/", listAdminAdsHandler);
router.get("/:id", getAdminAdHandler);
router.patch("/:id", validateBody(updateAdSchema), updateAdHandler);
router.post("/:id/pause", pauseAdHandler);
router.post("/:id/resume", resumeAdHandler);
router.delete("/:id", deleteAdHandler);

export default router;
