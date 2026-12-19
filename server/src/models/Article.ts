import mongoose, { Schema, type Document, type Types } from "mongoose";
import { env } from "../config/env.js";
import { cleanKeyword, normalizeKeywords } from "../utils/keywords.js";

export type ArticleStatus =
  | "scheduled"
  | "published"
  | "archived";

export interface ICoverImage {
  url: string;
  publicId: string;
  alt: string;
}

export interface IArticleSeo {
  metaTitle?: string | undefined;
  metaDescription?: string | undefined;
  ogImage?: string | undefined;
}

export interface IStatusHistoryEntry {
  from: ArticleStatus;
  to: ArticleStatus;
  by: Types.ObjectId | null;
  at: Date;
  note?: string | undefined;
}

export interface IArticle extends Document {
  _id: Types.ObjectId;
  slug: string;
  title: string;
  summary: string;
  body: Record<string, unknown>;
  bodyHtml: string;
  coverImage?: ICoverImage | undefined;
  youtubeUrl?: string | undefined;
  youtubeVideoId?: string | undefined;
  category: Types.ObjectId;
  subcategory?: Types.ObjectId | undefined;
  tags: Types.ObjectId[];
  keywords: string[];
  keywordsNormalized: string[];
  author: Types.ObjectId;
  status: ArticleStatus;
  scheduledAt?: Date | undefined;
  publishedAt?: Date | undefined;
  archivedAt?: Date | undefined;
  statusHistory: IStatusHistoryEntry[];
  seo?: IArticleSeo | undefined;
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const coverImageSchema = new Schema<ICoverImage>(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, trim: true },
    alt: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const seoSchema = new Schema<IArticleSeo>(
  {
    metaTitle: { type: String, trim: true },
    metaDescription: { type: String, trim: true },
    ogImage: { type: String, trim: true },
  },
  { _id: false },
);

const statusHistorySchema = new Schema<IStatusHistoryEntry>(
  {
    from: {
      type: String,
      enum: ["scheduled", "published", "archived"],
      required: true,
    },
    to: {
      type: String,
      enum: ["scheduled", "published", "archived"],
      required: true,
    },
    by: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    at: {
      type: Date,
      required: true,
    },
    note: {
      type: String,
      trim: true,
    },
  },
  { _id: false },
);

const articleSchema = new Schema<IArticle>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    summary: {
      type: String,
      required: false,
      default: "",
      trim: true,
      maxlength: 300,
    },
    body: {
      type: Schema.Types.Mixed,
      required: false,
      default: { type: "doc", content: [{ type: "paragraph" }] },
    },
    bodyHtml: {
      type: String,
      required: false,
      default: "",
    },
    coverImage: {
      type: coverImageSchema,
    },
    youtubeUrl: {
      type: String,
      trim: true,
    },
    youtubeVideoId: {
      type: String,
      trim: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    subcategory: {
      type: Schema.Types.ObjectId,
      ref: "Subcategory",
    },
    tags: {
      type: [{ type: Schema.Types.ObjectId, ref: "Tag" }],
      default: [],
    },
    keywords: {
      type: [String],
      default: [],
      set(value: unknown): unknown {
        if (!Array.isArray(value)) return value;
        const result = normalizeKeywords(value);
        if (result.errors.length === 0) {
          return result.keywords;
        }
        return value.map((item) =>
          typeof item === "string" ? cleanKeyword(item) || item.trim() : item,
        );
      },
      validate: {
        validator(value: unknown): boolean {
          return normalizeKeywords(value).errors.length === 0;
        },
        message(props: { value: unknown }): string {
          const res = normalizeKeywords(props.value);
          return res.errors[0] || "Invalid keywords";
        },
      },
    },
    keywordsNormalized: {
      type: [String],
      default: [],
      select: false,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["scheduled", "published", "archived"],
      default: "published",
      required: true,
    },
    scheduledAt: {
      type: Date,
    },
    publishedAt: {
      type: Date,
    },
    archivedAt: {
      type: Date,
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    seo: {
      type: seoSchema,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    autoIndex: env.NODE_ENV !== "production",
  },
);

articleSchema.pre("save", function rebuildNormalizedKeywords() {
  const result = normalizeKeywords(this.keywords ?? []);
  if (result.errors.length === 0) {
    this.keywords = result.keywords;
    this.keywordsNormalized = result.keywordsNormalized;
  }
});

articleSchema.pre("findOneAndUpdate", function syncNormalizedKeywordsInUpdate() {
  const update = this.getUpdate() as
    | { keywords?: unknown; $set?: Record<string, unknown> }
    | null
    | undefined;
  if (!update) return;

  const rawKeywords =
    update.$set?.keywords !== undefined ? update.$set.keywords : update.keywords;
  if (rawKeywords === undefined) return;

  const result = normalizeKeywords(rawKeywords);
  if (result.errors.length > 0) {
    throw new Error(result.errors[0]);
  }

  if (update.$set) {
    update.$set.keywords = result.keywords;
    update.$set.keywordsNormalized = result.keywordsNormalized;
  } else {
    update.keywords = result.keywords;
    (update as Record<string, unknown>).keywordsNormalized =
      result.keywordsNormalized;
  }
});

articleSchema.index({ status: 1, publishedAt: -1 });
articleSchema.index({ status: 1, scheduledAt: 1 });
articleSchema.index({ category: 1, status: 1, publishedAt: -1 });
articleSchema.index({ subcategory: 1, status: 1, publishedAt: -1 });
articleSchema.index({ tags: 1 });
articleSchema.index({ keywordsNormalized: 1 });
articleSchema.index({ author: 1, status: 1 });
articleSchema.index(
  { title: "text", keywords: "text", summary: "text" },
  {
    name: "article_search_text",
    weights: { title: 10, keywords: 8, summary: 3 },
    default_language: "none",
    language_override: "textSearchLanguage",
  },
);

export const Article = mongoose.model<IArticle>("Article", articleSchema);
