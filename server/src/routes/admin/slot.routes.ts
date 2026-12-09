import { Router } from "express";
import {
  getSlotMapHandler,
  listSlotsHandler,
  updateSlotHandler,
} from "../../controllers/admin/slot.controller.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";
import { updateSlotSchema } from "../../schemas/ad.schema.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/", listSlotsHandler);
router.get("/map", getSlotMapHandler);
router.patch("/:id", validateBody(updateSlotSchema), updateSlotHandler);

export default router;
