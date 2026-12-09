export type UserRole = "admin" | "editor";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive?: boolean;
  lastLoginAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: Record<string, string[] | undefined>;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiErrorPayload;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface BilingualText {
  en: string;
  ml: string;
}

export interface Subcategory {
  id: string;
  name: BilingualText;
  slug: string;
  category: string;
  isQuickLink: boolean;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: BilingualText;
  slug: string;
  subcategories: Subcategory[];
  showInMenu: boolean;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MediaImage {
  url: string;
  publicId: string;
  alt: string;
}

export interface SignedUploadParams {
  signature: string;
  timestamp: number;
  cloudName: string;
  apiKey: string;
  folder: string;
  allowedFormats: string;
  maxFileSizeBytes: number;
}

export interface Tag {
  id: string;
  name: { en: string; ml?: string };
  slug: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TagListResult {
  items: Tag[];
  total: number;
  page: number;
  limit: number;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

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
