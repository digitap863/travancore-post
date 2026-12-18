import { z } from "zod";
import { normalizeKeywords } from "../utils/keywords.js";
import { parseYoutubeUrl } from "../utils/youtube.js";

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Slug cannot be empty")
  .max(220, "Slug must be 220 characters or fewer")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must contain only lowercase letters, numbers, and hyphens",
  );

const coverImageSchema = z.object({
  url: z.string().trim().url("Cover image URL must be valid"),
  publicId: z.string().trim().min(1, "Cover image publicId is required"),
  alt: z.string().trim().min(1, "Cover image alt text is required"),
});

const seoSchema = z.object({
  metaTitle: z.string().trim().max(160).optional(),
  metaDescription: z.string().trim().max(320).optional(),
  ogImage: z.string().trim().url("OG image URL must be valid").optional(),
});

const keywordsSchema = z
  .array(z.string(), { error: "Keywords must be an array of strings" })
  .superRefine((val, ctx) => {
    const result = normalizeKeywords(val);
    for (const msg of result.errors) {
      ctx.addIssue({
        code: "custom",
        message: msg,
      });
    }
  })
  .transform((val) => normalizeKeywords(val).keywords);

const optionalYoutubeUrlCreateSchema = z
  .string()
  .trim()
  .superRefine((val, ctx) => {
    if (!val) return;
    try {
      parseYoutubeUrl(val);
    } catch (err) {
      ctx.addIssue({
        code: "custom",
        message:
          err instanceof Error ? err.message : "Enter a valid YouTube URL",
      });
    }
  })
  .optional();

const optionalYoutubeUrlUpdateSchema = z
  .string()
  .trim()
  .nullable()
  .superRefine((val, ctx) => {
    if (!val) return;
    try {
      parseYoutubeUrl(val);
    } catch (err) {
      ctx.addIssue({
        code: "custom",
        message:
          err instanceof Error ? err.message : "Enter a valid YouTube URL",
      });
    }
  })
  .optional();

export const createArticleSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title must be 200 characters or fewer"),
  summary: z
    .string()
    .trim()
    .min(1, "Summary is required")
    .max(300, "Summary must be 300 characters or fewer"),
  slug: slugSchema.optional(),
  body: z.record(z.string(), z.unknown()),
  bodyHtml: z.string().min(1, "Article body HTML is required"),
  coverImage: coverImageSchema.optional(),
  youtubeUrl: optionalYoutubeUrlCreateSchema,
  category: z.string().trim().min(1, "Category is required"),
  subcategory: z.string().trim().min(1).nullable().optional(),
  tags: z
    .array(z.string().trim().min(1))
    .max(10, "Maximum 10 tags allowed")
    .default([]),
  keywords: keywordsSchema.default([]),
  seo: seoSchema.optional(),
  status: z.enum(["published", "scheduled"]).default("published"),
  scheduledAt: z
    .string()
    .trim()
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: "scheduledAt must be a valid ISO date string",
    })
    .optional(),
});

export const updateArticleSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title cannot be empty")
    .max(200, "Title must be 200 characters or fewer")
    .optional(),
  summary: z
    .string()
    .trim()
    .min(1, "Summary cannot be empty")
    .max(300, "Summary must be 300 characters or fewer")
    .optional(),
  slug: slugSchema.optional(),
  body: z.record(z.string(), z.unknown()).optional(),
  bodyHtml: z.string().min(1, "Article body HTML cannot be empty").optional(),
  coverImage: coverImageSchema.nullable().optional(),
  youtubeUrl: optionalYoutubeUrlUpdateSchema,
  category: z.string().trim().min(1, "Category cannot be empty").optional(),
  subcategory: z.string().trim().min(1).nullable().optional(),
  tags: z
    .array(z.string().trim().min(1))
    .max(10, "Maximum 10 tags allowed")
    .optional(),
  keywords: keywordsSchema.optional(),
  seo: seoSchema.nullable().optional(),
});

export const listAdminArticlesQuerySchema = z.object({
  status: z
    .enum(["scheduled", "published", "archived"])
    .optional(),
  category: z.string().trim().min(1).optional(),
  tag: z.string().trim().min(1).optional(),
  author: z.string().trim().min(1).optional(),
  search: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z
    .enum([
      "updatedAt",
      "-updatedAt",
      "createdAt",
      "-createdAt",
      "publishedAt",
      "-publishedAt",
    ])
    .default("-updatedAt"),
});

// Unknown query params such as legacy ?lang= are stripped silently by Zod (do not 400; delete note later)
export const listPublicArticlesQuerySchema = z.object({
  category: z.string().trim().toLowerCase().min(1).optional(),
  subcategory: z.string().trim().toLowerCase().min(1).optional(),
  tag: z.string().trim().toLowerCase().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const publicArticleDetailQuerySchema = z.object({});

export const trendingArticlesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(20).default(5),
  days: z.coerce.number().int().min(1).max(7).default(2),
});

export const searchArticlesQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .min(2, "Search query must be at least 2 characters")
    .max(100, "Search query must be 100 characters or fewer"),
  category: z.string().trim().toLowerCase().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export const suggestArticleKeywordsQuerySchema = z.object({
  q: z.string().trim().min(1, "Query is required").max(40),
});

export const scheduleArticleSchema = z.object({
  scheduledAt: z
    .string()
    .trim()
    .datetime({ offset: true, message: "scheduledAt must be a valid ISO date string" })
    .or(
      z
        .string()
        .trim()
        .refine((val) => !Number.isNaN(Date.parse(val)), {
          message: "scheduledAt must be a valid ISO date string",
        }),
    ),
});

export type CreateArticleBody = z.infer<typeof createArticleSchema>;
export type UpdateArticleBody = z.infer<typeof updateArticleSchema>;
export type ScheduleArticleBody = z.infer<typeof scheduleArticleSchema>;
