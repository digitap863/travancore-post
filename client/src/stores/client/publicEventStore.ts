import { create } from "zustand";
import {
  fetchPublicEvents,
  type PublicEventItem,
} from "@/services/client/event.service";

interface PublicEventStoreState {
  items: PublicEventItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
  fetchList: (params?: {
    page?: number;
    limit?: number;
  }) => Promise<void>;
}

export const usePublicEventStore = create<PublicEventStoreState>((set) => ({
  items: [],
  total: 0,
  page: 1,
  limit: 9,
  totalPages: 1,
  loading: true,
  error: null,

  fetchList: async (params) => {
    set({ loading: true, error: null });
    try {
      const res = await fetchPublicEvents(params);
      set({
        items: res.items,
        total: res.total,
        page: res.page,
        limit: res.limit,
        totalPages: res.totalPages,
        loading: false,
      });
    } catch {
      set({
        items: [],
        total: 0,
        totalPages: 1,
        loading: false,
        error: "Failed to load events.",
      });
    }
  },
}));
