import { Router } from "express";
import {
  bulkAdminContactMessagesHandler,
  deleteAdminContactMessageHandler,
  exportAdminContactMessagesHandler,
  getAdminContactMessageHandler,
  getAdminContactStatsHandler,
  listAdminContactMessagesHandler,
  retryAdminContactEmailHandler,
  updateAdminContactMessageHandler,
} from "../../controllers/admin/contact.controller.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";
import {
  bulkAdminContactMessagesSchema,
  updateAdminContactMessageSchema,
} from "../../schemas/contact.schema.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/", listAdminContactMessagesHandler);
router.get("/stats", getAdminContactStatsHandler);
router.get("/export", exportAdminContactMessagesHandler);
router.post(
  "/bulk",
  validateBody(bulkAdminContactMessagesSchema),
  bulkAdminContactMessagesHandler,
);
router.get("/:id", getAdminContactMessageHandler);
router.patch(
  "/:id",
  validateBody(updateAdminContactMessageSchema),
  updateAdminContactMessageHandler,
);
router.post("/:id/retry-email", retryAdminContactEmailHandler);
router.delete("/:id", deleteAdminContactMessageHandler);

export default router;
