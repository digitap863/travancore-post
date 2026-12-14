import axios from "axios";
import type { ApiResponse } from "@/types/common";

export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiResponse<unknown>>(err)) {
    return err.response?.data?.error?.message || fallback;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}

export function getApiErrorCode(err: unknown): string | undefined {
  if (axios.isAxiosError<ApiResponse<unknown>>(err)) {
    return err.response?.data?.error?.code;
  }
  return undefined;
}

export function getApiFieldErrors(
  err: unknown,
): Record<string, string[] | undefined> | undefined {
  if (axios.isAxiosError<ApiResponse<unknown>>(err)) {
    return err.response?.data?.error?.details;
  }
  return undefined;
}

export function getApiErrorDetails<T = Record<string, unknown>>(
  err: unknown,
): T | undefined {
  if (axios.isAxiosError<ApiResponse<unknown>>(err)) {
    return err.response?.data?.error?.details as T | undefined;
  }
  return undefined;
}

export function getApiErrorStatus(err: unknown): number | undefined {
  if (axios.isAxiosError(err)) {
    return err.response?.status;
  }
  return undefined;
}
