import { Router } from "express";
import {
  deleteTagHandler,
  listAdminTagsHandler,
  quickCreateTagHandler,
  updateTagHandler,
} from "../../controllers/admin/tag.controller.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { tagCreateRateLimiter } from "../../middleware/rateLimit.js";
import { validateBody } from "../../middleware/validate.js";
import { createTagSchema, updateTagSchema } from "../../schemas/tag.schema.js";

const router = Router();

router.use(requireAuth);

router.get("/", requireRole("admin", "editor"), listAdminTagsHandler);
router.post(
  "/",
  requireRole("admin", "editor"),
  tagCreateRateLimiter,
  validateBody(createTagSchema),
  quickCreateTagHandler,
);
router.patch(
  "/:id",
  requireRole("admin"),
  validateBody(updateTagSchema),
  updateTagHandler,
);
router.delete("/:id", requireRole("admin"), deleteTagHandler);

export default router;
