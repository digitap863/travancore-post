import { Router } from "express";
import { getPublicCategoriesHandler } from "../controllers/category.controller.js";

const router = Router();

router.get("/", getPublicCategoriesHandler);

export default router;
