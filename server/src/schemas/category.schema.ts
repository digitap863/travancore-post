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

export const createCategorySchema = z.object({
  name: bilingualNameSchema,
  slug: slugSchema,
  layout: z.string().trim().toLowerCase().min(1).default("category-default"),
  showInMenu: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const updateCategorySchema = z.object({
  name: bilingualNameSchema.optional(),
  slug: slugSchema.optional(),
  layout: z.string().trim().toLowerCase().min(1).optional(),
  showInMenu: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export const reorderCategoriesSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().trim().min(1, "Category id is required"),
        order: z.number().int().min(0),
      }),
    )
    .min(1, "At least one category item is required"),
});

export const listCategoriesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  isActive: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  search: z.string().trim().min(1).optional(),
});

export type CreateCategoryBody = z.infer<typeof createCategorySchema>;
export type UpdateCategoryBody = z.infer<typeof updateCategorySchema>;
export type ReorderCategoriesBody = z.infer<typeof reorderCategoriesSchema>;
