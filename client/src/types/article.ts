import type { UserRole } from "./auth";
import type { MediaImage } from "./media";

export type ArticleStatus =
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
  youtubeUrl?: string;
  youtubeVideoId?: string;
  category: ArticleCategoryRef;
  subcategory?: ArticleCategoryRef;
  tags: ArticleTagRef[];
  keywords?: string[];
  author: ArticleAuthorRef;
  status: ArticleStatus;
  scheduledAt?: string;
  publishedAt?: string;
  archivedAt?: string;
  statusHistory?: ArticleStatusHistoryEntry[];
  seo?: ArticleSeo;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}
