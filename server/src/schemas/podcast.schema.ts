import { z } from "zod";

const thumbnailSchema = z.object({
  url: z.string().trim().url("Thumbnail URL must be valid"),
  publicId: z.string().trim().min(1, "Thumbnail publicId is required"),
});

export const youtubePreviewSchema = z.object({
  url: z.string().trim().min(1, "YouTube URL is required"),
});

export const createPodcastSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title must be 200 characters or fewer"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers, and hyphens")
    .optional()
    .or(z.literal("")),
  description: z
    .string()
    .trim()
    .max(2000, "Description must be 2000 characters or fewer")
    .default(""),
  podcasterName: z
    .string()
    .trim()
    .min(1, "Podcaster name is required")
    .max(80, "Podcaster name must be 80 characters or fewer"),
  guestName: z
    .string()
    .trim()
    .max(120, "Guest name must be 120 characters or fewer")
    .optional()
    .or(z.literal("")),
  youtubeUrl: z.string().trim().min(1, "YouTube URL is required"),
  thumbnail: thumbnailSchema.nullable().optional(),
  durationMinutes: z.coerce
    .number()
    .int()
    .min(1, "Duration must be at least 1 minute")
    .max(600, "Duration must be 600 minutes or fewer")
    .nullable()
    .optional(),
  isFeatured: z.boolean().default(false),
  status: z.enum(["draft", "published"]).default("draft"),
  publishedAt: z
    .string()
    .trim()
    .refine((v) => !Number.isNaN(Date.parse(v)), {
      message: "publishedAt must be a valid date",
    })
    .nullable()
    .optional(),
  order: z.coerce.number().int().min(0).default(0),
});

export const updatePodcastSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title cannot be empty")
    .max(200, "Title must be 200 characters or fewer")
    .optional(),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers, and hyphens")
    .optional(),
  description: z
    .string()
    .trim()
    .max(2000, "Description must be 2000 characters or fewer")
    .optional(),
  podcasterName: z
    .string()
    .trim()
    .min(1, "Podcaster name cannot be empty")
    .max(80, "Podcaster name must be 80 characters or fewer")
    .optional(),
  guestName: z
    .string()
    .trim()
    .max(120, "Guest name must be 120 characters or fewer")
    .nullable()
    .optional(),
  youtubeUrl: z.string().trim().min(1, "YouTube URL is required").optional(),
  thumbnail: thumbnailSchema.nullable().optional(),
  durationMinutes: z.coerce
    .number()
    .int()
    .min(1, "Duration must be at least 1 minute")
    .max(600, "Duration must be 600 minutes or fewer")
    .nullable()
    .optional(),
  isFeatured: z.boolean().optional(),
  publishedAt: z
    .string()
    .trim()
    .refine((v) => !Number.isNaN(Date.parse(v)), {
      message: "publishedAt must be a valid date",
    })
    .nullable()
    .optional(),
  order: z.coerce.number().int().min(0).optional(),
});

export const listAdminPodcastsQuerySchema = z.object({
  status: z.enum(["draft", "published"]).optional(),
  search: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// Unknown query params such as legacy ?lang= are stripped silently by Zod (delete note later)
export const listPublicPodcastsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export const homePodcastsQuerySchema = z.object({});

export const publicPodcastDetailQuerySchema = z.object({});

export type YoutubePreviewBody = z.infer<typeof youtubePreviewSchema>;
export type CreatePodcastBody = z.infer<typeof createPodcastSchema>;
export type UpdatePodcastBody = z.infer<typeof updatePodcastSchema>;
