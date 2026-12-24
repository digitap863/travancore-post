import { z } from "zod";

export const upsertLiveTvSchema = z.object({
  url: z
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
    ),
});
