import { api } from "@/lib/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:4000/api/v1";

export interface PublicPodcastCard {
  id: string;
  slug: string;
  title: string;
  description?: string;
  podcasterName: string;
  guestName?: string;
  youtubeVideoId: string;
  thumbnailUrl: string;
  durationMinutes?: number;
  publishedAt: string;
}

export async function fetchHomePodcasts(): Promise<{
  featured: PublicPodcastCard | null;
  items: PublicPodcastCard[];
}> {
  try {
    const res = await fetch(`${API_BASE_URL}/podcasts/home`, {
      next: {
        revalidate: 300,
        tags: ["podcasts"],
      },
    });
    if (!res.ok) return { featured: null, items: [] };

    const json = (await res.json()) as {
      success: boolean;
      data?: {
        featured: PublicPodcastCard | null;
        items: PublicPodcastCard[];
      };
    };

    if (!json.success || !json.data) {
      return { featured: null, items: [] };
    }

    return {
      featured: json.data.featured ?? null,
      items: Array.isArray(json.data.items) ? json.data.items : [],
    };
  } catch {
    return { featured: null, items: [] };
  }
}

export async function fetchPublicPodcasts(params: {
  page?: number;
  limit?: number;
} = {}): Promise<{
  items: PublicPodcastCard[];
  total: number;
  page: number;
  limit: number;
}> {
  const { data } = await api.get<{
    success: boolean;
    data?: {
      items: PublicPodcastCard[];
      total: number;
      page: number;
      limit: number;
    };
  }>("/podcasts", {
    params: {
      page: params.page ?? 1,
      limit: params.limit ?? 12,
    },
  });

  if (!data?.success || !data.data) {
    return {
      items: [],
      total: 0,
      page: params.page ?? 1,
      limit: params.limit ?? 12,
    };
  }

  return data.data;
}

export async function fetchPublicPodcastBySlug(
  slug: string,
): Promise<PublicPodcastCard | null> {
  try {
    const res = await fetch(
      `${API_BASE_URL}/podcasts/${encodeURIComponent(slug)}`,
      {
        next: {
          revalidate: 300,
          tags: ["podcasts", `podcast:${slug}`],
        },
      },
    );
    if (!res.ok) return null;

    const json = (await res.json()) as {
      success: boolean;
      data?: { podcast: PublicPodcastCard };
    };
    if (!json.success || !json.data?.podcast) return null;
    return json.data.podcast;
  } catch {
    return null;
  }
}
