import { create } from "zustand";
import {
  contactService,
  type BulkContactAction,
  type ListContactMessagesParams,
} from "@/services/admin/contact.service";
import { getApiErrorMessage } from "@/services/admin/errors";
import type { PaginationMeta } from "@/types/common";
import type { ContactMessageListItem, ContactStats } from "@/types/contact";

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 1,
};

const DEFAULT_STATS: ContactStats = {
  new: 0,
  read: 0,
  replied: 0,
  archived: 0,
  total: 0,
  last7Days: 0,
  failedEmails: 0,
};

interface ContactStoreState {
  messages: ContactMessageListItem[];
  pagination: PaginationMeta;
  stats: ContactStats;
  newCount: number;
  industries: string[];
  lastParams: ListContactMessagesParams;
  loading: boolean;
  error: string | null;

  fetchOptions: () => Promise<void>;
  fetchStats: () => Promise<void>;
  fetchMessages: (params?: ListContactMessagesParams) => Promise<void>;
  bulkAction: (
    ids: string[],
    action: BulkContactAction,
    params?: ListContactMessagesParams,
  ) => Promise<number>;
  deleteMessage: (
    id: string,
    params?: ListContactMessagesParams,
  ) => Promise<void>;
}

export const useContactStore = create<ContactStoreState>((set, get) => ({
  messages: [],
  pagination: DEFAULT_PAGINATION,
  stats: DEFAULT_STATS,
  newCount: 0,
  industries: [],
  lastParams: { page: 1, limit: 20 },
  loading: true,
  error: null,

  fetchOptions: async () => {
    if (get().industries.length > 0) return;
    try {
      const res = await contactService.getOptions();
      set({ industries: res.industries });
    } catch {
      // Keep empty list if options fail; filter gracefully disables/uses fallback
    }
  },

  fetchStats: async () => {
    try {
      const stats = await contactService.getStats();
      set({ stats, newCount: stats.new });
    } catch {
      // Silently ignore background stats refresh failure
    }
  },

  fetchMessages: async (params = {}) => {
    set({ loading: true, error: null, lastParams: params });
    try {
      const [listRes, statsRes] = await Promise.all([
        contactService.list(params),
        contactService.getStats().catch(() => get().stats),
      ]);
      set({
        messages: listRes.items,
        pagination: listRes.pagination,
        stats: statsRes,
        newCount: statsRes.new,
        loading: false,
      });
    } catch (err) {
      set({
        error: getApiErrorMessage(err, "Failed to load contact messages."),
        loading: false,
      });
    }
  },

  bulkAction: async (ids, action, params) => {
    const res = await contactService.bulk(ids, action);
    await get().fetchMessages(params ?? get().lastParams);
    return res.affectedCount;
  },

  deleteMessage: async (id, params) => {
    await contactService.remove(id);
    await get().fetchMessages(params ?? get().lastParams);
  },
}));
