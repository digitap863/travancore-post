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
