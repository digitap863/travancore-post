import { create } from "zustand";
import { getApiErrorMessage } from "@/services/admin/errors";
import {
  podcastService,
  type ListPodcastsParams,
} from "@/services/admin/podcast.service";
import type { PaginationMeta } from "@/types/common";
import type { Podcast } from "@/types/podcast";

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 1,
};

interface PodcastStoreState {
  podcasts: Podcast[];
  pagination: PaginationMeta;
  loading: boolean;
  error: string | null;

  fetchPodcasts: (params?: ListPodcastsParams) => Promise<void>;
  publishPodcast: (id: string, params?: ListPodcastsParams) => Promise<void>;
  unpublishPodcast: (id: string, params?: ListPodcastsParams) => Promise<void>;
  toggleFeatured: (
    id: string,
    isFeatured: boolean,
    params?: ListPodcastsParams,
  ) => Promise<void>;
  deletePodcast: (id: string, params?: ListPodcastsParams) => Promise<void>;
}

export const usePodcastStore = create<PodcastStoreState>((set, get) => ({
  podcasts: [],
  pagination: DEFAULT_PAGINATION,
  loading: true,
  error: null,

  fetchPodcasts: async (params) => {
    set({ loading: true, error: null });
    try {
      const res = await podcastService.list(params);
      set({
        podcasts: res.items,
        pagination: res.pagination,
        loading: false,
      });
    } catch (err) {
      set({
        error: getApiErrorMessage(err, "Failed to load podcasts."),
        loading: false,
      });
    }
  },

  publishPodcast: async (id, params) => {
    await podcastService.publish(id);
    await get().fetchPodcasts(params);
  },

  unpublishPodcast: async (id, params) => {
    await podcastService.unpublish(id);
    await get().fetchPodcasts(params);
  },

  toggleFeatured: async (id, isFeatured, params) => {
    await podcastService.update(id, { isFeatured });
    await get().fetchPodcasts(params);
  },

  deletePodcast: async (id, params) => {
    await podcastService.remove(id);
    await get().fetchPodcasts(params);
  },
}));
