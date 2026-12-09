import mongoose, { Schema, type Document, type Types } from "mongoose";

export type ArticleLanguage = "en" | "ml";
export type ArticleStatus =
  | "draft"
  | "review"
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
  translationGroupId: Types.ObjectId;
  language: ArticleLanguage;
  slug: string;
  title: string;
  summary: string;
  body: Record<string, unknown>;
  bodyHtml: string;
  coverImage?: ICoverImage | undefined;
  category: Types.ObjectId;
  subcategory?: Types.ObjectId | undefined;
  tags: Types.ObjectId[];
  author: Types.ObjectId;
  status: ArticleStatus;
  reviewNote?: string | undefined;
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
      enum: ["draft", "review", "scheduled", "published", "archived"],
      required: true,
    },
    to: {
      type: String,
      enum: ["draft", "review", "scheduled", "published", "archived"],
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
    translationGroupId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    language: {
      type: String,
      enum: ["en", "ml"],
      required: true,
    },
    slug: {
      type: String,
      required: true,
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
      required: true,
      trim: true,
      maxlength: 300,
    },
    body: {
      type: Schema.Types.Mixed,
      required: true,
    },
    bodyHtml: {
      type: String,
      required: true,
    },
    coverImage: {
      type: coverImageSchema,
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
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["draft", "review", "scheduled", "published", "archived"],
      default: "draft",
      required: true,
    },
    reviewNote: {
      type: String,
      trim: true,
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
  },
);

articleSchema.index({ language: 1, slug: 1 }, { unique: true });
articleSchema.index({ status: 1, publishedAt: -1 });
articleSchema.index({ status: 1, scheduledAt: 1 });
articleSchema.index({ category: 1, status: 1, publishedAt: -1 });
articleSchema.index({ subcategory: 1, status: 1, publishedAt: -1 });
articleSchema.index({ tags: 1 });
articleSchema.index({ author: 1, status: 1 });
articleSchema.index({ translationGroupId: 1 });
articleSchema.index(
  { title: "text", summary: "text" },
  { default_language: "none", language_override: "textSearchLanguage" },
);

export const Article = mongoose.model<IArticle>("Article", articleSchema);
