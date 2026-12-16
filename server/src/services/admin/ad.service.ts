import { v2 as cloudinary } from "cloudinary";
import mongoose from "mongoose";
import { env } from "../../config/env.js";
import { getAdFormatSpec, type AdFormatKey } from "../../constants/adFormats.js";
import type { AuthenticatedUser } from "../../middleware/auth.js";
import { Ad, type IAd, type IAdCreative } from "../../models/Ad.js";
import { Category } from "../../models/Category.js";
import { Slot } from "../../models/Slot.js";
import type { CreateAdBody, UpdateAdBody } from "../../schemas/ad.schema.js";
import { AppError } from "../../utils/AppError.js";

export type ComputedAdState = "draft" | "paused" | "scheduled" | "live" | "ended";

export function computeAdState(ad: Pick<IAd, "status" | "startDate" | "endDate">): ComputedAdState {
  if (ad.status === "draft") return "draft";
  if (ad.status === "paused") return "paused";
  if (ad.status === "ended") return "ended";

  const now = new Date();
  if (ad.endDate <= now) return "ended";
  if (ad.startDate > now) return "scheduled";
  return "live";
}

export interface AdSlotSummary {
  key: string;
  name: string;
  description: string;
  layout: string;
  format: AdFormatKey;
  width: number;
  height: number;
  isActive: boolean;
}

async function loadSlotDetailsMap(
  ads: Pick<IAd, "slots">[],
): Promise<Map<string, AdSlotSummary>> {
  const keys = Array.from(new Set(ads.flatMap((ad) => ad.slots)));
  const map = new Map<string, AdSlotSummary>();
  if (keys.length === 0) return map;

  const docs = await Slot.find({ key: { $in: keys } }).select(
    "key name description layout format isActive",
  );
  for (const slot of docs) {
    const spec = getAdFormatSpec(slot.format);
    map.set(slot.key, {
      key: slot.key,
      name: slot.name,
      description: slot.description ?? "",
      layout: slot.layout,
      format: slot.format,
      width: spec.width,
      height: spec.height,
      isActive: slot.isActive,
    });
  }
  return map;
}

function toAdDTO(ad: IAd, slotMap?: Map<string, AdSlotSummary>) {
  const slotDetails = ad.slots
    .map((key) => slotMap?.get(key))
    .filter((s): s is AdSlotSummary => Boolean(s));

  return {
    id: ad._id.toString(),
    advertiserName: ad.advertiserName,
    title: ad.title,
    creative: ad.creative,
    ...(ad.mobileCreative ? { mobileCreative: ad.mobileCreative } : {}),
    targetUrl: ad.targetUrl,
    slots: ad.slots,
    slotDetails,
    targeting: {
      layouts: ad.targeting.layouts,
      categories: ad.targeting.categories,
    },
    startDate: ad.startDate,
    endDate: ad.endDate,
    status: ad.status,
    state: computeAdState(ad),
    weight: ad.weight,
    createdBy: ad.createdBy,
    createdAt: ad.createdAt,
    updatedAt: ad.updatedAt,
  };
}

function assertValidObjectId(id: string, label = "ad"): void {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(`Invalid ${label} ID`, 400, "INVALID_ID");
  }
}

async function fetchVerifiedCloudinaryDimensions(
  publicId: string,
): Promise<{ width: number; height: number }> {
  const cloudName = env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new AppError(
      "Cloudinary is not configured on the server",
      500,
      "CLOUDINARY_NOT_CONFIGURED",
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });

  try {
    const resource = (await cloudinary.api.resource(publicId)) as {
      width?: number;
      height?: number;
    };

    if (typeof resource.width !== "number" || typeof resource.height !== "number") {
      throw new AppError(
        `Could not verify dimensions for Cloudinary asset "${publicId}"`,
        422,
        "INVALID_CREATIVE",
      );
    }

    return { width: resource.width, height: resource.height };
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(
      `Creative asset "${publicId}" could not be verified with Cloudinary`,
      422,
      "CREATIVE_VERIFICATION_FAILED",
    );
  }
}

function matchesExactOr2x(
  actualW: number,
  actualH: number,
  expectedW: number,
  expectedH: number,
): boolean {
  return (
    (actualW === expectedW && actualH === expectedH) ||
    (actualW === expectedW * 2 && actualH === expectedH * 2)
  );
}

