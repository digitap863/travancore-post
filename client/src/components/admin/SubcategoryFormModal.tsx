"use client";

import { useEffect, useState } from "react";
import { FiAlertCircle } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToastStore } from "@/components/ui/Toast";
import { Toggle } from "@/components/ui/Toggle";
import { getApiErrorMessage } from "@/services/adminApi";
import { useCategoryStore } from "@/stores/admin/categoryStore";
import type { Category, Subcategory } from "@/types/api";

interface SubcategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: (categoryId: string) => void;
  editingSubcategory: Subcategory | null;
  categories: Category[];
  defaultCategoryId?: string;
}

interface FieldErrors {
  category?: string;
  nameEn?: string;
  nameMl?: string;
  slug?: string;
}

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function SubcategoryFormModal({
  isOpen,
  onClose,
  onSaved,
  editingSubcategory,
  categories,
  defaultCategoryId,
}: SubcategoryFormModalProps) {
  const showToast = useToastStore((state) => state.showToast);
  const { createSubcategory, updateSubcategory } = useCategoryStore();

  const [categoryId, setCategoryId] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [nameMl, setNameMl] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [isQuickLink, setIsQuickLink] = useState(false);
  const [isActive, setIsActive] = useState(true);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(editingSubcategory);

  useEffect(() => {
    if (!isOpen) return;

    if (editingSubcategory) {
      setCategoryId(editingSubcategory.category);
      setNameEn(editingSubcategory.name.en);
      setNameMl(editingSubcategory.name.ml);
      setSlug(editingSubcategory.slug);
      setSlugTouched(true);
      setIsQuickLink(Boolean(editingSubcategory.isQuickLink));
      setIsActive(editingSubcategory.isActive);
    } else {
      setCategoryId(defaultCategoryId ?? categories[0]?.id ?? "");
      setNameEn("");
      setNameMl("");
      setSlug("");
      setSlugTouched(false);
      setIsQuickLink(false);
      setIsActive(true);
    }
    setFieldErrors({});
    setServerError("");
  }, [isOpen, editingSubcategory, defaultCategoryId, categories]);

  const handleEnglishNameChange = (value: string) => {
    setNameEn(value);
    if (!slugTouched) {
      setSlug(toSlug(value));
    }
  };

  const handleSlugChange = (value: string) => {
    setSlugTouched(true);
    setSlug(value.toLowerCase());
  };

  const validate = (): boolean => {
    const errors: FieldErrors = {};
    const trimmedEn = nameEn.trim();
    const trimmedMl = nameMl.trim();
    const trimmedSlug = slug.trim().toLowerCase();

    if (!categoryId) {
      errors.category = "Parent category is required.";
    }

    if (!trimmedEn) {
      errors.nameEn = "English name is required.";
    } else if (trimmedEn.length > 100) {
      errors.nameEn = "English name must be 100 characters or fewer.";
    }

    if (!trimmedMl) {
      errors.nameMl = "Malayalam name is required.";
    } else if (trimmedMl.length > 100) {
      errors.nameMl = "Malayalam name must be 100 characters or fewer.";
    }

    if (!trimmedSlug) {
      errors.slug = "Slug is required.";
    } else if (!SLUG_REGEX.test(trimmedSlug)) {
      errors.slug =
        "Slug must contain only lowercase letters, numbers, and hyphens.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setServerError("");

    if (!validate()) return;

    const parentCat = categories.find((c) => c.id === categoryId);
    const nextOrder =
      parentCat && parentCat.subcategories.length > 0
        ? Math.max(...parentCat.subcategories.map((s) => s.order)) + 1
        : 0;

    setSubmitting(true);
    try {
      const payload = {
        name: { en: nameEn.trim(), ml: nameMl.trim() },
        slug: slug.trim().toLowerCase(),
        category: categoryId,
        isQuickLink,
        isActive,
      };

      if (editingSubcategory) {
        await updateSubcategory(editingSubcategory.id, payload);
        showToast("Subcategory updated successfully.", "success");
      } else {
        await createSubcategory({
          ...payload,
          order: nextOrder,
        });
        showToast("Subcategory created successfully.", "success");
      }

      onSaved?.(categoryId);
      onClose();
    } catch (err) {
      const message = getApiErrorMessage(
        err,
        editingSubcategory
          ? "Failed to update subcategory."
          : "Failed to create subcategory.",
      );
      setServerError(message);
      showToast(message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit subcategory" : "Add subcategory"}
      maxWidthClass="max-w-lg"
    >
      {serverError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-md bg-[#FEF2F2] px-3 py-2.5 text-[13px] text-[#B42318]"
        >
          <FiAlertCircle className="mt-[2px] h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="sub-parent-category"
            className="mb-1.5 block text-[13px] font-medium text-[#374151]"
          >
            Parent Category <span className="text-[#C81E2B]">*</span>
          </label>
          <select
            id="sub-parent-category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E]"
          >
            <option value="">Select a category…</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name.en}
              </option>
            ))}
          </select>
          {fieldErrors.category && (
            <p className="mt-1 text-[12.5px] text-[#C81E2B]">
              {fieldErrors.category}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="sub-name-en"
            className="mb-1.5 block text-[13px] font-medium text-[#374151]"
          >
            English Name <span className="text-[#C81E2B]">*</span>
          </label>
          <input
            id="sub-name-en"
            type="text"
            value={nameEn}
            onChange={(e) => handleEnglishNameChange(e.target.value)}
            placeholder="e.g. Thiruvananthapuram"
            className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E]"
          />
          {fieldErrors.nameEn && (
            <p className="mt-1 text-[12.5px] text-[#C81E2B]">
              {fieldErrors.nameEn}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="sub-name-ml"
            className="mb-1.5 block text-[13px] font-medium text-[#374151]"
          >
            Malayalam Name <span className="text-[#C81E2B]">*</span>
          </label>
          <input
            id="sub-name-ml"
            type="text"
            value={nameMl}
            onChange={(e) => setNameMl(e.target.value)}
            placeholder="ഉദാ. തിരുവനന്തപുരം"
            className="font-ml h-11 w-full rounded-md border border-[#D1D5DB] bg-white px-3 text-[14.5px] text-[#111827] outline-none transition-colors focus:border-[#14306E]"
          />
          {fieldErrors.nameMl && (
            <p className="mt-1 text-[12.5px] text-[#C81E2B]">
              {fieldErrors.nameMl}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="sub-slug"
            className="mb-1.5 block text-[13px] font-medium text-[#374151]"
          >
            Slug <span className="text-[#C81E2B]">*</span>
          </label>
          <input
            id="sub-slug"
            type="text"
            value={slug}
            onChange={(e) => handleSlugChange(e.target.value)}
            placeholder="e.g. thiruvananthapuram"
            className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 font-mono text-[13.5px] text-[#111827] outline-none transition-colors focus:border-[#14306E]"
          />
          <p className="mt-1 text-[12px] text-[#6B7280]">
            Unique within the selected parent category.
          </p>
          {fieldErrors.slug && (
            <p className="mt-1 text-[12.5px] text-[#C81E2B]">
              {fieldErrors.slug}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-1">
          <Toggle
            id="sub-is-quick-link"
            checked={isQuickLink}
            onChange={setIsQuickLink}
            label="Quick link"
          />
          <Toggle
            id="sub-is-active"
            checked={isActive}
            onChange={setIsActive}
            label="Active"
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#E5E7EB] pt-4">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={submitting}>
            {isEditing ? "Save changes" : "Create subcategory"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
