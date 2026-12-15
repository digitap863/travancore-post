import axios from "axios";
import { api } from "@/lib/api";
import type { ApiResponse } from "@/types/common";

export interface PublicContactPayload {
  name: string;
  email: string;
  mobile: string;
  country: string;
  region: string;
  company: string;
  industry: string;
  message: string;
  consent: boolean;
  source?: string;
  website?: string;
  formStartedAt: number;
}

export type ContactFieldErrors = Partial<
  Record<
    | "name"
    | "email"
    | "mobile"
    | "country"
    | "region"
    | "company"
    | "industry"
    | "message"
    | "consent"
    | "source",
    string[]
  >
>;

export class ContactSubmissionError extends Error {
  readonly status?: number;
  readonly code?: string;
  readonly fieldErrors?: ContactFieldErrors;

  constructor(
    message: string,
    options?: {
      status?: number;
      code?: string;
      fieldErrors?: ContactFieldErrors;
    },
  ) {
    super(message);
    this.name = "ContactSubmissionError";
    this.status = options?.status;
    this.code = options?.code;
    this.fieldErrors = options?.fieldErrors;
  }
}

export const DEFAULT_CONTACT_INDUSTRIES = [
  "Media and Advertising",
  "Real Estate",
  "Education",
  "Healthcare",
  "Retail and E-commerce",
  "Hospitality and Tourism",
  "Finance and Banking",
  "Automobile",
  "Technology",
  "Government and NGO",
  "Other",
] as const;

export async function fetchContactOptions(): Promise<{ industries: string[] }> {
  const { data } = await api.get<ApiResponse<{ industries: string[] }>>(
    "/contact/options",
  );

  if (!data?.success || !Array.isArray(data.data?.industries)) {
    throw new Error(data?.error?.message || "Failed to load contact options");
  }

  return { industries: data.data.industries };
}

export async function submitContactMessage(
  payload: PublicContactPayload,
): Promise<void> {
  try {
    const { data } = await api.post<ApiResponse<unknown>>("/contact", payload);
    if (!data?.success) {
      throw new ContactSubmissionError(
        data?.error?.message || "Something went wrong. Please try again.",
        {
          code: data?.error?.code,
          fieldErrors: data?.error?.details as ContactFieldErrors | undefined,
        },
      );
    }
  } catch (err) {
    if (err instanceof ContactSubmissionError) {
      throw err;
    }
    if (axios.isAxiosError<ApiResponse<unknown>>(err)) {
      const apiErr = err.response?.data?.error;
      throw new ContactSubmissionError(
        apiErr?.message ||
          (err.response
            ? "Something went wrong. Please try again."
            : "Unable to reach the server. Please check your connection and try again."),
        {
          status: err.response?.status,
          code: apiErr?.code,
          fieldErrors: apiErr?.details as ContactFieldErrors | undefined,
        },
      );
    }
    throw new ContactSubmissionError("Something went wrong. Please try again.");
  }
}
