import { api } from "@/lib/api";
import type { ApiResponse } from "@/types/common";
import type { Tag, TagListResult } from "@/types/tag";

export const tagService = {
  async list(params?: {
    search?: string;
    status?: "active" | "inactive" | "all";
    page?: number;
    limit?: number;
  }): Promise<TagListResult> {
    const { data } = await api.get<ApiResponse<TagListResult>>("/admin/tags", {
      params: {
        status: params?.status ?? "active",
        page: params?.page ?? 1,
        limit: params?.limit ?? 20,
        ...(params?.search ? { search: params.search } : {}),
      },
    });
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to load tags");
    }
    return data.data;
  },

  async quickCreate(name: {
    en: string;
    ml?: string;
  }): Promise<{ tag: Tag; existing: boolean }> {
    const { data } = await api.post<
      ApiResponse<{ tag: Tag; existing: boolean }>
    >("/admin/tags", { name });
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to create tag");
    }
    return data.data;
  },
};
