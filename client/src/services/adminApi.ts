import axios from "axios";
import { api } from "@/lib/api";
import type {
  AdminUser,
  ApiResponse,
  Article,
  ArticleLanguage,
  ArticleSeo,
  ArticleStats,
  ArticleStatus,
  ArticleTranslationRef,
  AuthUser,
  BilingualText,
  Category,
  MediaImage,
  PaginatedResult,
  SignedUploadParams,
  Subcategory,
  Tag,
  TagListResult,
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

export const mediaService = {
  async signUpload(type: string, fileSize: number): Promise<SignedUploadParams> {
    const { data } = await api.post<ApiResponse<SignedUploadParams>>(
      "/admin/media/sign",
      { type, fileSize },
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to sign media upload");
    }
    return data.data;
  },

  async uploadToCloudinary(
    file: File,
    signed: SignedUploadParams,
    onProgress?: (percent: number) => void,
  ): Promise<{ url: string; publicId: string }> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", signed.apiKey);
    formData.append("timestamp", String(signed.timestamp));
    formData.append("signature", signed.signature);
    formData.append("folder", signed.folder);
    formData.append("allowed_formats", signed.allowedFormats);

    const endpoint = `https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`;
    const { data } = await axios.post<{
      secure_url: string;
      public_id: string;
    }>(endpoint, formData, {
      onUploadProgress: (event) => {
        if (event.total && onProgress) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      },
    });

    return {
      url: data.secure_url,
      publicId: data.public_id,
    };
  },
};

export const tagService = {
  async list(params?: {
    search?: string;
    status?: "active" | "inactive" | "all";
    page?: number;
    limit?: number;
  }): Promise<TagListResult> {
    const { data } = await api.get<ApiResponse<TagListResult>>("/admin/tags", {
      params: {
        status: params?.status ?? "active",
        page: params?.page ?? 1,
        limit: params?.limit ?? 20,
        ...(params?.search ? { search: params.search } : {}),
      },
    });
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to load tags");
    }
    return data.data;
  },

  async quickCreate(name: {
    en: string;
    ml?: string;
  }): Promise<{ tag: Tag; existing: boolean }> {
    const { data } = await api.post<
      ApiResponse<{ tag: Tag; existing: boolean }>
    >("/admin/tags", { name });
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to create tag");
    }
    return data.data;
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

export interface ListArticlesParams {
  status?: ArticleStatus;
  language?: ArticleLanguage;
  category?: string;
  author?: string;
  search?: string;
  page?: number;
  limit?: number;
  sort?: string;
}

export interface CreateArticlePayload {
  language: ArticleLanguage;
  title: string;
  summary: string;
  slug?: string;
  body: Record<string, unknown>;
  bodyHtml: string;
  coverImage?: MediaImage;
  category: string;
  subcategory?: string | null;
  tags: string[];
  translationOf?: string;
  seo?: ArticleSeo;
}

export interface UpdateArticlePayload {
  title?: string;
  summary?: string;
  slug?: string;
  body?: Record<string, unknown>;
  bodyHtml?: string;
  coverImage?: MediaImage | null;
  category?: string;
  subcategory?: string | null;
  tags?: string[];
  seo?: ArticleSeo | null;
}

