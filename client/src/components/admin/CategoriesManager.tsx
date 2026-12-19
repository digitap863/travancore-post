"use client";

import { useEffect, useMemo, useState } from "react";
import { FiAlertCircle, FiFolder, FiPlus, FiRefreshCw } from "react-icons/fi";
import { CategoryFormModal } from "@/components/admin/CategoryFormModal";
import { SubcategoryFormModal } from "@/components/admin/SubcategoryFormModal";
import { CategoriesSkeleton } from "@/components/admin/categories/CategoriesSkeleton";
import { CategoryRow } from "@/components/admin/categories/CategoryRow";
import {
  CategoryToolbar,
  type CategoryStatusFilter,
} from "@/components/admin/categories/CategoryToolbar";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToastStore } from "@/components/ui/Toast";
import { getApiErrorMessage } from "@/services/adminApi";
import { useCategoryStore } from "@/stores/admin/categoryStore";
import type { Category, Subcategory } from "@/types/api";

export function CategoriesManager() {
  const showToast = useToastStore((state) => state.showToast);
  const {
    categories,
    loading,
    error,
    subcategoriesByCategory,
    loadingSubsByCategory,
    reordering,
    fetchCategories,
    fetchSubcategories,
    deleteCategory,
    reorderCategories,
    deleteSubcategory,
    reorderSubcategories,
  } = useCategoryStore();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<CategoryStatusFilter>("all");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [draggedCategoryIndex, setDraggedCategoryIndex] = useState<
    number | null
  >(null);
  const [dragOverCategoryIndex, setDragOverCategoryIndex] = useState<
    number | null
  >(null);

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  const [subModalOpen, setSubModalOpen] = useState(false);
  const [editingSubcategory, setEditingSubcategory] =
    useState<Subcategory | null>(null);
  const [defaultSubCategoryId, setDefaultSubCategoryId] = useState<
    string | undefined
  >(undefined);
  const [deletingSubcategory, setDeletingSubcategory] =
    useState<Subcategory | null>(null);

  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories.filter((cat) => {
      if (statusFilter === "active" && !cat.isActive) return false;
      if (statusFilter === "inactive" && cat.isActive) return false;
      if (q) {
        const matchesName = cat.name.toLowerCase().includes(q);
        const matchesSlug = cat.slug.toLowerCase().includes(q);
        const subs = subcategoriesByCategory[cat.id] ?? cat.subcategories ?? [];
        const matchesSub = subs.some(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.slug.toLowerCase().includes(q),
        );
        if (!matchesName && !matchesSlug && !matchesSub) {
          return false;
        }
      }
      return true;
    });
  }, [categories, subcategoriesByCategory, search, statusFilter]);

  const categoryIndexById = useMemo(() => {
    const map = new Map<string, number>();
    categories.forEach((c, idx) => map.set(c.id, idx));
    return map;
  }, [categories]);

  const nextCategoryOrder = useMemo(() => {
    if (categories.length === 0) return 0;
    return Math.max(...categories.map((c) => c.order)) + 1;
  }, [categories]);

  const toggleExpand = (categoryId: string) => {
    const willExpand = !expandedIds[categoryId];
    setExpandedIds((prev) => ({ ...prev, [categoryId]: willExpand }));
    if (willExpand) {
      fetchSubcategories(categoryId).catch((err) => {
        showToast(
          getApiErrorMessage(err, "Failed to load subcategories."),
          "error",
        );
      });
    }
  };

  const canDragCategories =
    !search.trim() && statusFilter === "all" && !reordering;

  const handleReorderCategory = async (fromIndex: number, toIndex: number) => {
    if (
      reordering ||
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= categories.length ||
      toIndex >= categories.length
    ) {
      return;
    }

    const reordered = [...categories];
    const [moved] = reordered.splice(fromIndex, 1);
    if (!moved) return;
    reordered.splice(toIndex, 0, moved);

    try {
      await reorderCategories(
        reordered.map((item, idx) => ({ id: item.id, order: idx })),
      );
      showToast("Category order updated.", "success");
    } catch (err) {
      showToast(
        getApiErrorMessage(err, "Failed to reorder categories."),
        "error",
      );
    }
  };

  const handleMoveCategory = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    await handleReorderCategory(index, targetIndex);
  };

  const handleReorderSubcategory = async (
    categoryId: string,
    subs: Subcategory[],
    fromIndex: number,
    toIndex: number,
  ) => {
    if (
      reordering ||
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= subs.length ||
      toIndex >= subs.length
    ) {
      return;
    }

    const reordered = [...subs];
    const [moved] = reordered.splice(fromIndex, 1);
    if (!moved) return;
    reordered.splice(toIndex, 0, moved);

    try {
      await reorderSubcategories(
        categoryId,
        reordered.map((item, idx) => ({ id: item.id, order: idx })),
      );
      showToast("Subcategory order updated.", "success");
    } catch (err) {
      showToast(
        getApiErrorMessage(err, "Failed to reorder subcategories."),
        "error",
      );
    }
  };

  const handleMoveSubcategory = async (
    categoryId: string,
    subs: Subcategory[],
    index: number,
    direction: "up" | "down",
  ) => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    await handleReorderSubcategory(categoryId, subs, index, targetIndex);
  };

  const handleDeleteCategoryConfirm = async () => {
    if (!deletingCategory || deleting) return;
    setDeleting(true);
    try {
      await deleteCategory(deletingCategory.id);
      showToast("Category deleted successfully.", "success");
      setDeletingCategory(null);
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
      await deleteSubcategory(
        deletingSubcategory.id,
        deletingSubcategory.category,
      );
      showToast("Subcategory deleted successfully.", "success");
      setDeletingSubcategory(null);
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

  return (
    <div className="space-y-5">
      <CategoryToolbar
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        hasCategories={categories.length > 0}
        onAddCategory={openAddCategoryModal}
        onAddSubcategory={() => openAddSubcategoryModal()}
      />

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
            onClick={fetchCategories}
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
            Create your first category to organize articles.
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
                  {[
                    "Name (EN / ML)",
                    "Slug",
                    "Subcategories",
                    "Order",
                    "Menu",
                    "Status",
                  ].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]"
                    >
                      {heading}
                    </th>
                  ))}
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
                    const rowIndex = categoryIndexById.get(cat.id) ?? 0;
                    const isDragging = draggedCategoryIndex === rowIndex;
                    const dragOverPosition =
                      draggedCategoryIndex !== null &&
                      dragOverCategoryIndex === rowIndex &&
                      draggedCategoryIndex !== rowIndex
                        ? draggedCategoryIndex < rowIndex
                          ? "bottom"
                          : "top"
                        : null;

                    return (
                      <CategoryRow
                        key={cat.id}
                        category={cat}
                        index={rowIndex}
                        totalCount={categories.length}
                        subcategories={
                          subcategoriesByCategory[cat.id] ??
                          cat.subcategories ??
                          []
                        }
                        isExpanded={Boolean(expandedIds[cat.id])}
                        subsLoading={Boolean(loadingSubsByCategory[cat.id])}
                        reordering={reordering}
                        canDrag={canDragCategories}
                        isDragging={isDragging}
                        dragOverPosition={dragOverPosition}
                        onDragStart={() => setDraggedCategoryIndex(rowIndex)}
                        onDragOver={(e) => {
                          if (
                            !canDragCategories ||
                            draggedCategoryIndex === null
                          ) {
                            return;
                          }
                          e.preventDefault();
                          if (dragOverCategoryIndex !== rowIndex) {
                            setDragOverCategoryIndex(rowIndex);
                          }
                        }}
                        onDragLeave={() => {
                          if (dragOverCategoryIndex === rowIndex) {
                            setDragOverCategoryIndex(null);
                          }
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const fromIndex = draggedCategoryIndex;
                          setDraggedCategoryIndex(null);
                          setDragOverCategoryIndex(null);
                          if (fromIndex !== null && fromIndex !== rowIndex) {
                            void handleReorderCategory(fromIndex, rowIndex);
                          }
                        }}
                        onDragEnd={() => {
                          setDraggedCategoryIndex(null);
                          setDragOverCategoryIndex(null);
                        }}
                        onToggleExpand={toggleExpand}
                        onMoveCategory={handleMoveCategory}
                        onEditCategory={openEditCategoryModal}
                        onDeleteCategory={setDeletingCategory}
                        onAddSubcategory={openAddSubcategoryModal}
                        onEditSubcategory={openEditSubcategoryModal}
                        onDeleteSubcategory={setDeletingSubcategory}
                        onMoveSubcategory={handleMoveSubcategory}
                        onReorderSubcategory={handleReorderSubcategory}
                      />
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <CategoryFormModal
        isOpen={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        editingCategory={editingCategory}
        nextOrder={nextCategoryOrder}
      />

      <SubcategoryFormModal
        isOpen={subModalOpen}
        onClose={() => setSubModalOpen(false)}
        onSaved={(categoryId) => {
          setExpandedIds((prev) => ({ ...prev, [categoryId]: true }));
        }}
        editingSubcategory={editingSubcategory}
        categories={categories}
        defaultCategoryId={defaultSubCategoryId}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingCategory)}
        onClose={() => setDeletingCategory(null)}
        onConfirm={handleDeleteCategoryConfirm}
        title="Delete category"
        message={
          deletingCategory
            ? `Are you sure you want to delete "${deletingCategory.name}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        isLoading={deleting}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingSubcategory)}
        onClose={() => setDeletingSubcategory(null)}
        onConfirm={handleDeleteSubcategoryConfirm}
        title="Delete subcategory"
        message={
          deletingSubcategory
            ? `Are you sure you want to delete "${deletingSubcategory.name}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        isLoading={deleting}
      />
    </div>
  );
}
