import { Router } from "express";
import { getPublicCategoriesHandler } from "../../controllers/client/category.controller.js";

const router = Router();

router.get("/", getPublicCategoriesHandler);

export default router;
