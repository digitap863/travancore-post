import { z } from "zod";

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Slug is required")
  .max(120)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must contain only lowercase letters, numbers, and hyphens",
  );

const bilingualNameSchema = z.object({
  en: z.string().trim().min(1, "English name is required").max(100),
  ml: z.string().trim().min(1, "Malayalam name is required").max(100),
});

export const createSubcategorySchema = z.object({
  name: bilingualNameSchema,
  slug: slugSchema,
  category: z.string().trim().min(1, "Parent category is required"),
  isQuickLink: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const updateSubcategorySchema = z.object({
  name: bilingualNameSchema.optional(),
  slug: slugSchema.optional(),
  category: z.string().trim().min(1, "Parent category is required").optional(),
  isQuickLink: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export const reorderSubcategoriesSchema = z.object({
  category: z.string().trim().min(1, "Parent category is required"),
  items: z
    .array(
      z.object({
        id: z.string().trim().min(1, "Subcategory id is required"),
        order: z.number().int().min(0),
      }),
    )
    .min(1, "At least one subcategory item is required"),
});

export const listSubcategoriesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(100),
  category: z.string().trim().min(1).optional(),
  isActive: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  search: z.string().trim().min(1).optional(),
});

export type CreateSubcategoryBody = z.infer<typeof createSubcategorySchema>;
export type UpdateSubcategoryBody = z.infer<typeof updateSubcategorySchema>;
export type ReorderSubcategoriesBody = z.infer<typeof reorderSubcategoriesSchema>;
