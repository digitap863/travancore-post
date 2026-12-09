import mongoose from "mongoose";
import type { AuthenticatedUser } from "../../middleware/auth.js";
import { Article, type IArticle } from "../../models/Article.js";
import { Category } from "../../models/Category.js";
import { Subcategory } from "../../models/Subcategory.js";
import { Tag } from "../../models/Tag.js";
import type {
  CreateArticleBody,
  UpdateArticleBody,
} from "../../schemas/article.schema.js";
import { AppError } from "../../utils/AppError.js";
import {
  ensureUniqueArticleSlug,
  generateArticleSlug,
  sanitizeArticleHtml,
} from "../../utils/article.js";
import { revalidateArticle } from "../revalidate.service.js";

export interface ListAdminArticlesQuery {
  status?: IArticle["status"];
  language?: IArticle["language"];
  category?: string;
  tag?: string;
  author?: string;
  search?: string;
  page: number;
  limit: number;
  sort: string;
}

function assertValidObjectId(id: string, label = "article"): void {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(`Invalid ${label} ID`, 400, "INVALID_ID");
  }
}

async function validateActiveCategory(
  categoryId: string,
): Promise<mongoose.Types.ObjectId> {
  assertValidObjectId(categoryId, "category");
  const category = await Category.findOne({ _id: categoryId, isActive: true });
  if (!category) {
    throw new AppError(
      "Category does not exist or is inactive",
      400,
      "INVALID_CATEGORY",
    );
  }
  return category._id;
}

async function validateActiveSubcategory(
  subcategoryId: string,
  categoryObjectId: mongoose.Types.ObjectId,
): Promise<mongoose.Types.ObjectId> {
  assertValidObjectId(subcategoryId, "subcategory");
  const subcategory = await Subcategory.findById(subcategoryId);
  if (!subcategory || !subcategory.isActive) {
    throw new AppError(
      "Subcategory does not exist or is inactive",
      400,
      "INVALID_SUBCATEGORY",
    );
  }
  if (!subcategory.category.equals(categoryObjectId)) {
    throw new AppError(
      "Subcategory does not belong to the selected category",
      400,
      "SUBCATEGORY_CATEGORY_MISMATCH",
    );
  }
  return subcategory._id;
}

async function validateActiveTags(
  tagIds: string[],
): Promise<mongoose.Types.ObjectId[]> {
  const uniqueIds = Array.from(new Set(tagIds));
  if (uniqueIds.length === 0) return [];

  for (const id of uniqueIds) {
    assertValidObjectId(id, "tag");
  }

  const found = await Tag.find({
    _id: { $in: uniqueIds },
    isActive: true,
  }).select("_id");

  if (found.length !== uniqueIds.length) {
    throw new AppError(
      "One or more tags do not exist or are inactive",
      400,
      "INVALID_TAGS",
    );
  }

  return uniqueIds.map((id) => new mongoose.Types.ObjectId(id));
}

function populateArticleQuery<T>(query: mongoose.Query<T, IArticle>) {
  return query
    .populate("category", "name slug")
    .populate("subcategory", "name slug")
    .populate("tags", "name slug")
    .populate("author", "name")
    .populate("statusHistory.by", "name role");
}

export async function createArticle(
  input: CreateArticleBody,
  currentUser: AuthenticatedUser,
) {
  const categoryId = await validateActiveCategory(input.category);
  const subcategoryId = input.subcategory
    ? await validateActiveSubcategory(input.subcategory, categoryId)
    : undefined;
  const tagIds = await validateActiveTags(input.tags);

  let translationGroupId = new mongoose.Types.ObjectId();
  if (input.translationOf) {
    assertValidObjectId(input.translationOf, "translationOf article");
    const sourceArticle = await Article.findById(input.translationOf).select(
      "translationGroupId",
    );
    if (!sourceArticle) {
      throw new AppError(
        "Source article for translation not found",
        404,
        "TRANSLATION_SOURCE_NOT_FOUND",
      );
    }

    const existingTranslation = await Article.exists({
      translationGroupId: sourceArticle.translationGroupId,
      language: input.language,
    });
    if (existingTranslation) {
      throw new AppError(
        `A translation in language "${input.language}" already exists for this story`,
        409,
        "TRANSLATION_EXISTS",
      );
    }

    translationGroupId = sourceArticle.translationGroupId;
  }

  const baseSlug = input.slug ?? generateArticleSlug(input.title);
  if (!baseSlug) {
    throw new AppError(
      "Please provide an English slug when the title has no English letters or numbers",
      400,
      "SLUG_REQUIRED",
    );
  }

  const slug = await ensureUniqueArticleSlug(input.language, baseSlug);
  const cleanHtml = sanitizeArticleHtml(input.bodyHtml);

  const created = await Article.create({
    translationGroupId,
    language: input.language,
    slug,
    title: input.title,
    summary: input.summary,
    body: input.body,
    bodyHtml: cleanHtml,
    ...(input.coverImage ? { coverImage: input.coverImage } : {}),
    category: categoryId,
    ...(subcategoryId ? { subcategory: subcategoryId } : {}),
    tags: tagIds,
    author: new mongoose.Types.ObjectId(currentUser.id),
    status: "draft",
    ...(input.seo ? { seo: input.seo } : {}),
  });

  return populateArticleQuery(Article.findById(created._id));
}