export const articleService = {
  async list(params?: ListArticlesParams): Promise<PaginatedResult<Article>> {
    const { data } = await api.get<ApiResponse<PaginatedResult<Article>>>(
      "/admin/articles",
      { params },
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to load articles");
    }
    return data.data;
  },

  async getById(id: string): Promise<Article> {
    const { data } = await api.get<ApiResponse<{ article: Article }>>(
      `/admin/articles/${id}`,
    );
    if (!data.success || !data.data?.article) {
      throw new Error(data.error?.message || "Failed to load article");
    }
    return data.data.article;
  },

  async getTranslations(id: string): Promise<ArticleTranslationRef[]> {
    const { data } = await api.get<
      ApiResponse<{ translations: ArticleTranslationRef[] }>
    >(`/admin/articles/${id}/translations`);
    if (!data.success || !data.data?.translations) {
      throw new Error(data.error?.message || "Failed to load translations");
    }
    return data.data.translations;
  },

  async create(payload: CreateArticlePayload): Promise<Article> {
    const { data } = await api.post<ApiResponse<{ article: Article }>>(
      "/admin/articles",
      payload,
    );
    if (!data.success || !data.data?.article) {
      throw new Error(data.error?.message || "Failed to create article");
    }
    return data.data.article;
  },

  async update(id: string, payload: UpdateArticlePayload): Promise<Article> {
    const { data } = await api.patch<ApiResponse<{ article: Article }>>(
      `/admin/articles/${id}`,
      payload,
    );
    if (!data.success || !data.data?.article) {
      throw new Error(data.error?.message || "Failed to update article");
    }
    return data.data.article;
  },

  async remove(id: string): Promise<void> {
    const { data } = await api.delete<ApiResponse<{ message: string }>>(
      `/admin/articles/${id}`,
    );
    if (!data.success) {
      throw new Error(data.error?.message || "Failed to delete article");
    }
  },

  async getStats(): Promise<ArticleStats> {
    const { data } = await api.get<ApiResponse<{ stats: ArticleStats }>>(
      "/admin/articles/stats",
    );
    if (!data.success || !data.data?.stats) {
      throw new Error(data.error?.message || "Failed to load article stats");
    }
    return data.data.stats;
  },

  async submit(id: string): Promise<Article> {
    const { data } = await api.post<ApiResponse<{ article: Article }>>(
      `/admin/articles/${id}/submit`,
    );
    if (!data.success || !data.data?.article) {
      throw new Error(data.error?.message || "Failed to submit article");
    }
    return data.data.article;
  },

  async reject(id: string, note: string): Promise<Article> {
    const { data } = await api.post<ApiResponse<{ article: Article }>>(
      `/admin/articles/${id}/reject`,
      { note },
    );
    if (!data.success || !data.data?.article) {
      throw new Error(data.error?.message || "Failed to send article back");
    }
    return data.data.article;
  },

  async schedule(id: string, scheduledAt: string): Promise<Article> {
    const { data } = await api.post<ApiResponse<{ article: Article }>>(
      `/admin/articles/${id}/schedule`,
      { scheduledAt },
    );
    if (!data.success || !data.data?.article) {
      throw new Error(data.error?.message || "Failed to schedule article");
    }
    return data.data.article;
  },

  async publish(id: string): Promise<Article> {
    const { data } = await api.post<ApiResponse<{ article: Article }>>(
      `/admin/articles/${id}/publish`,
    );
    if (!data.success || !data.data?.article) {
      throw new Error(data.error?.message || "Failed to publish article");
    }
    return data.data.article;
  },

  async unschedule(id: string): Promise<Article> {
    const { data } = await api.post<ApiResponse<{ article: Article }>>(
      `/admin/articles/${id}/unschedule`,
    );
    if (!data.success || !data.data?.article) {
      throw new Error(data.error?.message || "Failed to unschedule article");
    }
    return data.data.article;
  },

  async archive(id: string): Promise<Article> {
    const { data } = await api.post<ApiResponse<{ article: Article }>>(
      `/admin/articles/${id}/archive`,
    );
    if (!data.success || !data.data?.article) {
      throw new Error(data.error?.message || "Failed to archive article");
    }
    return data.data.article;
  },

  async restore(id: string): Promise<Article> {
    const { data } = await api.post<ApiResponse<{ article: Article }>>(
      `/admin/articles/${id}/restore`,
    );
    if (!data.success || !data.data?.article) {
      throw new Error(data.error?.message || "Failed to restore article");
    }
    return data.data.article;
  },
};
