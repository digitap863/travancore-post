import mongoose from "mongoose";
import { Tag, type ITag, type ITagName } from "../models/Tag.js";
import {
  generateTagSlug,
  type CreateTagBody,
  type UpdateTagBody,
} from "../schemas/tag.schema.js";
import { AppError } from "../utils/AppError.js";

export interface TagDTO {
  id: string;
  name: ITagName;
  slug: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PublicTagDTO {
  id: string;
  name: ITagName;
  slug: string;
}

export interface ListAdminTagsQuery {
  search?: string;
  status: "active" | "inactive" | "all";
  page: number;
  limit: number;
}

function toTagDTO(
  tag: Pick<
    ITag,
    "_id" | "name" | "slug" | "isActive" | "createdAt" | "updatedAt"
  >,
): TagDTO {
  return {
    id: tag._id.toString(),
    name: {
      en: tag.name.en,
      ...(tag.name.ml ? { ml: tag.name.ml } : {}),
    },
    slug: tag.slug,
    isActive: tag.isActive,
    createdAt: tag.createdAt,
    updatedAt: tag.updatedAt,
  };
}

function toPublicTagDTO(tag: Pick<ITag, "_id" | "name" | "slug">): PublicTagDTO {
  return {
    id: tag._id.toString(),
    name: {
      en: tag.name.en,
      ...(tag.name.ml ? { ml: tag.name.ml } : {}),
    },
    slug: tag.slug,
  };
}

function assertValidObjectId(id: string): void {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid tag ID", 400, "INVALID_ID");
  }
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listAdminTags(query: ListAdminTagsQuery) {
  const filter: Record<string, unknown> = {};
  if (query.status === "active") {
    filter.isActive = true;
  } else if (query.status === "inactive") {
    filter.isActive = false;
  }

  const skip = (query.page - 1) * query.limit;

  if (query.search) {
    const escaped = escapeRegex(query.search);
    const searchLower = query.search.toLowerCase();
    const containsRegex = new RegExp(escaped, "i");
    const prefixPattern = `^${escaped}`;

    filter.$or = [
      { "name.en": containsRegex },
      { "name.ml": containsRegex },
      { slug: containsRegex },
    ];

    const [aggResult] = await Tag.aggregate<{
      items: ITag[];
      meta: { total: number }[];
    }>([
      { $match: filter },
      {
        $addFields: {
          matchRank: {
            $switch: {
              branches: [
                {
                  case: {
                    $or: [
                      { $eq: [{ $toLower: "$name.en" }, searchLower] },
                      {
                        $eq: [
                          { $toLower: { $ifNull: ["$name.ml", ""] } },
                          searchLower,
                        ],
                      },
                      { $eq: ["$slug", searchLower] },
                    ],
                  },
                  then: 0,
                },
                {
                  case: {
                    $or: [
                      {
                        $regexMatch: {
                          input: "$name.en",
                          regex: prefixPattern,
                          options: "i",
                        },
                      },
                      {
                        $regexMatch: {
                          input: { $ifNull: ["$name.ml", ""] },
                          regex: prefixPattern,
                          options: "i",
                        },
                      },
                      {
                        $regexMatch: {
                          input: "$slug",
                          regex: prefixPattern,
                          options: "i",
                        },
                      },
                    ],
                  },
                  then: 1,
                },
              ],
              default: 2,
            },
          },
        },
      },
      { $sort: { matchRank: 1, "name.en": 1 } },
      {
        $facet: {
          items: [{ $skip: skip }, { $limit: query.limit }],
          meta: [{ $count: "total" }],
        },
      },
    ]);

    const items = (aggResult?.items ?? []).map(toTagDTO);
    const total = aggResult?.meta[0]?.total ?? 0;

    return {
      items,
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  const [items, total] = await Promise.all([
    Tag.find(filter).sort({ "name.en": 1 }).skip(skip).limit(query.limit),
    Tag.countDocuments(filter),
  ]);

  return {
    items: items.map(toTagDTO),
    total,
    page: query.page,
    limit: query.limit,
  };
}

export async function quickCreateTag(
  input: CreateTagBody,
): Promise<{ tag: TagDTO; existing: boolean }> {
  const slug = generateTagSlug(input.name.en);
  if (!slug) {
    throw new AppError(
      "English name must contain letters or numbers to generate a slug",
      400,
      "INVALID_SLUG",
    );
  }

  const existingTag = await Tag.findOne({ slug });
  if (existingTag) {
    return {
      tag: toTagDTO(existingTag),
      existing: true,
    };
  }

  const created = await Tag.create({
    name: {
      en: input.name.en,
      ...(input.name.ml ? { ml: input.name.ml } : {}),
    },
    slug,
    isActive: true,
  });

  return {
    tag: toTagDTO(created),
    existing: false,
  };
}

export async function updateTag(
  id: string,
  input: UpdateTagBody,
): Promise<TagDTO> {
  assertValidObjectId(id);

  const tag = await Tag.findById(id);
  if (!tag) {
    throw new AppError("Tag not found", 404, "NOT_FOUND");
  }

  if (input.slug !== undefined && input.slug !== tag.slug) {
    const duplicate = await Tag.findOne({
      _id: { $ne: tag._id },
      slug: input.slug,
    });
    if (duplicate) {
      throw new AppError(
        "A tag with this slug already exists",
        409,
        "SLUG_EXISTS",
      );
    }
    tag.slug = input.slug;
  }

  if (input.name !== undefined) {
    tag.name = {
      en: input.name.en ?? tag.name.en,
      ...(input.name.ml !== undefined
        ? { ml: input.name.ml }
        : tag.name.ml
          ? { ml: tag.name.ml }
          : {}),
    };
  }

  if (input.isActive !== undefined) {
    tag.isActive = input.isActive;
  }

  await tag.save();
  return toTagDTO(tag);
}

export async function deleteTag(id: string): Promise<void> {
  assertValidObjectId(id);

  const tag = await Tag.findById(id);
  if (!tag) {
    throw new AppError("Tag not found", 404, "NOT_FOUND");
  }

  // TODO: Block deletion when articles use this tag, once the Article model exists.
  await Tag.deleteOne({ _id: tag._id });
}

export async function listPublicTags(limit?: number): Promise<PublicTagDTO[]> {
  const query = Tag.find({ isActive: true })
    .select("name slug")
    .sort({ "name.en": 1 });

  if (limit !== undefined) {
    query.limit(limit);
  }

  const tags = await query;
  return tags.map(toPublicTagDTO);
}

export async function getPublicTagBySlug(slug: string): Promise<PublicTagDTO> {
  const tag = await Tag.findOne({
    slug: slug.trim().toLowerCase(),
    isActive: true,
  }).select("name slug");

  if (!tag) {
    throw new AppError("Tag not found", 404, "NOT_FOUND");
  }

  return toPublicTagDTO(tag);
}
