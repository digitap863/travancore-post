import { Router } from "express";
import {
  getAdminHomeSectionsHandler,
  updateAdminHomeSectionsHandler,
} from "../../controllers/admin/homeSection.controller.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/", getAdminHomeSectionsHandler);
router.put("/", updateAdminHomeSectionsHandler);

export default router;
