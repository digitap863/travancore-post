const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:4000/api/v1";

export interface PublicSubcategoryNode {
  id: string;
  name: string;
  slug: string;
  isQuickLink: boolean;
  order: number;
}

export interface PublicCategoryNode {
  id: string;
  name: string;
  slug: string;
  layout: string;
  showInMenu: boolean;
  order: number;
  subcategories: PublicSubcategoryNode[];
}

interface ApiCategoriesResponse {
  success: boolean;
  data?: {
    categories: PublicCategoryNode[];
  };
}

export interface FetchPublicCategoryTreeResult {
  ok: boolean;
  categories: PublicCategoryNode[];
}

export async function fetchPublicCategoryTree(): Promise<FetchPublicCategoryTreeResult> {
  try {
    const res = await fetch(`${API_BASE_URL}/categories`, {
      next: {
        revalidate: 60,
        tags: ["articles"],
      },
    });

    if (!res.ok) {
      return { ok: false, categories: [] };
    }

    const json = (await res.json()) as ApiCategoriesResponse;
    if (!json.success || !Array.isArray(json.data?.categories)) {
      return { ok: false, categories: [] };
    }

    return {
      ok: true,
      categories: json.data.categories.map((cat) => ({
        ...cat,
        layout: cat.layout || "category-default",
        subcategories: Array.isArray(cat.subcategories) ? cat.subcategories : [],
      })),
    };
  } catch {
    return { ok: false, categories: [] };
  }
}
