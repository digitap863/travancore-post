"use client";

import { useEffect, useState } from "react";
import { categoryService, subcategoryService } from "@/services/adminApi";
import type { Category, Subcategory } from "@/types/api";

interface CategorySelectProps {
  categoryId: string;
  subcategoryId: string;
  onCategoryChange: (categoryId: string) => void;
  onSubcategoryChange: (subcategoryId: string) => void;
  onNamesChange?: (names: {
    categoryName: string;
    subcategoryName: string;
  }) => void;
  disabled?: boolean;
  error?: string;
}

export function CategorySelect({
  categoryId,
  subcategoryId,
  onCategoryChange,
  onSubcategoryChange,
  onNamesChange,
  disabled = false,
  error,
}: CategorySelectProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [loadingSubs, setLoadingSubs] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoadingCats(true);
    categoryService
      .list()
      .then((items) => {
        if (!cancelled) {
          setCategories(
            items.filter((c) => c.isActive).sort((a, b) => a.order - b.order),
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingCats(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!categoryId) {
      setSubcategories([]);
      return;
    }

    let cancelled = false;
    setLoadingSubs(true);
    subcategoryService
      .list(categoryId)
      .then((items) => {
        if (!cancelled) {
          setSubcategories(
            items.filter((s) => s.isActive).sort((a, b) => a.order - b.order),
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingSubs(false);
      });

    return () => {
      cancelled = true;
    };
  }, [categoryId]);

  useEffect(() => {
    if (!onNamesChange) return;
    const catName = categories.find((c) => c.id === categoryId)?.name ?? "";
    const subName =
      subcategories.find((s) => s.id === subcategoryId)?.name ?? "";
    onNamesChange({ categoryName: catName, subcategoryName: subName });
  }, [categories, subcategories, categoryId, subcategoryId, onNamesChange]);

  const handleCategoryChange = (nextCategoryId: string) => {
    onCategoryChange(nextCategoryId);
    onSubcategoryChange("");
  };

  return (
    <div className="space-y-3">
      <div>
        <label
          htmlFor="article-category"
          className="mb-1.5 block text-[13px] font-medium text-[#374151]"
        >
          Category <span className="text-[#C81E2B]">*</span>
        </label>
        <select
          id="article-category"
          value={categoryId}
          disabled={disabled || loadingCats}
          onChange={(e) => handleCategoryChange(e.target.value)}
          className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E] disabled:cursor-not-allowed disabled:bg-[#F3F4F6] disabled:text-[#6B7280]"
        >
          <option value="">
            {loadingCats ? "Loading categories…" : "Select a category…"}
          </option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        {error && <p className="mt-1 text-[12.5px] text-[#C81E2B]">{error}</p>}
      </div>

      <div>
        <label
          htmlFor="article-subcategory"
          className="mb-1.5 block text-[13px] font-medium text-[#374151]"
        >
          Subcategory
        </label>
        <select
          id="article-subcategory"
          value={subcategoryId}
          disabled={disabled || !categoryId || loadingSubs}
          onChange={(e) => onSubcategoryChange(e.target.value)}
          className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E] disabled:cursor-not-allowed disabled:bg-[#F3F4F6] disabled:text-[#6B7280]"
        >
          <option value="">
            {!categoryId
              ? "Select a category first"
              : loadingSubs
                ? "Loading subcategories…"
                : subcategories.length === 0
                  ? "No subcategories"
                  : "None"}
          </option>
          {subcategories.map((sub) => (
            <option key={sub.id} value={sub.id}>
              {sub.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
