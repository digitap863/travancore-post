import { create } from "zustand";
import {
  searchPublicArticles,
  type PublicArticleCard,
} from "@/services/client/article.service";
import type { ArticleLanguage } from "@/types/article";

interface PublicSearchStoreState {
  items: PublicArticleCard[];
  total: number;
  page: number;
  limit: number;
  loading: boolean;
  error: string | null;
  search: (params: {
    q: string;
    lang?: ArticleLanguage;
    category?: string;
    page?: number;
    limit?: number;
  }) => Promise<void>;
  reset: () => void;
}

export const usePublicSearchStore = create<PublicSearchStoreState>((set) => ({
  items: [],
  total: 0,
  page: 1,
  limit: 12,
  loading: false,
  error: null,

  search: async (params) => {
    const trimmed = params.q.trim();
    if (trimmed.length < 2) {
      set({
        items: [],
        total: 0,
        page: 1,
        loading: false,
        error:
          trimmed.length === 1
            ? "Please enter at least 2 characters to search."
            : null,
      });
      return;
    }

    set({ loading: true, error: null });
    try {
      const res = await searchPublicArticles({
        ...params,
        q: trimmed,
      });
      set({
        items: res.items,
        total: res.total,
        page: res.page,
        limit: res.limit,
        loading: false,
      });
    } catch {
      set({
        items: [],
        total: 0,
        loading: false,
        error: "Failed to search articles. Please try again.",
      });
    }
  },

  reset: () =>
    set({
      items: [],
      total: 0,
      page: 1,
      loading: false,
      error: null,
    }),
}));
