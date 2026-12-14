import { Router } from "express";
import {
  createEventHandler,
  deleteEventHandler,
  getAdminEventHandler,
  listAdminEventsHandler,
  publishEventHandler,
  unpublishEventHandler,
  updateEventHandler,
} from "../../controllers/admin/event.controller.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";
import {
  createEventSchema,
  updateEventSchema,
} from "../../schemas/event.schema.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.post("/", validateBody(createEventSchema), createEventHandler);
router.get("/", listAdminEventsHandler);
router.get("/:id", getAdminEventHandler);
router.patch("/:id", validateBody(updateEventSchema), updateEventHandler);
router.post("/:id/publish", publishEventHandler);
router.post("/:id/unpublish", unpublishEventHandler);
router.delete("/:id", deleteEventHandler);

export default router;
