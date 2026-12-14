import { create } from "zustand";
import type { PublicArticleCard } from "@/services/client/article.service";
import { api } from "@/lib/api";

interface PublicArticlesApiResponse {
  success: boolean;
  data?: {
    items: (PublicArticleCard & { _id?: string })[];
  };
}

interface PublicArticleStoreState {
  articlesByCategory: Record<string, PublicArticleCard[]>;
  loadingByCategory: Record<string, boolean>;
  fetchByCategory: (params: {
    category?: string;
    limit?: number;
  }) => Promise<PublicArticleCard[]>;
}

export const usePublicArticleStore = create<PublicArticleStoreState>(
  (set) => ({
    articlesByCategory: {},
    loadingByCategory: {},

    fetchByCategory: async ({ category = "all", limit = 10 }) => {
      const cacheKey = category;

      set((state) => ({
        loadingByCategory: { ...state.loadingByCategory, [cacheKey]: true },
      }));

      try {
        const { data } = await api.get<PublicArticlesApiResponse>("/articles", {
          params: {
            limit,
            ...(category !== "all" ? { category } : {}),
          },
        });

        const items: PublicArticleCard[] =
          data?.success && Array.isArray(data.data?.items)
            ? data.data.items.map((item) => ({
                id: item.id ?? item._id ?? item.slug,
                slug: item.slug,
                title: item.title,
                summary: item.summary,
                coverImage: item.coverImage ?? null,
                category: item.category,
                subcategory: item.subcategory ?? null,
                publishedAt: item.publishedAt,
              }))
            : [];

        set((state) => ({
          articlesByCategory: {
            ...state.articlesByCategory,
            [cacheKey]: items,
          },
          loadingByCategory: {
            ...state.loadingByCategory,
            [cacheKey]: false,
          },
        }));

        return items;
      } catch {
        set((state) => ({
          loadingByCategory: {
            ...state.loadingByCategory,
            [cacheKey]: false,
          },
        }));
        return [];
      }
    },
  }),
);
