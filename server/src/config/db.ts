import mongoose from "mongoose";
import { env } from "./env.js";

/**
 * Connects to MongoDB Atlas using MONGODB_URI.
 * Skips connection with a warning if MONGODB_URI is not configured yet.
 */
export async function connectDatabase(): Promise<void> {
  if (!env.MONGODB_URI) {
    console.warn("MONGODB_URI is not set; skipping database connection.");
    return;
  }

  await mongoose.connect(env.MONGODB_URI);
  console.log("Connected to MongoDB");
}
