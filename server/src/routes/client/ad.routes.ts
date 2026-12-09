import { Router } from "express";
import { getPublicPageAdsHandler } from "../../controllers/client/ad.controller.js";
import { adsRateLimiter } from "../../middleware/rateLimit.js";

const router = Router();

router.get("/page", adsRateLimiter, getPublicPageAdsHandler);

export default router;
