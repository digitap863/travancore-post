import type { UserRole } from "./auth";
import type { MediaImage } from "./media";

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
  name: string;
  slug: string;
}

export interface ArticleTagRef {
  _id: string;
  name: string;
  slug: string;
}

export interface ArticleAuthorRef {
  _id: string;
  name: string;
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
  slug: string;
  title: string;
  summary: string;
  body?: Record<string, unknown>;
  bodyHtml?: string;
  coverImage?: MediaImage;
  category: ArticleCategoryRef;
  subcategory?: ArticleCategoryRef;
  tags: ArticleTagRef[];
  keywords?: string[];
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
