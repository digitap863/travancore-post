"use client";

import { FiCheckSquare, FiLock } from "react-icons/fi";
import { formatKolkataDate, formatKolkataDateTime } from "@/lib/dateFormat";
import type { ArticleStatus } from "@/types/api";

export const MISSING_FIELD_META: Record<
  string,
  { label: string; elementId: string }
> = {
  title: { label: "Enter a title", elementId: "article-title" },
  summary: { label: "Enter a summary", elementId: "article-summary" },
  body: { label: "Write the article body", elementId: "article-body-section" },
  category: { label: "Select a category", elementId: "article-category" },
  coverImage: {
    label: "Add a cover image",
    elementId: "article-cover-section",
  },
  "coverImage.alt": {
    label: "Add cover image alt text",
    elementId: "image-uploader-alt",
  },
};

interface ArticleBannersProps {
  isEditMode: boolean;
  isAdmin: boolean;
  status: ArticleStatus;
  reviewNote: string | null;
  permissionMessage: string | null;
  scheduledAt: string | null;
  publishedAt: string | null;
  missingFields: string[];
  onSwitchToWriteTab: () => void;
}

export function ArticleBanners({
  isEditMode,
  isAdmin,
  status,
  reviewNote,
  permissionMessage,
  scheduledAt,
  publishedAt,
  missingFields,
  onSwitchToWriteTab,
}: ArticleBannersProps) {
  const showReadOnlyBanner =
    isEditMode &&
    Boolean(
      permissionMessage ||
        status === "review" ||
        status === "scheduled" ||
        (status === "published" && !isAdmin) ||
        status === "archived",
    );

  return (
    <>
      {isEditMode && status === "draft" && reviewNote && (
        <div
          role="alert"
          className="rounded-lg border border-[#C81E2B]/30 bg-[#FEF2F2] px-4 py-3 text-[13.5px] text-[#991B1B]"
        >
          <p className="font-semibold">Sent back by the admin</p>
          <p className="mt-1 text-[#7F1D1D]">{reviewNote}</p>
        </div>
      )}

      {showReadOnlyBanner && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-[#F59E0B]/40 bg-[#FFFBEB] px-4 py-3 text-[13.5px] text-[#92400E]"
        >
          <FiLock className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {status === "review"
              ? "This article is waiting for review."
              : status === "scheduled" && scheduledAt
                ? `Scheduled for ${formatKolkataDateTime(scheduledAt)} (Asia/Kolkata).`
                : status === "published" && publishedAt
                  ? `Published on ${formatKolkataDate(publishedAt)}.`
                  : status === "archived"
                    ? "This article is archived."
                    : permissionMessage}
          </span>
        </div>
      )}

      {missingFields.length > 0 && (
        <div
          role="alert"
          className="rounded-lg border border-[#C81E2B]/30 bg-[#FEF2F2] px-4 py-3 text-[13.5px] text-[#991B1B]"
        >
          <div className="flex items-center gap-2 font-semibold">
            <FiCheckSquare className="h-4 w-4" />
            <span>
              Complete these required items before submitting or publishing:
            </span>
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            {missingFields.map((field) => {
              const meta = MISSING_FIELD_META[field];
              return (
                <li key={field}>
                  {meta ? (
                    <button
                      type="button"
                      onClick={() => {
                        onSwitchToWriteTab();
                        document
                          .getElementById(meta.elementId)
                          ?.scrollIntoView({
                            behavior: "smooth",
                            block: "center",
                          });
                      }}
                      className="cursor-pointer underline hover:text-[#7F1D1D]"
                    >
                      {meta.label}
                    </button>
                  ) : (
                    field
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}
