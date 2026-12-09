import { api } from "@/lib/api";
import type { AdminUser, AuthUser } from "@/types/auth";
import type { ApiResponse, PaginatedResult } from "@/types/common";

export const authService = {
  async getMe(): Promise<AuthUser> {
    const { data } = await api.get<ApiResponse<{ user: AuthUser }>>("/auth/me");
    if (!data.success || !data.data?.user) {
      throw new Error(data.error?.message || "Failed to fetch current user");
    }
    return data.data.user;
  },

  async logout(): Promise<void> {
    await api.post<ApiResponse<{ message: string }>>("/auth/logout");
  },
};

export const adminUserService = {
  async list(limit = 100): Promise<AdminUser[]> {
    const { data } = await api.get<ApiResponse<PaginatedResult<AdminUser>>>(
      "/admin/users",
      { params: { page: 1, limit } },
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to load users");
    }
    return data.data.items;
  },
};
