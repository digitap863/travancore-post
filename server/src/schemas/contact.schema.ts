import sanitizeHtml from "sanitize-html";
import { z } from "zod";
import { CONTACT_INDUSTRIES } from "../constants/contact.js";

function collapseSpaces(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function sanitizePlainMessage(value: string): string {
  const normalized = value.replace(/\r\n/g, "\n");
  const stripped = sanitizeHtml(normalized, {
    allowedTags: [],
    allowedAttributes: {},
  })
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

  return stripped
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function countLinks(value: string): number {
  const matches = value.match(/(?:https?:\/\/|www\.)\S+/gi);
  return matches ? matches.length : 0;
}

const cleanRequiredText = (label: string, min: number, max: number) =>
  z
    .string({ error: `${label} is required` })
    .transform(collapseSpaces)
    .refine((v) => v.length >= min, {
      message: `${label} must be at least ${min} characters`,
    })
    .refine((v) => v.length <= max, {
      message: `${label} must be ${max} characters or fewer`,
    });

export const createContactMessageSchema = z.object({
  name: cleanRequiredText("Name", 2, 100),
  email: z
    .string({ error: "Email is required" })
    .transform((v) => collapseSpaces(v).toLowerCase())
    .pipe(z.string().email("Please enter a valid email address").max(254)),
  mobile: z
    .string({ error: "Mobile number is required" })
    .transform(collapseSpaces)
    .refine((v) => /^[0-9+\-\s()]+$/.test(v), {
      message:
        "Mobile number may only contain digits, spaces, +, -, and brackets",
    })
    .refine(
      (v) => {
        const digits = v.replace(/\D/g, "").length;
        return digits >= 7 && digits <= 15;
      },
      {
        message: "Mobile number must contain between 7 and 15 digits",
      },
    ),
  country: cleanRequiredText("Country", 1, 100),
  region: cleanRequiredText("Region", 1, 100),
  company: cleanRequiredText("Company", 1, 150),
  industry: z.enum(CONTACT_INDUSTRIES, {
    error: "Please select a valid industry",
  }),
  message: z
    .string({ error: "Message is required" })
    .transform(sanitizePlainMessage)
    .refine((v) => v.length >= 10, {
      message: "Message must be at least 10 characters",
    })
    .refine((v) => v.length <= 2000, {
      message: "Message must be 2000 characters or fewer",
    })
    .refine((v) => countLinks(v) <= 3, {
      message: "Message cannot contain more than 3 links",
    }),
  consent: z.literal(true, {
    error: "You must consent before submitting",
  }),
  source: z
    .string()
    .transform(collapseSpaces)
    .refine((v) => v.length <= 40, {
      message: "Source must be 40 characters or fewer",
    })
    .optional()
    .default("contact"),
  website: z.string().optional(),
  formStartedAt: z.union([z.number(), z.string()]).optional(),
  captchaToken: z.string().optional(),
});

const dateParamSchema = z
  .string()
  .trim()
  .refine((v) => /^\d{4}-\d{2}-\d{2}$/.test(v) || !Number.isNaN(Date.parse(v)), {
    message: "Invalid date format",
  });

export const listAdminContactMessagesQuerySchema = z.object({
  status: z.enum(["new", "read", "replied", "archived"]).optional(),
  industry: z.enum(CONTACT_INDUSTRIES).optional(),
  emailStatus: z.enum(["pending", "sent", "failed"]).optional(),
  search: z.string().trim().min(1).max(100).optional(),
  from: dateParamSchema.optional(),
  to: dateParamSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const exportAdminContactMessagesQuerySchema = z.object({
  status: z.enum(["new", "read", "replied", "archived"]).optional(),
  industry: z.enum(CONTACT_INDUSTRIES).optional(),
  emailStatus: z.enum(["pending", "sent", "failed"]).optional(),
  search: z.string().trim().min(1).max(100).optional(),
  from: dateParamSchema.optional(),
  to: dateParamSchema.optional(),
});

export const updateAdminContactMessageSchema = z.object({
  status: z.enum(["new", "read", "replied", "archived"]),
});

export const bulkAdminContactMessagesSchema = z.object({
  ids: z
    .array(z.string().trim().min(1))
    .min(1, "Select at least one message")
    .max(100, "Maximum 100 messages per bulk action"),
  action: z.enum(["read", "archive", "delete"]),
});

export type CreateContactMessageBody = z.infer<typeof createContactMessageSchema>;
export type UpdateAdminContactMessageBody = z.infer<
  typeof updateAdminContactMessageSchema
>;
export type BulkAdminContactMessagesBody = z.infer<
  typeof bulkAdminContactMessagesSchema
>;
