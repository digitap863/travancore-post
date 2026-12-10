import { cacheLife, cacheTag } from "next/cache";
import { HOME_SECTIONS } from "@/config/homeSections";
import { buildCloudinaryUrl } from "@/lib/cloudinary";
import type { CategoryArticle, CategoryNews } from "@/lib/homeNewsData";
import type { ImageGridItem } from "@/lib/imageGridData";
import type { ListGridItem } from "@/lib/listGridData";
import type { LocalNewsItem } from "@/lib/localNewsData";
import type { NewsItem } from "@/lib/newsData";
import { timeAgo } from "@/lib/timeAgo";
import {
  fetchPublicArticles,
  fetchTrendingArticles,
  type PublicArticleCard,
} from "@/services/client/article.service";
import type { ArticleLanguage } from "@/types/article";

export interface HomeFeedData {
  lang: ArticleLanguage;
  latest: NewsItem[];
  trending: NewsItem[];
  topLeft: CategoryNews | null;
  topRight: CategoryNews | null;
  localCarousel: LocalNewsItem[];
  businessGrid: ImageGridItem[];
  mixedList: ListGridItem[];
}

function getCategoryLabel(
  article: PublicArticleCard,
  lang: ArticleLanguage,
): string {
  if (!article.category?.name) return "";
  return lang === "ml" ? article.category.name.ml : article.category.name.en;
}

function getSubcategoryLabel(
  article: PublicArticleCard,
  lang: ArticleLanguage,
): string | undefined {
  if (!article.subcategory?.name) return undefined;
  return lang === "ml"
    ? article.subcategory.name.ml
    : article.subcategory.name.en;
}

function getCoverUrl(
  article: PublicArticleCard,
  width: number,
): string {
  const url = article.coverImage?.url;
  return url ? buildCloudinaryUrl(url, { width }) : "";
}

function toCategoryArticle(
  article: PublicArticleCard,
  lang: ArticleLanguage,
  imageWidth: number,
): CategoryArticle {
  return {
    id: article.id,
    slug: article.slug,
    category: getCategoryLabel(article, lang),
    title: article.title,
    image: getCoverUrl(article, imageWidth),
    time: timeAgo(article.publishedAt, lang),
  };
}

function takeUnique(
  articles: PublicArticleCard[],
  usedIds: Set<string>,
  count: number,
): PublicArticleCard[] {
  const result: PublicArticleCard[] = [];
  for (const article of articles) {
    if (usedIds.has(article.id)) continue;
    usedIds.add(article.id);
    result.push(article);
    if (result.length >= count) break;
  }
  return result;
}

export async function loadHomeFeed(
  lang: ArticleLanguage = "ml",
): Promise<HomeFeedData> {
  "use cache";
  cacheLife("minutes");
  const categoryTags = HOME_SECTIONS.filter((s) => s.categorySlug !== "all").map(
    (s) => `category:${s.categorySlug}`,
  );
  cacheTag("articles", ...categoryTags);

  const [results, trendingRaw] = await Promise.all([
    Promise.all(
      HOME_SECTIONS.map((section) =>
        fetchPublicArticles({
          lang,
          category: section.categorySlug,
          limit: section.limit,
        }),
      ),
    ),
    fetchTrendingArticles({ lang, limit: 3, days: 2 }),
  ]);

  const bySectionId = new Map<string, PublicArticleCard[]>();
  HOME_SECTIONS.forEach((section, index) => {
    bySectionId.set(section.id, results[index] ?? []);
  });

  const usedIds = new Set<string>();

  // 1. Hero slider ("Latest")
  const heroRaw = takeUnique(bySectionId.get("hero-latest") ?? [], usedIds, 5);
  const latest: NewsItem[] = heroRaw.map((a) => ({
    id: a.id,
    slug: a.slug,
    title: a.title,
    description: a.summary,
    image: getCoverUrl(a, 1200),
    category: getCategoryLabel(a, lang),
  }));

  const trending: NewsItem[] = trendingRaw.map((a) => ({
    id: a.id,
    slug: a.slug,
    title: a.title,
    description: a.summary,
    image: getCoverUrl(a, 240),
    category: getCategoryLabel(a, lang),
  }));

  // 2. Top two columns (NewsSectionTwo)
  const leftRaw = takeUnique(
    bySectionId.get("top-left-column") ?? [],
    usedIds,
    4,
  );
  const topLeft: CategoryNews | null =
    leftRaw.length > 0
      ? {
          featured: toCategoryArticle(leftRaw[0]!, lang, 640),
          list: leftRaw.slice(1).map((a) => toCategoryArticle(a, lang, 240)),
        }
      : null;

  const rightRaw = takeUnique(
    bySectionId.get("top-right-column") ?? [],
    usedIds,
    4,
  );
  const topRight: CategoryNews | null =
    rightRaw.length > 0
      ? {
          featured: toCategoryArticle(rightRaw[0]!, lang, 640),
          list: rightRaw.slice(1).map((a) => toCategoryArticle(a, lang, 240)),
        }
      : null;

  // 3. Local News carousel
  const localRaw = takeUnique(
    bySectionId.get("local-carousel") ?? [],
    usedIds,
    6,
  );
  const localCarousel: LocalNewsItem[] = localRaw.map((a) => ({
    id: a.id,
    slug: a.slug,
    category: getCategoryLabel(a, lang),
    title: a.title,
    image: getCoverUrl(a, 480),
    time: timeAgo(a.publishedAt, lang),
  }));

  // 4. Business News (3 large cards)
  const businessRaw = takeUnique(
    bySectionId.get("business-grid") ?? [],
    usedIds,
    3,
  );
  const businessGrid: ImageGridItem[] = businessRaw.map((a) => ({
    id: a.id,
    slug: a.slug,
    category: getCategoryLabel(a, lang),
    title: a.title,
    image: getCoverUrl(a, 720),
    time: timeAgo(a.publishedAt, lang),
  }));

  // 5. Mixed rows (Health, Technology, Movies-Music, India)
  const mixedSections = HOME_SECTIONS.filter(
    (s) => s.component === "NewsListGrid",
  );
  const mixedRaw: PublicArticleCard[] = [];
  for (const section of mixedSections) {
    const items = takeUnique(bySectionId.get(section.id) ?? [], usedIds, 2);
    mixedRaw.push(...items);
  }
  const mixedList: ListGridItem[] = mixedRaw.map((a) => ({
    id: a.id,
    slug: a.slug,
    category: getCategoryLabel(a, lang),
    subCategory: getSubcategoryLabel(a, lang),
    title: a.title,
    description: a.summary,
    image: getCoverUrl(a, 480),
    time: timeAgo(a.publishedAt, lang),
  }));

  return {
    lang,
    latest,
    trending,
    topLeft,
    topRight,
    localCarousel,
    businessGrid,
    mixedList,
  };
}
