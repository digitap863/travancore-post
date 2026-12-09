import axios from "axios";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api, configureApiAuth } from "@/lib/api";
import { authService } from "@/services/adminApi";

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
  forgotPassword: (email: string) => Promise<string | null>;
  resetPassword: (
    token: string,
    newPassword: string,
    confirmPassword: string,
  ) => Promise<string | null>;
  logout: () => Promise<void>;
  fetchUser: () => Promise<AuthUser | null>;
  clearAuth: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      clearError: () => set({ error: null }),

      clearAuth: () =>
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        }),

      logout: async () => {
        try {
          await authService.logout();
        } finally {
          set({
            user: null,
            accessToken: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        }
      },

      fetchUser: async () => {
        try {
          const user = await authService.getMe();
          set({ user, isAuthenticated: true });
          return user;
        } catch {
          set({
            user: null,
            accessToken: null,
            isAuthenticated: false,
          });
          return null;
        }
      },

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

      forgotPassword: async (email: string) => {
        set({ isLoading: true, error: null });

        try {
          const { data: payload } = await api.post<{
            success: boolean;
            data?: { message?: string };
            error?: { message?: string };
          }>("/auth/forgot-password", { email });

          if (!payload?.success) {
            set({
              isLoading: false,
              error: payload?.error?.message || "Failed to send reset link.",
            });
            return null;
          }

          set({ isLoading: false, error: null });
          return (
            payload.data?.message ||
            "Password reset link has been sent to your email."
          );
        } catch (err) {
          let message = "Something went wrong. Please try again.";
          if (axios.isAxiosError<LoginResponse>(err) && err.response) {
            message =
              err.response.data?.error?.message ||
              err.response.data?.message ||
              "Failed to send reset link.";
          }
          set({ isLoading: false, error: message });
          return null;
        }
      },

      resetPassword: async (
        token: string,
        newPassword: string,
        confirmPassword: string,
      ) => {
        set({ isLoading: true, error: null });

        try {
          const { data: payload } = await api.post<{
            success: boolean;
            data?: { message?: string };
            error?: { message?: string };
          }>("/auth/reset-password", { token, newPassword, confirmPassword });

          if (!payload?.success) {
            set({
              isLoading: false,
              error: payload?.error?.message || "Failed to reset password.",
            });
            return null;
          }

          set({ isLoading: false, error: null });
          return (
            payload.data?.message ||
            "Password has been reset successfully. Please log in again."
          );
        } catch (err) {
          let message = "Something went wrong. Please try again.";
          if (axios.isAxiosError<LoginResponse>(err) && err.response) {
            message =
              err.response.data?.error?.message ||
              err.response.data?.message ||
              "Failed to reset password.";
          }
          set({ isLoading: false, error: message });
          return null;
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

configureApiAuth({
  onTokenRefreshed: (accessToken) => {
    useAuthStore.setState({ accessToken, isAuthenticated: true });
  },
  onAuthFailure: () => {
    useAuthStore.getState().clearAuth();
  },
});
