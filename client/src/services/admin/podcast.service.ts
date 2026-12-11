import { api } from "@/lib/api";
import type { ApiResponse, PaginatedResult } from "@/types/common";
import type {
  Podcast,
  PodcastStatus,
  PodcastThumbnail,
  YoutubePreview,
} from "@/types/podcast";

export interface ListPodcastsParams {
  status?: PodcastStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreatePodcastPayload {
  title: string;
  slug?: string;
  description: string;
  podcasterName: string;
  guestName?: string;
  youtubeUrl: string;
  thumbnail?: PodcastThumbnail | null;
  durationMinutes?: number | null;
  isFeatured: boolean;
  status: PodcastStatus;
  publishedAt?: string | null;
  order?: number;
}

export interface UpdatePodcastPayload {
  title?: string;
  slug?: string;
  description?: string;
  podcasterName?: string;
  guestName?: string | null;
  youtubeUrl?: string;
  thumbnail?: PodcastThumbnail | null;
  durationMinutes?: number | null;
  isFeatured?: boolean;
  publishedAt?: string | null;
  order?: number;
}

export const podcastService = {
  async youtubePreview(url: string): Promise<YoutubePreview> {
    const { data } = await api.post<ApiResponse<YoutubePreview>>(
      "/admin/podcasts/youtube-preview",
      { url },
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to fetch YouTube preview");
    }
    return data.data;
  },

  async list(params?: ListPodcastsParams): Promise<PaginatedResult<Podcast>> {
    const { data } = await api.get<ApiResponse<PaginatedResult<Podcast>>>(
      "/admin/podcasts",
      { params },
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to load podcasts");
    }
    return data.data;
  },

  async getById(id: string): Promise<Podcast> {
    const { data } = await api.get<ApiResponse<{ podcast: Podcast }>>(
      `/admin/podcasts/${id}`,
    );
    if (!data.success || !data.data?.podcast) {
      throw new Error(data.error?.message || "Failed to load podcast");
    }
    return data.data.podcast;
  },

  async create(payload: CreatePodcastPayload): Promise<Podcast> {
    const { data } = await api.post<ApiResponse<{ podcast: Podcast }>>(
      "/admin/podcasts",
      payload,
    );
    if (!data.success || !data.data?.podcast) {
      throw new Error(data.error?.message || "Failed to create podcast");
    }
    return data.data.podcast;
  },

  async update(id: string, payload: UpdatePodcastPayload): Promise<Podcast> {
    const { data } = await api.patch<ApiResponse<{ podcast: Podcast }>>(
      `/admin/podcasts/${id}`,
      payload,
    );
    if (!data.success || !data.data?.podcast) {
      throw new Error(data.error?.message || "Failed to update podcast");
    }
    return data.data.podcast;
  },

  async publish(id: string): Promise<Podcast> {
    const { data } = await api.post<ApiResponse<{ podcast: Podcast }>>(
      `/admin/podcasts/${id}/publish`,
    );
    if (!data.success || !data.data?.podcast) {
      throw new Error(data.error?.message || "Failed to publish podcast");
    }
    return data.data.podcast;
  },

  async unpublish(id: string): Promise<Podcast> {
    const { data } = await api.post<ApiResponse<{ podcast: Podcast }>>(
      `/admin/podcasts/${id}/unpublish`,
    );
    if (!data.success || !data.data?.podcast) {
      throw new Error(data.error?.message || "Failed to unpublish podcast");
    }
    return data.data.podcast;
  },

  async remove(id: string): Promise<void> {
    const { data } = await api.delete<ApiResponse<{ message: string }>>(
      `/admin/podcasts/${id}`,
    );
    if (!data.success) {
      throw new Error(data.error?.message || "Failed to delete podcast");
    }
  },
};
