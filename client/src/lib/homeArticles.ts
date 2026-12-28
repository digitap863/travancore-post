import { cacheLife, cacheTag } from "next/cache";
import { HOME_SECTIONS } from "@/config/homeSections";
import { buildCloudinaryUrl } from "@/lib/cloudinary";
import { timeAgo } from "@/lib/timeAgo";
import {
  fetchPublicArticles,
  fetchTrendingArticles,
  type PublicArticleCard,
} from "@/services/client/article.service";
import {
  fetchHomePodcasts,
  type PublicPodcastCard,
} from "@/services/client/podcast.service";
import type {
  CategoryArticle,
  CategoryNews,
  ImageGridItem,
  ListGridItem,
  LocalNewsItem,
  NewsItem,
  PodcastItem,
} from "@/types/home";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:4000/api/v1";

interface ResolvedClientHomeSection {
  key: string;
  title: string;
  categorySlug: string | "all";
  limit: number;
  component:
    | "LatestNews"
    | "NewsSectionTwoLeft"
    | "NewsSectionTwoRight"
    | "NewsCarousel"
    | "NewsImageGrid"
    | "NewsListGrid";
}

function getDefaultHomeSections(): ResolvedClientHomeSection[] {
  return HOME_SECTIONS.filter((s) => s.id !== "hero-latest").map((s) => ({
    key: s.id,
    title: s.title?.en ?? "",
    categorySlug: s.categorySlug,
    limit: s.limit,
    component: s.component,
  }));
}

async function fetchResolvedHomeSections(): Promise<
  ResolvedClientHomeSection[]
> {
  try {
    const res = await fetch(`${API_BASE_URL}/home-sections`, {
      cache: "no-store",
    });
    if (!res.ok) return getDefaultHomeSections();
    const json = (await res.json()) as {
      success?: boolean;
      data?: { sections?: ResolvedClientHomeSection[] };
    };
    const sections = json?.data?.sections;
    if (!json?.success || !Array.isArray(sections) || sections.length === 0) {
      return getDefaultHomeSections();
    }
    return sections;
  } catch {
    return getDefaultHomeSections();
  }
}

export interface HomeFeedData {
  carouselTitle: string;
  gridTitle: string;
  latest: NewsItem[];
  trending: NewsItem[];
  topLeft: CategoryNews | null;
  topRight: CategoryNews | null;
  localCarousel: LocalNewsItem[];
  businessGrid: ImageGridItem[];
  mixedList: ListGridItem[];
  podcastFeatured: PodcastItem | null;
  podcastItems: PodcastItem[];
}

function getCategoryLabel(article: PublicArticleCard): string {
  return article.category?.name ?? "";
}

function getSubcategoryLabel(article: PublicArticleCard): string | undefined {
  return article.subcategory?.name;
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
  imageWidth: number,
): CategoryArticle {
  return {
    id: article.id,
    slug: article.slug,
    category: getCategoryLabel(article),
    title: article.title,
    image: getCoverUrl(article, imageWidth),
    time: timeAgo(article.publishedAt, "ml"),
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

function toPodcastItem(p: PublicPodcastCard): PodcastItem {
  return {
    id: p.id,
    slug: p.slug,
    name: p.guestName,
    title: p.title,
    image: p.thumbnailUrl ? buildCloudinaryUrl(p.thumbnailUrl, { width: 720 }) : "",
    duration: p.durationMinutes ? `${p.durationMinutes} Minutes` : "",
    author: p.podcasterName,
  };
}

export async function loadHomeFeed(): Promise<HomeFeedData> {
  "use cache";
  cacheLife("minutes");

  const activeSections = await fetchResolvedHomeSections();
  const categoryTags = activeSections
    .filter((s) => s.categorySlug !== "all")
    .map((s) => `category:${s.categorySlug}`);
  cacheTag("articles", "podcasts", "home-sections", ...categoryTags);

  const [heroResults, results, trendingRaw, homePodcasts] = await Promise.all([
    fetchPublicArticles({ category: "all", limit: 5 }),
    Promise.all(
      activeSections.map((section) =>
        fetchPublicArticles({
          category: section.categorySlug,
          limit: section.limit,
        }),
      ),
    ),
    fetchTrendingArticles({ limit: 3, days: 2 }),
    fetchHomePodcasts(),
  ]);

  const bySectionId = new Map<string, PublicArticleCard[]>();
  const configByKey = new Map<string, ResolvedClientHomeSection>();
  activeSections.forEach((section, index) => {
    bySectionId.set(section.key, results[index] ?? []);
    configByKey.set(section.key, section);
  });

  const carouselTitle =
    configByKey.get("local-carousel")?.title || "Local News";
  const gridTitle = configByKey.get("business-grid")?.title || "Business News";

  const usedIds = new Set<string>();

  // 1. Hero slider ("Latest" — always fixed, latest published across all categories)
  const heroRaw = takeUnique(heroResults, usedIds, 5);
  const latest: NewsItem[] = heroRaw.map((a) => ({
    id: a.id,
    slug: a.slug,
    title: a.title,
    description: a.summary,
    image: getCoverUrl(a, 1200),
    category: getCategoryLabel(a),
  }));

  const trending: NewsItem[] = trendingRaw.map((a) => ({
    id: a.id,
    slug: a.slug,
    title: a.title,
    description: a.summary,
    image: getCoverUrl(a, 240),
    category: getCategoryLabel(a),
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
          featured: toCategoryArticle(leftRaw[0]!, 640),
          list: leftRaw.slice(1).map((a) => toCategoryArticle(a, 240)),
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
          featured: toCategoryArticle(rightRaw[0]!, 640),
          list: rightRaw.slice(1).map((a) => toCategoryArticle(a, 240)),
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
    category: getCategoryLabel(a),
    title: a.title,
    image: getCoverUrl(a, 480),
    time: timeAgo(a.publishedAt, "ml"),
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
    category: getCategoryLabel(a),
    title: a.title,
    image: getCoverUrl(a, 720),
    time: timeAgo(a.publishedAt, "ml"),
  }));

  // 5. Mixed rows (4 configurable slots)
  const mixedSections = activeSections.filter(
    (s) => s.component === "NewsListGrid",
  );
  const mixedRaw: PublicArticleCard[] = [];
  for (const section of mixedSections) {
    const items = takeUnique(bySectionId.get(section.key) ?? [], usedIds, 2);
    mixedRaw.push(...items);
  }
  const mixedList: ListGridItem[] = mixedRaw.map((a) => ({
    id: a.id,
    slug: a.slug,
    category: getCategoryLabel(a),
    subCategory: getSubcategoryLabel(a),
    title: a.title,
    description: a.summary,
    image: getCoverUrl(a, 480),
    time: timeAgo(a.publishedAt, "ml"),
  }));

  const podcastFeatured = homePodcasts.featured
    ? toPodcastItem(homePodcasts.featured)
    : null;
  const podcastItems = homePodcasts.items.map(toPodcastItem);

  return {
    carouselTitle,
    gridTitle,
    latest,
    trending,
    topLeft,
    topRight,
    localCarousel,
    businessGrid,
    mixedList,
    podcastFeatured,
    podcastItems,
  };
}
