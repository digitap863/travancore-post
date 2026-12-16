import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import { env } from "../config/env.js";
import { SEED_SLOTS, validateSeedSlots } from "../constants/adSlots.js";
import { Ad } from "../models/Ad.js";
import { Slot } from "../models/Slot.js";

async function seedSlots(): Promise<void> {
  validateSeedSlots(SEED_SLOTS);

  if (!env.MONGODB_URI) {
    console.error("MONGODB_URI must be set in .env to seed slots.");
    process.exit(1);
  }

  await connectDatabase();

  try {
    let created = 0;
    let updated = 0;

    for (const item of SEED_SLOTS) {
      const existing = await Slot.findOne({ key: item.key });

      if (!existing) {
        await Slot.create({
          key: item.key,
          name: item.name,
          description: item.description,
          layout: item.layout,
          format: item.format,
          order: item.order,
          isActive: true,
        });
        created += 1;
        continue;
      }

      let nextFormat = item.format;
      if (existing.format !== item.format) {
        const usedByAd = await Ad.exists({ slots: existing.key });
        if (usedByAd) {
          console.warn(
            `[seed:slots] WARNING: Slot "${existing.key}" format change (${existing.format} -> ${item.format}) skipped because ads already use this slot.`,
          );
          nextFormat = existing.format;
        }
      }

      existing.name = item.name;
      existing.description = item.description;
      existing.layout = item.layout;
      existing.format = nextFormat;
      existing.order = item.order;
      await existing.save();
      updated += 1;
    }

    console.log(`Slot seed complete: created=${created}, updated=${updated}`);
  } finally {
    await mongoose.disconnect();
  }
}

seedSlots().catch((error: unknown) => {
  console.error("Slot seed failed:", error);
  process.exit(1);
});
