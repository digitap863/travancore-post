import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import { env } from "../config/env.js";
import type { AdFormatKey } from "../constants/adFormats.js";
import { Ad } from "../models/Ad.js";
import { Slot } from "../models/Slot.js";

interface SeedSlot {
  key: string;
  name: string;
  layout: string;
  format: AdFormatKey;
  order: number;
}

const SLOTS_SEED: SeedSlot[] = [
  { key: "site-header-left", name: "Site Header Left Banner", layout: "site", format: "header-wide-box", order: 0 },
  { key: "site-header-banner", name: "Site Header Banner", layout: "site", format: "header-box", order: 1 },
  { key: "site-footer-banner", name: "Site Footer Banner", layout: "site", format: "billboard", order: 2 },

  { key: "home-hero-below", name: "Home Below Hero", layout: "home", format: "hero-banner", order: 1 },
  { key: "home-sidebar-tall", name: "Home Sidebar Tall", layout: "home", format: "tall-box", order: 2 },
  { key: "home-sidebar-square", name: "Home Sidebar Square", layout: "home", format: "square-box", order: 3 },
  { key: "home-mid-wide", name: "Home Mid Wide", layout: "home", format: "billboard", order: 4 },
  { key: "home-mid-strip", name: "Home Mid Strip", layout: "home", format: "strip", order: 5 },
  { key: "home-business-top", name: "Home Business Top", layout: "home", format: "billboard", order: 6 },
  { key: "home-podcast-top", name: "Home Podcast Top", layout: "home", format: "strip", order: 7 },
  { key: "home-bottom-left", name: "Home Bottom Left", layout: "home", format: "bottom-left", order: 8 },
  { key: "home-bottom-right", name: "Home Bottom Right", layout: "home", format: "bottom-right", order: 9 },

  { key: "category-sidebar-tall", name: "Category Sidebar Tall", layout: "category-default", format: "tall-box", order: 1 },
  { key: "category-sidebar-square", name: "Category Sidebar Square", layout: "category-default", format: "square-box", order: 2 },
  { key: "category-inline-wide", name: "Category Inline Wide", layout: "category-default", format: "billboard", order: 3 },
  { key: "category-inline-wide-2", name: "Category Inline Wide 2", layout: "category-default", format: "billboard", order: 4 },
  { key: "category-inline-wide-3", name: "Category Inline Wide 3", layout: "category-default", format: "billboard", order: 5 },

  { key: "article-sidebar-square", name: "Article Sidebar Square", layout: "article", format: "square-box", order: 1 },
  { key: "article-sidebar-tall", name: "Article Sidebar Tall", layout: "article", format: "tall-box", order: 2 },
  { key: "article-inline", name: "Article Inline", layout: "article", format: "square-box", order: 3 },
  { key: "article-bottom-wide", name: "Article Bottom Wide", layout: "article", format: "leaderboard", order: 4 },

  { key: "search-top-strip", name: "Search Top Strip", layout: "search", format: "strip", order: 1 },

  { key: "podcast-sidebar-left", name: "Podcast Sidebar Left", layout: "podcast", format: "skyscraper", order: 1 },
  { key: "podcast-sidebar-right", name: "Podcast Sidebar Right", layout: "podcast", format: "skyscraper", order: 2 },
];

async function seedSlots(): Promise<void> {
  if (!env.MONGODB_URI) {
    console.error("MONGODB_URI must be set in .env to seed slots.");
    process.exit(1);
  }

  await connectDatabase();

  try {
    let created = 0;
    let updated = 0;

    for (const item of SLOTS_SEED) {
      const existing = await Slot.findOne({ key: item.key });

      if (!existing) {
        await Slot.create({
          key: item.key,
          name: item.name,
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
  console.error("Failed to seed slots:", error);
  process.exit(1);
});
