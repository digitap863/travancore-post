"use client";

import { useEffect, useState } from "react";
import { FiAlertCircle } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToastStore } from "@/components/ui/Toast";
import { Toggle } from "@/components/ui/Toggle";
import { getApiErrorMessage } from "@/services/adminApi";
import { useCategoryStore } from "@/stores/admin/categoryStore";
import type { Category } from "@/types/api";

interface CategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCategory: Category | null;
  nextOrder: number;
}

interface FieldErrors {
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

export function CategoryFormModal({
  isOpen,
  onClose,
  editingCategory,
  nextOrder,
}: CategoryFormModalProps) {
  const showToast = useToastStore((state) => state.showToast);
  const { createCategory, updateCategory } = useCategoryStore();

  const [nameEn, setNameEn] = useState("");
  const [nameMl, setNameMl] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [showInMenu, setShowInMenu] = useState(true);
  const [isActive, setIsActive] = useState(true);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(editingCategory);

  useEffect(() => {
    if (!isOpen) return;

    if (editingCategory) {
      setNameEn(editingCategory.name.en);
      setNameMl(editingCategory.name.ml);
      setSlug(editingCategory.slug);
      setSlugTouched(true);
      setShowInMenu(editingCategory.showInMenu);
      setIsActive(editingCategory.isActive);
    } else {
      setNameEn("");
      setNameMl("");
      setSlug("");
      setSlugTouched(false);
      setShowInMenu(true);
      setIsActive(true);
    }
    setFieldErrors({});
    setServerError("");
  }, [isOpen, editingCategory]);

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

    setSubmitting(true);
    try {
      const payload = {
        name: { en: nameEn.trim(), ml: nameMl.trim() },
        slug: slug.trim().toLowerCase(),
        showInMenu,
        isActive,
      };

      if (editingCategory) {
        await updateCategory(editingCategory.id, payload);
        showToast("Category updated successfully.", "success");
      } else {
        await createCategory({
          ...payload,
          order: nextOrder,
        });
        showToast("Category created successfully.", "success");
      }

      onClose();
    } catch (err) {
      const message = getApiErrorMessage(
        err,
        editingCategory
          ? "Failed to update category."
          : "Failed to create category.",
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
      title={isEditing ? "Edit category" : "Add category"}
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
            htmlFor="cat-name-en"
            className="mb-1.5 block text-[13px] font-medium text-[#374151]"
          >
            English Name <span className="text-[#C81E2B]">*</span>
          </label>
          <input
            id="cat-name-en"
            type="text"
            value={nameEn}
            onChange={(e) => handleEnglishNameChange(e.target.value)}
            placeholder="e.g. Kerala"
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
            htmlFor="cat-name-ml"
            className="mb-1.5 block text-[13px] font-medium text-[#374151]"
          >
            Malayalam Name <span className="text-[#C81E2B]">*</span>
          </label>
          <input
            id="cat-name-ml"
            type="text"
            value={nameMl}
            onChange={(e) => setNameMl(e.target.value)}
            placeholder="ഉദാ. കേരളം"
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
            htmlFor="cat-slug"
            className="mb-1.5 block text-[13px] font-medium text-[#374151]"
          >
            Slug <span className="text-[#C81E2B]">*</span>
          </label>
          <input
            id="cat-slug"
            type="text"
            value={slug}
            onChange={(e) => handleSlugChange(e.target.value)}
            placeholder="e.g. kerala"
            className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 font-mono text-[13.5px] text-[#111827] outline-none transition-colors focus:border-[#14306E]"
          />
          <p className="mt-1 text-[12px] text-[#6B7280]">
            URL-friendly identifier (lowercase letters, numbers, hyphens).
          </p>
          {fieldErrors.slug && (
            <p className="mt-1 text-[12.5px] text-[#C81E2B]">
              {fieldErrors.slug}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-1">
          <Toggle
            id="cat-show-in-menu"
            checked={showInMenu}
            onChange={setShowInMenu}
            label="Show in menu"
          />
          <Toggle
            id="cat-is-active"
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
            {isEditing ? "Save changes" : "Create category"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
