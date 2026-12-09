import { Router } from "express";
import {
  archiveArticleHandler,
  createArticleHandler,
  deleteArticleHandler,
  getAdminArticleHandler,
  getArticleStatsHandler,
  getArticleTranslationsHandler,
  listAdminArticlesHandler,
  publishArticleHandler,
  rejectArticleHandler,
  restoreArticleHandler,
  scheduleArticleHandler,
  submitArticleHandler,
  unscheduleArticleHandler,
  updateArticleHandler,
} from "../../controllers/admin/article.controller.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";
import {
  createArticleSchema,
  rejectArticleSchema,
  scheduleArticleSchema,
  updateArticleSchema,
} from "../../schemas/article.schema.js";

const router = Router();

router.use(requireAuth, requireRole("admin", "editor"));

router.post("/", validateBody(createArticleSchema), createArticleHandler);
router.get("/", listAdminArticlesHandler);
router.get("/stats", getArticleStatsHandler);
router.get("/:id/translations", getArticleTranslationsHandler);
router.get("/:id", getAdminArticleHandler);
router.patch("/:id", validateBody(updateArticleSchema), updateArticleHandler);
router.delete("/:id", deleteArticleHandler);

// Publishing workflow
router.post("/:id/submit", submitArticleHandler);
router.post(
  "/:id/reject",
  requireRole("admin"),
  validateBody(rejectArticleSchema),
  rejectArticleHandler,
);
router.post(
  "/:id/schedule",
  requireRole("admin"),
  validateBody(scheduleArticleSchema),
  scheduleArticleHandler,
);
router.post("/:id/publish", requireRole("admin"), publishArticleHandler);
router.post("/:id/unschedule", requireRole("admin"), unscheduleArticleHandler);
router.post("/:id/archive", requireRole("admin"), archiveArticleHandler);
router.post("/:id/restore", requireRole("admin"), restoreArticleHandler);

export default router;
