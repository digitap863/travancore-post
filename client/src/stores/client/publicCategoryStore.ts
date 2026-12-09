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
  showInMenu: boolean;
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
  loading: boolean;
  loaded: boolean;
  fetchCategories: () => Promise<void>;
}

export const usePublicCategoryStore = create<PublicCategoryStoreState>(
  (set, get) => ({
    categories: [],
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

        const mapped: PublicCategory[] = data.data.categories
          .filter((c) => c.showInMenu !== false)
          .map((c) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            showInMenu: c.showInMenu,
            order: c.order,
            subs: (c.subcategories ?? c.children ?? []).filter(
              (s) => s.showInMenu !== false,
            ),
          }));

        set({ categories: mapped, loaded: true, loading: false });
      } catch {
        set({ loading: false });
      }
    },
  }),
);
