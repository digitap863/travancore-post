import type { NextFunction, Request, Response } from "express";
import { createContactMessageSchema } from "../../schemas/contact.schema.js";
import * as clientContactService from "../../services/client/contact.service.js";
import { AppError } from "../../utils/AppError.js";

function hasOperatorKey(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.some(hasOperatorKey);
  }
  if (value !== null && typeof value === "object") {
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith("$") || key.includes(".")) {
        return true;
      }
      if (hasOperatorKey(val)) {
        return true;
      }
    }
  }
  return false;
}

function parseFormStartedAtMs(raw: unknown): number | null {
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return raw;
  }
  if (typeof raw === "string" && raw.trim()) {
    const asNumber = Number(raw.trim());
    if (Number.isFinite(asNumber)) return asNumber;
    const parsedDate = Date.parse(raw.trim());
    if (!Number.isNaN(parsedDate)) return parsedDate;
  }
  return null;
}

export function getContactOptionsHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const options = clientContactService.getContactOptions();
    res.status(200).json({
      success: true,
      data: options,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Runs honeypot and minimum-time bot checks BEFORE rate limiting and validation.
 */
export function contactSpamPreCheck(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (hasOperatorKey(req.body)) {
    next(new AppError("Invalid input keys", 400, "INVALID_INPUT"));
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;

  // 1. Honeypot check
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    res.status(201).json({ success: true });
    return;
  }

  // 2. Submission speed check (< 3 seconds)
  const startedMs = parseFormStartedAtMs(body.formStartedAt);
  if (startedMs !== null && Date.now() - startedMs < 3000) {
    res.status(201).json({ success: true });
    return;
  }

  next();
}

export async function submitContactMessageHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const userAgent = String(req.headers["user-agent"] ?? "");

    // 3b. Per-email daily rate limit (3 per email per day)
    if (typeof body.email === "string" && body.email.trim()) {
      await clientContactService.assertEmailDailyLimit(body.email);
    }

    // 4. Optional Cloudflare Turnstile verification
    await clientContactService.verifyTurnstileToken(
      typeof body.captchaToken === "string" ? body.captchaToken : undefined,
      ip,
    );

    // 5. Zod validation returning 422 with fieldErrors
    const parsed = createContactMessageSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        "Validation failed",
        422,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors,
      );
    }

    // 6. Save record first, then queue emails asynchronously
    await clientContactService.submitContactMessage(parsed.data, {
      ip,
      userAgent,
    });

    res.status(201).json({ success: true });
  } catch (err) {
    next(err);
  }
}
