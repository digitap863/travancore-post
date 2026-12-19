import { cacheLife, cacheTag } from "next/cache";
import { buildCloudinaryUrl } from "@/lib/cloudinary";
import { formatKolkataDate } from "@/lib/dateFormat";
import { extractYoutubeVideoId } from "@/lib/youtube";
import {
  fetchPublicArticleBySlug,
  fetchPublicArticlesPage,
  fetchTrendingArticles,
  type PublicArticleDetail,
} from "@/services/client/article.service";

export interface ArticleDetailRelatedStory {
  id: string;
  slug: string;
  category: string;
  title: string;
  image: string;
  imageAlt: string;
  date: string;
}

export interface ArticleDetailRecommendedItem {
  id: string;
  slug: string;
  title: string;
  image: string;
  imageAlt: string;
}

export interface ArticleDetailPageData {
  found: boolean;
  apiAvailable: boolean;
  article: {
    id: string;
    slug: string;
    title: string;
    summary: string;
    bodyHtml: string;
    heroImage: string;
    heroImageAlt: string;
    youtubeUrl: string | null;
    youtubeVideoId: string | null;
    category: { name: string; slug: string };
    subcategory: { name: string; slug: string } | null;
    tags: { name: string; slug: string }[];
    authorName: string;
    publishedAt: string;
    publishedDateLabel: string;
    seo?: PublicArticleDetail["seo"];
    ogImage: string | null;
  } | null;
  related: ArticleDetailRelatedStory | null;
  recommended: ArticleDetailRecommendedItem[];
}

export async function loadArticleDetailData(
  rawSlug: string,
): Promise<ArticleDetailPageData> {
  "use cache";
  const slug = rawSlug.trim().toLowerCase();
  cacheLife("minutes");
  cacheTag("articles", `article:${slug}`);

  const [detailResult, trending] = await Promise.all([
    fetchPublicArticleBySlug(slug),
    fetchTrendingArticles({ limit: 6, days: 2 }),
  ]);

  if (detailResult.notFound) {
    return {
      found: false,
      apiAvailable: true,
      article: null,
      related: null,
      recommended: [],
    };
  }

  if (!detailResult.ok || !detailResult.article) {
    return {
      found: true,
      apiAvailable: false,
      article: null,
      related: null,
      recommended: [],
    };
  }

  const article = detailResult.article;

  const sameCategory = article.category?.slug
    ? await fetchPublicArticlesPage({
        category: article.category.slug,
        limit: 4,
      })
    : { ok: false, items: [], pagination: { page: 1, limit: 4, total: 0, totalPages: 1 } };

  const relatedRaw = sameCategory.items.find((item) => item.id !== article.id);
  const related: ArticleDetailRelatedStory | null = relatedRaw
    ? {
        id: relatedRaw.id,
        slug: relatedRaw.slug,
        category: relatedRaw.category?.name ?? "",
        title: relatedRaw.title,
        image: relatedRaw.coverImage?.url
          ? buildCloudinaryUrl(relatedRaw.coverImage.url, { width: 240 })
          : "",
        imageAlt: relatedRaw.coverImage?.alt || relatedRaw.title,
        date: relatedRaw.publishedAt
          ? formatKolkataDate(relatedRaw.publishedAt)
          : "",
      }
    : null;

  const recommended: ArticleDetailRecommendedItem[] = trending
    .filter((item) => item.id !== article.id)
    .slice(0, 5)
    .map((item) => ({
      id: item.id,
      slug: item.slug,
      title: item.title,
      image: item.coverImage?.url
        ? buildCloudinaryUrl(item.coverImage.url, { width: 160 })
        : "",
      imageAlt: item.coverImage?.alt || item.title,
    }));

  const rawCoverUrl = article.coverImage?.url ?? "";
  const ogSource = article.seo?.ogImage || rawCoverUrl;

  return {
    found: true,
    apiAvailable: true,
    article: {
      id: article.id,
      slug: article.slug,
      title: article.title,
      summary: article.summary,
      bodyHtml: article.bodyHtml,
      heroImage: rawCoverUrl
        ? buildCloudinaryUrl(rawCoverUrl, { width: 1200 })
        : "",
      heroImageAlt: article.coverImage?.alt || article.title,
      youtubeUrl: article.youtubeUrl ?? null,
      youtubeVideoId:
        article.youtubeVideoId ??
        (article.youtubeUrl ? extractYoutubeVideoId(article.youtubeUrl) : null),
      category: article.category,
      subcategory: article.subcategory ?? null,
      tags: article.tags,
      authorName: article.author?.name ?? "",
      publishedAt: article.publishedAt,
      publishedDateLabel: article.publishedAt
        ? formatKolkataDate(article.publishedAt)
        : "",
      seo: article.seo,
      ogImage: ogSource ? buildCloudinaryUrl(ogSource, { width: 1200 }) : null,
    },
    related,
    recommended,
  };
}
