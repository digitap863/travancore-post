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

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  articleCount: number;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}
