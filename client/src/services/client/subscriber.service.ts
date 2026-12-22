import axios from "axios";
import { api } from "@/lib/api";
import type { ApiResponse } from "@/types/common";

export interface SubscribePayload {
  name: string;
  phone: string;
  email: string;
  source?: string;
}

export type SubscribeFieldErrors = Partial<
  Record<"name" | "phone" | "email", string[]>
>;

export class SubscribeError extends Error {
  readonly status?: number;
  readonly code?: string;
  readonly fieldErrors?: SubscribeFieldErrors;

  constructor(
    message: string,
    options?: {
      status?: number;
      code?: string;
      fieldErrors?: SubscribeFieldErrors;
    },
  ) {
    super(message);
    this.name = "SubscribeError";
    this.status = options?.status;
    this.code = options?.code;
    this.fieldErrors = options?.fieldErrors;
  }
}

export async function subscribeUser(payload: SubscribePayload): Promise<string> {
  try {
    const { data } = await api.post<ApiResponse<{ message: string }>>(
      "/subscribers",
      payload,
    );

    if (!data?.success) {
      throw new SubscribeError(
        data?.error?.message || "Failed to subscribe. Please try again.",
        { code: data?.error?.code },
      );
    }

    return data.data?.message || "Thank you for subscribing!";
  } catch (err) {
    if (err instanceof SubscribeError) throw err;

    if (axios.isAxiosError(err)) {
      const status = err.response?.status;
      const body = err.response?.data as
        | {
            error?: {
              code?: string;
              message?: string;
              details?: SubscribeFieldErrors;
            };
          }
        | undefined;

      throw new SubscribeError(
        body?.error?.message || "Failed to subscribe. Please try again.",
        {
          status,
          code: body?.error?.code,
          fieldErrors: body?.error?.details,
        },
      );
    }

    throw new SubscribeError("Failed to subscribe. Please try again.");
  }
}
