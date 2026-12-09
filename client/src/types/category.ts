import type { BilingualText } from "./common";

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
