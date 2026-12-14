"use client";

import { FiSearch } from "react-icons/fi";
import type { UserRole } from "@/types/auth";

interface UserFiltersProps {
  search: string;
  roleFilter: "" | UserRole;
  statusFilter: "" | "active" | "inactive";
  onSearchChange: (value: string) => void;
  onRoleChange: (value: "" | UserRole) => void;
  onStatusChange: (value: "" | "active" | "inactive") => void;
}

export function UserFilters({
  search,
  roleFilter,
  statusFilter,
  onSearchChange,
  onRoleChange,
  onStatusChange,
}: UserFiltersProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div className="relative lg:col-span-2">
        <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by name or email…"
          aria-label="Search users"
          className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white pl-9 pr-3 text-[13.5px] text-[#111827] outline-none transition-colors focus:border-[#14306E]"
        />
      </div>

      <select
        aria-label="Filter by role"
        value={roleFilter}
        onChange={(e) => onRoleChange(e.target.value as "" | UserRole)}
        className="h-10 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] outline-none focus:border-[#14306E]"
      >
        <option value="">All roles</option>
        <option value="admin">Admin</option>
        <option value="editor">Editor</option>
      </select>

      <select
        aria-label="Filter by status"
        value={statusFilter}
        onChange={(e) =>
          onStatusChange(e.target.value as "" | "active" | "inactive")
        }
        className="h-10 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] outline-none focus:border-[#14306E]"
      >
        <option value="">All statuses</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>
    </div>
  );
}
