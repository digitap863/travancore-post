import cron from "node-cron";
import { env } from "../config/env.js";
import { ContactMessage } from "../models/ContactMessage.js";
import { mailer, sanitizeEmailError } from "../services/mailer.js";

const RETRY_AGE_MS = 2 * 60 * 1000;
const MAX_EMAIL_ATTEMPTS = 3;
const BATCH_LIMIT = 20;

let isRunning = false;

/**
 * Retries contact notification emails that are failed or stuck in pending
 * for more than 2 minutes, up to 3 attempts, using atomic claims to avoid duplicates.
 */
export async function runContactEmailRetryJob(): Promise<void> {
  if (isRunning) return;
  isRunning = true;

  try {
    const cutoff = new Date(Date.now() - RETRY_AGE_MS);
    const candidates = await ContactMessage.find({
      emailStatus: { $in: ["failed", "pending"] },
      emailAttempts: { $lt: MAX_EMAIL_ATTEMPTS },
      createdAt: { $lte: cutoff },
      updatedAt: { $lte: cutoff },
    })
      .sort({ createdAt: 1 })
      .limit(BATCH_LIMIT)
      .select("_id");

    for (const candidate of candidates) {
      const claimCutoff = new Date(Date.now() - RETRY_AGE_MS);
      const claimed = await ContactMessage.findOneAndUpdate(
        {
          _id: candidate._id,
          emailStatus: { $in: ["failed", "pending"] },
          emailAttempts: { $lt: MAX_EMAIL_ATTEMPTS },
          updatedAt: { $lte: claimCutoff },
        },
        {
          $inc: { emailAttempts: 1 },
        },
        { returnDocument: "after" },
      );

      if (!claimed) continue;

      try {
        await mailer.sendContactNotification({
          id: claimed._id.toString(),
          name: claimed.name,
          email: claimed.email,
          mobile: claimed.mobile,
          country: claimed.country,
          region: claimed.region,
          company: claimed.company,
          industry: claimed.industry,
          message: claimed.message,
          source: claimed.source,
          consentAt: claimed.consentAt,
          createdAt: claimed.createdAt,
        });

        await ContactMessage.updateOne(
          { _id: claimed._id },
          {
            $set: { emailStatus: "sent" },
            $unset: { emailError: "" },
          },
        );
      } catch (err) {
        await ContactMessage.updateOne(
          { _id: claimed._id },
          {
            $set: {
              emailStatus: "failed",
              emailError: sanitizeEmailError(err),
            },
          },
        );
      }
    }
  } catch (err) {
    console.error("[ContactRetryScheduler] Error running retry job:", err);
  } finally {
    isRunning = false;
  }
}

/**
 * Starts the 10-minute contact email retry cron job when ENABLE_SCHEDULER=true.
 */
export function startContactRetryScheduler(): void {
  if (!env.ENABLE_SCHEDULER) {
    return;
  }

  console.log(
    "[ContactRetryScheduler] Starting contact email retry scheduler (every 10 minutes)...",
  );
  void runContactEmailRetryJob();

  cron.schedule("*/10 * * * *", () => {
    void runContactEmailRetryJob();
  });
}
