import { api } from "@/lib/api";
import type { AdminUser, AuthUser, UserRole } from "@/types/auth";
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

export interface ListAdminUsersParams {
  page?: number;
  limit?: number;
  role?: UserRole;
  isActive?: boolean;
  search?: string;
}

export interface CreateAdminUserPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  isActive: boolean;
}

export interface UpdateAdminUserPayload {
  name?: string;
  role?: UserRole;
  isActive?: boolean;
}

export const adminUserService = {
  async list(limit = 100): Promise<AdminUser[]> {
    const res = await this.listPaged({ page: 1, limit });
    return res.items;
  },

  async listPaged(
    params?: ListAdminUsersParams,
  ): Promise<PaginatedResult<AdminUser>> {
    const { data } = await api.get<ApiResponse<PaginatedResult<AdminUser>>>(
      "/admin/users",
      {
        params: {
          page: params?.page ?? 1,
          limit: params?.limit ?? 20,
          ...(params?.role ? { role: params.role } : {}),
          ...(params?.isActive !== undefined
            ? { isActive: String(params.isActive) }
            : {}),
          ...(params?.search ? { search: params.search } : {}),
        },
      },
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to load users");
    }
    return data.data;
  },

  async create(payload: CreateAdminUserPayload): Promise<AdminUser> {
    const { data } = await api.post<ApiResponse<{ user: AdminUser }>>(
      "/admin/users",
      payload,
    );
    if (!data.success || !data.data?.user) {
      throw new Error(data.error?.message || "Failed to create user");
    }
    return data.data.user;
  },

  async update(
    id: string,
    payload: UpdateAdminUserPayload,
  ): Promise<AdminUser> {
    const { data } = await api.patch<ApiResponse<{ user: AdminUser }>>(
      `/admin/users/${id}`,
      payload,
    );
    if (!data.success || !data.data?.user) {
      throw new Error(data.error?.message || "Failed to update user");
    }
    return data.data.user;
  },

  async resetPassword(id: string, password: string): Promise<void> {
    const { data } = await api.post<ApiResponse<{ message: string }>>(
      `/admin/users/${id}/reset-password`,
      { password },
    );
    if (!data.success) {
      throw new Error(data.error?.message || "Failed to reset password");
    }
  },

  async remove(id: string): Promise<void> {
    const { data } = await api.delete<ApiResponse<{ message: string }>>(
      `/admin/users/${id}`,
    );
    if (!data.success) {
      throw new Error(data.error?.message || "Failed to delete user");
    }
  },
};
