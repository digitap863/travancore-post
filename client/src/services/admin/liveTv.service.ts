import { api } from "@/lib/api";
import type { ApiResponse } from "@/types/common";
import type { MediaImage } from "@/types/media";

export interface LiveTvItem {
  id: string;
  url: string;
  youtubeVideoId: string | null;
  title: string;
  thumbnail: MediaImage | null;
  scheduledAt: string | null;
  status: "live" | "scheduled";
  updatedAt: string;
}

export interface LiveTvState {
  url: string;
  defaultUrl: string;
  isDefault: boolean;
  status: "live" | "scheduled" | "default";
  live: LiveTvItem | null;
  upcoming: LiveTvItem[];
  items: LiveTvItem[];
}

export interface SaveLiveTvPayload {
  url: string;
  title?: string;
  thumbnail?: MediaImage | null;
  scheduledAt?: string | null;
}

export const liveTvService = {
  async get(): Promise<LiveTvState> {
    const { data } = await api.get<ApiResponse<LiveTvState>>("/admin/live-tv");
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to load Live TV settings");
    }
    return data.data;
  },

  async create(payload: SaveLiveTvPayload): Promise<LiveTvState> {
    const { data } = await api.post<ApiResponse<LiveTvState>>(
      "/admin/live-tv",
      payload,
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to add Live TV stream");
    }
    return data.data;
  },

  async update(id: string, payload: SaveLiveTvPayload): Promise<LiveTvState> {
    const { data } = await api.patch<ApiResponse<LiveTvState>>(
      `/admin/live-tv/${id}`,
      payload,
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to update Live TV stream");
    }
    return data.data;
  },

  async remove(id: string): Promise<LiveTvState> {
    const { data } = await api.delete<ApiResponse<LiveTvState>>(
      `/admin/live-tv/${id}`,
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to delete Live TV stream");
    }
    return data.data;
  },
};
