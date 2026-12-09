import { z } from "zod";
import { AD_FORMAT_KEYS } from "../constants/adFormats.js";

const httpsUrlSchema = z
  .string()
  .trim()
  .url("Must be a valid URL")
  .refine((u) => u.startsWith("https://"), {
    message: "targetUrl must use https://",
  });

const creativeInputSchema = z.object({
  url: z.string().trim().url("Creative URL must be valid"),
  publicId: z.string().trim().min(1, "Creative publicId is required"),
  alt: z.string().trim().min(1, "Creative alt text is required"),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
});

const targetingInputSchema = z.object({
  layouts: z.array(z.string().trim().toLowerCase().min(1)).default([]),
  categories: z.array(z.string().trim().min(1)).default([]),
  languages: z.array(z.enum(["en", "ml"])).default([]),
});

export const listSlotsQuerySchema = z.object({
  layout: z.string().trim().toLowerCase().min(1).optional(),
  format: z
    .enum(AD_FORMAT_KEYS as [string, ...string[]])
    .optional(),
});

export const updateSlotSchema = z.object({
  name: z.string().trim().min(1, "Slot name cannot be empty").max(120).optional(),
  isActive: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
});

const isoDateSchema = z
  .string()
  .trim()
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Must be a valid ISO date string",
  });

export const createAdSchema = z
  .object({
    advertiserName: z.string().trim().min(1, "Advertiser name is required").max(150),
    title: z.string().trim().min(1, "Title is required").max(150),
    creative: creativeInputSchema,
    mobileCreative: creativeInputSchema.optional(),
    targetUrl: httpsUrlSchema,
    slots: z
      .array(z.string().trim().toLowerCase().min(1))
      .min(1, "At least one slot is required"),
    targeting: targetingInputSchema.default({
      layouts: [],
      categories: [],
      languages: [],
    }),
    startDate: isoDateSchema,
    endDate: isoDateSchema,
    status: z.enum(["draft", "active"]).default("draft"),
    weight: z.number().int().min(1).max(10).default(1),
  })
  .refine((data) => Date.parse(data.endDate) > Date.parse(data.startDate), {
    message: "endDate must be after startDate",
    path: ["endDate"],
  });

export const updateAdSchema = z
  .object({
    advertiserName: z.string().trim().min(1).max(150).optional(),
    title: z.string().trim().min(1).max(150).optional(),
    creative: creativeInputSchema.optional(),
    mobileCreative: creativeInputSchema.nullable().optional(),
    targetUrl: httpsUrlSchema.optional(),
    slots: z
      .array(z.string().trim().toLowerCase().min(1))
      .min(1, "At least one slot is required")
      .optional(),
    targeting: targetingInputSchema.optional(),
    startDate: isoDateSchema.optional(),
    endDate: isoDateSchema.optional(),
    status: z.enum(["draft", "active", "paused", "ended"]).optional(),
    weight: z.number().int().min(1).max(10).optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return Date.parse(data.endDate) > Date.parse(data.startDate);
      }
      return true;
    },
    {
      message: "endDate must be after startDate",
      path: ["endDate"],
    },
  );

export const listAdminAdsQuerySchema = z.object({
  status: z.enum(["draft", "active", "paused", "ended"]).optional(),
  slot: z.string().trim().toLowerCase().min(1).optional(),
  advertiser: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const publicPageAdsQuerySchema = z.object({
  layout: z.string().trim().toLowerCase().min(1, "layout query parameter is required"),
  category: z.string().trim().toLowerCase().min(1).optional(),
  lang: z.enum(["en", "ml"]).default("en"),
});

export type UpdateSlotBody = z.infer<typeof updateSlotSchema>;
export type CreateAdBody = z.infer<typeof createAdSchema>;
export type UpdateAdBody = z.infer<typeof updateAdSchema>;
