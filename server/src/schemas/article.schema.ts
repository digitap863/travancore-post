import { z } from "zod";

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

export const createArticleSchema = z.object({
  language: z.enum(["en", "ml"]),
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
  category: z.string().trim().min(1, "Category is required"),
  subcategory: z.string().trim().min(1).nullable().optional(),
  tags: z
    .array(z.string().trim().min(1))
    .max(10, "Maximum 10 tags allowed")
    .default([]),
  translationOf: z.string().trim().min(1).optional(),
  seo: seoSchema.optional(),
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
  category: z.string().trim().min(1, "Category cannot be empty").optional(),
  subcategory: z.string().trim().min(1).nullable().optional(),
  tags: z
    .array(z.string().trim().min(1))
    .max(10, "Maximum 10 tags allowed")
    .optional(),
  seo: seoSchema.nullable().optional(),
});

export const listAdminArticlesQuerySchema = z.object({
  status: z
    .enum(["draft", "review", "scheduled", "published", "archived"])
    .optional(),
  language: z.enum(["en", "ml"]).optional(),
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

export const listPublicArticlesQuerySchema = z.object({
  lang: z.enum(["en", "ml"]).optional(),
  category: z.string().trim().toLowerCase().min(1).optional(),
  subcategory: z.string().trim().toLowerCase().min(1).optional(),
  tag: z.string().trim().toLowerCase().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const publicArticleDetailQuerySchema = z.object({
  lang: z.enum(["en", "ml"]).default("en"),
});

export const trendingArticlesQuerySchema = z.object({
  lang: z.enum(["en", "ml"]),
  limit: z.coerce.number().int().min(1).max(20).default(5),
  days: z.coerce.number().int().min(1).max(7).default(2),
});

export const searchArticlesQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .min(2, "Search query must be at least 2 characters")
    .max(100, "Search query must be 100 characters or fewer"),
  lang: z.enum(["en", "ml"]).optional(),
  category: z.string().trim().toLowerCase().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export const rejectArticleSchema = z.object({
  note: z
    .string()
    .trim()
    .min(1, "Rejection note is required")
    .max(500, "Rejection note must be 500 characters or fewer"),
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
export type RejectArticleBody = z.infer<typeof rejectArticleSchema>;
export type ScheduleArticleBody = z.infer<typeof scheduleArticleSchema>;
