import { create } from "zustand";
import type { PublicArticleCard } from "@/services/client/article.service";
import type { ArticleLanguage } from "@/types/article";
import { api } from "@/lib/api";

interface PublicArticlesApiResponse {
  success: boolean;
  data?: {
    items: (PublicArticleCard & { _id?: string })[];
  };
}

interface PublicArticleStoreState {
  lang: ArticleLanguage;
  articlesByCategory: Record<string, PublicArticleCard[]>;
  loadingByCategory: Record<string, boolean>;
  setLang: (lang: ArticleLanguage) => void;
  fetchByCategory: (params: {
    lang?: ArticleLanguage;
    category?: string;
    limit?: number;
  }) => Promise<PublicArticleCard[]>;
}

export const usePublicArticleStore = create<PublicArticleStoreState>(
  (set, get) => ({
    lang: "ml",
    articlesByCategory: {},
    loadingByCategory: {},

    setLang: (lang) => set({ lang }),

    fetchByCategory: async ({ lang, category = "all", limit = 10 }) => {
      const targetLang = lang ?? get().lang;
      const cacheKey = `${targetLang}:${category}`;

      set((state) => ({
        loadingByCategory: { ...state.loadingByCategory, [cacheKey]: true },
      }));

      try {
        const { data } = await api.get<PublicArticlesApiResponse>("/articles", {
          params: {
            lang: targetLang,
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
                language: item.language,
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