export async function listArticles(
  query: ListAdminArticlesQuery,
  currentUser: AuthenticatedUser,
) {
  const filter: Record<string, unknown> = {};

  if (currentUser.role === "editor") {
    filter.author = new mongoose.Types.ObjectId(currentUser.id);
  } else if (query.author) {
    assertValidObjectId(query.author, "author");
    filter.author = new mongoose.Types.ObjectId(query.author);
  }

  if (query.status) {
    filter.status = query.status;
  }
  if (query.language) {
    filter.language = query.language;
  }
  if (query.category) {
    assertValidObjectId(query.category, "category");
    filter.category = new mongoose.Types.ObjectId(query.category);
  }
  if (query.tag) {
    assertValidObjectId(query.tag, "tag");
    filter.tags = new mongoose.Types.ObjectId(query.tag);
  }
  if (query.search) {
    const escaped = query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.title = new RegExp(escaped, "i");
  }

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Article.find(filter)
      .select("-body -bodyHtml -statusHistory")
      .sort(query.sort)
      .skip(skip)
      .limit(query.limit)
      .populate("category", "name slug")
      .populate("subcategory", "name slug")
      .populate("tags", "name slug")
      .populate("author", "name"),
    Article.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit) || 1,
    },
  };
}

export async function getArticleById(
  id: string,
  currentUser: AuthenticatedUser,
) {
  assertValidObjectId(id);

  const article = await populateArticleQuery(Article.findById(id));
  if (!article) {
    throw new AppError("Article not found", 404, "NOT_FOUND");
  }

  if (
    currentUser.role === "editor" &&
    !article.author._id.equals(currentUser.id)
  ) {
    throw new AppError(
      "You can only view your own articles",
      403,
      "FORBIDDEN",
    );
  }

  return article;
}

export async function getArticleTranslations(
  id: string,
  currentUser: AuthenticatedUser,
) {
  assertValidObjectId(id);

  const article = await Article.findById(id).select(
    "translationGroupId author",
  );
  if (!article) {
    throw new AppError("Article not found", 404, "NOT_FOUND");
  }

  if (
    currentUser.role === "editor" &&
    !article.author.equals(currentUser.id)
  ) {
    throw new AppError(
      "You can only view translations for your own articles",
      403,
      "FORBIDDEN",
    );
  }

  const others = await Article.find({
    translationGroupId: article.translationGroupId,
    _id: { $ne: article._id },
  })
    .select("language slug status")
    .sort({ language: 1 });

  return others.map((doc) => ({
    id: doc._id.toString(),
    language: doc.language,
    slug: doc.slug,
    status: doc.status,
  }));
}

