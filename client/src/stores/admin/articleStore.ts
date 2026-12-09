import { create } from "zustand";
import {
  articleService,
  getApiErrorMessage,
  type ListArticlesParams,
} from "@/services/adminApi";
import type { Article, ArticleStats, PaginationMeta } from "@/types/api";

const EMPTY_STATS: ArticleStats = {
  draft: 0,
  review: 0,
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

  waitingForReview: Article[];
  loadingDashboard: boolean;

  fetchArticles: (params?: ListArticlesParams) => Promise<void>;
  fetchStats: () => Promise<void>;
  fetchDashboard: (isAdmin: boolean) => Promise<void>;
  deleteArticle: (id: string, params?: ListArticlesParams) => Promise<void>;
}

export const useArticleStore = create<ArticleStoreState>((set, get) => ({
  articles: [],
  stats: EMPTY_STATS,
  pagination: DEFAULT_PAGINATION,
  loading: true,
  error: null,
  waitingForReview: [],
  loadingDashboard: true,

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

  fetchDashboard: async (isAdmin: boolean) => {
    set({ loadingDashboard: true });
    try {
      const [stats, reviewRes] = await Promise.all([
        articleService.getStats(),
        isAdmin
          ? articleService.list({
              status: "review",
              sort: "updatedAt",
              limit: 5,
              page: 1,
            })
          : Promise.resolve(null),
      ]);

      set({
        stats,
        waitingForReview: reviewRes ? reviewRes.items : [],
        loadingDashboard: false,
      });
    } catch {
      set({ loadingDashboard: false });
    }
  },

  deleteArticle: async (id, params) => {
    await articleService.remove(id);
    await Promise.all([get().fetchArticles(params), get().fetchStats()]);
  },
}));
