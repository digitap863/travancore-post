"use client";

import { FiPlus, FiSearch } from "react-icons/fi";
import { Button } from "@/components/ui/Button";

export type CategoryStatusFilter = "all" | "active" | "inactive";

interface CategoryToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: CategoryStatusFilter;
  onStatusFilterChange: (status: CategoryStatusFilter) => void;
  hasCategories: boolean;
  onAddCategory: () => void;
  onAddSubcategory: () => void;
}

export function CategoryToolbar({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  hasCategories,
  onAddCategory,
  onAddSubcategory,
}: CategoryToolbarProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[20px] font-semibold text-[#111827]">
            Categories
          </h2>
          <p className="mt-0.5 text-[13.5px] text-[#6B7280]">
            Manage newsroom categories and their subcategories.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            leftIcon={<FiPlus className="h-4 w-4" />}
            onClick={onAddSubcategory}
            disabled={!hasCategories}
          >
            Add subcategory
          </Button>
          <Button
            leftIcon={<FiPlus className="h-4 w-4" />}
            onClick={onAddCategory}
          >
            Add category
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search English, Malayalam, or slug…"
            aria-label="Search categories"
            className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white pl-9 pr-3 text-[13.5px] text-[#111827] outline-none transition-colors focus:border-[#14306E]"
          />
        </div>

        <div
          role="group"
          aria-label="Filter by status"
          className="inline-flex w-fit rounded-md border border-[#E5E7EB] bg-white p-1"
        >
          {(["all", "active", "inactive"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => onStatusFilterChange(status)}
              className={`cursor-pointer rounded px-3 py-1.5 text-[13px] font-medium capitalize transition-colors ${
                statusFilter === status
                  ? "bg-[#14306E] text-white"
                  : "text-[#4B5563] hover:text-[#111827]"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
