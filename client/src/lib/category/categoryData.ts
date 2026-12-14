import { cacheLife, cacheTag } from "next/cache";
import { buildCloudinaryUrl } from "@/lib/cloudinary";
import { timeAgo } from "@/lib/timeAgo";
import {
  fetchPublicArticlesPage,
  type PublicArticleCard,
} from "@/services/client/article.service";
import {
  fetchPublicCategoryTree,
  type PublicCategoryNode,
} from "@/services/client/category.service";

export const MAX_SUBCATEGORY_SECTIONS = 12;
export const CATEGORY_FLAT_PAGE_SIZE = 12;

export interface CategoryArticleCardItem {
  id: string;
  slug: string;
  title: string;
  image: string;
  imageAlt: string;
  time: string;
}

export interface CategorySubSectionData {
  id: string;
  title: string;
  slug: string;
  href: string;
  news: CategoryArticleCardItem[];
}

export interface CategoryFlatGridData {
  items: CategoryArticleCardItem[];
  page: number;
  totalPages: number;
  total: number;
}

export interface CategoryPageData {
  found: boolean;
  apiAvailable: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
    layout: string;
    hasSubcategories: boolean;
  };
  topArticles: CategoryArticleCardItem[];
  subcategorySections: CategorySubSectionData[];
  flatGrid: CategoryFlatGridData | null;
  ogImage: string | null;
}

function formatSlugFallback(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function toCardItem(
  article: PublicArticleCard,
  imageWidth: number,
): CategoryArticleCardItem {
  const rawUrl = article.coverImage?.url ?? "";
  return {
    id: article.id,
    slug: article.slug,
    title: article.title,
    image: rawUrl ? buildCloudinaryUrl(rawUrl, { width: imageWidth }) : "",
    imageAlt: article.coverImage?.alt || article.title,
    time: timeAgo(article.publishedAt, "ml"),
  };
}

function buildNotFoundResult(slug: string): CategoryPageData {
  return {
    found: false,
    apiAvailable: true,
    category: {
      id: "",
      name: formatSlugFallback(slug),
      slug,
      layout: "category-default",
      hasSubcategories: false,
    },
    topArticles: [],
    subcategorySections: [],
    flatGrid: null,
    ogImage: null,
  };
}

export async function loadCategoryPageData(
  rawSlug: string,
  rawPage: number = 1,
): Promise<CategoryPageData> {
  "use cache";
  const slug = rawSlug.trim().toLowerCase();
  const page = Math.max(1, Math.floor(rawPage) || 1);
  cacheLife("minutes");
  cacheTag("articles", `category:${slug}`);

  const treeResult = await fetchPublicCategoryTree();

  let matched: PublicCategoryNode | undefined;
  if (treeResult.ok) {
    matched = treeResult.categories.find((c) => c.slug.toLowerCase() === slug);
    if (!matched) {
      return buildNotFoundResult(slug);
    }
  }

  const category = matched ?? {
    id: slug,
    name: formatSlugFallback(slug),
    slug,
    layout: "category-default",
    showInMenu: true,
    order: 0,
    subcategories: [],
  };

  const hasSubcategories = category.subcategories.length > 0;

  if (hasSubcategories) {
    const cappedSubs = category.subcategories.slice(0, MAX_SUBCATEGORY_SECTIONS);

    const [topResult, ...subResults] = await Promise.all([
      fetchPublicArticlesPage({ category: category.slug, limit: 5 }),
      ...cappedSubs.map((sub) =>
        fetchPublicArticlesPage({
          category: category.slug,
          subcategory: sub.slug,
          limit: 8,
        }),
      ),
    ]);

    const topRaw = topResult.items.slice(0, 5);
    const topIds = new Set(topRaw.map((a) => a.id));
    const topArticles = topRaw.map((article, idx) =>
      toCardItem(article, idx === 0 ? 720 : 480),
    );

    const subcategorySections: CategorySubSectionData[] = [];
    cappedSubs.forEach((sub, idx) => {
      const subRes = subResults[idx];
      if (!subRes || !subRes.ok) return;

      const filtered = subRes.items
        .filter((article) => !topIds.has(article.id))
        .slice(0, 4);

      if (filtered.length === 0) return;

      subcategorySections.push({
        id: sub.id,
        title: sub.name,
        slug: sub.slug,
        href: `/category/${category.slug}/${sub.slug}`,
        news: filtered.map((article) => toCardItem(article, 480)),
      });
    });

    const firstCover = topRaw[0]?.coverImage?.url;
    return {
      found: true,
      apiAvailable: treeResult.ok,
      category: {
        id: category.id,
        name: category.name,
        slug: category.slug,
        layout: category.layout || "category-default",
        hasSubcategories: true,
      },
      topArticles,
      subcategorySections,
      flatGrid: null,
      ogImage: firstCover ? buildCloudinaryUrl(firstCover, { width: 1200 }) : null,
    };
  }

  const [topResult, latestResult] = await Promise.all([
    fetchPublicArticlesPage({ category: category.slug, limit: 5 }),
    fetchPublicArticlesPage({
      category: category.slug,
      page,
      limit: CATEGORY_FLAT_PAGE_SIZE,
    }),
  ]);

  const topRaw = topResult.items.slice(0, 5);
  const topArticles = topRaw.map((article, idx) =>
    toCardItem(article, idx === 0 ? 720 : 480),
  );
  const firstCover = topRaw[0]?.coverImage?.url;

  return {
    found: true,
    apiAvailable: treeResult.ok,
    category: {
      id: category.id,
      name: category.name,
      slug: category.slug,
      layout: category.layout || "category-default",
      hasSubcategories: false,
    },
    topArticles,
    subcategorySections: [],
    flatGrid: {
      items: latestResult.items.map((article) => toCardItem(article, 480)),
      page: latestResult.pagination.page,
      totalPages: latestResult.pagination.totalPages,
      total: latestResult.pagination.total,
    },
    ogImage: firstCover ? buildCloudinaryUrl(firstCover, { width: 1200 }) : null,
  };
}
