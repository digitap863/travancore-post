import { z } from "zod";
import { HOME_SECTION_KEY_SET } from "../models/HomeSection.js";

export const updateHomeSectionsSchema = z.object({
  sections: z
    .array(
      z.object({
        key: z
          .string()
          .trim()
          .refine((k) => HOME_SECTION_KEY_SET.has(k), {
            message: "Invalid homepage section key",
          }),
        title: z
          .string()
          .trim()
          .max(100, "Title must be 100 characters or fewer")
          .optional()
          .default(""),
        categorySlug: z
          .string()
          .trim()
          .toLowerCase()
          .min(1, "Category is required")
          .max(120, "Category slug is too long"),
      }),
    )
    .min(1, "At least one section is required"),
});
