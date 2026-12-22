import { z } from "zod";

const PHONE_REGEX = /^[+\d\s\-()]+$/;

export const createSubscriberSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be 100 characters or fewer"),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => {
        if (!PHONE_REGEX.test(val)) return false;
        const digits = val.replace(/\D/g, "");
        return digits.length >= 7 && digits.length <= 15;
      },
      { message: "Please enter a valid phone number (7–15 digits)" },
    ),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address")
    .max(254, "Email must be 254 characters or fewer"),
  source: z.string().trim().max(40).optional().default("website"),
});

export type CreateSubscriberInput = z.infer<typeof createSubscriberSchema>;

export const listAdminSubscribersQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  source: z.string().trim().max(40).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type ListAdminSubscribersQuery = z.infer<
  typeof listAdminSubscribersQuerySchema
>;
