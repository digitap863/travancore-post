import { create } from "zustand";
import { api } from "@/lib/api";

export interface PublicBilingualText {
  en: string;
  ml: string;
}

export interface PublicSubcategory {
  id: string;
  name: PublicBilingualText;
  slug: string;
  isQuickLink: boolean;
  order: number;
}

export interface PublicCategory {
  id: string;
  name: PublicBilingualText;
  slug: string;
  showInMenu: boolean;
  order: number;
  subs: PublicSubcategory[];
}

export interface PublicQuickLink {
  id: string;
  name: PublicBilingualText;
  href: string;
}

interface ApiCategoryNode {
  id: string;
  name: PublicBilingualText;
  slug: string;
  showInMenu: boolean;
  order: number;
  subcategories?: PublicSubcategory[];
  children?: PublicSubcategory[];
}

interface ApiCategoriesResponse {
  success: boolean;
  data?: {
    categories: ApiCategoryNode[];
  };
}

interface PublicCategoryStoreState {
  categories: PublicCategory[];
  quickLinks: PublicQuickLink[];
  loading: boolean;
  loaded: boolean;
  fetchCategories: () => Promise<void>;
}

export const usePublicCategoryStore = create<PublicCategoryStoreState>(
  (set, get) => ({
    categories: [],
    quickLinks: [],
    loading: false,
    loaded: false,

    fetchCategories: async () => {
      if (get().loaded || get().loading) return;
      set({ loading: true });

      try {
        const { data } = await api.get<ApiCategoriesResponse>("/categories");
        if (!data?.success || !Array.isArray(data.data?.categories)) {
          set({ loading: false });
          return;
        }

        const allActive = data.data.categories;

        const mapped: PublicCategory[] = allActive
          .filter((c) => c.showInMenu !== false)
          .map((c) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            showInMenu: c.showInMenu,
            order: c.order,
            subs: c.subcategories ?? c.children ?? [],
          }));

        const quickLinks: PublicQuickLink[] = [];
        for (const cat of allActive) {
          const subs = cat.subcategories ?? cat.children ?? [];
          for (const sub of subs) {
            if (sub.isQuickLink) {
              quickLinks.push({
                id: sub.id,
                name: sub.name,
                href: `/category/${cat.slug}/${sub.slug}`,
              });
            }
          }
        }

        set({ categories: mapped, quickLinks, loaded: true, loading: false });
      } catch {
        set({ loading: false });
      }
    },
  }),
);
