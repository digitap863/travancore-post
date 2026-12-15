import { Router } from "express";
import {
  contactSpamPreCheck,
  getContactOptionsHandler,
  submitContactMessageHandler,
} from "../../controllers/client/contact.controller.js";
import { contactIpRateLimiter } from "../../middleware/rateLimit.js";

const router = Router();

router.get("/options", getContactOptionsHandler);
router.post(
  "/",
  contactSpamPreCheck,
  contactIpRateLimiter,
  submitContactMessageHandler,
);

export default router;
