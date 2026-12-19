import { api } from "@/lib/api";
import type { ApiResponse, DashboardStatsResponse } from "@/types/api";

export const dashboardService = {
  async getStats(): Promise<DashboardStatsResponse> {
    const { data } = await api.get<ApiResponse<DashboardStatsResponse>>(
      "/admin/dashboard/stats",
    );
    if (!data.success || !data.data) {
      throw new Error(data.error?.message || "Failed to load dashboard stats");
    }
    return data.data;
  },
};
