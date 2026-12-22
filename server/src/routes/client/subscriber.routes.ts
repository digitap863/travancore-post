import { Router } from "express";
import { createSubscriberHandler } from "../../controllers/client/subscriber.controller.js";
import { subscriberIpRateLimiter } from "../../middleware/rateLimit.js";

const router = Router();

router.post("/", subscriberIpRateLimiter, createSubscriberHandler);

export default router;
