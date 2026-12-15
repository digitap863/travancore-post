"use client";

import { FiSearch, FiX } from "react-icons/fi";
import type { ContactEmailStatus } from "@/types/contact";

interface MessageFiltersProps {
  search: string;
  industryFilter: string;
  emailStatusFilter: "" | ContactEmailStatus;
  fromDate: string;
  toDate: string;
  industries: string[];
  onSearchChange: (value: string) => void;
  onIndustryChange: (value: string) => void;
  onEmailStatusChange: (value: "" | ContactEmailStatus) => void;
  onFromDateChange: (value: string) => void;
  onToDateChange: (value: string) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

export function MessageFilters({
  search,
  industryFilter,
  emailStatusFilter,
  fromDate,
  toDate,
  industries,
  onSearchChange,
  onIndustryChange,
  onEmailStatusChange,
  onFromDateChange,
  onToDateChange,
  onClearFilters,
  hasActiveFilters,
}: MessageFiltersProps) {
  return (
    <div className="space-y-3 rounded-lg border border-[#E5E7EB] bg-white p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name, email, or company…"
            aria-label="Search messages"
            className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white pl-9 pr-3 text-[13.5px] text-[#111827] outline-none transition-colors focus:border-[#14306E]"
          />
        </div>

        <select
          aria-label="Filter by industry"
          value={industryFilter}
          onChange={(e) => onIndustryChange(e.target.value)}
          className="h-10 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] outline-none focus:border-[#14306E]"
        >
          <option value="">All industries</option>
          {industries.map((ind) => (
            <option key={ind} value={ind}>
              {ind}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by email status"
          value={emailStatusFilter}
          onChange={(e) =>
            onEmailStatusChange(e.target.value as "" | ContactEmailStatus)
          }
          className="h-10 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] outline-none focus:border-[#14306E]"
        >
          <option value="">All email statuses</option>
          <option value="sent">Email Sent</option>
          <option value="pending">Email Pending</option>
          <option value="failed">Email Failed</option>
        </select>

        <div className="grid grid-cols-2 gap-2">
          <input
            type="date"
            aria-label="From date (Asia/Kolkata)"
            title="From date (Asia/Kolkata)"
            value={fromDate}
            onChange={(e) => onFromDateChange(e.target.value)}
            className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-2.5 text-[12.5px] text-[#111827] outline-none focus:border-[#14306E]"
          />
          <input
            type="date"
            aria-label="To date (Asia/Kolkata)"
            title="To date (Asia/Kolkata)"
            value={toDate}
            min={fromDate || undefined}
            onChange={(e) => onToDateChange(e.target.value)}
            className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-2.5 text-[12.5px] text-[#111827] outline-none focus:border-[#14306E]"
          />
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex cursor-pointer items-center gap-1 text-[12.5px] font-medium text-[#6B7280] hover:text-[#111827]"
          >
            <FiX className="h-3.5 w-3.5" />
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