export async function updateArticle(
  id: string,
  input: UpdateArticleBody,
  currentUser: AuthenticatedUser,
) {
  assertValidObjectId(id);

  const article = await Article.findById(id);
  if (!article) {
    throw new AppError("Article not found", 404, "NOT_FOUND");
  }

  if (currentUser.role === "editor") {
    if (!article.author.equals(currentUser.id)) {
      throw new AppError(
        "You can only edit your own articles",
        403,
        "FORBIDDEN",
      );
    }
    if (article.status !== "draft") {
      throw new AppError(
        "Editors can only edit articles while status is draft",
        403,
        "ARTICLE_LOCKED",
      );
    }
  }

  if (input.slug !== undefined && input.slug !== article.slug) {
    if (article.status === "published") {
      throw new AppError(
        "Slug cannot be changed once the article has been published",
        409,
        "SLUG_LOCKED",
      );
    }
    article.slug = await ensureUniqueArticleSlug(
      article.language,
      input.slug,
      article._id,
    );
  }

  let targetCategoryId = article.category;
  let categoryChanged = false;

  if (input.category !== undefined) {
    const validatedCategoryId = await validateActiveCategory(input.category);
    categoryChanged = !validatedCategoryId.equals(article.category);
    targetCategoryId = validatedCategoryId;
    article.category = validatedCategoryId;
  }

  if (input.subcategory !== undefined) {
    if (input.subcategory === null) {
      article.subcategory = undefined;
    } else {
      article.subcategory = await validateActiveSubcategory(
        input.subcategory,
        targetCategoryId,
      );
    }
  } else if (categoryChanged) {
    // Clear subcategory if the parent category changed and no new subcategory was provided.
    article.subcategory = undefined;
  }

  if (input.tags !== undefined) {
    article.tags = await validateActiveTags(input.tags);
  }

  if (input.title !== undefined) {
    article.title = input.title;
  }
  if (input.summary !== undefined) {
    article.summary = input.summary;
  }
  if (input.body !== undefined) {
    article.body = input.body;
  }
  if (input.bodyHtml !== undefined) {
    article.bodyHtml = sanitizeArticleHtml(input.bodyHtml);
  }
  if (input.coverImage !== undefined) {
    article.coverImage = input.coverImage ?? undefined;
  }
  if (input.seo !== undefined) {
    article.seo = input.seo ?? undefined;
  }

  await article.save();

  const updated = await populateArticleQuery(Article.findById(article._id));
  if (updated && updated.status === "published") {
    void revalidateArticle(updated);
  }
  return updated;
}

export async function deleteArticle(
  id: string,
  currentUser: AuthenticatedUser,
): Promise<void> {
  assertValidObjectId(id);

  const article = await Article.findById(id).select("author status");
  if (!article) {
    throw new AppError("Article not found", 404, "NOT_FOUND");
  }

  if (currentUser.role === "editor") {
    if (!article.author.equals(currentUser.id)) {
      throw new AppError(
        "You can only delete your own articles",
        403,
        "FORBIDDEN",
      );
    }
    if (article.status !== "draft") {
      throw new AppError(
        "Editors can only delete draft articles",
        403,
        "ARTICLE_LOCKED",
      );
    }
  } else if (article.status !== "draft" && article.status !== "archived") {
    throw new AppError(
      "Only draft or archived articles can be deleted. Archive or unschedule the article first.",
      409,
      "CANNOT_DELETE_ARTICLE",
    );
  }

  await Article.deleteOne({ _id: article._id });
}

function assertArticleComplete(article: IArticle): void {
  const missingFields: string[] = [];

  if (!article.title?.trim()) {
    missingFields.push("title");
  }
  if (!article.summary?.trim()) {
    missingFields.push("summary");
  }

  const html = article.bodyHtml ?? "";
  const hasText = html.replace(/<[^>]+>/g, "").trim().length > 0;
  const hasMedia = /<(img|iframe)\b/i.test(html);
  if (!hasText && !hasMedia) {
    missingFields.push("body");
  }

  if (!article.category) {
    missingFields.push("category");
  }

  if (!article.coverImage?.url?.trim()) {
    missingFields.push("coverImage");
  } else if (!article.coverImage?.alt?.trim()) {
    missingFields.push("coverImage.alt");
  }

  if (missingFields.length > 0) {
    throw new AppError(
      `Article is missing required fields: ${missingFields.join(", ")}`,
      422,
      "INCOMPLETE_ARTICLE",
      { missingFields },
    );
  }
}

