import mongoose from "mongoose";
import { Article } from "../../models/Article.js";
import { ArticleDailyView } from "../../models/ArticleDailyView.js";
import { Category } from "../../models/Category.js";
import { Subcategory } from "../../models/Subcategory.js";
import { Tag } from "../../models/Tag.js";
import { AppError } from "../../utils/AppError.js";
import { daysAgoIST, todayIST } from "../../utils/date.js";
import { cleanKeyword, normalizeSearchQuery } from "../../utils/keywords.js";

const CARD_SELECT_FIELDS =
  "slug title summary coverImage category subcategory tags author publishedAt viewCount";

// In-memory TTL map for single-instance view deduplication (1 view per IP + article per 30 min).
// In a multi-instance deployment, replace with a shared store such as Redis.
const VIEW_TTL_MS = 30 * 60 * 1000;
const recentViews = new Map<string, number>();

function pruneExpiredViews(nowMs: number): void {
  if (recentViews.size < 5000) return;
  for (const [key, expiresAt] of recentViews.entries()) {
    if (expiresAt <= nowMs) {
      recentViews.delete(key);
    }
  }
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export interface ListPublicArticlesQuery {
  category?: string;
  subcategory?: string;
  tag?: string;
  page: number;
  limit: number;
}

export async function listPublicArticles(query: ListPublicArticlesQuery) {
  if (query.subcategory && !query.category) {
    throw new AppError(
      "Query parameter 'subcategory' must be used together with 'category'",
      400,
      "SUBCATEGORY_REQUIRES_CATEGORY",
    );
  }

  const filter: Record<string, unknown> = {
    status: "published",
    publishedAt: { $lte: new Date() },
  };

  const emptyResult = {
    items: [],
    pagination: {
      page: query.page,
      limit: query.limit,
      total: 0,
      totalPages: 1,
    },
  };

  if (query.category) {
    const categoryDoc = await Category.findOne({
      slug: query.category,
      isActive: true,
    }).select("_id");

    if (!categoryDoc) {
      return emptyResult;
    }
    filter.category = categoryDoc._id;

    if (query.subcategory) {
      const subcategoryDoc = await Subcategory.findOne({
        category: categoryDoc._id,
        slug: query.subcategory,
        isActive: true,
      }).select("_id");

      if (!subcategoryDoc) {
        return emptyResult;
      }
      filter.subcategory = subcategoryDoc._id;
    }
  }

  if (query.tag) {
    const tagDoc = await Tag.findOne({
      slug: query.tag,
      isActive: true,
    }).select("_id");

    if (!tagDoc) {
      return emptyResult;
    }
    filter.tags = tagDoc._id;
  }

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Article.find(filter)
      .select(
        "language slug title summary coverImage category subcategory tags author publishedAt viewCount",
      )
      .sort({ publishedAt: -1 })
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

export async function getPublicArticleBySlug(slug: string) {
  const now = new Date();
  const article = await Article.findOne({
    slug: slug.trim().toLowerCase(),
    status: "published",
    publishedAt: { $lte: now },
  })
    .select(
      "slug title summary body bodyHtml coverImage youtubeUrl youtubeVideoId category subcategory tags author seo publishedAt viewCount",
    )
    .populate("category", "name slug")
    .populate("subcategory", "name slug")
    .populate("tags", "name slug")
    .populate("author", "name");

  if (!article) {
    throw new AppError("Article not found", 404, "NOT_FOUND");
  }

  return {
    article,
  };
}

export async function recordArticleView(
  articleId: string,
  clientIp: string,
  userAgent: string,
): Promise<void> {
  if (/bot|crawler|spider|headless/i.test(userAgent)) {
    return;
  }

  if (!mongoose.Types.ObjectId.isValid(articleId)) {
    throw new AppError("Article not found", 404, "NOT_FOUND");
  }

  const nowMs = Date.now();
  pruneExpiredViews(nowMs);

  const dedupeKey = `${clientIp}:${articleId}`;
  const expiresAt = recentViews.get(dedupeKey);
  if (expiresAt && expiresAt > nowMs) {
    return;
  }

  const updated = await Article.findOneAndUpdate(
    {
      _id: articleId,
      status: "published",
      publishedAt: { $lte: new Date(nowMs) },
    },
    { $inc: { viewCount: 1 } },
    { new: false },
  ).select("_id");

  if (!updated) {
    throw new AppError("Article not found", 404, "NOT_FOUND");
  }

  recentViews.set(dedupeKey, nowMs + VIEW_TTL_MS);

  await ArticleDailyView.updateOne(
    { articleId: updated._id, date: todayIST(new Date(nowMs)) },
    { $inc: { views: 1 } },
    { upsert: true },
  );
}

export async function getTrendingArticles(params: {
  limit: number;
  days: number;
}) {
  const now = new Date();
  const startDate = daysAgoIST(params.days - 1);

  const aggregated = await ArticleDailyView.aggregate<{
    _id: mongoose.Types.ObjectId;
    views: number;
  }>([
    { $match: { date: { $gte: startDate } } },
    { $group: { _id: "$articleId", views: { $sum: "$views" } } },
    { $sort: { views: -1 } },
    { $limit: params.limit * 5 },
  ]);

  const viewsMap = new Map<string, number>();
  const candidateIds: mongoose.Types.ObjectId[] = [];
  for (const row of aggregated) {
    viewsMap.set(row._id.toString(), row.views);
    candidateIds.push(row._id);
  }

  const matchedArticles =
    candidateIds.length > 0
      ? await Article.find({
          _id: { $in: candidateIds },
          status: "published",
          publishedAt: { $lte: now },
        })
          .select(CARD_SELECT_FIELDS)
          .populate("category", "name slug")
          .populate("subcategory", "name slug")
          .populate("tags", "name slug")
          .populate("author", "name")
          .lean()
      : [];

  const withViews = matchedArticles
    .map((doc) => ({
      ...doc,
      views: viewsMap.get(doc._id.toString()) ?? 0,
    }))
    .sort((a, b) => {
      if (b.views !== a.views) return b.views - a.views;
      return (
        new Date(b.publishedAt ?? 0).getTime() -
        new Date(a.publishedAt ?? 0).getTime()
      );
    })
    .slice(0, params.limit);

  if (withViews.length < params.limit) {
    const existingIds = withViews.map((a) => a._id);
    const remaining = params.limit - withViews.length;
    const backfill = await Article.find({
      _id: { $nin: existingIds },
      status: "published",
      publishedAt: { $lte: now },
    })
      .select(CARD_SELECT_FIELDS)
      .sort({ publishedAt: -1 })
      .limit(remaining)
      .populate("category", "name slug")
      .populate("subcategory", "name slug")
      .populate("tags", "name slug")
      .populate("author", "name")
      .lean();

    for (const doc of backfill) {
      withViews.push({ ...doc, views: 0 });
    }
  }

  return withViews;
}

export async function searchPublicArticles(query: {
  q: string;
  category?: string;
  page: number;
  limit: number;
}) {
  const now = new Date();
  const baseFilter: Record<string, unknown> = {
    status: "published",
    publishedAt: { $lte: now },
  };

  if (query.category) {
    const categoryDoc = await Category.findOne({
      slug: query.category,
      isActive: true,
    }).select("_id");

    if (!categoryDoc) {
      return {
        items: [],
        total: 0,
        page: query.page,
        limit: query.limit,
        totalPages: 1,
      };
    }
    baseFilter.category = categoryDoc._id;
  }

  const normalizedQuery = normalizeSearchQuery(query.q);
  const textSearchTerm = cleanKeyword(query.q) || query.q.trim();
  const skip = (query.page - 1) * query.limit;

  if (!normalizedQuery) {
    return {
      items: [],
      total: 0,
      page: query.page,
      limit: query.limit,
      totalPages: 1,
    };
  }

  // Search ranking order:
  // 1. Exact keyword matches (keywordsNormalized === normalizedQuery), newest first
  // 2. Weighted text index matches (title 10, keywords 8, summary 3) by textScore, then newest
  // 3. Case-insensitive regex fallback on title/summary/keywords when steps 1+2 match nothing
  // MongoDB Atlas Search with custom Malayalam/English analyzers can replace this later.
  const exactFilter = {
    ...baseFilter,
    keywordsNormalized: normalizedQuery,
  };

  const exactIdDocs = await Article.find(exactFilter)
    .sort({ publishedAt: -1 })
    .select("_id")
    .lean();

  const exactIds = exactIdDocs.map((d) => d._id);
  const exactTotal = exactIds.length;

  const textFilter: Record<string, unknown> = {
    ...baseFilter,
    ...(exactIds.length > 0 ? { _id: { $nin: exactIds } } : {}),
    $text: { $search: textSearchTerm },
  };

  const textTotal = await Article.countDocuments(textFilter);
  const combinedTotal = exactTotal + textTotal;

  if (combinedTotal > 0) {
    const exactPageIds =
      skip < exactTotal ? exactIds.slice(skip, skip + query.limit) : [];
    const remainingSlots = query.limit - exactPageIds.length;
    const textSkip = Math.max(0, skip - exactTotal);

    const [exactPageItems, textPageItems] = await Promise.all([
      exactPageIds.length > 0
        ? Article.find({ _id: { $in: exactPageIds } })
            .select(CARD_SELECT_FIELDS)
            .sort({ publishedAt: -1 })
            .populate("category", "name slug")
            .populate("subcategory", "name slug")
            .populate("tags", "name slug")
            .populate("author", "name")
        : Promise.resolve([]),
      remainingSlots > 0 && textTotal > 0
        ? Article.find(textFilter, { score: { $meta: "textScore" } })
            .select(CARD_SELECT_FIELDS)
            .sort({ score: { $meta: "textScore" }, publishedAt: -1 })
            .skip(textSkip)
            .limit(remainingSlots)
            .populate("category", "name slug")
            .populate("subcategory", "name slug")
            .populate("tags", "name slug")
            .populate("author", "name")
        : Promise.resolve([]),
    ]);

    const seenIds = new Set<string>();
    const items = [...exactPageItems, ...textPageItems].filter((doc) => {
      const id = doc._id.toString();
      if (seenIds.has(id)) return false;
      seenIds.add(id);
      return true;
    });

    return {
      items,
      total: combinedTotal,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(combinedTotal / query.limit) || 1,
    };
  }

  // Regex fallback for partial words and Malayalam inflection
  const safeRegex = new RegExp(escapeRegex(textSearchTerm), "i");
  const regexFilter = {
    ...baseFilter,
    $or: [{ title: safeRegex }, { summary: safeRegex }, { keywords: safeRegex }],
  };

  const [regexItems, regexTotal] = await Promise.all([
    Article.find(regexFilter)
      .select(CARD_SELECT_FIELDS)
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .populate("category", "name slug")
      .populate("subcategory", "name slug")
      .populate("tags", "name slug")
      .populate("author", "name"),
    Article.countDocuments(regexFilter),
  ]);

  return {
    items: regexItems,
    total: regexTotal,
    page: query.page,
    limit: query.limit,
    totalPages: Math.ceil(regexTotal / query.limit) || 1,
  };
}
