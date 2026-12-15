import { api } from "@/lib/api";

export interface PublicEventCoverImage {
  url: string;
  alt: string;
}

export interface PublicEventItem {
  id: string;
  slug: string;
  title: string;
  coverImage: PublicEventCoverImage | null;
  dateLabel: string;
  eventDate: string;
  linkUrl: string | null;
}

export interface PublicEventDetail extends PublicEventItem {
  endDate: string | null;
  description: string | null;
  publishedAt: string | null;
}

export async function fetchPublicEvents(
  params: {
    page?: number;
    limit?: number;
  } = {},
): Promise<{
  items: PublicEventItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 9;

  const { data } = await api.get<{
    success: boolean;
    data?: {
      items: PublicEventItem[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }>("/events", {
    params: { page, limit },
  });

  if (!data?.success || !data.data) {
    return {
      items: [],
      total: 0,
      page,
      limit,
      totalPages: 1,
    };
  }

  return data.data;
}

export async function fetchPublicEventBySlug(
  slug: string,
): Promise<PublicEventDetail | null> {
  const { data } = await api.get<{
    success: boolean;
    data?: { event: PublicEventDetail };
  }>(`/events/${encodeURIComponent(slug)}`);

  if (!data?.success || !data.data?.event) {
    return null;
  }

  return data.data.event;
}
