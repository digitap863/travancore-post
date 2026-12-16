import { api } from "@/lib/api";
import type {
  Article,
  ArticleSeo,
  ArticleStats,
  ArticleStatus,
} from "@/types/article";
import type { ApiResponse, PaginatedResult } from "@/types/common";
import type { MediaImage } from "@/types/media";

export interface ListArticlesParams {
  status?: ArticleStatus;
  category?: string;
  author?: string;
  search?: string;
  page?: number;
  limit?: number;
  sort?: string;
}

export interface CreateArticlePayload {
  title: string;
  summary: string;
  slug?: string;
  body: Record<string, unknown>;
  bodyHtml: string;
  coverImage?: MediaImage;
  category: string;
  subcategory?: string | null;
  tags: string[];
  keywords?: string[];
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
  keywords?: string[];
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

  async suggestKeywords(q: string): Promise<string[]> {
    const trimmed = q.trim();
    if (!trimmed) return [];
    const { data } = await api.get<ApiResponse<{ suggestions: string[] }>>(
      "/admin/articles/keywords/suggest",
      { params: { q: trimmed } },
    );
    if (!data.success || !Array.isArray(data.data?.suggestions)) {
      return [];
    }
    return data.data.suggestions;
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
