import { Router } from "express";
import { searchPublicArticlesHandler } from "../../controllers/client/article.controller.js";
import { searchRateLimiter } from "../../middleware/rateLimit.js";

const router = Router();

router.get("/", searchRateLimiter, searchPublicArticlesHandler);

export default router;
