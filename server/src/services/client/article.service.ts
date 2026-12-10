import mongoose from "mongoose";
import { Article, type ArticleLanguage } from "../../models/Article.js";
import { ArticleDailyView } from "../../models/ArticleDailyView.js";
import { Category } from "../../models/Category.js";
import { Subcategory } from "../../models/Subcategory.js";
import { Tag } from "../../models/Tag.js";
import { AppError } from "../../utils/AppError.js";
import { daysAgoIST, todayIST } from "../../utils/date.js";

const CARD_SELECT_FIELDS =
  "language slug title summary coverImage category subcategory tags author publishedAt viewCount";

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
  lang?: ArticleLanguage;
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

  if (query.lang) {
    filter.language = query.lang;
  }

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

export async function getPublicArticleBySlug(
  slug: string,
  lang: ArticleLanguage,
) {
  const now = new Date();
  const article = await Article.findOne({
    slug: slug.trim().toLowerCase(),
    language: lang,
    status: "published",
    publishedAt: { $lte: now },
  })
    .select(
      "translationGroupId language slug title summary body bodyHtml coverImage category subcategory tags author seo publishedAt viewCount",
    )
    .populate("category", "name slug")
    .populate("subcategory", "name slug")
    .populate("tags", "name slug")
    .populate("author", "name");

  if (!article) {
    throw new AppError("Article not found", 404, "NOT_FOUND");
  }

  const publishedTranslations = await Article.find({
    translationGroupId: article.translationGroupId,
    _id: { $ne: article._id },
    status: "published",
    publishedAt: { $lte: now },
  })
    .select("language slug")
    .sort({ language: 1 });

    return {
    article,
    translations: publishedTranslations.map((t) => ({
      language: t.language,
      slug: t.slug,
    })),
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
  lang: ArticleLanguage;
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
          language: params.lang,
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
      language: params.lang,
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
  lang?: ArticleLanguage;
  category?: string;
  page: number;
  limit: number;
}) {
  const now = new Date();
  const baseFilter: Record<string, unknown> = {
    status: "published",
    publishedAt: { $lte: now },
  };

  if (query.lang) {
    baseFilter.language = query.lang;
  }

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
      };
    }
    baseFilter.category = categoryDoc._id;
  }

  const skip = (query.page - 1) * query.limit;

  // MongoDB text index on title + summary (default_language: 'none');
  // MongoDB Atlas Search can replace this later if relevance needs tuning.
  const textFilter = {
    ...baseFilter,
    $text: { $search: query.q },
  };

  const [textItems, textTotal] = await Promise.all([
    Article.find(textFilter, { score: { $meta: "textScore" } })
      .select(CARD_SELECT_FIELDS)
      .sort({ score: { $meta: "textScore" }, publishedAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .populate("category", "name slug")
      .populate("subcategory", "name slug")
      .populate("tags", "name slug")
      .populate("author", "name"),
    Article.countDocuments(textFilter),
  ]);

  if (textTotal > 0) {
    return {
      items: textItems,
      total: textTotal,
      page: query.page,
      limit: query.limit,
    };
  }

  // Regex fallback for partial words and Malayalam inflection
  const safeRegex = new RegExp(escapeRegex(query.q), "i");
  const regexFilter = {
    ...baseFilter,
    $or: [{ title: safeRegex }, { summary: safeRegex }],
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
  };
}
