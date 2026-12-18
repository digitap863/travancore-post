import { api } from "@/lib/api";
import type { MediaImage } from "@/types/media";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:4000/api/v1";

export interface PublicArticleCard {
  id: string;
  slug: string;
  title: string;
  summary: string;
  coverImage?: MediaImage | null;
  youtubeUrl?: string | null;
  youtubeVideoId?: string | null;
  category: {
    name: string;
    slug: string;
  };
  subcategory?: {
    name: string;
    slug: string;
  } | null;
  publishedAt: string;
}

interface RawPublicArticle {
  _id?: string;
  id?: string;
  slug: string;
  title: string;
  summary: string;
  coverImage?: MediaImage | null;
  youtubeUrl?: string | null;
  youtubeVideoId?: string | null;
  category: {
    name: string;
    slug: string;
  };
  subcategory?: {
    name: string;
    slug: string;
  } | null;
  publishedAt: string;
}

interface PublicArticlesPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface PublicArticlesApiResponse {
  success: boolean;
  data?: {
    items: RawPublicArticle[];
    pagination?: PublicArticlesPagination;
  };
}

function mapPublicArticle(item: RawPublicArticle): PublicArticleCard {
  return {
    id: item.id ?? item._id ?? item.slug,
    slug: item.slug,
    title: item.title,
    summary: item.summary,
    coverImage: item.coverImage ?? null,
    category: item.category,
    subcategory: item.subcategory ?? null,
    publishedAt: item.publishedAt,
  };
}

export interface FetchPublicArticlesPageResult {
  ok: boolean;
  items: PublicArticleCard[];
  pagination: PublicArticlesPagination;
}

export async function fetchPublicArticlesPage(params: {
  category?: string;
  subcategory?: string;
  page?: number;
  limit: number;
}): Promise<FetchPublicArticlesPageResult> {
  const page = Math.max(1, params.page ?? 1);
  const search = new URLSearchParams({
    page: String(page),
    limit: String(params.limit),
  });

  const isCategoryFiltered =
    Boolean(params.category) && params.category !== "all";
  if (isCategoryFiltered && params.category) {
    search.set("category", params.category);
    if (params.subcategory) {
      search.set("subcategory", params.subcategory);
    }
  }

  const tags = ["articles"];
  if (isCategoryFiltered && params.category) {
    tags.push(`category:${params.category}`);
  }

  const emptyPagination: PublicArticlesPagination = {
    page,
    limit: params.limit,
    total: 0,
    totalPages: 1,
  };

  try {
    const res = await fetch(`${API_BASE_URL}/articles?${search.toString()}`, {
      next: {
        revalidate: 60,
        tags,
      },
    });

    if (!res.ok) {
      return { ok: false, items: [], pagination: emptyPagination };
    }

    const json = (await res.json()) as PublicArticlesApiResponse;
    if (!json.success || !Array.isArray(json.data?.items)) {
      return { ok: false, items: [], pagination: emptyPagination };
    }

    return {
      ok: true,
      items: json.data.items.map(mapPublicArticle),
      pagination: json.data.pagination ?? emptyPagination,
    };
  } catch {
    return { ok: false, items: [], pagination: emptyPagination };
  }
}

export async function fetchPublicArticles(params: {
  category?: string;
  subcategory?: string;
  limit: number;
}): Promise<PublicArticleCard[]> {
  const result = await fetchPublicArticlesPage(params);
  return result.items;
}

export async function fetchLatestCategoryArticlesClient(params: {
  category: string;
  limit?: number;
}): Promise<PublicArticleCard[]> {
  const { data } = await api.get<PublicArticlesApiResponse>("/articles", {
    params: {
      category: params.category,
      limit: params.limit ?? 3,
    },
  });

  if (!data?.success || !Array.isArray(data.data?.items)) {
    return [];
  }

  return data.data.items.map(mapPublicArticle);
}

export interface TrendingArticleCard extends PublicArticleCard {
  views: number;
}

