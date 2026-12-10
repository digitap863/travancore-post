import { create } from "zustand";
import {
  fetchPublicPageAds,
  type PublicPageSlotsMap,
} from "@/services/client/ad.service";
import type { ArticleLanguage } from "@/types/article";

interface PublicAdStoreState {
  slots: PublicPageSlotsMap;
  loading: boolean;
  failed: boolean;
  activeKey: string | null;
  fetchPageAds: (params: {
    layout: string;
    lang: ArticleLanguage;
    category?: string;
    force?: boolean;
  }) => Promise<void>;
}

export const usePublicAdStore = create<PublicAdStoreState>((set, get) => ({
  slots: {},
  loading: false,
  failed: false,
  activeKey: null,

  fetchPageAds: async ({ layout, lang, category, force = false }) => {
    const key = `${layout}:${lang}:${category ?? ""}`;
    if (!force && get().activeKey === key && !get().loading) {
      return;
    }

    set({ loading: true, failed: false, activeKey: key });
    try {
      const nextSlots = await fetchPublicPageAds({ layout, lang, category });
      set({
        slots: nextSlots,
        loading: false,
        failed: false,
      });
    } catch {
      set({
        slots: {},
        loading: false,
        failed: true,
      });
    }
  },
}));
