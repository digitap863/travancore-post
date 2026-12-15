"use client";

import type { ContactMessageStatus, ContactStats } from "@/types/contact";

interface MessageStatusTabsProps {
  stats: ContactStats;
  statusFilter: "" | ContactMessageStatus;
  onSelectStatus: (status: "" | ContactMessageStatus) => void;
}

export function MessageStatusTabs({
  stats,
  statusFilter,
  onSelectStatus,
}: MessageStatusTabsProps) {
  const tabs: { value: "" | ContactMessageStatus; label: string; count: number }[] = [
    { value: "", label: "All", count: stats.total },
    { value: "new", label: "New", count: stats.new },
    { value: "read", label: "Read", count: stats.read },
    { value: "replied", label: "Replied", count: stats.replied },
    { value: "archived", label: "Archived", count: stats.archived },
  ];

  return (
    <div
      role="tablist"
      aria-label="Message status tabs"
      className="flex flex-wrap gap-2 border-b border-[#E5E7EB] pb-3"
    >
      {tabs.map((tab) => {
        const active = statusFilter === tab.value;
        const highlightNew = tab.value === "new" && stats.new > 0;

        return (
          <button
            key={tab.label}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelectStatus(tab.value)}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14306E] ${
              active
                ? "bg-[#14306E] text-white"
                : highlightNew
                  ? "border border-[#93C5FD] bg-[#EFF6FF] text-[#1E40AF] hover:bg-[#DBEAFE]"
                  : "border border-[#E5E7EB] bg-white text-[#4B5563] hover:text-[#111827]"
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`rounded-full px-1.5 py-0.2 text-[11.5px] font-semibold ${
                active
                  ? "bg-white/20 text-white"
                  : highlightNew
                    ? "bg-[#14306E] text-white"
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
