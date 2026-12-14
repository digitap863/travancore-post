import { create } from "zustand";
import {
  adminUserService,
  type CreateAdminUserPayload,
  type ListAdminUsersParams,
  type UpdateAdminUserPayload,
} from "@/services/admin/auth.service";
import { getApiErrorMessage } from "@/services/admin/errors";
import type { AdminUser } from "@/types/auth";
import type { PaginationMeta } from "@/types/common";

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 1,
};

interface UserStoreState {
  users: AdminUser[];
  pagination: PaginationMeta;
  loading: boolean;
  error: string | null;

  fetchUsers: (params?: ListAdminUsersParams) => Promise<void>;
  createUser: (
    payload: CreateAdminUserPayload,
    params?: ListAdminUsersParams,
  ) => Promise<AdminUser>;
  updateUser: (
    id: string,
    payload: UpdateAdminUserPayload,
    params?: ListAdminUsersParams,
  ) => Promise<AdminUser>;
  resetPassword: (id: string, password: string) => Promise<void>;
  deleteUser: (id: string, params?: ListAdminUsersParams) => Promise<void>;
}

export const useUserStore = create<UserStoreState>((set, get) => ({
  users: [],
  pagination: DEFAULT_PAGINATION,
  loading: true,
  error: null,

  fetchUsers: async (params) => {
    set({ loading: true, error: null });
    try {
      const res = await adminUserService.listPaged(params);
      set({
        users: res.items,
        pagination: res.pagination,
        loading: false,
      });
    } catch (err) {
      set({
        error: getApiErrorMessage(err, "Failed to load users."),
        loading: false,
      });
    }
  },

  createUser: async (payload, params) => {
    const user = await adminUserService.create(payload);
    await get().fetchUsers(params);
    return user;
  },

  updateUser: async (id, payload, params) => {
    const user = await adminUserService.update(id, payload);
    await get().fetchUsers(params);
    return user;
  },

  resetPassword: async (id, password) => {
    await adminUserService.resetPassword(id, password);
  },

  deleteUser: async (id, params) => {
    await adminUserService.remove(id);
    await get().fetchUsers(params);
  },
}));
