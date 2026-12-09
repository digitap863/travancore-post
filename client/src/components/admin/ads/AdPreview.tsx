"use client";

import { useState } from "react";
import { FiMonitor, FiSmartphone } from "react-icons/fi";
import { buildCloudinaryUrl } from "@/lib/cloudinary";
import { formatKolkataDateTime, kolkataInputToIso } from "@/lib/dateFormat";
import type {
  AdSlot,
  ArticleLanguage,
  Category,
  MediaImage,
} from "@/types/api";

interface AdPreviewProps {
  selectedSlots: AdSlot[];
  creative: MediaImage | null;
  mobileCreative: MediaImage | null;
  targetLayouts: string[];
  targetCategories: string[];
  allCategories: Category[];
  targetLanguages: ArticleLanguage[];
  startDateInput: string;
  endDateInput: string;
}

export function AdPreview({
  selectedSlots,
  creative,
  mobileCreative,
  targetLayouts,
  targetCategories,
  allCategories,
  targetLanguages,
  startDateInput,
  endDateInput,
}: AdPreviewProps) {
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");
  const primarySlot = selectedSlots[0] ?? null;

  const isHiddenOnMobile = Boolean(primarySlot?.mobile.hidden);
  const previewW =
    viewMode === "mobile"
      ? primarySlot?.mobile.width ?? primarySlot?.width ?? 320
      : primarySlot?.width ?? 300;
  const previewH =
    viewMode === "mobile"
      ? primarySlot?.mobile.height ?? primarySlot?.height ?? 50
      : primarySlot?.height ?? 250;

  const activeImage =
    viewMode === "mobile" ? mobileCreative ?? creative : creative;

  const categoryNames =
    targetCategories.length === 0
      ? "All categories"
      : targetCategories
          .map(
            (id) =>
              allCategories.find((c) => c.id === id)?.name.en ?? id,
          )
          .join(", ");

  const languageNames =
    targetLanguages.length === 0
      ? "English & Malayalam"
      : targetLanguages.map((l) => (l === "en" ? "English" : "Malayalam")).join(", ");

  return (
    <div className="space-y-4 rounded-lg border border-[#E5E7EB] bg-white p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-semibold text-[#111827]">
          Live Preview
        </h3>
        <div
          role="group"
          aria-label="Preview viewport"
          className="inline-flex rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-0.5"
        >
          <button
            type="button"
            onClick={() => setViewMode("desktop")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-[12px] font-medium ${
              viewMode === "desktop"
                ? "bg-[#14306E] text-white"
                : "text-[#4B5563]"
            }`}
          >
            <FiMonitor className="h-3.5 w-3.5" />
            Desktop
          </button>
          <button
            type="button"
            onClick={() => setViewMode("mobile")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-[12px] font-medium ${
              viewMode === "mobile"
                ? "bg-[#14306E] text-white"
                : "text-[#4B5563]"
            }`}
          >
            <FiSmartphone className="h-3.5 w-3.5" />
            Mobile
          </button>
        </div>
      </div>

      {/* Preview box */}
      <div className="flex min-h-[160px] flex-col items-center justify-center overflow-x-auto rounded-md border border-dashed border-[#D1D5DB] bg-[#F9FAFB] p-4">
        {!primarySlot ? (
          <p className="text-[13px] text-[#6B7280]">
            Select at least one slot to preview dimensions.
          </p>
        ) : viewMode === "mobile" && isHiddenOnMobile ? (
          <div className="rounded-md bg-[#F3F4F6] px-4 py-6 text-center text-[13px] font-medium text-[#6B7280]">
            Hidden on mobile for this slot format.
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <span className="mb-1 self-start text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Sponsored
            </span>
            <div
              style={{
                width: previewW,
                height: previewH,
                maxWidth: "100%",
              }}
              className="flex items-center justify-center overflow-hidden rounded border border-[#E5E7EB] bg-white"
            >
              {activeImage?.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={buildCloudinaryUrl(activeImage.url)}
                  alt={activeImage.alt || "Ad creative preview"}
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="text-[12px] text-[#9CA3AF]">
                  {previewW}×{previewH} px
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Summary */}
      <dl className="space-y-2 border-t border-[#E5E7EB] pt-3 text-[12.5px]">
        <div>
          <dt className="font-medium text-[#6B7280]">Appears in slots</dt>
          <dd className="mt-0.5 text-[#111827]">
            {selectedSlots.length === 0
              ? "None selected"
              : selectedSlots
                  .map((s) => `${s.layout}: ${s.name}`)
                  .join(", ")}
          </dd>
        </div>
        <div>
          <dt className="font-medium text-[#6B7280]">Layouts</dt>
          <dd className="mt-0.5 text-[#111827]">
            {targetLayouts.length === 0
              ? "Every layout the slot is on"
              : targetLayouts.join(", ")}
          </dd>
        </div>
        <div>
          <dt className="font-medium text-[#6B7280]">Categories</dt>
          <dd className="mt-0.5 text-[#111827]">{categoryNames}</dd>
        </div>
        <div>
          <dt className="font-medium text-[#6B7280]">Languages</dt>
          <dd className="mt-0.5 text-[#111827]">{languageNames}</dd>
        </div>
        <div>
          <dt className="font-medium text-[#6B7280]">Schedule (IST)</dt>
          <dd className="mt-0.5 text-[#111827]">
            {startDateInput && endDateInput
              ? `${formatKolkataDateTime(kolkataInputToIso(startDateInput))} → ${formatKolkataDateTime(kolkataInputToIso(endDateInput))}`
              : "Not set"}
          </dd>
        </div>
      </dl>
    </div>
  );
}
