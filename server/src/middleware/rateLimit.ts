import rateLimit from "express-rate-limit";

/**
 * Rate limiter for authentication endpoints (login, refresh).
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many authentication attempts. Please try again later.",
    },
  },
});

/**
 * Light rate limiter for quick-creating tags.
 */
export const tagCreateRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many tag creation requests. Please slow down.",
    },
  },
});

/**
 * Light rate limiter for public ad serving.
 */
export const adsRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many ad requests. Please try again shortly.",
    },
  },
});

/**
 * Light rate limiter for public article search.
 */
export const searchRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many search requests. Please try again shortly.",
    },
  },
});

/**
 * Light rate limiter for admin keyword type-ahead suggestions.
 */
export const keywordSuggestRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many keyword suggestion requests. Please slow down.",
    },
  },
});

/**
 * Rate limiter for public contact form submissions (5 per IP per hour).
 */
export const contactIpRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message:
        "You have submitted too many contact messages. Please try again in an hour.",
    },
  },
});

/**
 * Rate limiter for public newsletter/subscriber signups (10 per IP per hour).
 */
export const subscriberIpRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many subscription attempts. Please try again later.",
    },
  },
});
