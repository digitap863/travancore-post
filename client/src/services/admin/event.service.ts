import { api } from "@/lib/api";
import type { ApiResponse, PaginatedResult } from "@/types/common";
import type {
  AdminEventDetail,
  AdminEventListItem,
  EventStatus,
} from "@/types/event";

export interface ListEventsParams {
  status?: EventStatus;
  search?: string;
  year?: number;
  page?: number;
  limit?: number;
}

export interface EventCoverImageInput {
  url: string;
  publicId: string;
  alt?: string;
}

export interface CreateEventPayload {
  title: string;
  slug?: string;
  coverImage?: EventCoverImageInput | null;
  eventDate: string;
  endDate?: string | null;
  dateLabel?: string | null;
  description?: string | null;
  linkUrl?: string | null;
}

export interface UpdateEventPayload {
  title?: string;
  slug?: string;
  coverImage?: EventCoverImageInput | null;
  eventDate?: string;
  endDate?: string | null;
  dateLabel?: string | null;
  description?: string | null;
  linkUrl?: string | null;
}

export const eventService = {
  async list(
    params?: ListEventsParams,
  ): Promise<PaginatedResult<AdminEventListItem>> {
    const { data } = await api.get<
      ApiResponse<PaginatedResult<AdminEventListItem>>
    >("/admin/events", { params });
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to load events");
    }
    return data.data;
  },

  async getById(id: string): Promise<AdminEventDetail> {
    const { data } = await api.get<ApiResponse<{ event: AdminEventDetail }>>(
      `/admin/events/${id}`,
    );
    if (!data.success || !data.data?.event) {
      throw new Error(data.error?.message || "Failed to load event");
    }
    return data.data.event;
  },

  async create(payload: CreateEventPayload): Promise<AdminEventDetail> {
    const { data } = await api.post<ApiResponse<{ event: AdminEventDetail }>>(
      "/admin/events",
      payload,
    );
    if (!data.success || !data.data?.event) {
      throw new Error(data.error?.message || "Failed to create event");
    }
    return data.data.event;
  },

  async update(
    id: string,
    payload: UpdateEventPayload,
  ): Promise<AdminEventDetail> {
    const { data } = await api.patch<ApiResponse<{ event: AdminEventDetail }>>(
      `/admin/events/${id}`,
      payload,
    );
    if (!data.success || !data.data?.event) {
      throw new Error(data.error?.message || "Failed to update event");
    }
    return data.data.event;
  },

  async publish(id: string): Promise<AdminEventDetail> {
    const { data } = await api.post<ApiResponse<{ event: AdminEventDetail }>>(
      `/admin/events/${id}/publish`,
    );
    if (!data.success || !data.data?.event) {
      throw new Error(data.error?.message || "Failed to publish event");
    }
    return data.data.event;
  },

  async unpublish(id: string): Promise<AdminEventDetail> {
    const { data } = await api.post<ApiResponse<{ event: AdminEventDetail }>>(
      `/admin/events/${id}/unpublish`,
    );
    if (!data.success || !data.data?.event) {
      throw new Error(data.error?.message || "Failed to unpublish event");
    }
    return data.data.event;
  },

  async remove(id: string): Promise<void> {
    const { data } = await api.delete<ApiResponse<{ message: string }>>(
      `/admin/events/${id}`,
    );
    if (!data.success) {
      throw new Error(data.error?.message || "Failed to delete event");
    }
  },
};
