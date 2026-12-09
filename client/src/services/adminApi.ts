import axios from "axios";
import { api } from "@/lib/api";
import type {
  ApiResponse,
  AuthUser,
  BilingualText,
  Category,
  PaginatedResult,
  Subcategory,
} from "@/types/api";

export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiResponse<unknown>>(err)) {
    return err.response?.data?.error?.message || fallback;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}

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

export interface CreateCategoryPayload {
  name: BilingualText;
  slug: string;
  showInMenu: boolean;
  order?: number;
  isActive: boolean;
}

export interface UpdateCategoryPayload {
  name?: BilingualText;
  slug?: string;
  showInMenu?: boolean;
  order?: number;
  isActive?: boolean;
}

export interface CreateSubcategoryPayload {
  name: BilingualText;
  slug: string;
  category: string;
  isQuickLink: boolean;
  order?: number;
  isActive: boolean;
}

export interface UpdateSubcategoryPayload {
  name?: BilingualText;
  slug?: string;
  category?: string;
  isQuickLink?: boolean;
  order?: number;
  isActive?: boolean;
}

export const categoryService = {
  async list(): Promise<Category[]> {
    const { data } = await api.get<ApiResponse<PaginatedResult<Category>>>(
      "/admin/categories",
      { params: { page: 1, limit: 100 } },
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to load categories");
    }
    return data.data.items;
  },

  async create(payload: CreateCategoryPayload): Promise<Category> {
    const { data } = await api.post<ApiResponse<{ category: Category }>>(
      "/admin/categories",
      payload,
    );
    if (!data.success || !data.data?.category) {
      throw new Error(data.error?.message || "Failed to create category");
    }
    return data.data.category;
  },

  async update(id: string, payload: UpdateCategoryPayload): Promise<Category> {
    const { data } = await api.patch<ApiResponse<{ category: Category }>>(
      `/admin/categories/${id}`,
      payload,
    );
    if (!data.success || !data.data?.category) {
      throw new Error(data.error?.message || "Failed to update category");
    }
    return data.data.category;
  },

  async remove(id: string): Promise<void> {
    const { data } = await api.delete<ApiResponse<{ message: string }>>(
      `/admin/categories/${id}`,
    );
    if (!data.success) {
      throw new Error(data.error?.message || "Failed to delete category");
    }
  },

  async reorder(items: { id: string; order: number }[]): Promise<Category[]> {
    const { data } = await api.patch<ApiResponse<{ categories: Category[] }>>(
      "/admin/categories/reorder",
      { items },
    );
    if (!data.success || !data.data?.categories) {
      throw new Error(data.error?.message || "Failed to reorder categories");
    }
    return data.data.categories;
  },
};

export const subcategoryService = {
  async list(categoryId?: string): Promise<Subcategory[]> {
    const { data } = await api.get<ApiResponse<PaginatedResult<Subcategory>>>(
      "/admin/subcategories",
      { params: { page: 1, limit: 100, ...(categoryId ? { category: categoryId } : {}) } },
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to load subcategories");
    }
    return data.data.items;
  },

  async create(payload: CreateSubcategoryPayload): Promise<Subcategory> {
    const { data } = await api.post<ApiResponse<{ subcategory: Subcategory }>>(
      "/admin/subcategories",
      payload,
    );
    if (!data.success || !data.data?.subcategory) {
      throw new Error(data.error?.message || "Failed to create subcategory");
    }
    return data.data.subcategory;
  },

  async update(
    id: string,
    payload: UpdateSubcategoryPayload,
  ): Promise<Subcategory> {
    const { data } = await api.patch<ApiResponse<{ subcategory: Subcategory }>>(
      `/admin/subcategories/${id}`,
      payload,
    );
    if (!data.success || !data.data?.subcategory) {
      throw new Error(data.error?.message || "Failed to update subcategory");
    }
    return data.data.subcategory;
  },

  async remove(id: string): Promise<void> {
    const { data } = await api.delete<ApiResponse<{ message: string }>>(
      `/admin/subcategories/${id}`,
    );
    if (!data.success) {
      throw new Error(data.error?.message || "Failed to delete subcategory");
    }
  },

  async reorder(
    category: string,
    items: { id: string; order: number }[],
  ): Promise<Subcategory[]> {
    const { data } = await api.patch<
      ApiResponse<{ subcategories: Subcategory[] }>
    >("/admin/subcategories/reorder", { category, items });
    if (!data.success || !data.data?.subcategories) {
      throw new Error(data.error?.message || "Failed to reorder subcategories");
    }
    return data.data.subcategories;
  },
};
