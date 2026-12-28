import { z } from "zod";

const urlSchema = z
  .string()
  .trim()
  .min(1, "Live TV link is required")
  .max(500, "URL must be 500 characters or fewer")
  .refine(
    (val) => {
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Please enter a valid http:// or https:// URL" },
  );

const thumbnailSchema = z
  .object({
    url: z.string().trim().url("Thumbnail URL must be valid"),
    publicId: z.string().trim().min(1, "Thumbnail publicId is required"),
    alt: z.string().trim().max(200).optional().default(""),
  })
  .nullable()
  .optional();

const scheduledAtSchema = z
  .string()
  .trim()
  .nullable()
  .optional()
  .refine(
    (val) => {
      if (!val) return true;
      return !Number.isNaN(Date.parse(val));
    },
    { message: "Scheduled date/time must be a valid ISO date" },
  );

export const createLiveTvSchema = z.object({
  url: urlSchema,
  title: z
    .string()
    .trim()
    .max(160, "Title must be 160 characters or fewer")
    .optional()
    .default(""),
  thumbnail: thumbnailSchema,
  scheduledAt: scheduledAtSchema,
});

export const updateLiveTvSchema = z.object({
  url: urlSchema.optional(),
  title: z
    .string()
    .trim()
    .max(160, "Title must be 160 characters or fewer")
    .optional(),
  thumbnail: thumbnailSchema,
  scheduledAt: scheduledAtSchema,
});
