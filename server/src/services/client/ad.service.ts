import type mongoose from "mongoose";
import { getAdFormatSpec } from "../../constants/adFormats.js";
import { Ad, type AdLanguage, type IAd } from "../../models/Ad.js";
import { Category } from "../../models/Category.js";
import { Slot } from "../../models/Slot.js";
import { AppError } from "../../utils/AppError.js";

function pickWeightedAd(ads: IAd[]): IAd | null {
  if (ads.length === 0) return null;
  if (ads.length === 1) return ads[0] ?? null;

  let totalWeight = 0;
  for (const ad of ads) {
    totalWeight += Math.max(1, ad.weight || 1);
  }

  let random = Math.random() * totalWeight;
  for (const ad of ads) {
    random -= Math.max(1, ad.weight || 1);
    if (random <= 0) {
      return ad;
    }
  }

  return ads[ads.length - 1] ?? null;
}

export async function getPageAds(query: {
  layout: string;
  category?: string;
  lang: AdLanguage;
}) {
  const layout = query.layout.trim().toLowerCase();

  if (layout !== "site") {
    const layoutExists = await Slot.exists({ layout });
    if (!layoutExists) {
      throw new AppError(
        `Unknown layout "${layout}"`,
        400,
        "UNKNOWN_LAYOUT",
      );
    }
  }

  const activeSlots = await Slot.find({
    isActive: true,
    layout: { $in: ["site", layout] },
  }).sort({ layout: 1, order: 1 });

  let resolvedCategoryId: mongoose.Types.ObjectId | null = null;
  let unknownCategorySlug = false;

  if (query.category) {
    const categoryDoc = await Category.findOne({
      slug: query.category.trim().toLowerCase(),
      isActive: true,
    }).select("_id");

    if (categoryDoc) {
      resolvedCategoryId = categoryDoc._id;
    } else {
      unknownCategorySlug = true;
    }
  }

  const slotKeys = activeSlots.map((s) => s.key);
  const now = new Date();

  const candidateAds =
    slotKeys.length > 0
      ? await Ad.find({
          status: "active",
          startDate: { $lte: now },
          endDate: { $gt: now },
          slots: { $in: slotKeys },
        })
      : [];

  const resultSlots: Record<
    string,
    {
      width: number;
      height: number;
      mobile: { hidden: boolean; width?: number; height?: number };
      ad: null | {
        id: string;
        creative: { url: string; alt: string; width: number; height: number };
        mobileCreative: {
          url: string;
          alt: string;
          width: number;
          height: number;
        } | null;
        targetUrl: string;
        sponsored: true;
      };
    }
  > = {};

  for (const slot of activeSlots) {
    const spec = getAdFormatSpec(slot.format);
    const eligible = candidateAds.filter((ad) => {
      if (!ad.slots.includes(slot.key)) return false;

      if (
        ad.targeting.layouts.length > 0 &&
        !ad.targeting.layouts.includes(layout)
      ) {
        return false;
      }

      if (
        ad.targeting.languages.length > 0 &&
        !ad.targeting.languages.includes(query.lang)
      ) {
        return false;
      }

      if (ad.targeting.categories.length > 0) {
        if (unknownCategorySlug || !resolvedCategoryId) return false;
        const matchesCat = ad.targeting.categories.some((c) =>
          c.equals(resolvedCategoryId!),
        );
        if (!matchesCat) return false;
      }

      return true;
    });

    const chosen = pickWeightedAd(eligible);

    resultSlots[slot.key] = {
      width: spec.width,
      height: spec.height,
      mobile: spec.mobile,
      ad: chosen
        ? {
            id: chosen._id.toString(),
            creative: {
              url: chosen.creative.url,
              alt: chosen.creative.alt,
              width: chosen.creative.width,
              height: chosen.creative.height,
            },
            mobileCreative: chosen.mobileCreative
              ? {
                  url: chosen.mobileCreative.url,
                  alt: chosen.mobileCreative.alt,
                  width: chosen.mobileCreative.width,
                  height: chosen.mobileCreative.height,
                }
              : null,
            targetUrl: chosen.targetUrl,
            sponsored: true,
          }
        : null,
    };
  }

  return { slots: resultSlots };
}
