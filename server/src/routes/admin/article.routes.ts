import { Router } from "express";
import {
  archiveArticleHandler,
  createArticleHandler,
  deleteArticleHandler,
  getAdminArticleHandler,
  getArticleStatsHandler,
  listAdminArticlesHandler,
  publishArticleHandler,
  restoreArticleHandler,
  scheduleArticleHandler,
  suggestArticleKeywordsHandler,
  updateArticleHandler,
} from "../../controllers/admin/article.controller.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { keywordSuggestRateLimiter } from "../../middleware/rateLimit.js";
import { validateBody } from "../../middleware/validate.js";
import {
  createArticleSchema,
  scheduleArticleSchema,
  updateArticleSchema,
} from "../../schemas/article.schema.js";

const router = Router();

router.use(requireAuth, requireRole("admin", "editor"));

router.post(
  "/",
  validateBody(createArticleSchema, { keywordErrorStatus: 422 }),
  createArticleHandler,
);
router.get("/", listAdminArticlesHandler);
router.get("/stats", getArticleStatsHandler);
router.get(
  "/keywords/suggest",
  keywordSuggestRateLimiter,
  suggestArticleKeywordsHandler,
);
router.get("/:id", getAdminArticleHandler);
router.patch(
  "/:id",
  validateBody(updateArticleSchema, { keywordErrorStatus: 422 }),
  updateArticleHandler,
);
router.delete("/:id", deleteArticleHandler);

// Publishing workflow
router.post(
  "/:id/schedule",
  requireRole("admin"),
  validateBody(scheduleArticleSchema),
  scheduleArticleHandler,
);
router.post("/:id/publish", publishArticleHandler);
router.post("/:id/archive", requireRole("admin"), archiveArticleHandler);
router.post("/:id/restore", requireRole("admin"), restoreArticleHandler);

export default router;
