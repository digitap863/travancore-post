import { create } from "zustand";
import { getApiErrorMessage } from "@/services/admin/errors";
import {
  eventService,
  type ListEventsParams,
} from "@/services/admin/event.service";
import type { PaginationMeta } from "@/types/common";
import type { AdminEventListItem } from "@/types/event";

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 1,
};

interface EventStoreState {
  events: AdminEventListItem[];
  pagination: PaginationMeta;
  loading: boolean;
  error: string | null;

  fetchEvents: (params?: ListEventsParams) => Promise<void>;
  publishEvent: (id: string, params?: ListEventsParams) => Promise<void>;
  unpublishEvent: (id: string, params?: ListEventsParams) => Promise<void>;
  deleteEvent: (id: string, params?: ListEventsParams) => Promise<void>;
}

export const useEventStore = create<EventStoreState>((set, get) => ({
  events: [],
  pagination: DEFAULT_PAGINATION,
  loading: true,
  error: null,

  fetchEvents: async (params) => {
    set({ loading: true, error: null });
    try {
      const res = await eventService.list(params);
      set({
        events: res.items,
        pagination: res.pagination,
        loading: false,
      });
    } catch (err) {
      set({
        error: getApiErrorMessage(err, "Failed to load events."),
        loading: false,
      });
    }
  },

  publishEvent: async (id, params) => {
    await eventService.publish(id);
    await get().fetchEvents(params);
  },

  unpublishEvent: async (id, params) => {
    await eventService.unpublish(id);
    await get().fetchEvents(params);
  },

  deleteEvent: async (id, params) => {
    await eventService.remove(id);
    await get().fetchEvents(params);
  },
}));
