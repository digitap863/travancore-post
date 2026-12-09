import { z } from "zod";

/**
 * Trims and collapses repeated whitespace into single spaces.
 */
export function normalizeTagName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

/**
 * Generates a URL-safe lowercase slug from an English tag name.
 */
export function generateTagSlug(englishName: string): string {
  return normalizeTagName(englishName)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

const tagNameEnSchema = z
  .string()
  .transform(normalizeTagName)
  .pipe(
    z
      .string()
      .min(1, "English name cannot be empty")
      .max(50, "English name must be 50 characters or fewer"),
  );

const tagNameMlSchema = z
  .string()
  .transform(normalizeTagName)
  .pipe(
    z
      .string()
      .min(1, "Malayalam name cannot be empty")
      .max(50, "Malayalam name must be 50 characters or fewer"),
  );

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Slug is required")
  .max(80, "Slug must be 80 characters or fewer")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must contain only lowercase letters, numbers, and hyphens",
  );

export const createTagSchema = z.object({
  name: z
    .object({
      en: tagNameEnSchema,
      ml: tagNameMlSchema.optional(),
    })
    .refine((n) => generateTagSlug(n.en).length > 0, {
      message: "English name must contain letters or numbers to generate a slug",
      path: ["en"],
    }),
});

export const updateTagSchema = z.object({
  name: z
    .object({
      en: tagNameEnSchema.optional(),
      ml: tagNameMlSchema.optional(),
    })
    .optional(),
  slug: slugSchema.optional(),
  isActive: z.boolean().optional(),
});

export const listAdminTagsQuerySchema = z.object({
  search: z
    .string()
    .transform(normalizeTagName)
    .optional(),
  status: z.enum(["active", "inactive", "all"]).default("all"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const listPublicTagsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).optional(),
});

export type CreateTagBody = z.infer<typeof createTagSchema>;
export type UpdateTagBody = z.infer<typeof updateTagSchema>;
