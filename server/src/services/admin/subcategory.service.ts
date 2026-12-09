import mongoose from "mongoose";
import { Article } from "../../models/Article.js";
import { Category, type IBilingualText } from "../../models/Category.js";
import { Subcategory, type ISubcategory } from "../../models/Subcategory.js";
import { AppError } from "../../utils/AppError.js";

export interface SubcategoryDTO {
  id: string;
  name: IBilingualText;
  slug: string;
  category: string;
  isQuickLink: boolean;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListSubcategoriesQuery {
  page: number;
  limit: number;
  category?: string;
  isActive?: boolean;
  search?: string;
}

export interface CreateSubcategoryInput {
  name: IBilingualText;
  slug: string;
  category: string;
  isQuickLink: boolean;
  order: number;
  isActive: boolean;
}

export interface UpdateSubcategoryInput {
  name?: IBilingualText | undefined;
  slug?: string | undefined;
  category?: string | undefined;
  isQuickLink?: boolean | undefined;
  order?: number | undefined;
  isActive?: boolean | undefined;
}

export interface ReorderSubcategoryItem {
  id: string;
  order: number;
}

export function toSubcategoryDTO(sub: ISubcategory): SubcategoryDTO {
  return {
    id: sub._id.toString(),
    name: { en: sub.name.en, ml: sub.name.ml },
    slug: sub.slug,
    category: sub.category.toString(),
    isQuickLink: sub.isQuickLink,
    order: sub.order,
    isActive: sub.isActive,
    createdAt: sub.createdAt,
    updatedAt: sub.updatedAt,
  };
}

function assertValidObjectId(id: string, label = "subcategory"): void {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(`Invalid ${label} ID`, 400, "INVALID_ID");
  }
}

async function assertParentCategoryExists(
  categoryId: string,
): Promise<mongoose.Types.ObjectId> {
  assertValidObjectId(categoryId, "category");
  const exists = await Category.exists({ _id: categoryId });
  if (!exists) {
    throw new AppError("Parent category not found", 404, "CATEGORY_NOT_FOUND");
  }
  return new mongoose.Types.ObjectId(categoryId);
}

export async function listSubcategories(query: ListSubcategoriesQuery) {
  const filter: Record<string, unknown> = {};

  if (query.category) {
    assertValidObjectId(query.category, "category");
    filter.category = new mongoose.Types.ObjectId(query.category);
  }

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
    Subcategory.find(filter)
      .sort({ order: 1, createdAt: 1 })
      .skip(skip)
      .limit(query.limit),
    Subcategory.countDocuments(filter),
  ]);

  return {
    items: items.map(toSubcategoryDTO),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit) || 1,
    },
  };
}

export async function getSubcategoryById(id: string): Promise<SubcategoryDTO> {
  assertValidObjectId(id);

  const subcategory = await Subcategory.findById(id);
  if (!subcategory) {
    throw new AppError("Subcategory not found", 404, "NOT_FOUND");
  }

  return toSubcategoryDTO(subcategory);
}

export async function createSubcategory(
  input: CreateSubcategoryInput,
): Promise<SubcategoryDTO> {
  const categoryObjectId = await assertParentCategoryExists(input.category);
  const normalizedSlug = input.slug.trim().toLowerCase();

  const existing = await Subcategory.findOne({
    category: categoryObjectId,
    slug: normalizedSlug,
  });
  if (existing) {
    throw new AppError(
      "A subcategory with this slug already exists in this category",
      409,
      "SLUG_EXISTS",
    );
  }

  const subcategory = await Subcategory.create({
    name: { en: input.name.en.trim(), ml: input.name.ml.trim() },
    slug: normalizedSlug,
    category: categoryObjectId,
    isQuickLink: input.isQuickLink,
    order: input.order,
    isActive: input.isActive,
  });

  await Category.updateOne(
    { _id: categoryObjectId },
    { $addToSet: { subcategories: subcategory._id } },
  );

  return toSubcategoryDTO(subcategory);
}

export async function updateSubcategory(
  id: string,
  input: UpdateSubcategoryInput,
): Promise<SubcategoryDTO> {
  assertValidObjectId(id);

  const subcategory = await Subcategory.findById(id);
  if (!subcategory) {
    throw new AppError("Subcategory not found", 404, "NOT_FOUND");
  }

  const oldCategoryId = subcategory.category;
  let targetCategoryId = oldCategoryId;
  let categoryChanged = false;

  if (input.category !== undefined) {
    const newCategoryObjectId = await assertParentCategoryExists(input.category);
    if (!newCategoryObjectId.equals(oldCategoryId)) {
      targetCategoryId = newCategoryObjectId;
      categoryChanged = true;
    }
  }

  const nextSlug =
    input.slug !== undefined ? input.slug.trim().toLowerCase() : subcategory.slug;

  if (categoryChanged || nextSlug !== subcategory.slug) {
    const duplicate = await Subcategory.findOne({
      _id: { $ne: subcategory._id },
      category: targetCategoryId,
      slug: nextSlug,
    });
    if (duplicate) {
      throw new AppError(
        "A subcategory with this slug already exists in this category",
        409,
        "SLUG_EXISTS",
      );
    }
  }

  subcategory.category = targetCategoryId;
  subcategory.slug = nextSlug;

  if (input.name !== undefined) {
    subcategory.name = { en: input.name.en.trim(), ml: input.name.ml.trim() };
  }
  if (input.isQuickLink !== undefined) {
    subcategory.isQuickLink = input.isQuickLink;
  }
  if (input.order !== undefined) {
    subcategory.order = input.order;
  }
  if (input.isActive !== undefined) {
    subcategory.isActive = input.isActive;
  }

  await subcategory.save();

  if (categoryChanged) {
    await Promise.all([
      Category.updateOne(
        { _id: oldCategoryId },
        { $pull: { subcategories: subcategory._id } },
      ),
      Category.updateOne(
        { _id: targetCategoryId },
        { $addToSet: { subcategories: subcategory._id } },
      ),
    ]);
  }

  return toSubcategoryDTO(subcategory);
}

export async function deleteSubcategory(id: string): Promise<void> {
  assertValidObjectId(id);

  const subcategory = await Subcategory.findById(id);
  if (!subcategory) {
    throw new AppError("Subcategory not found", 404, "NOT_FOUND");
  }

  const articleCount = await Article.countDocuments({
    subcategory: subcategory._id,
  });
  if (articleCount > 0) {
    throw new AppError(
      `Cannot delete subcategory: used by ${articleCount} article(s)`,
      409,
      "SUBCATEGORY_IN_USE",
    );
  }

  await Subcategory.deleteOne({ _id: subcategory._id });
  await Category.updateOne(
    { _id: subcategory.category },
    { $pull: { subcategories: subcategory._id } },
  );
}

export async function reorderSubcategories(
  categoryId: string,
  items: ReorderSubcategoryItem[],
): Promise<SubcategoryDTO[]> {
  const categoryObjectId = await assertParentCategoryExists(categoryId);

  for (const item of items) {
    assertValidObjectId(item.id);
  }

  await Subcategory.bulkWrite(
    items.map((item) => ({
      updateOne: {
        filter: {
          _id: new mongoose.Types.ObjectId(item.id),
          category: categoryObjectId,
        },
        update: { $set: { order: item.order } },
      },
    })),
  );

  const updated = await Subcategory.find({ category: categoryObjectId }).sort({
    order: 1,
    createdAt: 1,
  });

  return updated.map(toSubcategoryDTO);
}
