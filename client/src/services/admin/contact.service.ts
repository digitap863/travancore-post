import { api } from "@/lib/api";
import type { ApiResponse, PaginatedResult } from "@/types/common";
import type {
  ContactEmailStatus,
  ContactMessageDetail,
  ContactMessageListItem,
  ContactMessageStatus,
  ContactStats,
} from "@/types/contact";

export interface ListContactMessagesParams {
  status?: ContactMessageStatus;
  industry?: string;
  emailStatus?: ContactEmailStatus;
  search?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface UpdateContactMessagePayload {
  status: ContactMessageStatus;
}

export type BulkContactAction = "read" | "archive" | "delete";

export const contactService = {
  async getOptions(): Promise<{ industries: string[] }> {
    const { data } = await api.get<ApiResponse<{ industries: string[] }>>(
      "/contact/options",
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to load contact options");
    }
    return data.data;
  },

  async list(
    params?: ListContactMessagesParams,
  ): Promise<PaginatedResult<ContactMessageListItem>> {
    const { data } = await api.get<
      ApiResponse<PaginatedResult<ContactMessageListItem>>
    >("/admin/contact-messages", { params });
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to load messages");
    }
    return data.data;
  },

  async getStats(): Promise<ContactStats> {
    const { data } = await api.get<ApiResponse<{ stats: ContactStats }>>(
      "/admin/contact-messages/stats",
    );
    if (!data.success || !data.data?.stats) {
      throw new Error(data.error?.message || "Failed to load message stats");
    }
    return data.data.stats;
  },

  async getById(id: string): Promise<ContactMessageDetail> {
    const { data } = await api.get<
      ApiResponse<{ message: ContactMessageDetail }>
    >(`/admin/contact-messages/${id}`);
    if (!data.success || !data.data?.message) {
      throw new Error(data.error?.message || "Failed to load message");
    }
    return data.data.message;
  },

  async update(
    id: string,
    payload: UpdateContactMessagePayload,
  ): Promise<ContactMessageDetail> {
    const { data } = await api.patch<
      ApiResponse<{ message: ContactMessageDetail }>
    >(`/admin/contact-messages/${id}`, payload);
    if (!data.success || !data.data?.message) {
      throw new Error(data.error?.message || "Failed to update message");
    }
    return data.data.message;
  },

  async retryEmail(id: string): Promise<ContactMessageDetail> {
    const { data } = await api.post<
      ApiResponse<{ message: ContactMessageDetail }>
    >(`/admin/contact-messages/${id}/retry-email`);
    if (!data.success || !data.data?.message) {
      throw new Error(data.error?.message || "Failed to retry notification email");
    }
    return data.data.message;
  },

  async remove(id: string): Promise<void> {
    const { data } = await api.delete<ApiResponse<{ message: string }>>(
      `/admin/contact-messages/${id}`,
    );
    if (!data.success) {
      throw new Error(data.error?.message || "Failed to delete message");
    }
  },

  async bulk(
    ids: string[],
    action: BulkContactAction,
  ): Promise<{ affectedCount: number }> {
    const { data } = await api.post<ApiResponse<{ affectedCount: number }>>(
      "/admin/contact-messages/bulk",
      { ids, action },
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Bulk action failed");
    }
    return data.data;
  },

  async exportCsv(
    params?: Omit<ListContactMessagesParams, "page" | "limit">,
  ): Promise<Blob> {
    const { data } = await api.get<Blob>("/admin/contact-messages/export", {
      params,
      responseType: "blob",
    });
    return data;
  },
};