export async function submitArticle(
  id: string,
  currentUser: AuthenticatedUser,
) {
  assertValidObjectId(id);

  const article = await Article.findById(id);
  if (!article) {
    throw new AppError("Article not found", 404, "NOT_FOUND");
  }

  if (
    currentUser.role === "editor" &&
    !article.author.equals(currentUser.id)
  ) {
    throw new AppError(
      "You can only submit your own articles",
      403,
      "FORBIDDEN",
    );
  }

  if (article.status !== "draft") {
    throw new AppError(
      `Cannot submit an article with status "${article.status}". Only draft articles can be submitted.`,
      409,
      "INVALID_TRANSITION",
    );
  }

  assertArticleComplete(article);

  const updated = await populateArticleQuery(
    Article.findOneAndUpdate(
      { _id: article._id, status: "draft" },
      {
        $set: { status: "review" },
        $unset: { reviewNote: "" },
        $push: {
          statusHistory: {
            from: "draft",
            to: "review",
            by: new mongoose.Types.ObjectId(currentUser.id),
            at: new Date(),
          },
        },
      },
      { new: true },
    ),
  );

  if (!updated) {
    throw new AppError(
      "Article status changed concurrently. Please refresh and try again.",
      409,
      "INVALID_TRANSITION",
    );
  }

  return updated;
}

export async function rejectArticle(
  id: string,
  note: string,
  currentUser: AuthenticatedUser,
) {
  assertValidObjectId(id);

  const article = await Article.findById(id);
  if (!article) {
    throw new AppError("Article not found", 404, "NOT_FOUND");
  }

  if (article.status !== "review") {
    throw new AppError(
      `Cannot reject an article with status "${article.status}". Only articles in review can be rejected.`,
      409,
      "INVALID_TRANSITION",
    );
  }

  const updated = await populateArticleQuery(
    Article.findOneAndUpdate(
      { _id: article._id, status: "review" },
      {
        $set: { status: "draft", reviewNote: note },
        $push: {
          statusHistory: {
            from: "review",
            to: "draft",
            by: new mongoose.Types.ObjectId(currentUser.id),
            at: new Date(),
            note,
          },
        },
      },
      { new: true },
    ),
  );

  if (!updated) {
    throw new AppError(
      "Article status changed concurrently. Please refresh and try again.",
      409,
      "INVALID_TRANSITION",
    );
  }

  return updated;
}

export async function scheduleArticle(
  id: string,
  scheduledAtIso: string,
  currentUser: AuthenticatedUser,
) {
  assertValidObjectId(id);

  const scheduledDate = new Date(scheduledAtIso);
  const minScheduleTime = Date.now() + 2 * 60 * 1000;
  if (
    Number.isNaN(scheduledDate.getTime()) ||
    scheduledDate.getTime() < minScheduleTime
  ) {
    throw new AppError(
      "scheduledAt must be at least 2 minutes in the future",
      400,
      "INVALID_SCHEDULE_TIME",
    );
  }

  const article = await Article.findById(id);
  if (!article) {
    throw new AppError("Article not found", 404, "NOT_FOUND");
  }

  if (article.status !== "review" && article.status !== "draft") {
    throw new AppError(
      `Cannot schedule an article with status "${article.status}". Only draft or review articles can be scheduled.`,
      409,
      "INVALID_TRANSITION",
    );
  }

  assertArticleComplete(article);

  const expectedStatus = article.status;
  const updated = await populateArticleQuery(
    Article.findOneAndUpdate(
      { _id: article._id, status: expectedStatus },
      {
        $set: { status: "scheduled", scheduledAt: scheduledDate },
        $push: {
          statusHistory: {
            from: expectedStatus,
            to: "scheduled",
            by: new mongoose.Types.ObjectId(currentUser.id),
            at: new Date(),
          },
        },
      },
      { new: true },
    ),
  );

  if (!updated) {
    throw new AppError(
      "Article status changed concurrently. Please refresh and try again.",
      409,
      "INVALID_TRANSITION",
    );
  }

  return updated;
}

export async function publishArticle(
  id: string,
  currentUser: AuthenticatedUser,
) {
  assertValidObjectId(id);

  const article = await Article.findById(id);
  if (!article) {
    throw new AppError("Article not found", 404, "NOT_FOUND");
  }

  if (article.status !== "review" && article.status !== "draft") {
    throw new AppError(
      `Cannot publish an article with status "${article.status}". Only draft or review articles can be published.`,
      409,
      "INVALID_TRANSITION",
    );
  }

  assertArticleComplete(article);

  const now = new Date();
  const expectedStatus = article.status;
  const updated = await populateArticleQuery(
    Article.findOneAndUpdate(
      { _id: article._id, status: expectedStatus },
      {
        $set: {
          status: "published",
          publishedAt: article.publishedAt ?? now,
        },
        $unset: { scheduledAt: "", archivedAt: "" },
        $push: {
          statusHistory: {
            from: expectedStatus,
            to: "published",
            by: new mongoose.Types.ObjectId(currentUser.id),
            at: now,
          },
        },
      },
      { new: true },
    ),
  );

  if (!updated) {
    throw new AppError(
      "Article status changed concurrently. Please refresh and try again.",
      409,
      "INVALID_TRANSITION",
    );
  }

  void revalidateArticle(updated);
  return updated;
}

