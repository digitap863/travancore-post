"use client";

import { useState } from "react";

interface PodcastCardPreviewProps {
  title: string;
  podcasterName: string;
  guestName?: string;
  durationMinutes?: string;
  thumbnailUrl: string;
  thumbnailSource: "custom" | "youtube" | "none";
  isFeatured: boolean;
}

export function PodcastCardPreview({
  title,
  podcasterName,
  guestName,
  durationMinutes,
  thumbnailUrl,
  thumbnailSource,
  isFeatured,
}: PodcastCardPreviewProps) {
  const [previewMode, setPreviewMode] = useState<"featured" | "small">(
    isFeatured ? "featured" : "small",
  );

  const durationLabel = durationMinutes
    ? `${durationMinutes} Minutes`
    : "10 Minutes";
  const fontClass = "font-ml";

  return (
    <div className="space-y-3 rounded-lg border border-[#E5E7EB] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-[14px] font-semibold text-[#111827]">
            Live Card Preview
          </h3>
          <p className="text-[11.5px] text-[#6B7280]">
            Thumbnail:{" "}
            {thumbnailSource === "custom"
              ? "Custom uploaded image"
              : thumbnailSource === "youtube"
                ? "YouTube fallback"
                : "Not set"}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Preview card style"
          className="inline-flex rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-0.5 text-[11.5px]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={previewMode === "featured"}
            onClick={() => setPreviewMode("featured")}
            className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors ${
              previewMode === "featured"
                ? "bg-[#14306E] text-white"
                : "text-[#4B5563] hover:text-[#111827]"
            }`}
          >
            Featured
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={previewMode === "small"}
            onClick={() => setPreviewMode("small")}
            className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors ${
              previewMode === "small"
                ? "bg-[#14306E] text-white"
                : "text-[#4B5563] hover:text-[#111827]"
            }`}
          >
            Small card
          </button>
        </div>
      </div>

      {previewMode === "featured" ? (
        <div className="relative aspect-[380/374] w-full overflow-hidden rounded-[4px] bg-neutral-800">
          {thumbnailUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbnailUrl}
              alt={title || "Podcast preview"}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[12px] text-white/60">
              No thumbnail yet
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 px-[14px] pb-[24px]">
            <h4
              className={`line-clamp-3 text-[14px] leading-[20px] font-medium text-white ${fontClass}`}
            >
              {title || "Podcast headline will appear here"}
            </h4>
            <p className="mt-[14px] flex items-center gap-2.5 text-[10px] leading-[12px] text-white/90">
              <span>{durationLabel}</span>
              <span className="w-[14px] border-t border-current opacity-70" />
              <span>{podcasterName || "Podcaster"}</span>
            </p>
          </div>
        </div>
      ) : (
        <div className="flex gap-[12px] rounded-md border border-[#E5E7EB] bg-[#F4F5F7] p-3">
          <div className="h-[140px] w-[120px] shrink-0 overflow-hidden rounded-[4px] bg-neutral-300">
            {thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={thumbnailUrl}
                alt={title || "Podcast preview"}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[11px] text-[#6B7280]">
                No image
              </div>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col pt-[2px]">
            {guestName && (
              <p
                className={`mb-[10px] truncate text-[13px] leading-[18px] text-[#8A8A8A] ${fontClass}`}
              >
                {guestName}
              </p>
            )}
            <h4
              className={`line-clamp-4 text-[13px] leading-[19px] text-[#555] ${fontClass}`}
            >
              {title || "Podcast headline will appear here"}
            </h4>
            <p className="mt-auto flex items-center gap-2.5 pb-[2px] text-[10px] leading-[12px] text-[#555]">
              <span>{durationLabel}</span>
              <span className="w-[14px] border-t border-current opacity-70" />
              <span>{podcasterName || "Podcaster"}</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
