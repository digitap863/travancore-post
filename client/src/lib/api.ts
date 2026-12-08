import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:4000/api/v1";

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface RefreshResponse {
  success: boolean;
  data?: {
    accessToken: string;
  };
}

let onTokenRefreshed: ((accessToken: string) => void) | null = null;
let onAuthFailure: (() => void) | null = null;
let refreshPromise: Promise<string> | null = null;

/**
 * Registers auth store callbacks for token refresh and session expiration.
 */
export function configureApiAuth(handlers: {
  onTokenRefreshed: (accessToken: string) => void;
  onAuthFailure: () => void;
}): void {
  onTokenRefreshed = handlers.onTokenRefreshed;
  onAuthFailure = handlers.onAuthFailure;
}

function isAuthEndpoint(url?: string): boolean {
  if (!url) return false;
  return (
    url.includes("/auth/login") ||
    url.includes("/auth/refresh") ||
    url.includes("/auth/logout") ||
    url.includes("/auth/forgot-password") ||
    url.includes("/auth/reset-password")
  );
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (
      !originalRequest ||
      error.response?.status !== 401 ||
      originalRequest._retry ||
      isAuthEndpoint(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      // Share a single refresh request across concurrent 401s so refresh-token
      // rotation on the backend does not trigger reuse detection.
      if (!refreshPromise) {
        refreshPromise = api
          .post<RefreshResponse>("/auth/refresh")
          .then((res) => {
            const newAccessToken = res.data?.data?.accessToken;
            if (!res.data?.success || !newAccessToken) {
              throw new Error("Failed to refresh access token");
            }
            onTokenRefreshed?.(newAccessToken);
            return newAccessToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      await refreshPromise;
      return api(originalRequest);
    } catch (refreshError) {
      onAuthFailure?.();
      if (
        typeof window !== "undefined" &&
        !window.location.pathname.startsWith("/admin/login")
      ) {
        window.location.href = "/admin/login";
      }
      return Promise.reject(refreshError);
    }
  },
);