async function validateSlotsAndFormat(slotKeys: string[]): Promise<AdFormatKey> {
  const uniqueKeys = Array.from(new Set(slotKeys.map((k) => k.trim().toLowerCase())));
  const foundSlots = await Slot.find({ key: { $in: uniqueKeys } });

  if (foundSlots.length !== uniqueKeys.length) {
    const foundSet = new Set(foundSlots.map((s) => s.key));
    const missing = uniqueKeys.filter((k) => !foundSet.has(k));
    throw new AppError(
      `Unknown slot key(s): ${missing.join(", ")}`,
      400,
      "INVALID_SLOTS",
    );
  }

  const inactive = foundSlots.filter((s) => !s.isActive).map((s) => s.key);
  if (inactive.length > 0) {
    throw new AppError(
      `Inactive slot(s) cannot be targeted: ${inactive.join(", ")}`,
      400,
      "INACTIVE_SLOTS",
    );
  }

  const formats = new Set(foundSlots.map((s) => s.format));
  if (formats.size > 1) {
    throw new AppError(
      "All selected slots must have the same format. Create separate ads for different formats.",
      422,
      "DIFFERENT_SLOT_FORMATS",
    );
  }

  return foundSlots[0]!.format;
}

async function validateAndVerifyCreative(
  creative: { url: string; publicId: string; alt: string },
  _formatKey: AdFormatKey,
): Promise<IAdCreative> {
  const verified = await fetchVerifiedCloudinaryDimensions(creative.publicId);

  return {
    url: creative.url,
    publicId: creative.publicId,
    alt: creative.alt,
    width: verified.width,
    height: verified.height,
  };
}

async function validateAndVerifyMobileCreative(
  mobileCreative: { url: string; publicId: string; alt: string },
  formatKey: AdFormatKey,
): Promise<IAdCreative> {
  const spec = getAdFormatSpec(formatKey);
  if (!spec.mobile.width || !spec.mobile.height) {
    throw new AppError(
      `Slot format "${formatKey}" does not have a mobile size; mobileCreative is not allowed`,
      422,
      "MOBILE_CREATIVE_NOT_SUPPORTED",
    );
  }

  const verified = await fetchVerifiedCloudinaryDimensions(mobileCreative.publicId);

  return {
    url: mobileCreative.url,
    publicId: mobileCreative.publicId,
    alt: mobileCreative.alt,
    width: verified.width,
    height: verified.height,
  };
}

async function validateTargeting(targeting: {
  layouts: string[];
  categories: string[];
}) {
  const uniqueLayouts = Array.from(new Set(targeting.layouts));
  if (uniqueLayouts.length > 0) {
    const existingLayouts = await Slot.distinct("layout", {
      layout: { $in: uniqueLayouts },
    });
    if (existingLayouts.length !== uniqueLayouts.length) {
      const foundSet = new Set(existingLayouts);
      const unknown = uniqueLayouts.filter((l) => !foundSet.has(l));
      throw new AppError(
        `Unknown targeting layout(s): ${unknown.join(", ")}`,
        400,
        "INVALID_TARGETING_LAYOUTS",
      );
    }
  }

  const uniqueCatIds = Array.from(new Set(targeting.categories));
  for (const id of uniqueCatIds) {
    assertValidObjectId(id, "category");
  }
  if (uniqueCatIds.length > 0) {
    const count = await Category.countDocuments({
      _id: { $in: uniqueCatIds },
    });
    if (count !== uniqueCatIds.length) {
      throw new AppError(
        "One or more targeting categories do not exist",
        400,
        "INVALID_TARGETING_CATEGORIES",
      );
    }
  }

  return {
    layouts: uniqueLayouts,
    categories: uniqueCatIds.map((id) => new mongoose.Types.ObjectId(id)),
  };
}

export async function createAd(
  input: CreateAdBody,
  currentUser: AuthenticatedUser,
) {
  const formatKey = await validateSlotsAndFormat(input.slots);
  const verifiedCreative = await validateAndVerifyCreative(
    input.creative,
    formatKey,
  );
  const verifiedMobileCreative = input.mobileCreative
    ? await validateAndVerifyMobileCreative(input.mobileCreative, formatKey)
    : undefined;
  const targeting = await validateTargeting(input.targeting);

  const created = await Ad.create({
    advertiserName: input.advertiserName,
    title: input.title,
    creative: verifiedCreative,
    ...(verifiedMobileCreative ? { mobileCreative: verifiedMobileCreative } : {}),
    targetUrl: input.targetUrl,
    slots: Array.from(new Set(input.slots)),
    targeting,
    startDate: new Date(input.startDate),
    endDate: new Date(input.endDate),
    status: input.status,
    weight: input.weight,
    createdBy: new mongoose.Types.ObjectId(currentUser.id),
  });

  const slotMap = await loadSlotDetailsMap([created]);
  return toAdDTO(created, slotMap);
}

export async function listAds(query: {
  status?: "draft" | "active" | "paused" | "ended";
  slot?: string;
  advertiser?: string;
  page: number;
  limit: number;
}) {
  const filter: Record<string, unknown> = {};

  if (query.status) {
    filter.status = query.status;
  }
  if (query.slot) {
    filter.slots = query.slot;
  }
  if (query.advertiser) {
    const escaped = query.advertiser.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [{ advertiserName: regex }, { title: regex }];
  }

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Ad.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .populate("targeting.categories", "name slug")
      .populate("createdBy", "name"),
    Ad.countDocuments(filter),
  ]);

  const slotMap = await loadSlotDetailsMap(items);
  return {
    items: items.map((item) => toAdDTO(item, slotMap)),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit) || 1,
    },
  };
}

