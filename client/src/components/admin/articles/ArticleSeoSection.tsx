"use client";

import { FiChevronDown } from "react-icons/fi";

interface ArticleSeoSectionProps {
  seoOpen: boolean;
  isReadOnly: boolean;
  metaTitle: string;
  metaDescription: string;
  ogImage: string;
  fieldErrors: Record<string, string>;
  onToggleOpen: () => void;
  onMetaTitleChange: (value: string) => void;
  onMetaDescriptionChange: (value: string) => void;
  onOgImageChange: (value: string) => void;
}

export function ArticleSeoSection({
  seoOpen,
  isReadOnly,
  metaTitle,
  metaDescription,
  ogImage,
  fieldErrors,
  onToggleOpen,
  onMetaTitleChange,
  onMetaDescriptionChange,
  onOgImageChange,
}: ArticleSeoSectionProps) {
  return (
    <div className="rounded-lg border border-[#E5E7EB] bg-white">
      <button
        type="button"
        onClick={onToggleOpen}
        aria-expanded={seoOpen}
        className="flex w-full cursor-pointer items-center justify-between px-5 py-4 text-left text-[14px] font-semibold text-[#111827]"
      >
        <span>SEO (optional)</span>
        <FiChevronDown
          className={`h-4 w-4 text-[#6B7280] transition-transform ${
            seoOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {seoOpen && (
        <div className="space-y-4 border-t border-[#E5E7EB] p-5">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="seo-meta-title"
                className="text-[12.5px] font-medium text-[#374151]"
              >
                Meta Title
              </label>
              <span className="text-[11.5px] text-[#6B7280]">
                {metaTitle.length}/160
              </span>
            </div>
            <input
              id="seo-meta-title"
              type="text"
              maxLength={160}
              disabled={isReadOnly}
              value={metaTitle}
              onChange={(e) => onMetaTitleChange(e.target.value)}
              placeholder="Recommended ~60 characters"
              className="h-9 w-full rounded-md border border-[#D1D5DB] px-3 text-[13.5px] outline-none focus:border-[#14306E] disabled:bg-[#F3F4F6]"
            />
            {fieldErrors.metaTitle && (
              <p className="mt-1 text-[12px] text-[#C81E2B]">
                {fieldErrors.metaTitle}
              </p>
            )}
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="seo-meta-desc"
                className="text-[12.5px] font-medium text-[#374151]"
              >
                Meta Description
              </label>
              <span className="text-[11.5px] text-[#6B7280]">
                {metaDescription.length}/320
              </span>
            </div>
            <textarea
              id="seo-meta-desc"
              rows={3}
              maxLength={320}
              disabled={isReadOnly}
              value={metaDescription}
              onChange={(e) => onMetaDescriptionChange(e.target.value)}
              placeholder="Recommended ~155 characters"
              className="w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-[13.5px] outline-none focus:border-[#14306E] disabled:bg-[#F3F4F6]"
            />
            {fieldErrors.metaDescription && (
              <p className="mt-1 text-[12px] text-[#C81E2B]">
                {fieldErrors.metaDescription}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="seo-og-image"
              className="mb-1 block text-[12.5px] font-medium text-[#374151]"
            >
              OG Image URL
            </label>
            <input
              id="seo-og-image"
              type="url"
              disabled={isReadOnly}
              value={ogImage}
              onChange={(e) => onOgImageChange(e.target.value)}
              placeholder="https://..."
              className="h-9 w-full rounded-md border border-[#D1D5DB] px-3 text-[13.5px] outline-none focus:border-[#14306E] disabled:bg-[#F3F4F6]"
            />
            {fieldErrors.ogImage && (
              <p className="mt-1 text-[12px] text-[#C81E2B]">
                {fieldErrors.ogImage}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
