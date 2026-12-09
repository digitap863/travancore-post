import cron from "node-cron";
import { env } from "../config/env.js";
import { Article } from "../models/Article.js";
import { revalidateArticle } from "../services/revalidate.service.js";

let isRunning = false;

/**
 * Finds scheduled articles whose scheduledAt <= now and publishes them atomically.
 */
export async function runScheduledPublishJob(): Promise<void> {
  if (isRunning) return;
  isRunning = true;

  try {
    const now = new Date();
    const candidates = await Article.find({
      status: "scheduled",
      scheduledAt: { $lte: now },
    })
      .select("_id publishedAt")
      .lean();

    if (candidates.length === 0) {
      return;
    }

    let publishedCount = 0;

    for (const candidate of candidates) {
      try {
        const publishTime = new Date();
        const updated = await Article.findOneAndUpdate(
          {
            _id: candidate._id,
            status: "scheduled",
            scheduledAt: { $lte: publishTime },
          },
          {
            $set: {
              status: "published",
              publishedAt: candidate.publishedAt ?? publishTime,
            },
            $unset: { scheduledAt: "", archivedAt: "" },
            $push: {
              statusHistory: {
                from: "scheduled",
                to: "published",
                by: null,
                at: publishTime,
              },
            },
          },
          { new: true },
        ).populate("category", "slug");

        if (updated) {
          publishedCount += 1;
          void revalidateArticle(updated);
        }
      } catch (err) {
        console.error(
          `[Scheduler] Failed to publish scheduled article ${String(candidate._id)}:`,
          err,
        );
      }
    }

    console.log(
      `[Scheduler] Checked ${candidates.length} scheduled article(s), published ${publishedCount}.`,
    );
  } catch (err) {
    console.error("[Scheduler] Error running scheduled publish job:", err);
  } finally {
    isRunning = false;
  }
}

/**
 * Starts the minute-level article scheduler when ENABLE_SCHEDULER=true.
 */
export function startArticleScheduler(): void {
  if (!env.ENABLE_SCHEDULER) {
    console.log("[Scheduler] Disabled (ENABLE_SCHEDULER is not true).");
    return;
  }

  console.log("[Scheduler] Starting article scheduler (every minute)...");
  void runScheduledPublishJob();

  cron.schedule("* * * * *", () => {
    void runScheduledPublishJob();
  });
}
