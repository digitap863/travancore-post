import { api } from "@/lib/api";
import type { ApiResponse, PaginatedResult } from "@/types/common";

export interface SubscriberItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  source: string;
  createdAt: string;
}

export interface ListSubscribersParams {
  search?: string;
  source?: string;
  page?: number;
  limit?: number;
}

export const subscriberService = {
  async list(
    params?: ListSubscribersParams,
  ): Promise<PaginatedResult<SubscriberItem>> {
    const { data } = await api.get<ApiResponse<PaginatedResult<SubscriberItem>>>(
      "/admin/subscribers",
      { params },
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to load subscribers");
    }
    return data.data;
  },

  async remove(id: string): Promise<void> {
    const { data } = await api.delete<ApiResponse<{ message: string }>>(
      `/admin/subscribers/${id}`,
    );
    if (!data.success) {
      throw new Error(data.error?.message || "Failed to delete subscriber");
    }
  },

  async exportCsv(params?: Omit<ListSubscribersParams, "page" | "limit">): Promise<Blob> {
    const response = await api.get<Blob>("/admin/subscribers/export", {
      params,
      responseType: "blob",
    });
    return response.data;
  },
};
