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