export async function unscheduleArticle(
  id: string,
  currentUser: AuthenticatedUser,
) {
  assertValidObjectId(id);

  const article = await Article.findById(id);
  if (!article) {
    throw new AppError("Article not found", 404, "NOT_FOUND");
  }

  if (article.status !== "scheduled") {
    throw new AppError(
      `Cannot unschedule an article with status "${article.status}". Only scheduled articles can be unscheduled.`,
      409,
      "INVALID_TRANSITION",
    );
  }

  const updated = await populateArticleQuery(
    Article.findOneAndUpdate(
      { _id: article._id, status: "scheduled" },
      {
        $set: { status: "draft" },
        $unset: { scheduledAt: "" },
        $push: {
          statusHistory: {
            from: "scheduled",
            to: "draft",
            by: new mongoose.Types.ObjectId(currentUser.id),
            at: new Date(),
          },
        },
      },
      { new: true },
    ),
  );

  if (!updated) {
    throw new AppError(
      "Article status changed concurrently. Please refresh and try again.",
      409,
      "INVALID_TRANSITION",
    );
  }

  return updated;
}

export async function archiveArticle(
  id: string,
  currentUser: AuthenticatedUser,
) {
  assertValidObjectId(id);

  const article = await Article.findById(id);
  if (!article) {
    throw new AppError("Article not found", 404, "NOT_FOUND");
  }

  if (article.status !== "published") {
    throw new AppError(
      `Cannot archive an article with status "${article.status}". Only published articles can be archived.`,
      409,
      "INVALID_TRANSITION",
    );
  }

  const now = new Date();
  const updated = await populateArticleQuery(
    Article.findOneAndUpdate(
      { _id: article._id, status: "published" },
      {
        $set: { status: "archived", archivedAt: now },
        $push: {
          statusHistory: {
            from: "published",
            to: "archived",
            by: new mongoose.Types.ObjectId(currentUser.id),
            at: now,
          },
        },
      },
      { new: true },
    ),
  );

  if (!updated) {
    throw new AppError(
      "Article status changed concurrently. Please refresh and try again.",
      409,
      "INVALID_TRANSITION",
    );
  }

  void revalidateArticle(updated);
  return updated;
}

export async function restoreArticle(
  id: string,
  currentUser: AuthenticatedUser,
) {
  assertValidObjectId(id);

  const article = await Article.findById(id);
  if (!article) {
    throw new AppError("Article not found", 404, "NOT_FOUND");
  }

  if (article.status !== "archived") {
    throw new AppError(
      `Cannot restore an article with status "${article.status}". Only archived articles can be restored.`,
      409,
      "INVALID_TRANSITION",
    );
  }

  const updated = await populateArticleQuery(
    Article.findOneAndUpdate(
      { _id: article._id, status: "archived" },
      {
        $set: { status: "draft" },
        $unset: { archivedAt: "" },
        $push: {
          statusHistory: {
            from: "archived",
            to: "draft",
            by: new mongoose.Types.ObjectId(currentUser.id),
            at: new Date(),
          },
        },
      },
      { new: true },
    ),
  );

  if (!updated) {
    throw new AppError(
      "Article status changed concurrently. Please refresh and try again.",
      409,
      "INVALID_TRANSITION",
    );
  }

  return updated;
}

export async function getArticleStats(currentUser: AuthenticatedUser) {
  const match: Record<string, unknown> = {};
  if (currentUser.role === "editor") {
    match.author = new mongoose.Types.ObjectId(currentUser.id);
  }

  const rows = await Article.aggregate<{
    _id: IArticle["status"];
    count: number;
  }>([
    { $match: match },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const counts = {
    draft: 0,
    review: 0,
    scheduled: 0,
    published: 0,
    archived: 0,
    total: 0,
  };

  for (const row of rows) {
    counts[row._id] = row.count;
    counts.total += row.count;
  }

  return counts;
}
