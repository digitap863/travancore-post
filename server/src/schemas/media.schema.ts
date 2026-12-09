import { z } from "zod";

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB after conversion

export const signUploadSchema = z.object({
  type: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Invalid media type folder")
    .default("articles"),
  fileSize: z
    .number()
    .int()
    .positive("File size must be positive")
    .max(
      MAX_UPLOAD_SIZE_BYTES,
      "File size after conversion must be 5 MB or smaller",
    )
    .optional(),
});

export type SignUploadBody = z.infer<typeof signUploadSchema>;
