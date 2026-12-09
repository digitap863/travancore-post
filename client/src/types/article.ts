import type { UserRole } from "./auth";
import type { BilingualText } from "./common";
import type { MediaImage } from "./media";

export type ArticleLanguage = "en" | "ml";
export type ArticleStatus =
  | "draft"
  | "review"
  | "scheduled"
  | "published"
  | "archived";

export interface ArticleSeo {
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
}

export interface ArticleCategoryRef {
  _id: string;
  name: BilingualText;
  slug: string;
}

export interface ArticleTagRef {
  _id: string;
  name: { en: string; ml?: string };
  slug: string;
}

export interface ArticleAuthorRef {
  _id: string;
  name: string;
}

export interface ArticleTranslationRef {
  id: string;
  language: ArticleLanguage;
  slug: string;
  status: ArticleStatus;
}

export interface ArticleStatusHistoryEntry {
  from: ArticleStatus;
  to: ArticleStatus;
  by: { _id: string; name: string; role?: UserRole } | null;
  at: string;
  note?: string;
}

export interface ArticleStats {
  draft: number;
  review: number;
  scheduled: number;
  published: number;
  archived: number;
  total: number;
}

export interface Article {
  _id: string;
  translationGroupId: string;
  language: ArticleLanguage;
  slug: string;
  title: string;
  summary: string;
  body?: Record<string, unknown>;
  bodyHtml?: string;
  coverImage?: MediaImage;
  category: ArticleCategoryRef;
  subcategory?: ArticleCategoryRef;
  tags: ArticleTagRef[];
  author: ArticleAuthorRef;
  status: ArticleStatus;
  reviewNote?: string;
  scheduledAt?: string;
  publishedAt?: string;
  archivedAt?: string;
  statusHistory?: ArticleStatusHistoryEntry[];
  seo?: ArticleSeo;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}
