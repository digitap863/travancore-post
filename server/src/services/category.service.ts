import mongoose from "mongoose";
import { Category, type IBilingualText, type ICategory } from "../models/Category.js";
import { Subcategory, type ISubcategory } from "../models/Subcategory.js";
import { AppError } from "../utils/AppError.js";

export interface SubcategoryDTO {
  id: string;
  name: IBilingualText;
  slug: string;
  category: string;
  showInMenu: boolean;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CategoryDTO {
  id: string;
  name: IBilingualText;
  slug: string;
  subcategories: SubcategoryDTO[];
  showInMenu: boolean;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PublicSubcategoryNode {
  id: string;
  name: IBilingualText;
  slug: string;
  showInMenu: boolean;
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

export interface ListCategoriesQuery {
  page: number;
  limit: number;
  isActive?: boolean;
  search?: string;
}

export interface CreateCategoryInput {
  name: IBilingualText;
  slug: string;
  showInMenu: boolean;
  order: number;
  isActive: boolean;
}

export interface UpdateCategoryInput {
  name?: IBilingualText | undefined;
  slug?: string | undefined;
  showInMenu?: boolean | undefined;
  order?: number | undefined;
  isActive?: boolean | undefined;
}

export interface ReorderCategoryItem {
  id: string;
  order: number;
}

export function toSubcategoryDTO(sub: ISubcategory): SubcategoryDTO {
  return {
    id: sub._id.toString(),
    name: { en: sub.name.en, ml: sub.name.ml },
    slug: sub.slug,
    category: sub.category.toString(),
    showInMenu: sub.showInMenu,
    order: sub.order,
    isActive: sub.isActive,
    createdAt: sub.createdAt,
    updatedAt: sub.updatedAt,
  };
}

function toCategoryDTO(
  cat: Pick<
    ICategory,
    "_id" | "name" | "slug" | "showInMenu" | "order" | "isActive" | "createdAt" | "updatedAt"
  >,
  populatedSubs?: ISubcategory[],
): CategoryDTO {
  const subs = (populatedSubs ?? [])
    .slice()
    .sort((a, b) => a.order - b.order || a.createdAt.getTime() - b.createdAt.getTime())
    .map(toSubcategoryDTO);

  return {
    id: cat._id.toString(),
    name: { en: cat.name.en, ml: cat.name.ml },
    slug: cat.slug,
    subcategories: subs,
    showInMenu: cat.showInMenu,
    order: cat.order,
    isActive: cat.isActive,
    createdAt: cat.createdAt,
    updatedAt: cat.updatedAt,
  };
}

function assertValidObjectId(id: string): void {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid category ID", 400, "INVALID_ID");
  }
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
      .sort((a, b) => a.order - b.order || a.createdAt.getTime() - b.createdAt.getTime())
      .map((sub) => ({
        id: sub._id.toString(),
        name: { en: sub.name.en, ml: sub.name.ml },
        slug: sub.slug,
        showInMenu: sub.showInMenu,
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

export async function listCategories(query: ListCategoriesQuery) {
  const filter: Record<string, unknown> = {};

  if (typeof query.isActive === "boolean") {
    filter.isActive = query.isActive;
  }

  if (query.search) {
    const escaped = query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [
      { "name.en": regex },
      { "name.ml": regex },
      { slug: regex },
    ];
  }

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Category.find(filter)
      .sort({ order: 1, createdAt: 1 })
      .skip(skip)
      .limit(query.limit)
      .populate<{ subcategories: ISubcategory[] }>({
        path: "subcategories",
        options: { sort: { order: 1, createdAt: 1 } },
      }),
    Category.countDocuments(filter),
  ]);

  return {
    items: items.map((cat) => toCategoryDTO(cat, cat.subcategories)),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit) || 1,
    },
  };
}

export async function getCategoryById(id: string): Promise<CategoryDTO> {
  assertValidObjectId(id);

  const category = await Category.findById(id).populate<{
    subcategories: ISubcategory[];
  }>({
    path: "subcategories",
    options: { sort: { order: 1, createdAt: 1 } },
  });

  if (!category) {
    throw new AppError("Category not found", 404, "NOT_FOUND");
  }

  return toCategoryDTO(category, category.subcategories);
}

export async function createCategory(input: CreateCategoryInput): Promise<CategoryDTO> {
  const normalizedSlug = input.slug.trim().toLowerCase();

  const existing = await Category.findOne({ slug: normalizedSlug });
  if (existing) {
    throw new AppError("A category with this slug already exists", 409, "SLUG_EXISTS");
  }

  const category = await Category.create({
    name: { en: input.name.en.trim(), ml: input.name.ml.trim() },
    slug: normalizedSlug,
    subcategories: [],
    showInMenu: input.showInMenu,
    order: input.order,
    isActive: input.isActive,
  });

  return toCategoryDTO(category, []);
}

export async function updateCategory(
  id: string,
  input: UpdateCategoryInput,
): Promise<CategoryDTO> {
  assertValidObjectId(id);

  const category = await Category.findById(id);
  if (!category) {
    throw new AppError("Category not found", 404, "NOT_FOUND");
  }

  if (input.slug !== undefined) {
    const normalizedSlug = input.slug.trim().toLowerCase();
    if (normalizedSlug !== category.slug) {
      const existing = await Category.findOne({ slug: normalizedSlug });
      if (existing) {
        throw new AppError(
          "A category with this slug already exists",
          409,
          "SLUG_EXISTS",
        );
      }
      category.slug = normalizedSlug;
    }
  }

  if (input.name !== undefined) {
    category.name = { en: input.name.en.trim(), ml: input.name.ml.trim() };
  }
  if (input.showInMenu !== undefined) {
    category.showInMenu = input.showInMenu;
  }
  if (input.order !== undefined) {
    category.order = input.order;
  }
  if (input.isActive !== undefined) {
    category.isActive = input.isActive;
  }

  await category.save();

  const populated = await category.populate<{ subcategories: ISubcategory[] }>({
    path: "subcategories",
    options: { sort: { order: 1, createdAt: 1 } },
  });

  return toCategoryDTO(populated, populated.subcategories);
}

export async function deleteCategory(id: string): Promise<void> {
  assertValidObjectId(id);

  const category = await Category.findById(id);
  if (!category) {
    throw new AppError("Category not found", 404, "NOT_FOUND");
  }

  const hasSubcategories =
    category.subcategories.length > 0 ||
    Boolean(await Subcategory.exists({ category: category._id }));

  if (hasSubcategories) {
    throw new AppError(
      "Cannot delete a category that has subcategories",
      400,
      "CATEGORY_HAS_SUBCATEGORIES",
    );
  }

  await Category.deleteOne({ _id: category._id });
}

export async function reorderCategories(
  items: ReorderCategoryItem[],
): Promise<CategoryDTO[]> {
  for (const item of items) {
    assertValidObjectId(item.id);
  }

  await Category.bulkWrite(
    items.map((item) => ({
      updateOne: {
        filter: { _id: new mongoose.Types.ObjectId(item.id) },
        update: { $set: { order: item.order } },
      },
    })),
  );

  const updatedIds = items.map((item) => item.id);
  const updated = await Category.find({ _id: { $in: updatedIds } })
    .sort({ order: 1, createdAt: 1 })
    .populate<{ subcategories: ISubcategory[] }>({
      path: "subcategories",
      options: { sort: { order: 1, createdAt: 1 } },
    });

  return updated.map((cat) => toCategoryDTO(cat, cat.subcategories));
}
