"use client";

import { useState } from "react";
import {
  FiArrowDown,
  FiArrowUp,
  FiEdit2,
  FiMenu,
  FiPlus,
  FiTrash2,
} from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import type { Category, Subcategory } from "@/types/api";

interface SubcategoryPanelProps {
  category: Category;
  subcategories: Subcategory[];
  isLoading: boolean;
  reordering: boolean;
  onAddSubcategory: (categoryId: string) => void;
  onEditSubcategory: (subcategory: Subcategory) => void;
  onDeleteSubcategory: (subcategory: Subcategory) => void;
  onMoveSubcategory: (
    categoryId: string,
    subs: Subcategory[],
    index: number,
    direction: "up" | "down",
  ) => void;
  onReorderSubcategory: (
    categoryId: string,
    subs: Subcategory[],
    fromIndex: number,
    toIndex: number,
  ) => void;
}

export function SubcategoryPanel({
  category,
  subcategories,
  isLoading,
  reordering,
  onAddSubcategory,
  onEditSubcategory,
  onDeleteSubcategory,
  onMoveSubcategory,
  onReorderSubcategory,
}: SubcategoryPanelProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const canDrag = !reordering && subcategories.length > 1;
  return (
    <div className="rounded-md border border-[#E5E7EB] bg-white">
      <div className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-2.5">
        <span className="text-[13px] font-semibold text-[#374151]">
          Subcategories of {category.name}
        </span>
        <Button
          size="sm"
          variant="secondary"
          leftIcon={<FiPlus className="h-3.5 w-3.5" />}
          onClick={() => onAddSubcategory(category.id)}
        >
          Add subcategory
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-6 text-[13px] text-[#6B7280]">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#14306E] border-t-transparent" />
          Loading subcategories…
        </div>
      ) : subcategories.length === 0 ? (
        <div className="py-6 text-center text-[13.5px] text-[#6B7280]">
          No subcategories yet.
        </div>
      ) : (
        <div className="divide-y divide-[#E5E7EB]">
          {subcategories.map((sub, subIdx) => {
            const isDragging = draggedIndex === subIdx;
            const dragOverPosition =
              draggedIndex !== null &&
              dragOverIndex === subIdx &&
              draggedIndex !== subIdx
                ? draggedIndex < subIdx
                  ? "bottom"
                  : "top"
                : null;

            return (
              <div
                key={sub.id}
                draggable={canDrag}
                onDragStart={(e) => {
                  if (!canDrag) {
                    e.preventDefault();
                    return;
                  }
                  e.stopPropagation();
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", sub.id);
                  setDraggedIndex(subIdx);
                }}
                onDragOver={(e) => {
                  if (!canDrag || draggedIndex === null) return;
                  e.preventDefault();
                  e.stopPropagation();
                  if (dragOverIndex !== subIdx) {
                    setDragOverIndex(subIdx);
                  }
                }}
                onDragLeave={() => {
                  if (dragOverIndex === subIdx) {
                    setDragOverIndex(null);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const fromIndex = draggedIndex;
                  setDraggedIndex(null);
                  setDragOverIndex(null);
                  if (fromIndex !== null && fromIndex !== subIdx) {
                    onReorderSubcategory(
                      category.id,
                      subcategories,
                      fromIndex,
                      subIdx,
                    );
                  }
                }}
                onDragEnd={() => {
                  setDraggedIndex(null);
                  setDragOverIndex(null);
                }}
                className={`flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-[13.5px] transition-colors ${
                  isDragging ? "bg-[#F3F4F6] opacity-50" : "bg-white"
                } ${
                  dragOverPosition === "top"
                    ? "shadow-[inset_0_2px_0_0_#14306E]"
                    : dragOverPosition === "bottom"
                      ? "shadow-[inset_0_-2px_0_0_#14306E]"
                      : ""
                }`}
              >
                <div className="flex min-w-[180px] flex-1 items-center gap-2">
                  <span
                    title={canDrag ? "Drag to reorder" : undefined}
                    aria-hidden="true"
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded text-[#9CA3AF] ${
                      canDrag
                        ? "cursor-grab hover:bg-[#F3F4F6] hover:text-[#14306E] active:cursor-grabbing"
                        : "opacity-40"
                    }`}
                  >
                    <FiMenu className="h-3.5 w-3.5" />
                  </span>
                  <div className="font-medium text-[#111827]">{sub.name}</div>
                </div>

              <div className="w-36">
                <code className="rounded bg-[#F3F4F6] px-2 py-0.5 font-mono text-[12px] text-[#374151]">
                  {sub.slug}
                </code>
              </div>

              <div className="flex items-center gap-1">
                <span className="w-6 text-[12.5px] font-medium text-[#374151]">
                  {sub.order}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onMoveSubcategory(category.id, subcategories, subIdx, "up")
                  }
                  disabled={reordering || subIdx === 0}
                  aria-label={`Move ${sub.name} up`}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#14306E] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FiArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onMoveSubcategory(category.id, subcategories, subIdx, "down")
                  }
                  disabled={reordering || subIdx === subcategories.length - 1}
                  aria-label={`Move ${sub.name} down`}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#14306E] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FiArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                {sub.isQuickLink && (
                  <span className="inline-flex rounded-full bg-[#14306E]/10 px-2 py-0.5 text-[11.5px] font-medium text-[#14306E]">
                    Quick link
                  </span>
                )}
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-[11.5px] font-medium ${
                    sub.isActive
                      ? "bg-[#DCFCE7] text-[#166534]"
                      : "bg-[#FEE2E2] text-[#991B1B]"
                  }`}
                >
                  {sub.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onEditSubcategory(sub)}
                  aria-label={`Edit ${sub.name}`}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-[#4B5563] hover:bg-[#14306E]/10 hover:text-[#14306E]"
                >
                  <FiEdit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteSubcategory(sub)}
                  aria-label={`Delete ${sub.name}`}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-[#4B5563] hover:bg-[#FEF2F2] hover:text-[#C81E2B]"
                >
                  <FiTrash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
