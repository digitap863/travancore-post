import { Router } from "express";
import {
  createSubcategoryHandler,
  deleteSubcategoryHandler,
  getSubcategoryHandler,
  listSubcategoriesHandler,
  reorderSubcategoriesHandler,
  updateSubcategoryHandler,
} from "../../controllers/admin/subcategory.controller.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";
import {
  createSubcategorySchema,
  reorderSubcategoriesSchema,
  updateSubcategorySchema,
} from "../../schemas/subcategory.schema.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/", listSubcategoriesHandler);
router.post("/", validateBody(createSubcategorySchema), createSubcategoryHandler);
router.patch(
  "/reorder",
  validateBody(reorderSubcategoriesSchema),
  reorderSubcategoriesHandler,
);
router.get("/:id", getSubcategoryHandler);
router.patch(
  "/:id",
  validateBody(updateSubcategorySchema),
  updateSubcategoryHandler,
);
router.delete("/:id", deleteSubcategoryHandler);

export default router;
