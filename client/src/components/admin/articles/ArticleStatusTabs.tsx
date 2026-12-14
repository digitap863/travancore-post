"use client";

import type { ArticleStats, ArticleStatus } from "@/types/api";

interface ArticleStatusTabsProps {
  stats: ArticleStats;
  statusFilter: "" | ArticleStatus;
  isAdmin: boolean;
  onSelectStatus: (status: "" | ArticleStatus) => void;
}

export function ArticleStatusTabs({
  stats,
  statusFilter,
  isAdmin,
  onSelectStatus,
}: ArticleStatusTabsProps) {
  const tabs: { value: "" | ArticleStatus; label: string; count: number }[] = [
    { value: "", label: "All", count: stats.total },
    { value: "draft", label: "Draft", count: stats.draft },
    { value: "review", label: "Review", count: stats.review },
    { value: "scheduled", label: "Scheduled", count: stats.scheduled },
    { value: "published", label: "Published", count: stats.published },
    { value: "archived", label: "Archived", count: stats.archived },
  ];

  return (
    <div
      role="tablist"
      aria-label="Article status tabs"
      className="flex flex-wrap gap-2 border-b border-[#E5E7EB] pb-3"
    >
      {tabs.map((tab) => {
        const active = statusFilter === tab.value;
        const highlightReview =
          tab.value === "review" && isAdmin && stats.review > 0;

        return (
          <button
            key={tab.label}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelectStatus(tab.value)}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors ${
              active
                ? "bg-[#14306E] text-white"
                : highlightReview
                  ? "border border-[#F59E0B]/50 bg-[#FFFBEB] text-[#92400E] hover:bg-[#FEF3C7]"
                  : "border border-[#E5E7EB] bg-white text-[#4B5563] hover:text-[#111827]"
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`rounded-full px-1.5 py-0.2 text-[11.5px] font-semibold ${
                active
                  ? "bg-white/20 text-white"
                  : highlightReview
                    ? "bg-[#F59E0B] text-white"
                    : "bg-[#F3F4F6] text-[#374151]"
              }`}
            >
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
