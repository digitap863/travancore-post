import { create } from "zustand";
import {
  articleService,
  getApiErrorMessage,
  type ListArticlesParams,
} from "@/services/adminApi";
import type { Article, ArticleStats, PaginationMeta } from "@/types/api";

const EMPTY_STATS: ArticleStats = {
  scheduled: 0,
  published: 0,
  archived: 0,
  total: 0,
};

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 1,
};

interface ArticleStoreState {
  articles: Article[];
  stats: ArticleStats;
  pagination: PaginationMeta;
  loading: boolean;
  error: string | null;

  fetchArticles: (params?: ListArticlesParams) => Promise<void>;
  fetchStats: () => Promise<void>;
  deleteArticle: (id: string, params?: ListArticlesParams) => Promise<void>;
}

export const useArticleStore = create<ArticleStoreState>((set, get) => ({
  articles: [],
  stats: EMPTY_STATS,
  pagination: DEFAULT_PAGINATION,
  loading: true,
  error: null,

  fetchArticles: async (params) => {
    set({ loading: true, error: null });
    try {
      const res = await articleService.list(params);
      set({
        articles: res.items,
        pagination: res.pagination,
        loading: false,
      });
    } catch (err) {
      set({
        error: getApiErrorMessage(err, "Failed to load articles."),
        loading: false,
      });
    }
  },

  fetchStats: async () => {
    try {
      const stats = await articleService.getStats();
      set({ stats });
    } catch {
      // Keep previous stats on background refresh failure
    }
  },

  deleteArticle: async (id, params) => {
    await articleService.remove(id);
    await Promise.all([get().fetchArticles(params), get().fetchStats()]);
  },
}));
