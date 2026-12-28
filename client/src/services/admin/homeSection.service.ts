import { api } from "@/lib/api";
import type { ApiResponse } from "@/types/common";

export interface AdminHomeSection {
  key: string;
  label: string;
  title: string;
  hasTitle: boolean;
  categorySlug: string;
  limit: number;
  order: number;
  component: string;
  updatedAt: string | null;
}

export interface AdminHomeSectionCategory {
  id: string;
  name: string;
  slug: string;
}

export interface AdminHomeSectionsResponse {
  sections: AdminHomeSection[];
  categories: AdminHomeSectionCategory[];
}

export const homeSectionService = {
  async get(): Promise<AdminHomeSectionsResponse> {
    const { data } = await api.get<ApiResponse<AdminHomeSectionsResponse>>(
      "/admin/home-sections",
    );
    if (!data.success || !data.data) {
      throw new Error(
        data.error?.message || "Failed to load homepage section settings",
      );
    }
    return data.data;
  },

  async save(
    sections: { key: string; title?: string; categorySlug: string }[],
  ): Promise<AdminHomeSection[]> {
    const { data } = await api.put<
      ApiResponse<{ sections: AdminHomeSection[] }>
    >("/admin/home-sections", { sections });
    if (!data.success || !data.data?.sections) {
      throw new Error(
        data.error?.message || "Failed to save homepage section settings",
      );
    }
    return data.data.sections;
  },
};
