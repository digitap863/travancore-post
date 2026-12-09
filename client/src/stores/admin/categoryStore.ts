import { create } from "zustand";
import {
  categoryService,
  getApiErrorMessage,
  subcategoryService,
  type CreateCategoryPayload,
  type CreateSubcategoryPayload,
  type UpdateCategoryPayload,
  type UpdateSubcategoryPayload,
} from "@/services/adminApi";
import { usePublicCategoryStore } from "@/stores/client/publicCategoryStore";
import type { Category, Subcategory } from "@/types/api";

interface CategoryStoreState {
  categories: Category[];
  loading: boolean;
  error: string | null;
  subcategoriesByCategory: Record<string, Subcategory[]>;
  loadingSubsByCategory: Record<string, boolean>;
  reordering: boolean;

  fetchCategories: () => Promise<void>;
  fetchSubcategories: (categoryId: string) => Promise<void>;
  createCategory: (payload: CreateCategoryPayload) => Promise<Category>;
  updateCategory: (
    id: string,
    payload: UpdateCategoryPayload,
  ) => Promise<Category>;
  deleteCategory: (id: string) => Promise<void>;
  reorderCategories: (items: { id: string; order: number }[]) => Promise<void>;

  createSubcategory: (
    payload: CreateSubcategoryPayload,
  ) => Promise<Subcategory>;
  updateSubcategory: (
    id: string,
    payload: UpdateSubcategoryPayload,
  ) => Promise<Subcategory>;
  deleteSubcategory: (id: string, categoryId: string) => Promise<void>;
  reorderSubcategories: (
    categoryId: string,
    items: { id: string; order: number }[],
  ) => Promise<void>;
}

export const useCategoryStore = create<CategoryStoreState>((set, get) => ({
  categories: [],
  loading: true,
  error: null,
  subcategoriesByCategory: {},
  loadingSubsByCategory: {},
  reordering: false,

  fetchCategories: async () => {
    set({ loading: true, error: null });
    try {
      const items = await categoryService.list();
      const sorted = items.slice().sort((a, b) => a.order - b.order);

      const subMap: Record<string, Subcategory[]> = {};
      for (const cat of sorted) {
        subMap[cat.id] = (cat.subcategories ?? [])
          .slice()
          .sort((a, b) => a.order - b.order);
      }

      set({
        categories: sorted,
        subcategoriesByCategory: subMap,
        loading: false,
      });
      usePublicCategoryStore.setState({ loaded: false });
    } catch (err) {
      set({
        error: getApiErrorMessage(err, "Failed to load categories."),
        loading: false,
      });
    }
  },

  fetchSubcategories: async (categoryId: string) => {
    set((state) => ({
      loadingSubsByCategory: {
        ...state.loadingSubsByCategory,
        [categoryId]: true,
      },
    }));

    try {
      const subs = await subcategoryService.list(categoryId);
      set((state) => ({
        subcategoriesByCategory: {
          ...state.subcategoriesByCategory,
          [categoryId]: subs.slice().sort((a, b) => a.order - b.order),
        },
        loadingSubsByCategory: {
          ...state.loadingSubsByCategory,
          [categoryId]: false,
        },
      }));
    } catch (err) {
      set((state) => ({
        loadingSubsByCategory: {
          ...state.loadingSubsByCategory,
          [categoryId]: false,
        },
      }));
      throw err;
    }
  },

  createCategory: async (payload) => {
    const created = await categoryService.create(payload);
    await get().fetchCategories();
    return created;
  },

  updateCategory: async (id, payload) => {
    const updated = await categoryService.update(id, payload);
    await get().fetchCategories();
    return updated;
  },

  deleteCategory: async (id) => {
    await categoryService.remove(id);
    await get().fetchCategories();
  },

  reorderCategories: async (items) => {
    set({ reordering: true });
    try {
      await categoryService.reorder(items);
      await get().fetchCategories();
    } finally {
      set({ reordering: false });
    }
  },

  createSubcategory: async (payload) => {
    const created = await subcategoryService.create(payload);
    await Promise.all([
      get().fetchCategories(),
      get().fetchSubcategories(payload.category),
    ]);
    return created;
  },

  updateSubcategory: async (id, payload) => {
    const updated = await subcategoryService.update(id, payload);
    await Promise.all([
      get().fetchCategories(),
      get().fetchSubcategories(updated.category),
    ]);
    return updated;
  },

  deleteSubcategory: async (id, categoryId) => {
    await subcategoryService.remove(id);
    await Promise.all([
      get().fetchCategories(),
      get().fetchSubcategories(categoryId),
    ]);
  },

  reorderSubcategories: async (categoryId, items) => {
    set({ reordering: true });
    try {
      const updated = await subcategoryService.reorder(categoryId, items);
      set((state) => ({
        subcategoriesByCategory: {
          ...state.subcategoriesByCategory,
          [categoryId]: updated.slice().sort((a, b) => a.order - b.order),
        },
      }));
      await get().fetchCategories();
    } finally {
      set({ reordering: false });
    }
  },
}));
