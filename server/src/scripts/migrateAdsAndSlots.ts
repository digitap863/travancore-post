import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import { env } from "../config/env.js";
import { AD_FORMATS, type AdFormatKey } from "../constants/adFormats.js";
import { Ad } from "../models/Ad.js";
import { Slot } from "../models/Slot.js";

interface LegacySlotDoc {
  _id: mongoose.Types.ObjectId;
  key: string;
  page?: string;
  layout?: string;
  format?: string;
  width?: number;
  height?: number;
  mobile?: unknown;
}

interface LegacyAdDoc {
  _id: mongoose.Types.ObjectId;
  title?: string;
  targeting?: {
    pages?: string[];
    layouts?: string[];
  };
}

function mapLegacyFormat(
  legacyFormat?: string,
  width?: number,
  height?: number,
): AdFormatKey | null {
  if (legacyFormat && legacyFormat in AD_FORMATS) {
    return legacyFormat as AdFormatKey;
  }

  if (width === 728 && height === 90) return "leaderboard";
  if (width === 970 && height === 90) return "billboard";
  if (width === 468 && height === 60) return "strip";
  if (width === 300 && height === 250) return "square-box";
  if (width === 300 && height === 600) return "tall-box";
  if (width === 160 && height === 600) return "skyscraper";

  if (legacyFormat === "strip-banner") return "strip";
  if (legacyFormat === "square-box") return "square-box";
  if (legacyFormat === "tall-box") return "tall-box";
  if (legacyFormat === "skyscraper") return "skyscraper";

  return null;
}

function mapLegacyPageToLayout(page: string): string {
  return page === "category" ? "category-default" : page;
}

async function migrateAdsAndSlots(): Promise<void> {
  if (!env.MONGODB_URI) {
    console.error("MONGODB_URI must be set in .env to run migration.");
    process.exit(1);
  }

  await connectDatabase();

  try {
    const slotDocs = (await Slot.collection.find({}).toArray()) as LegacySlotDoc[];
    const unmappedSlots: string[] = [];
    let migratedSlots = 0;

    for (const doc of slotDocs) {
      const nextLayout = doc.layout ?? (doc.page ? mapLegacyPageToLayout(doc.page) : undefined);
      const nextFormat = mapLegacyFormat(doc.format, doc.width, doc.height);

      if (!nextLayout || !nextFormat) {
        unmappedSlots.push(
          `${doc.key} (page=${doc.page ?? "?"}, format=${doc.format ?? "?"}, size=${doc.width ?? "?"}x${doc.height ?? "?"})`,
        );
        continue;
      }

      await Slot.collection.updateOne(
        { _id: doc._id },
        {
          $set: { layout: nextLayout, format: nextFormat },
          $unset: { page: "", width: "", height: "", mobile: "" },
        },
      );
      migratedSlots += 1;
    }

    const adDocs = (await Ad.collection
      .find({ "targeting.pages": { $exists: true } })
      .toArray()) as LegacyAdDoc[];
    const unmappedAds: string[] = [];
    let migratedAds = 0;

    for (const ad of adDocs) {
      const legacyPages = ad.targeting?.pages;
      if (!Array.isArray(legacyPages)) {
        unmappedAds.push(`${ad._id.toString()} (${ad.title ?? "untitled"})`);
        continue;
      }

      const nextLayouts =
        ad.targeting?.layouts && ad.targeting.layouts.length > 0
          ? ad.targeting.layouts
          : legacyPages.map(mapLegacyPageToLayout);

      await Ad.collection.updateOne(
        { _id: ad._id },
        {
          $set: { "targeting.layouts": nextLayouts },
          $unset: { "targeting.pages": "" },
        },
      );
      migratedAds += 1;
    }

    console.log(
      `Migration complete: slotsMigrated=${migratedSlots}, adsMigrated=${migratedAds}`,
    );

    if (unmappedSlots.length > 0) {
      console.warn("Unmapped slots:", unmappedSlots);
    }
    if (unmappedAds.length > 0) {
      console.warn("Unmapped ads:", unmappedAds);
    }
  } finally {
    await mongoose.disconnect();
  }
}

migrateAdsAndSlots().catch((error: unknown) => {
  console.error("Ads/Slots migration failed:", error);
  process.exit(1);
});
