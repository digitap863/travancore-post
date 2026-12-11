"use client";

import { FiSearch } from "react-icons/fi";
import type { PodcastStatus } from "@/types/podcast";

interface PodcastFiltersProps {
  search: string;
  statusFilter: "" | PodcastStatus;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: "" | PodcastStatus) => void;
}

export function PodcastFilters({
  search,
  statusFilter,
  onSearchChange,
  onStatusChange,
}: PodcastFiltersProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <div className="relative lg:col-span-2">
        <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by title or podcaster…"
          aria-label="Search podcasts"
          className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white pl-9 pr-3 text-[13.5px] text-[#111827] outline-none transition-colors focus:border-[#14306E]"
        />
      </div>

      <select
        aria-label="Filter by status"
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value as "" | PodcastStatus)}
        className="h-10 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] outline-none focus:border-[#14306E]"
      >
        <option value="">All statuses</option>
        <option value="draft">Draft</option>
        <option value="published">Published</option>
      </select>
    </div>
  );
}
