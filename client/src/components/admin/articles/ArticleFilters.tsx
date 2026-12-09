"use client";

import { FiSearch } from "react-icons/fi";
import type {
  AdminUser,
  ArticleLanguage,
  ArticleStatus,
  Category,
} from "@/types/api";

const STATUS_OPTIONS: { value: "" | ArticleStatus; label: string }[] = [
  { value: "", label: "All statuses" },
  { value: "draft", label: "Draft" },
  { value: "review", label: "Review" },
  { value: "scheduled", label: "Scheduled" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

interface ArticleFiltersProps {
  search: string;
  statusFilter: "" | ArticleStatus;
  languageFilter: "" | ArticleLanguage;
  categoryFilter: string;
  authorFilter: string;
  categories: Category[];
  authors: AdminUser[];
  isAdmin: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: "" | ArticleStatus) => void;
  onLanguageChange: (value: "" | ArticleLanguage) => void;
  onCategoryChange: (value: string) => void;
  onAuthorChange: (value: string) => void;
}

export function ArticleFilters({
  search,
  statusFilter,
  languageFilter,
  categoryFilter,
  authorFilter,
  categories,
  authors,
  isAdmin,
  onSearchChange,
  onStatusChange,
  onLanguageChange,
  onCategoryChange,
  onAuthorChange,
}: ArticleFiltersProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <div className="relative lg:col-span-2">
        <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search articles by title…"
          aria-label="Search articles"
          className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white pl-9 pr-3 text-[13.5px] text-[#111827] outline-none transition-colors focus:border-[#14306E]"
        />
      </div>

      <select
        aria-label="Filter by status"
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value as "" | ArticleStatus)}
        className="h-10 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] outline-none focus:border-[#14306E]"
      >
        {STATUS_OPTIONS.map((opt) => (
          <option key={opt.label} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by language"
        value={languageFilter}
        onChange={(e) =>
          onLanguageChange(e.target.value as "" | ArticleLanguage)
        }
        className="h-10 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] outline-none focus:border-[#14306E]"
      >
        <option value="">All languages</option>
        <option value="en">English (EN)</option>
        <option value="ml">Malayalam (ML)</option>
      </select>

      <select
        aria-label="Filter by category"
        value={categoryFilter}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="h-10 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] outline-none focus:border-[#14306E]"
      >
        <option value="">All categories</option>
        {categories.map((cat) => (
          <option key={cat.id} value={cat.id}>
            {cat.name.en}
          </option>
        ))}
      </select>

      {isAdmin && (
        <select
          aria-label="Filter by author"
          value={authorFilter}
          onChange={(e) => onAuthorChange(e.target.value)}
          className="h-10 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] outline-none focus:border-[#14306E] sm:col-span-2 lg:col-span-1"
        >
          <option value="">All authors</option>
          {authors.map((author) => (
            <option key={author.id} value={author.id}>
              {author.name}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
