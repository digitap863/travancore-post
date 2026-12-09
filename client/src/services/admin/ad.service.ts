import { api } from "@/lib/api";
import type {
  Ad,
  AdFormatKey,
  AdLayoutSummary,
  AdSlot,
  AdStatus,
  SlotMapByLayout,
} from "@/types/ad";
import type { ArticleLanguage } from "@/types/article";
import type { ApiResponse, PaginatedResult } from "@/types/common";
import type { MediaImage } from "@/types/media";

export interface UpdateSlotPayload {
  name?: string;
  isActive?: boolean;
  order?: number;
}

export const slotService = {
  async list(params?: {
    layout?: string;
    format?: AdFormatKey;
  }): Promise<AdSlot[]> {
    const { data } = await api.get<ApiResponse<{ slots: AdSlot[] }>>(
      "/admin/slots",
      { params },
    );
    if (!data.success || !data.data?.slots) {
      throw new Error(data.error?.message || "Failed to load slots");
    }
    return data.data.slots;
  },

  async update(id: string, payload: UpdateSlotPayload): Promise<AdSlot> {
    const { data } = await api.patch<ApiResponse<{ slot: AdSlot }>>(
      `/admin/slots/${id}`,
      payload,
    );
    if (!data.success || !data.data?.slot) {
      throw new Error(data.error?.message || "Failed to update slot");
    }
    return data.data.slot;
  },

  async getMap(): Promise<SlotMapByLayout> {
    const { data } = await api.get<ApiResponse<{ layouts: SlotMapByLayout }>>(
      "/admin/slots/map",
    );
    if (!data.success || !data.data?.layouts) {
      throw new Error(data.error?.message || "Failed to load ad map");
    }
    return data.data.layouts;
  },

  async listLayouts(): Promise<AdLayoutSummary[]> {
    const { data } = await api.get<ApiResponse<{ layouts: AdLayoutSummary[] }>>(
      "/admin/layouts",
    );
    if (!data.success || !data.data?.layouts) {
      throw new Error(data.error?.message || "Failed to load layouts");
    }
    return data.data.layouts;
  },
};

export interface CreateAdPayload {
  advertiserName: string;
  title: string;
  creative: MediaImage;
  mobileCreative?: MediaImage;
  targetUrl: string;
  slots: string[];
  targeting: {
    layouts: string[];
    categories: string[];
    languages: ArticleLanguage[];
  };
  startDate: string;
  endDate: string;
  status: "draft" | "active";
  weight: number;
}

export interface UpdateAdPayload {
  advertiserName?: string;
  title?: string;
  creative?: MediaImage;
  mobileCreative?: MediaImage | null;
  targetUrl?: string;
  slots?: string[];
  targeting?: {
    layouts: string[];
    categories: string[];
    languages: ArticleLanguage[];
  };
  startDate?: string;
  endDate?: string;
  status?: AdStatus;
  weight?: number;
}

export const adService = {
  async list(params?: {
    status?: AdStatus;
    slot?: string;
    advertiser?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResult<Ad>> {
    const { data } = await api.get<ApiResponse<PaginatedResult<Ad>>>(
      "/admin/ads",
      { params },
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to load ads");
    }
    return data.data;
  },

  async getById(id: string): Promise<Ad> {
    const { data } = await api.get<ApiResponse<{ ad: Ad }>>(
      `/admin/ads/${id}`,
    );
    if (!data.success || !data.data?.ad) {
      throw new Error(data.error?.message || "Failed to load ad");
    }
    return data.data.ad;
  },

  async create(payload: CreateAdPayload): Promise<Ad> {
    const { data } = await api.post<ApiResponse<{ ad: Ad }>>(
      "/admin/ads",
      payload,
    );
    if (!data.success || !data.data?.ad) {
      throw new Error(data.error?.message || "Failed to create ad");
    }
    return data.data.ad;
  },

  async update(id: string, payload: UpdateAdPayload): Promise<Ad> {
    const { data } = await api.patch<ApiResponse<{ ad: Ad }>>(
      `/admin/ads/${id}`,
      payload,
    );
    if (!data.success || !data.data?.ad) {
      throw new Error(data.error?.message || "Failed to update ad");
    }
    return data.data.ad;
  },

  async pause(id: string): Promise<Ad> {
    const { data } = await api.post<ApiResponse<{ ad: Ad }>>(
      `/admin/ads/${id}/pause`,
    );
    if (!data.success || !data.data?.ad) {
      throw new Error(data.error?.message || "Failed to pause ad");
    }
    return data.data.ad;
  },

  async resume(id: string): Promise<Ad> {
    const { data } = await api.post<ApiResponse<{ ad: Ad }>>(
      `/admin/ads/${id}/resume`,
    );
    if (!data.success || !data.data?.ad) {
      throw new Error(data.error?.message || "Failed to resume ad");
    }
    return data.data.ad;
  },

  async remove(id: string): Promise<void> {
    const { data } = await api.delete<ApiResponse<{ message: string }>>(
      `/admin/ads/${id}`,
    );
    if (!data.success) {
      throw new Error(data.error?.message || "Failed to delete ad");
    }
  },
};