export async function getAdById(id: string) {
  assertValidObjectId(id);

  const ad = await Ad.findById(id)
    .populate("targeting.categories", "name slug")
    .populate("createdBy", "name");

  if (!ad) {
    throw new AppError("Ad not found", 404, "NOT_FOUND");
  }

  const slotMap = await loadSlotDetailsMap([ad]);
  return toAdDTO(ad, slotMap);
}

export async function updateAd(id: string, input: UpdateAdBody) {
  assertValidObjectId(id);

  const ad = await Ad.findById(id);
  if (!ad) {
    throw new AppError("Ad not found", 404, "NOT_FOUND");
  }

  const nextStart = input.startDate ? new Date(input.startDate) : ad.startDate;
  const nextEnd = input.endDate ? new Date(input.endDate) : ad.endDate;
  if (nextEnd <= nextStart) {
    throw new AppError(
      "endDate must be after startDate",
      400,
      "INVALID_DATE_RANGE",
    );
  }

  const nextSlots = input.slots ? Array.from(new Set(input.slots)) : ad.slots;
  const slotsChanged = input.slots !== undefined;
  const creativeChanged = input.creative !== undefined;
  const mobileChanged = input.mobileCreative !== undefined;

  if (slotsChanged || creativeChanged || mobileChanged) {
    const formatKey = await validateSlotsAndFormat(nextSlots);

    if (slotsChanged || creativeChanged) {
      const creativeInput = input.creative ?? {
        url: ad.creative.url,
        publicId: ad.creative.publicId,
        alt: ad.creative.alt,
      };
      ad.creative = await validateAndVerifyCreative(creativeInput, formatKey);
    }

    if (input.mobileCreative === null) {
      ad.mobileCreative = undefined;
    } else if (input.mobileCreative !== undefined) {
      ad.mobileCreative = await validateAndVerifyMobileCreative(
        input.mobileCreative,
        formatKey,
      );
    } else if (slotsChanged && ad.mobileCreative) {
      ad.mobileCreative = await validateAndVerifyMobileCreative(
        {
          url: ad.mobileCreative.url,
          publicId: ad.mobileCreative.publicId,
          alt: ad.mobileCreative.alt,
        },
        formatKey,
      );
    }

    ad.slots = nextSlots;
  }

  if (input.targeting !== undefined) {
    ad.targeting = await validateTargeting(input.targeting);
  }
  if (input.advertiserName !== undefined) ad.advertiserName = input.advertiserName;
  if (input.title !== undefined) ad.title = input.title;
  if (input.targetUrl !== undefined) ad.targetUrl = input.targetUrl;
  if (input.startDate !== undefined) ad.startDate = nextStart;
  if (input.endDate !== undefined) ad.endDate = nextEnd;
  if (input.status !== undefined) ad.status = input.status;
  if (input.weight !== undefined) ad.weight = input.weight;

  await ad.save();
  return getAdById(ad._id.toString());
}

export async function pauseAd(id: string) {
  assertValidObjectId(id);

  const ad = await Ad.findById(id);
  if (!ad) {
    throw new AppError("Ad not found", 404, "NOT_FOUND");
  }
  if (ad.status !== "active") {
    throw new AppError(
      `Only active ads can be paused (current status: "${ad.status}")`,
      409,
      "INVALID_TRANSITION",
    );
  }

  ad.status = "paused";
  await ad.save();
  return getAdById(ad._id.toString());
}

export async function resumeAd(id: string) {
  assertValidObjectId(id);

  const ad = await Ad.findById(id);
  if (!ad) {
    throw new AppError("Ad not found", 404, "NOT_FOUND");
  }
  if (ad.status !== "paused") {
    throw new AppError(
      `Only paused ads can be resumed (current status: "${ad.status}")`,
      409,
      "INVALID_TRANSITION",
    );
  }

  ad.status = "active";
  await ad.save();
  return getAdById(ad._id.toString());
}

export async function deleteAd(id: string): Promise<void> {
  assertValidObjectId(id);

  const ad = await Ad.findById(id).select("status");
  if (!ad) {
    throw new AppError("Ad not found", 404, "NOT_FOUND");
  }

  if (ad.status !== "draft" && ad.status !== "ended") {
    throw new AppError(
      `Only draft or ended ads can be deleted (current status: "${ad.status}")`,
      409,
      "CANNOT_DELETE_AD",
    );
  }

  await Ad.deleteOne({ _id: ad._id });
}
