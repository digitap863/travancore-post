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
  type PublicSubcategoryNode,
} from "@/services/client/category.service";

export const SUBCATEGORY_PAGE_SIZE = 10;

export interface SubCategoryListItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  tag: string;
  time: string;
}

export interface SubCategoryPageData {
  found: boolean;
  apiAvailable: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
    layout: string;
  };
  subCategory: {
    id: string;
    name: string;
    slug: string;
  };
  items: SubCategoryListItem[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  ogImage: string | null;
}

function formatSlugFallback(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function toListItem(
  article: PublicArticleCard,
  subCategoryName: string,
): SubCategoryListItem {
  const rawUrl = article.coverImage?.url ?? "";
  return {
    id: article.id,
    slug: article.slug,
    title: article.title,
    description: article.summary || "",
    image: rawUrl ? buildCloudinaryUrl(rawUrl, { width: 420 }) : "",
    imageAlt: article.coverImage?.alt || article.title,
    tag: article.subcategory?.name || subCategoryName,
    time: timeAgo(article.publishedAt, "ml"),
  };
}

function buildNotFoundResult(
  categorySlug: string,
  subSlug: string,
): SubCategoryPageData {
  return {
    found: false,
    apiAvailable: true,
    category: {
      id: "",
      name: formatSlugFallback(categorySlug),
      slug: categorySlug,
      layout: "category-default",
    },
    subCategory: {
      id: "",
      name: formatSlugFallback(subSlug),
      slug: subSlug,
    },
    items: [],
    page: 1,
    pageSize: SUBCATEGORY_PAGE_SIZE,
    total: 0,
    totalPages: 1,
    ogImage: null,
  };
}

export async function loadSubCategoryPageData(
  rawCategorySlug: string,
  rawSubSlug: string,
  rawPage: number = 1,
): Promise<SubCategoryPageData> {
  "use cache";
  const categorySlug = rawCategorySlug.trim().toLowerCase();
  const subSlug = rawSubSlug.trim().toLowerCase();
  const page = Math.max(1, Math.floor(rawPage) || 1);

  cacheLife("minutes");
  cacheTag("articles", `category:${categorySlug}`);

  const [treeResult, articlesResult] = await Promise.all([
    fetchPublicCategoryTree(),
    fetchPublicArticlesPage({
      category: categorySlug,
      subcategory: subSlug,
      page,
      limit: SUBCATEGORY_PAGE_SIZE,
    }),
  ]);

  let matchedCategory: PublicCategoryNode | undefined;
  let matchedSub: PublicSubcategoryNode | undefined;

  if (treeResult.ok) {
    matchedCategory = treeResult.categories.find(
      (c) => c.slug.toLowerCase() === categorySlug,
    );
    if (!matchedCategory) {
      return buildNotFoundResult(categorySlug, subSlug);
    }

    matchedSub = matchedCategory.subcategories.find(
      (s) => s.slug.toLowerCase() === subSlug,
    );
    if (!matchedSub) {
      return buildNotFoundResult(categorySlug, subSlug);
    }
  }

  const category = matchedCategory ?? {
    id: categorySlug,
    name: formatSlugFallback(categorySlug),
    slug: categorySlug,
    layout: "category-default",
    showInMenu: true,
    order: 0,
    subcategories: [],
  };

  const subCategory = matchedSub ?? {
    id: subSlug,
    name: formatSlugFallback(subSlug),
    slug: subSlug,
    isQuickLink: false,
    order: 0,
  };

  const firstCover = articlesResult.items[0]?.coverImage?.url;

  return {
    found: true,
    apiAvailable: treeResult.ok && articlesResult.ok,
    category: {
      id: category.id,
      name: category.name,
      slug: category.slug,
      layout: category.layout || "category-default",
    },
    subCategory: {
      id: subCategory.id,
      name: subCategory.name,
      slug: subCategory.slug,
    },
    items: articlesResult.items.map((article) =>
      toListItem(article, subCategory.name),
    ),
    page: articlesResult.pagination.page,
    pageSize: articlesResult.pagination.limit,
    total: articlesResult.pagination.total,
    totalPages: articlesResult.pagination.totalPages,
    ogImage: firstCover ? buildCloudinaryUrl(firstCover, { width: 1200 }) : null,
  };
}
