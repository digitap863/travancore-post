import { create } from "zustand";
import {
  fetchPublicPodcasts,
  type PublicPodcastCard,
} from "@/services/client/podcast.service";

interface PublicPodcastStoreState {
  items: PublicPodcastCard[];
  total: number;
  page: number;
  limit: number;
  loading: boolean;
  error: string | null;
  fetchList: (params?: {
    page?: number;
    limit?: number;
  }) => Promise<void>;
}

export const usePublicPodcastStore = create<PublicPodcastStoreState>((set) => ({
  items: [],
  total: 0,
  page: 1,
  limit: 12,
  loading: true,
  error: null,

  fetchList: async (params) => {
    set({ loading: true, error: null });
    try {
      const res = await fetchPublicPodcasts(params);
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
        error: "Failed to load podcasts.",
      });
    }
  },
}));
