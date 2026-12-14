"use client";

import { FiSearch } from "react-icons/fi";
import { getCurrentKolkataYear } from "@/lib/eventDate";
import type { EventStatus } from "@/types/event";

interface EventFiltersProps {
  search: string;
  statusFilter: "" | EventStatus;
  yearFilter: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: "" | EventStatus) => void;
  onYearChange: (value: string) => void;
}

export function EventFilters({
  search,
  statusFilter,
  yearFilter,
  onSearchChange,
  onStatusChange,
  onYearChange,
}: EventFiltersProps) {
  const currentYear = getCurrentKolkataYear();
  const years: number[] = [];
  for (let y = currentYear + 1; y >= currentYear - 5; y -= 1) {
    years.push(y);
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div className="relative sm:col-span-2">
        <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search events by title…"
          aria-label="Search events by title"
          className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white pl-9 pr-3 text-[13.5px] text-[#111827] outline-none transition-colors focus:border-[#14306E]"
        />
      </div>

      <select
        aria-label="Filter by status"
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value as "" | EventStatus)}
        className="h-10 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] outline-none focus:border-[#14306E]"
      >
        <option value="">All statuses</option>
        <option value="draft">Draft</option>
        <option value="published">Published</option>
      </select>

      <select
        aria-label="Filter by year"
        value={yearFilter}
        onChange={(e) => onYearChange(e.target.value)}
        className="h-10 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] outline-none focus:border-[#14306E]"
      >
        <option value="">All years</option>
        {years.map((y) => (
          <option key={y} value={String(y)}>
            {y}
          </option>
        ))}
      </select>
    </div>
  );
}
