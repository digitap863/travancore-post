"use client";

import { Fragment } from "react";
import {
  FiArrowDown,
  FiArrowUp,
  FiChevronDown,
  FiChevronRight,
  FiEdit2,
  FiPlus,
  FiTrash2,
} from "react-icons/fi";
import type { Category, Subcategory } from "@/types/api";
import { SubcategoryPanel } from "./SubcategoryPanel";

interface CategoryRowProps {
  category: Category;
  index: number;
  totalCount: number;
  subcategories: Subcategory[];
  isExpanded: boolean;
  subsLoading: boolean;
  reordering: boolean;
  onToggleExpand: (categoryId: string) => void;
  onMoveCategory: (index: number, direction: "up" | "down") => void;
  onEditCategory: (category: Category) => void;
  onDeleteCategory: (category: Category) => void;
  onAddSubcategory: (categoryId: string) => void;
  onEditSubcategory: (subcategory: Subcategory) => void;
  onDeleteSubcategory: (subcategory: Subcategory) => void;
  onMoveSubcategory: (
    categoryId: string,
    subs: Subcategory[],
    index: number,
    direction: "up" | "down",
  ) => void;
}

export function CategoryRow({
  category,
  index,
  totalCount,
  subcategories,
  isExpanded,
  subsLoading,
  reordering,
  onToggleExpand,
  onMoveCategory,
  onEditCategory,
  onDeleteCategory,
  onAddSubcategory,
  onEditSubcategory,
  onDeleteSubcategory,
  onMoveSubcategory,
}: CategoryRowProps) {
  return (
    <Fragment>
      <tr className="hover:bg-[#F9FAFB]/70">
        <td className="px-4 py-3.5 align-middle">
          <div className="flex items-start gap-2">
            <button
              type="button"
              onClick={() => onToggleExpand(category.id)}
              aria-expanded={isExpanded}
              aria-label={
                isExpanded
                  ? `Collapse subcategories for ${category.name.en}`
                  : `Expand subcategories for ${category.name.en}`
              }
              className="mt-0.5 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#14306E]"
            >
              {isExpanded ? (
                <FiChevronDown className="h-4 w-4" />
              ) : (
                <FiChevronRight className="h-4 w-4" />
              )}
            </button>
            <div>
              <div className="font-medium text-[#111827]">
                {category.name.en}
              </div>
              <div className="font-ml mt-0.5 text-[13.5px] text-[#4B5563]">
                {category.name.ml}
              </div>
            </div>
          </div>
        </td>

        <td className="px-4 py-3.5 align-middle">
          <code className="rounded bg-[#F3F4F6] px-2 py-0.5 font-mono text-[12.5px] text-[#374151]">
            {category.slug}
          </code>
        </td>

        <td className="px-4 py-3.5 align-middle">
          <button
            type="button"
            onClick={() => onToggleExpand(category.id)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#14306E]/10 px-2.5 py-0.5 text-[12px] font-semibold text-[#14306E] transition-colors hover:bg-[#14306E]/20"
          >
            <span>{subcategories.length}</span>
            <span>
              {subcategories.length === 1 ? "subcategory" : "subcategories"}
            </span>
          </button>
        </td>

        <td className="px-4 py-3.5 align-middle">
          <div className="flex items-center gap-1.5">
            <span className="w-6 text-[13px] font-medium text-[#374151]">
              {category.order}
            </span>
            <button
              type="button"
              onClick={() => onMoveCategory(index, "up")}
              disabled={reordering || index === 0}
              aria-label={`Move ${category.name.en} up`}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#E5E7EB] text-[#4B5563] transition-colors hover:bg-[#F3F4F6] hover:text-[#14306E] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <FiArrowUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onMoveCategory(index, "down")}
              disabled={reordering || index === totalCount - 1}
              aria-label={`Move ${category.name.en} down`}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#E5E7EB] text-[#4B5563] transition-colors hover:bg-[#F3F4F6] hover:text-[#14306E] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <FiArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </td>

        <td className="px-4 py-3.5 align-middle">
          <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-[12px] font-medium ${
              category.showInMenu
                ? "bg-[#14306E]/10 text-[#14306E]"
                : "bg-[#F3F4F6] text-[#6B7280]"
            }`}
          >
            {category.showInMenu ? "Shown" : "Hidden"}
          </span>
        </td>

        <td className="px-4 py-3.5 align-middle">
          <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-[12px] font-medium ${
              category.isActive
                ? "bg-[#DCFCE7] text-[#166534]"
                : "bg-[#FEE2E2] text-[#991B1B]"
            }`}
          >
            {category.isActive ? "Active" : "Inactive"}
          </span>
        </td>

        <td className="px-4 py-3.5 text-right align-middle">
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => onAddSubcategory(category.id)}
              title={`Add subcategory to ${category.name.en}`}
              aria-label={`Add subcategory to ${category.name.en}`}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#14306E] transition-colors hover:bg-[#14306E]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14306E]"
            >
              <FiPlus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onEditCategory(category)}
              aria-label={`Edit ${category.name.en}`}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#4B5563] transition-colors hover:bg-[#14306E]/10 hover:text-[#14306E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14306E]"
            >
              <FiEdit2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteCategory(category)}
              aria-label={`Delete ${category.name.en}`}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#4B5563] transition-colors hover:bg-[#FEF2F2] hover:text-[#C81E2B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E2B]"
            >
              <FiTrash2 className="h-4 w-4" />
            </button>
          </div>
        </td>
      </tr>

      {isExpanded && (
        <tr className="bg-[#F9FAFB]">
          <td colSpan={7} className="px-6 py-4">
            <SubcategoryPanel
              category={category}
              subcategories={subcategories}
              isLoading={subsLoading}
              reordering={reordering}
              onAddSubcategory={onAddSubcategory}
              onEditSubcategory={onEditSubcategory}
              onDeleteSubcategory={onDeleteSubcategory}
              onMoveSubcategory={onMoveSubcategory}
            />
          </td>
        </tr>
      )}
    </Fragment>
  );
}
