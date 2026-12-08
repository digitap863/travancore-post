import axios from "axios";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type UserRole = "admin" | "editor";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface LoginResponse {
  success: boolean;
  data?: {
    accessToken: string;
    user: AuthUser;
  };
  error?: {
    code?: string;
    message?: string;
  };
  message?: string;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  clearError: () => void;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:4000/api/v1";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      clearError: () => set({ error: null }),

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });

        try {
          const { data: payload } = await api.post<LoginResponse>(
            "/auth/login",
            { email, password },
          );

          if (!payload?.success || !payload.data) {
            set({
              isLoading: false,
              error:
                payload?.error?.message ||
                payload?.message ||
                "Invalid email or password.",
              user: null,
              accessToken: null,
              isAuthenticated: false,
            });
            return false;
          }

          set({
            user: payload.data.user,
            accessToken: payload.data.accessToken,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          return true;
        } catch (err) {
          let message = "Something went wrong. Please try again.";
          if (axios.isAxiosError<LoginResponse>(err) && err.response) {
            message =
              err.response.data?.error?.message ||
              err.response.data?.message ||
              "Invalid email or password.";
          }

          set({
            isLoading: false,
            error: message,
            user: null,
            accessToken: null,
            isAuthenticated: false,
          });
          return false;
        }
      },
    }),
    {
      name: "travancore-auth",
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
