import { Router } from "express";
import {
  deleteAdminSubscriberHandler,
  exportAdminSubscribersHandler,
  listAdminSubscribersHandler,
} from "../../controllers/admin/subscriber.controller.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/", listAdminSubscribersHandler);
router.get("/export", exportAdminSubscribersHandler);
router.delete("/:id", deleteAdminSubscriberHandler);

export default router;
