import { Router } from "express";
import {
  createCategoryHandler,
  deleteCategoryHandler,
  getAdminCategoryHandler,
  listAdminCategoriesHandler,
  reorderCategoriesHandler,
  updateCategoryHandler,
} from "../../controllers/admin/category.controller.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";
import {
  createCategorySchema,
  reorderCategoriesSchema,
  updateCategorySchema,
} from "../../schemas/category.schema.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/", listAdminCategoriesHandler);
router.post("/", validateBody(createCategorySchema), createCategoryHandler);
router.patch(
  "/reorder",
  validateBody(reorderCategoriesSchema),
  reorderCategoriesHandler,
);
router.get("/:id", getAdminCategoryHandler);
router.patch("/:id", validateBody(updateCategorySchema), updateCategoryHandler);
router.delete("/:id", deleteCategoryHandler);

export default router;
