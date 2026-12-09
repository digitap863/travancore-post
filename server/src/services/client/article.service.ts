import { Article, type ArticleLanguage } from "../../models/Article.js";
import { Category } from "../../models/Category.js";
import { Subcategory } from "../../models/Subcategory.js";
import { Tag } from "../../models/Tag.js";
import { AppError } from "../../utils/AppError.js";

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
