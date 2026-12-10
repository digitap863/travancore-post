import type { BilingualText } from "@/types/common";
import type { ArticleLanguage } from "@/types/article";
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
  category: {
    name: BilingualText;
    slug: string;
  };
  subcategory?: {
    name: BilingualText;
    slug: string;
  } | null;
  publishedAt: string;
  language: ArticleLanguage;
}

interface RawPublicArticle {
  _id?: string;
  id?: string;
  slug: string;
  title: string;
  summary: string;
  coverImage?: MediaImage | null;
  category: {
    name: BilingualText;
    slug: string;
  };
  subcategory?: {
    name: BilingualText;
    slug: string;
  } | null;
  publishedAt: string;
  language: ArticleLanguage;
}

interface PublicArticlesApiResponse {
  success: boolean;
  data?: {
    items: RawPublicArticle[];
  };
}

export async function fetchPublicArticles(params: {
  lang: ArticleLanguage;
  category?: string;
  limit: number;
}): Promise<PublicArticleCard[]> {
  const search = new URLSearchParams({
    lang: params.lang,
    limit: String(params.limit),
  });

  const isCategoryFiltered =
    Boolean(params.category) && params.category !== "all";
  if (isCategoryFiltered && params.category) {
    search.set("category", params.category);
  }

  const tags = ["articles"];
  if (isCategoryFiltered && params.category) {
    tags.push(`category:${params.category}`);
  }

  try {
    const res = await fetch(`${API_BASE_URL}/articles?${search.toString()}`, {
      next: {
        revalidate: 60,
        tags,
      },
    });

    if (!res.ok) {
      return [];
    }

    const json = (await res.json()) as PublicArticlesApiResponse;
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
      language: item.language,
    }));
  } catch {
    return [];
  }
}
