export interface Tag {
  id: string;
  name: string;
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
