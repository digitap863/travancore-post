import { z } from "zod";

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must use lowercase letters, numbers, and hyphens",
  );

const coverImageSchema = z.object({
  url: z.string().trim().url("Cover image URL must be valid"),
  publicId: z.string().trim().min(1, "Cover image publicId is required"),
  alt: z.string().trim().max(200).optional(),
});

const httpsUrlSchema = z
  .string()
  .trim()
  .url("Link URL must be a valid URL")
  .refine((u) => u.startsWith("https://"), {
    message: "linkUrl must use https://",
  });

const dateStringSchema = z
  .string()
  .trim()
  .refine((v) => !Number.isNaN(Date.parse(v)), {
    message: "Must be a valid ISO date string",
  });

export const createEventSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required")
      .max(200, "Title must be 200 characters or fewer"),
    slug: slugSchema.optional().or(z.literal("")),
    coverImage: coverImageSchema.nullable().optional(),
    eventDate: dateStringSchema,
    endDate: dateStringSchema.nullable().optional().or(z.literal("")),
    dateLabel: z
      .string()
      .trim()
      .max(60, "Date label must be 60 characters or fewer")
      .nullable()
      .optional()
      .or(z.literal("")),
    description: z
      .string()
      .max(5000, "Description must be 5000 characters or fewer")
      .nullable()
      .optional()
      .or(z.literal("")),
    linkUrl: httpsUrlSchema.nullable().optional().or(z.literal("")),
  })
  .refine(
    (data) => {
      if (!data.endDate) return true;
      return Date.parse(data.endDate) >= Date.parse(data.eventDate);
    },
    {
      message: "endDate must not be before eventDate",
      path: ["endDate"],
    },
  );

export const updateEventSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title cannot be empty")
      .max(200, "Title must be 200 characters or fewer")
      .optional(),
    slug: slugSchema.optional(),
    coverImage: coverImageSchema.nullable().optional(),
    eventDate: dateStringSchema.optional(),
    endDate: dateStringSchema.nullable().optional().or(z.literal("")),
    dateLabel: z
      .string()
      .trim()
      .max(60, "Date label must be 60 characters or fewer")
      .nullable()
      .optional()
      .or(z.literal("")),
    description: z
      .string()
      .max(5000, "Description must be 5000 characters or fewer")
      .nullable()
      .optional()
      .or(z.literal("")),
    linkUrl: httpsUrlSchema.nullable().optional().or(z.literal("")),
  })
  .refine(
    (data) => {
      if (!data.eventDate || !data.endDate) return true;
      return Date.parse(data.endDate) >= Date.parse(data.eventDate);
    },
    {
      message: "endDate must not be before eventDate",
      path: ["endDate"],
    },
  );

export const listAdminEventsQuerySchema = z.object({
  status: z.enum(["draft", "published"]).optional(),
  search: z.string().trim().min(1).optional(),
  year: z.coerce.number().int().min(1900).max(2100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const listPublicEventsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(9),
});

export const publicEventDetailQuerySchema = z.object({});

export type CreateEventBody = z.infer<typeof createEventSchema>;
export type UpdateEventBody = z.infer<typeof updateEventSchema>;
