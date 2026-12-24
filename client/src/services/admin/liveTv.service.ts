import { api } from "@/lib/api";
import type { ApiResponse } from "@/types/common";

export interface LiveTvSettings {
  url: string | null;
  effectiveUrl: string;
  defaultUrl: string;
  isDefault: boolean;
  updatedAt: string | null;
}

export const liveTvService = {
  async get(): Promise<LiveTvSettings> {
    const { data } = await api.get<ApiResponse<LiveTvSettings>>(
      "/admin/live-tv",
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to load Live TV settings");
    }
    return data.data;
  },

  async save(url: string): Promise<LiveTvSettings> {
    const { data } = await api.put<ApiResponse<LiveTvSettings>>(
      "/admin/live-tv",
      { url },
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to save Live TV link");
    }
    return data.data;
  },

  async clear(): Promise<LiveTvSettings> {
    const { data } = await api.delete<ApiResponse<LiveTvSettings>>(
      "/admin/live-tv",
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to reset Live TV link");
    }
    return data.data;
  },
};
