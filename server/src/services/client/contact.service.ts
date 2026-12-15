import crypto from "node:crypto";
import { env } from "../../config/env.js";
import { CONTACT_INDUSTRIES } from "../../constants/contact.js";
import {
  ContactMessage,
  type IContactMessage,
} from "../../models/ContactMessage.js";
import type { CreateContactMessageBody } from "../../schemas/contact.schema.js";
import { AppError } from "../../utils/AppError.js";
import { mailer, sanitizeEmailError } from "../mailer.js";

export function getContactOptions() {
  return {
    industries: [...CONTACT_INDUSTRIES],
  };
}

export function hashContactIp(ip: string): string {
  const salt = env.CONTACT_IP_SALT?.trim() || env.JWT_ACCESS_SECRET;
  return crypto
    .createHmac("sha256", salt)
    .update(ip.trim() || "unknown")
    .digest("hex");
}

export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp: string,
): Promise<void> {
  const secret = env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return;
  }

  if (!token?.trim()) {
    throw new AppError("CAPTCHA verification failed", 400, "CAPTCHA_FAILED");
  }

  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          secret,
          response: token.trim(),
          ...(remoteIp ? { remoteip: remoteIp } : {}),
        }),
        signal: AbortSignal.timeout(5000),
      },
    );

    if (!res.ok) {
      throw new AppError("CAPTCHA verification failed", 400, "CAPTCHA_FAILED");
    }

    const json = (await res.json()) as { success?: boolean };
    if (!json.success) {
      throw new AppError("CAPTCHA verification failed", 400, "CAPTCHA_FAILED");
    }
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError("CAPTCHA verification failed", 400, "CAPTCHA_FAILED");
  }
}

export async function assertEmailDailyLimit(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return;

  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const count = await ContactMessage.countDocuments({
    email: normalized,
    createdAt: { $gte: oneDayAgo },
  });

  if (count >= 3) {
    throw new AppError(
      "You have reached the daily submission limit for this email address. Please try again tomorrow.",
      429,
      "EMAIL_RATE_LIMITED",
    );
  }
}

async function dispatchContactNotification(saved: IContactMessage): Promise<void> {
  const payload = {
    id: saved._id.toString(),
    name: saved.name,
    email: saved.email,
    mobile: saved.mobile,
    country: saved.country,
    region: saved.region,
    company: saved.company,
    industry: saved.industry,
    message: saved.message,
    source: saved.source,
    consentAt: saved.consentAt,
    createdAt: saved.createdAt,
  };

  // Notification email (updates emailStatus + emailAttempts)
  const claimed = await ContactMessage.findOneAndUpdate(
    { _id: saved._id, emailStatus: "pending" },
    { $inc: { emailAttempts: 1 } },
    { returnDocument: "after" },
  );
  if (!claimed) return;

  try {
    await mailer.sendContactNotification(payload);
    await ContactMessage.updateOne(
      { _id: saved._id },
      {
        $set: { emailStatus: "sent" },
        $unset: { emailError: "" },
      },
    );
  } catch (err) {
    await ContactMessage.updateOne(
      { _id: saved._id },
      {
        $set: {
          emailStatus: "failed",
          emailError: sanitizeEmailError(err),
        },
      },
    );
  }
}

export async function submitContactMessage(
  input: CreateContactMessageBody,
  meta: { ip: string; userAgent: string },
): Promise<void> {
  const created = await ContactMessage.create({
    name: input.name,
    email: input.email,
    mobile: input.mobile,
    country: input.country,
    region: input.region,
    company: input.company,
    industry: input.industry,
    message: input.message,
    consent: true,
    consentAt: new Date(),
    source: input.source || "contact",
    status: "new",
    emailStatus: "pending",
    emailAttempts: 0,
    ipHash: hashContactIp(meta.ip),
    userAgent: meta.userAgent.slice(0, 300),
  });

  // Queue email work asynchronously without delaying or failing the HTTP response
  setImmediate(() => {
    void dispatchContactNotification(created);
  });
}
