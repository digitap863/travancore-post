import { Router } from "express";
import {
  forgotPasswordHandler,
  forgotPasswordSchema,
  loginHandler,
  loginSchema,
  logoutHandler,
  meHandler,
  refreshHandler,
  resetPasswordHandler,
  resetPasswordSchema,
} from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { authRateLimiter } from "../middleware/rateLimit.js";
import { validateBody } from "../middleware/validate.js";

const router = Router();

router.post("/login", authRateLimiter, validateBody(loginSchema), loginHandler);
router.post("/refresh", authRateLimiter, refreshHandler);
router.post("/logout", logoutHandler);
router.get("/me", requireAuth, meHandler);
router.post(
  "/forgot-password",
  authRateLimiter,
  validateBody(forgotPasswordSchema),
  forgotPasswordHandler,
);
router.post(
  "/reset-password",
  authRateLimiter,
  validateBody(resetPasswordSchema),
  resetPasswordHandler,
);

export default router;