export async function fetchTrendingArticles(params: {
  limit?: number;
  days?: number;
} = {}): Promise<TrendingArticleCard[]> {
  const search = new URLSearchParams({
    limit: String(params.limit ?? 5),
    days: String(params.days ?? 2),
  });

  try {
    const res = await fetch(
      `${API_BASE_URL}/articles/trending?${search.toString()}`,
      {
        next: {
          revalidate: 300,
          tags: ["articles"],
        },
      },
    );

    if (!res.ok) return [];

    const json = (await res.json()) as {
      success: boolean;
      data?: { items: (RawPublicArticle & { views?: number })[] };
    };
    if (!json.success || !Array.isArray(json.data?.items)) {
      return [];
    }

    return json.data.items.map((item) => ({
      id: item.id ?? item._id ?? item.slug,
      slug: item.slug,
      title: item.title,
      summary: item.summary,
      coverImage: item.coverImage ?? null,
      category: item.category,
      subcategory: item.subcategory ?? null,
      publishedAt: item.publishedAt,
      views: item.views ?? 0,
    }));
  } catch {
    return [];
  }
}

export interface SearchArticlesResult {
  items: PublicArticleCard[];
  total: number;
  page: number;
  limit: number;
}

export async function searchPublicArticles(params: {
  q: string;
  category?: string;
  page?: number;
  limit?: number;
}): Promise<SearchArticlesResult> {
  const { data } = await api.get<{
    success: boolean;
    data?: {
      items: RawPublicArticle[];
      total: number;
      page: number;
      limit: number;
    };
  }>("/search", {
    params: {
      q: params.q,
      ...(params.category ? { category: params.category } : {}),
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

  return {
    items: data.data.items.map((item) => ({
      id: item.id ?? item._id ?? item.slug,
      slug: item.slug,
      title: item.title,
      summary: item.summary,
      coverImage: item.coverImage ?? null,
      category: item.category,
      subcategory: item.subcategory ?? null,
      publishedAt: item.publishedAt,
    })),
    total: data.data.total,
    page: data.data.page,
    limit: data.data.limit,
  };
}

export async function recordArticleView(articleId: string): Promise<void> {
  if (!articleId) return;
  try {
    await api.post(`/articles/${articleId}/view`);
  } catch {
    // Ignore view tracking errors so reading experience is never disrupted
  }
}

export interface PublicArticleDetail {
  id: string;
  slug: string;
  title: string;
  summary: string;
  bodyHtml: string;
  coverImage?: MediaImage | null;
  youtubeUrl?: string | null;
  youtubeVideoId?: string | null;
  category: {
    name: string;
    slug: string;
  };
  subcategory?: {
    name: string;
    slug: string;
  } | null;
  tags: {
    name: string;
    slug: string;
  }[];
  author: {
    name: string;
  } | null;
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    ogImage?: string;
  };
  publishedAt: string;
  viewCount: number;
}

interface RawPublicArticleDetail extends RawPublicArticle {
  bodyHtml?: string;
  youtubeUrl?: string;
  youtubeVideoId?: string;
  tags?: { name: string; slug: string }[];
  author?: { name: string } | null;
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    ogImage?: string;
  };
  viewCount?: number;
}

export interface FetchPublicArticleDetailResult {
  ok: boolean;
  notFound: boolean;
  article: PublicArticleDetail | null;
}

export async function fetchPublicArticleBySlug(
  rawSlug: string,
): Promise<FetchPublicArticleDetailResult> {
  const slug = rawSlug.trim().toLowerCase();
  if (!slug) {
    return { ok: true, notFound: true, article: null };
  }

  try {
    const res = await fetch(
      `${API_BASE_URL}/articles/${encodeURIComponent(slug)}`,
      {
        next: {
          revalidate: 60,
          tags: ["articles", `article:${slug}`],
        },
      },
    );

    if (res.status === 404) {
      return { ok: true, notFound: true, article: null };
    }

    if (!res.ok) {
      return { ok: false, notFound: false, article: null };
    }

    const json = (await res.json()) as {
      success: boolean;
      data?: { article?: RawPublicArticleDetail };
    };

    const raw = json.data?.article;
    if (!json.success || !raw) {
      return { ok: false, notFound: false, article: null };
    }

    return {
      ok: true,
      notFound: false,
      article: {
        id: raw.id ?? raw._id ?? raw.slug,
        slug: raw.slug,
        title: raw.title,
        summary: raw.summary,
        bodyHtml: raw.bodyHtml ?? "",
        coverImage: raw.coverImage ?? null,
        youtubeUrl: raw.youtubeUrl ?? null,
        youtubeVideoId: raw.youtubeVideoId ?? null,
        category: raw.category,
        subcategory: raw.subcategory ?? null,
        tags: Array.isArray(raw.tags) ? raw.tags : [],
        author: raw.author ?? null,
        seo: raw.seo,
        publishedAt: raw.publishedAt,
        viewCount: raw.viewCount ?? 0,
      },
    };
  } catch {
    return { ok: false, notFound: false, article: null };
  }
}
