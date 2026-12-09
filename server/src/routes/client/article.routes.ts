import { Router } from "express";
import {
  getPublicArticleHandler,
  listPublicArticlesHandler,
} from "../../controllers/client/article.controller.js";

const router = Router();

router.get("/", listPublicArticlesHandler);
router.get("/:slug", getPublicArticleHandler);

export default router;
