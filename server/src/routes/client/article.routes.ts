import { Router } from "express";
import {
  getPublicArticleHandler,
  getTrendingArticlesHandler,
  listPublicArticlesHandler,
  recordArticleViewHandler,
} from "../../controllers/client/article.controller.js";

const router = Router();

router.get("/", listPublicArticlesHandler);
router.get("/trending", getTrendingArticlesHandler);
router.post("/:id/view", recordArticleViewHandler);
router.get("/:slug", getPublicArticleHandler);

export default router;
