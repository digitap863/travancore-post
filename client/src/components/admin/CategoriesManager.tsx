"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import {
  FiAlertCircle,
  FiArrowDown,
  FiArrowUp,
  FiChevronDown,
  FiChevronRight,
  FiEdit2,
  FiFolder,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiTrash2,
} from "react-icons/fi";
import { CategoryFormModal } from "@/components/admin/CategoryFormModal";
import { SubcategoryFormModal } from "@/components/admin/SubcategoryFormModal";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToastStore } from "@/components/ui/Toast";
import {
  categoryService,
  getApiErrorMessage,
  subcategoryService,
} from "@/services/adminApi";
import type { Category, Subcategory } from "@/types/api";

type StatusFilter = "all" | "active" | "inactive";

function CategoriesSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
      <div className="divide-y divide-[#E5E7EB]">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="flex items-center gap-4 px-4 py-4">
            <div className="h-4 w-44 animate-pulse rounded bg-[#E5E7EB]" />
            <div className="h-4 w-24 animate-pulse rounded bg-[#F3F4F6]" />
            <div className="hidden h-4 w-20 animate-pulse rounded bg-[#F3F4F6] sm:block" />
            <div className="ml-auto h-4 w-24 animate-pulse rounded bg-[#E5E7EB]" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function CategoriesManager() {
  const showToast = useToastStore((state) => state.showToast);

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  // Expanded categories & per-category subcategory state
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [subcategoriesByCategory, setSubcategoriesByCategory] = useState<
    Record<string, Subcategory[]>
  >({});
  const [loadingSubsByCategory, setLoadingSubsByCategory] = useState<
    Record<string, boolean>
  >({});

  // Category modal & delete
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  // Subcategory modal & delete
  const [subModalOpen, setSubModalOpen] = useState(false);
  const [editingSubcategory, setEditingSubcategory] =
    useState<Subcategory | null>(null);
  const [defaultSubCategoryId, setDefaultSubCategoryId] = useState<
    string | undefined
  >(undefined);
  const [deletingSubcategory, setDeletingSubcategory] =
    useState<Subcategory | null>(null);

  const [deleting, setDeleting] = useState(false);
  const [reordering, setReordering] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await categoryService.list();
      const sorted = items.slice().sort((a, b) => a.order - b.order);
      setCategories(sorted);

      const subMap: Record<string, Subcategory[]> = {};
      for (const cat of sorted) {
        subMap[cat.id] = (cat.subcategories ?? [])
          .slice()
          .sort((a, b) => a.order - b.order);
      }
      setSubcategoriesByCategory(subMap);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load categories."));
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshCategorySubcategories = useCallback(
    async (categoryId: string) => {
      setLoadingSubsByCategory((prev) => ({ ...prev, [categoryId]: true }));
      try {
        const subs = await subcategoryService.list(categoryId);
        setSubcategoriesByCategory((prev) => ({
          ...prev,
          [categoryId]: subs.slice().sort((a, b) => a.order - b.order),
        }));
      } catch (err) {
        showToast(
          getApiErrorMessage(err, "Failed to load subcategories."),
          "error",
        );
      } finally {
        setLoadingSubsByCategory((prev) => ({ ...prev, [categoryId]: false }));
      }
    },
    [showToast],
  );

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories.filter((cat) => {
      if (statusFilter === "active" && !cat.isActive) return false;
      if (statusFilter === "inactive" && cat.isActive) return false;
      if (q) {
        const matchesEn = cat.name.en.toLowerCase().includes(q);
        const matchesMl = cat.name.ml.toLowerCase().includes(q);
        const matchesSlug = cat.slug.toLowerCase().includes(q);
        const subs = subcategoriesByCategory[cat.id] ?? cat.subcategories ?? [];
        const matchesSub = subs.some(
          (s) =>
            s.name.en.toLowerCase().includes(q) ||
            s.name.ml.toLowerCase().includes(q) ||
            s.slug.toLowerCase().includes(q),
        );
        if (!matchesEn && !matchesMl && !matchesSlug && !matchesSub) {
          return false;
        }
      }
      return true;
    });
  }, [categories, subcategoriesByCategory, search, statusFilter]);

  const toggleExpand = (categoryId: string) => {
    const willExpand = !expandedIds[categoryId];
    setExpandedIds((prev) => ({ ...prev, [categoryId]: willExpand }));
    if (willExpand) {
      refreshCategorySubcategories(categoryId);
    }
  };

  const handleMoveCategory = async (index: number, direction: "up" | "down") => {
    if (reordering) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const reordered = [...categories];
    const [moved] = reordered.splice(index, 1);
    if (!moved) return;
    reordered.splice(targetIndex, 0, moved);

    const payload = reordered.map((item, idx) => ({
      id: item.id,
      order: idx,
    }));

    setReordering(true);
    try {
      await categoryService.reorder(payload);
      await loadCategories();
      showToast("Category order updated.", "success");
    } catch (err) {
      showToast(
        getApiErrorMessage(err, "Failed to reorder categories."),
        "error",
      );
    } finally {
      setReordering(false);
    }
  };

  const handleMoveSubcategory = async (
    categoryId: string,
    subs: Subcategory[],
    index: number,
    direction: "up" | "down",
  ) => {
    if (reordering) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= subs.length) return;

    const reordered = [...subs];
    const [moved] = reordered.splice(index, 1);
    if (!moved) return;
    reordered.splice(targetIndex, 0, moved);

    const payload = reordered.map((item, idx) => ({
      id: item.id,
      order: idx,
    }));

    setReordering(true);
    try {
      const updated = await subcategoryService.reorder(categoryId, payload);
      setSubcategoriesByCategory((prev) => ({
        ...prev,
        [categoryId]: updated.slice().sort((a, b) => a.order - b.order),
      }));
      await loadCategories();
      showToast("Subcategory order updated.", "success");
    } catch (err) {
      showToast(
        getApiErrorMessage(err, "Failed to reorder subcategories."),
        "error",
      );
    } finally {
      setReordering(false);
    }
  };

  const handleDeleteCategoryConfirm = async () => {
    if (!deletingCategory || deleting) return;
    setDeleting(true);
    try {
      await categoryService.remove(deletingCategory.id);
      showToast("Category deleted successfully.", "success");
      setDeletingCategory(null);
      await loadCategories();
    } catch (err) {
      showToast(
        getApiErrorMessage(err, "Failed to delete category."),
        "error",
      );
      setDeletingCategory(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteSubcategoryConfirm = async () => {
    if (!deletingSubcategory || deleting) return;
    setDeleting(true);
    try {
      await subcategoryService.remove(deletingSubcategory.id);
      showToast("Subcategory deleted successfully.", "success");
      const parentId = deletingSubcategory.category;
      setDeletingSubcategory(null);
      await Promise.all([
        loadCategories(),
        refreshCategorySubcategories(parentId),
      ]);
    } catch (err) {
      showToast(
        getApiErrorMessage(err, "Failed to delete subcategory."),
        "error",
      );
      setDeletingSubcategory(null);
    } finally {
      setDeleting(false);
    }
  };

  const openAddCategoryModal = () => {
    setEditingCategory(null);
    setCatModalOpen(true);
  };

  const openEditCategoryModal = (category: Category) => {
    setEditingCategory(category);
    setCatModalOpen(true);
  };

  const openAddSubcategoryModal = (categoryId?: string) => {
    setEditingSubcategory(null);
    setDefaultSubCategoryId(categoryId);
    setSubModalOpen(true);
  };

  const openEditSubcategoryModal = (subcategory: Subcategory) => {
    setEditingSubcategory(subcategory);
    setDefaultSubCategoryId(subcategory.category);
    setSubModalOpen(true);
  };

  const nextCategoryOrder = useMemo(() => {
    if (categories.length === 0) return 0;
    return Math.max(...categories.map((c) => c.order)) + 1;
  }, [categories]);

  const categoryIndexById = useMemo(() => {
    const map = new Map<string, number>();
    categories.forEach((c, idx) => map.set(c.id, idx));
    return map;
  }, [categories]);

  return (
    <div className="space-y-5">
      {/* Header & actions */}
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
            onClick={() => openAddSubcategoryModal()}
            disabled={categories.length === 0}
          >
            Add subcategory
          </Button>
          <Button
            leftIcon={<FiPlus className="h-4 w-4" />}
            onClick={openAddCategoryModal}
          >
            Add category
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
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
              onClick={() => setStatusFilter(status)}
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

      {/* Content states */}
      {loading ? (
        <CategoriesSkeleton />
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-lg border border-[#C81E2B]/25 bg-white px-6 py-12 text-center"
        >
          <FiAlertCircle className="h-8 w-8 text-[#C81E2B]" />
          <p className="mt-3 text-[15px] font-medium text-[#111827]">
            Could not load categories
          </p>
          <p className="mt-1 text-[13.5px] text-[#6B7280]">{error}</p>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<FiRefreshCw className="h-3.5 w-3.5" />}
            onClick={loadCategories}
            className="mt-4"
          >
            Retry
          </Button>
        </div>
      ) : categories.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#D1D5DB] bg-white px-6 py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#14306E]/10 text-[#14306E]">
            <FiFolder className="h-5 w-5" />
          </div>
          <p className="mt-3 text-[15px] font-medium text-[#111827]">
            No categories yet
          </p>
          <p className="mt-1 text-[13.5px] text-[#6B7280]">
            Create your first category to organize articles in English and Malayalam.
          </p>
          <Button
            leftIcon={<FiPlus className="h-4 w-4" />}
            onClick={openAddCategoryModal}
            className="mt-4"
          >
            Add category
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#E5E7EB] text-left">
              <thead className="bg-[#F9FAFB]">
                <tr>
                  <th
                    scope="col"
                    className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]"
                  >
                    Name (EN / ML)
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]"
                  >
                    Slug
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]"
                  >
                    Subcategories
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]"
                  >
                    Order
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]"
                  >
                    Menu
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]"
                  >
                    Status
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-right text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] bg-white text-[14px] text-[#111827]">
                {filteredCategories.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-[#6B7280]"
                    >
                      No categories match your search or filter.
                    </td>
                  </tr>
                ) : (
                  filteredCategories.map((cat) => {
                    const isExpanded = Boolean(expandedIds[cat.id]);
                    const subs =
                      subcategoriesByCategory[cat.id] ?? cat.subcategories ?? [];
                    const subsLoading = Boolean(loadingSubsByCategory[cat.id]);
                    const catIndex = categoryIndexById.get(cat.id) ?? 0;

                    return (
                      <Fragment key={cat.id}>
                        <tr className="hover:bg-[#F9FAFB]/70">
                          <td className="px-4 py-3.5 align-middle">
                            <div className="flex items-start gap-2">
                              <button
                                type="button"
                                onClick={() => toggleExpand(cat.id)}
                                aria-expanded={isExpanded}
                                aria-label={
                                  isExpanded
                                    ? `Collapse subcategories for ${cat.name.en}`
                                    : `Expand subcategories for ${cat.name.en}`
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
                                  {cat.name.en}
                                </div>
                                <div className="font-ml mt-0.5 text-[13.5px] text-[#4B5563]">
                                  {cat.name.ml}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-3.5 align-middle">
                            <code className="rounded bg-[#F3F4F6] px-2 py-0.5 font-mono text-[12.5px] text-[#374151]">
                              {cat.slug}
                            </code>
                          </td>

                          <td className="px-4 py-3.5 align-middle">
                            <button
                              type="button"
                              onClick={() => toggleExpand(cat.id)}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#14306E]/10 px-2.5 py-0.5 text-[12px] font-semibold text-[#14306E] transition-colors hover:bg-[#14306E]/20"
                            >
                              <span>{subs.length}</span>
                              <span>
                                {subs.length === 1
                                  ? "subcategory"
                                  : "subcategories"}
                              </span>
                            </button>
                          </td>

                          <td className="px-4 py-3.5 align-middle">
                            <div className="flex items-center gap-1.5">
                              <span className="w-6 text-[13px] font-medium text-[#374151]">
                                {cat.order}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleMoveCategory(catIndex, "up")
                                }
                                disabled={reordering || catIndex === 0}
                                aria-label={`Move ${cat.name.en} up`}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#E5E7EB] text-[#4B5563] transition-colors hover:bg-[#F3F4F6] hover:text-[#14306E] disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <FiArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleMoveCategory(catIndex, "down")
                                }
                                disabled={
                                  reordering ||
                                  catIndex === categories.length - 1
                                }
                                aria-label={`Move ${cat.name.en} down`}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#E5E7EB] text-[#4B5563] transition-colors hover:bg-[#F3F4F6] hover:text-[#14306E] disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <FiArrowDown className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>

                          <td className="px-4 py-3.5 align-middle">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[12px] font-medium ${
                                cat.showInMenu
                                  ? "bg-[#14306E]/10 text-[#14306E]"
                                  : "bg-[#F3F4F6] text-[#6B7280]"
                              }`}
                            >
                              {cat.showInMenu ? "Shown" : "Hidden"}
                            </span>
                          </td>

                          <td className="px-4 py-3.5 align-middle">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[12px] font-medium ${
                                cat.isActive
                                  ? "bg-[#DCFCE7] text-[#166534]"
                                  : "bg-[#FEE2E2] text-[#991B1B]"
                              }`}
                            >
                              {cat.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>

                          <td className="px-4 py-3.5 text-right align-middle">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => openAddSubcategoryModal(cat.id)}
                                title={`Add subcategory to ${cat.name.en}`}
                                aria-label={`Add subcategory to ${cat.name.en}`}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#14306E] transition-colors hover:bg-[#14306E]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14306E]"
                              >
                                <FiPlus className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditCategoryModal(cat)}
                                aria-label={`Edit ${cat.name.en}`}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#4B5563] transition-colors hover:bg-[#14306E]/10 hover:text-[#14306E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14306E]"
                              >
                                <FiEdit2 className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingCategory(cat)}
                                aria-label={`Delete ${cat.name.en}`}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#4B5563] transition-colors hover:bg-[#FEF2F2] hover:text-[#C81E2B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E2B]"
                              >
                                <FiTrash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Expandable subcategories row */}
                        {isExpanded && (
                          <tr className="bg-[#F9FAFB]">
                            <td colSpan={7} className="px-6 py-4">
                              <div className="rounded-md border border-[#E5E7EB] bg-white">
                                <div className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-2.5">
                                  <span className="text-[13px] font-semibold text-[#374151]">
                                    Subcategories of {cat.name.en}
                                  </span>
                                  <Button
                                    size="sm"
                                    variant="secondary"
                                    leftIcon={<FiPlus className="h-3.5 w-3.5" />}
                                    onClick={() =>
                                      openAddSubcategoryModal(cat.id)
                                    }
                                  >
                                    Add subcategory
                                  </Button>
                                </div>

                                {subsLoading ? (
                                  <div className="flex items-center justify-center gap-2 py-6 text-[13px] text-[#6B7280]">
                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#14306E] border-t-transparent" />
                                    Loading subcategories…
                                  </div>
                                ) : subs.length === 0 ? (
                                  <div className="py-6 text-center text-[13.5px] text-[#6B7280]">
                                    No subcategories yet.
                                  </div>
                                ) : (
                                  <div className="divide-y divide-[#E5E7EB]">
                                    {subs.map((sub, subIdx) => (
                                      <div
                                        key={sub.id}
                                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-[13.5px]"
                                      >
                                        <div className="min-w-[180px] flex-1">
                                          <div className="font-medium text-[#111827]">
                                            {sub.name.en}
                                          </div>
                                          <div className="font-ml text-[13px] text-[#4B5563]">
                                            {sub.name.ml}
                                          </div>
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
                                              handleMoveSubcategory(
                                                cat.id,
                                                subs,
                                                subIdx,
                                                "up",
                                              )
                                            }
                                            disabled={
                                              reordering || subIdx === 0
                                            }
                                            aria-label={`Move ${sub.name.en} up`}
                                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#14306E] disabled:cursor-not-allowed disabled:opacity-40"
                                          >
                                            <FiArrowUp className="h-3.5 w-3.5" />
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleMoveSubcategory(
                                                cat.id,
                                                subs,
                                                subIdx,
                                                "down",
                                              )
                                            }
                                            disabled={
                                              reordering ||
                                              subIdx === subs.length - 1
                                            }
                                            aria-label={`Move ${sub.name.en} down`}
                                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#14306E] disabled:cursor-not-allowed disabled:opacity-40"
                                          >
                                            <FiArrowDown className="h-3.5 w-3.5" />
                                          </button>
                                        </div>

                                        <div className="flex items-center gap-2">
                                          <span
                                            className={`inline-flex rounded-full px-2 py-0.5 text-[11.5px] font-medium ${
                                              sub.showInMenu
                                                ? "bg-[#14306E]/10 text-[#14306E]"
                                                : "bg-[#F3F4F6] text-[#6B7280]"
                                            }`}
                                          >
                                            {sub.showInMenu ? "Menu" : "Hidden"}
                                          </span>
                                          <span
                                            className={`inline-flex rounded-full px-2 py-0.5 text-[11.5px] font-medium ${
                                              sub.isActive
                                                ? "bg-[#DCFCE7] text-[#166534]"
                                                : "bg-[#FEE2E2] text-[#991B1B]"
                                            }`}
                                          >
                                            {sub.isActive
                                              ? "Active"
                                              : "Inactive"}
                                          </span>
                                        </div>

                                        <div className="flex items-center gap-1">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              openEditSubcategoryModal(sub)
                                            }
                                            aria-label={`Edit ${sub.name.en}`}
                                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-[#4B5563] hover:bg-[#14306E]/10 hover:text-[#14306E]"
                                          >
                                            <FiEdit2 className="h-3.5 w-3.5" />
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setDeletingSubcategory(sub)
                                            }
                                            aria-label={`Delete ${sub.name.en}`}
                                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-[#4B5563] hover:bg-[#FEF2F2] hover:text-[#C81E2B]"
                                          >
                                            <FiTrash2 className="h-3.5 w-3.5" />
                                          </button>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Category Add / Edit modal */}
      <CategoryFormModal
        isOpen={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        onSaved={loadCategories}
        editingCategory={editingCategory}
        nextOrder={nextCategoryOrder}
      />

      {/* Subcategory Add / Edit modal */}
      <SubcategoryFormModal
        isOpen={subModalOpen}
        onClose={() => setSubModalOpen(false)}
        onSaved={async (categoryId) => {
          setExpandedIds((prev) => ({ ...prev, [categoryId]: true }));
          await Promise.all([
            loadCategories(),
            refreshCategorySubcategories(categoryId),
          ]);
        }}
        editingSubcategory={editingSubcategory}
        categories={categories}
        defaultCategoryId={defaultSubCategoryId}
      />

      {/* Category Delete confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingCategory)}
        onClose={() => setDeletingCategory(null)}
        onConfirm={handleDeleteCategoryConfirm}
        title="Delete category"
        message={
          deletingCategory
            ? `Are you sure you want to delete "${deletingCategory.name.en}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        isLoading={deleting}
      />

      {/* Subcategory Delete confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingSubcategory)}
        onClose={() => setDeletingSubcategory(null)}
        onConfirm={handleDeleteSubcategoryConfirm}
        title="Delete subcategory"
        message={
          deletingSubcategory
            ? `Are you sure you want to delete "${deletingSubcategory.name.en}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        isLoading={deleting}
      />
    </div>
  );
}
