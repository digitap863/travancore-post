export interface Subcategory {
  id: string;
  name: string;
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
  name: string;
  slug: string;
  subcategories: Subcategory[];
  showInMenu: boolean;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
