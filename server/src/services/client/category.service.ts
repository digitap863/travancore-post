import { Category, type IBilingualText } from "../../models/Category.js";
import type { ISubcategory } from "../../models/Subcategory.js";

export interface PublicSubcategoryNode {
  id: string;
  name: IBilingualText;
  slug: string;
  isQuickLink: boolean;
  order: number;
}

export interface CategoryTreeNode {
  id: string;
  name: IBilingualText;
  slug: string;
  showInMenu: boolean;
  order: number;
  subcategories: PublicSubcategoryNode[];
  children: PublicSubcategoryNode[];
}

export async function getPublicCategoryTree(): Promise<CategoryTreeNode[]> {
  const categories = await Category.find({ isActive: true })
    .sort({ order: 1, createdAt: 1 })
    .populate<{ subcategories: ISubcategory[] }>({
      path: "subcategories",
      match: { isActive: true },
      options: { sort: { order: 1, createdAt: 1 } },
    });

  return categories.map((cat) => {
    const activeSubs: PublicSubcategoryNode[] = (cat.subcategories ?? [])
      .filter((sub) => sub && sub.isActive)
      .sort(
        (a, b) =>
          a.order - b.order || a.createdAt.getTime() - b.createdAt.getTime(),
      )
      .map((sub) => ({
        id: sub._id.toString(),
        name: { en: sub.name.en, ml: sub.name.ml },
        slug: sub.slug,
        isQuickLink: Boolean(sub.isQuickLink),
        order: sub.order,
      }));

    return {
      id: cat._id.toString(),
      name: { en: cat.name.en, ml: cat.name.ml },
      slug: cat.slug,
      showInMenu: cat.showInMenu,
      order: cat.order,
      subcategories: activeSubs,
      children: activeSubs,
    };
  });
}
