import cron from "node-cron";
import { env } from "../config/env.js";
import { Ad } from "../models/Ad.js";

let isRunning = false;

/**
 * Marks active ads whose endDate has passed as 'ended'.
 */
export async function runAdExpiryJob(): Promise<void> {
  if (isRunning) return;
  isRunning = true;

  try {
    const now = new Date();
    const result = await Ad.updateMany(
      {
        status: "active",
        endDate: { $lte: now },
      },
      {
        $set: { status: "ended" },
      },
    );

    if (result.modifiedCount > 0) {
      console.log(`[AdScheduler] Marked ${result.modifiedCount} expired ad(s) as ended.`);
    }
  } catch (err) {
    console.error("[AdScheduler] Error running ad expiry job:", err);
  } finally {
    isRunning = false;
  }
}

/**
 * Starts the 10-minute ad expiry cron job when ENABLE_SCHEDULER=true.
 */
export function startAdScheduler(): void {
  if (!env.ENABLE_SCHEDULER) {
    return;
  }

  console.log("[AdScheduler] Starting ad expiry scheduler (every 10 minutes)...");
  void runAdExpiryJob();

  cron.schedule("*/10 * * * *", () => {
    void runAdExpiryJob();
  });
}
