import { create } from "zustand";
import {
  adService,
  getApiErrorMessage,
  slotService,
  type UpdateSlotPayload,
} from "@/services/adminApi";
import type {
  Ad,
  AdLayoutSummary,
  AdSlot,
  AdStatus,
  PaginationMeta,
  SlotMapByLayout,
} from "@/types/api";

export interface ListAdsQuery {
  status?: AdStatus;
  slot?: string;
  advertiser?: string;
  page?: number;
  limit?: number;
}

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 1,
};

interface AdStoreState {
  ads: Ad[];
  pagination: PaginationMeta;
  loadingAds: boolean;
  adsError: string | null;

  slots: AdSlot[];
  layouts: AdLayoutSummary[];
  slotMap: SlotMapByLayout;
  loadingSlots: boolean;
  slotsError: string | null;

  fetchAds: (params?: ListAdsQuery) => Promise<void>;
  pauseAd: (id: string, params?: ListAdsQuery) => Promise<void>;
  resumeAd: (id: string, params?: ListAdsQuery) => Promise<void>;
  deleteAd: (id: string, params?: ListAdsQuery) => Promise<void>;

  fetchSlots: () => Promise<void>;
  fetchAdMap: () => Promise<void>;
  updateSlot: (id: string, payload: UpdateSlotPayload) => Promise<void>;
}

export const useAdStore = create<AdStoreState>((set, get) => ({
  ads: [],
  pagination: DEFAULT_PAGINATION,
  loadingAds: true,
  adsError: null,

  slots: [],
  layouts: [],
  slotMap: {},
  loadingSlots: true,
  slotsError: null,

  fetchAds: async (params) => {
    set({ loadingAds: true, adsError: null });
    try {
      const res = await adService.list(params);
      set({
        ads: res.items,
        pagination: res.pagination,
        loadingAds: false,
      });
    } catch (err) {
      set({
        adsError: getApiErrorMessage(err, "Failed to load ads."),
        loadingAds: false,
      });
    }
  },

  pauseAd: async (id, params) => {
    await adService.pause(id);
    await get().fetchAds(params);
  },

  resumeAd: async (id, params) => {
    await adService.resume(id);
    await get().fetchAds(params);
  },

  deleteAd: async (id, params) => {
    await adService.remove(id);
    await get().fetchAds(params);
  },

  fetchSlots: async () => {
    set({ loadingSlots: true, slotsError: null });
    try {
      const [slots, slotMap, layouts] = await Promise.all([
        slotService.list(),
        slotService.getMap(),
        slotService.listLayouts(),
      ]);
      set({
        slots,
        slotMap,
        layouts,
        loadingSlots: false,
      });
    } catch (err) {
      set({
        slotsError: getApiErrorMessage(err, "Failed to load slots."),
        loadingSlots: false,
      });
    }
  },

  fetchAdMap: async () => {
    set({ loadingSlots: true, slotsError: null });
    try {
      const [slotMap, layouts] = await Promise.all([
        slotService.getMap(),
        slotService.listLayouts(),
      ]);
      set({
        slotMap,
        layouts,
        loadingSlots: false,
      });
    } catch (err) {
      set({
        slotsError: getApiErrorMessage(err, "Failed to load ad map."),
        loadingSlots: false,
      });
    }
  },

  updateSlot: async (id, payload) => {
    await slotService.update(id, payload);
    await get().fetchSlots();
  },
}));
