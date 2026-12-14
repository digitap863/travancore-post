"use client";

import { FiImage } from "react-icons/fi";
import { buildCloudinaryUrl } from "@/lib/cloudinary";
import {
  formatAutoEventDateLabel,
  resolveEventDateLabel,
} from "@/lib/eventDate";

interface EventCardPreviewProps {
  title: string;
  coverImageUrl?: string;
  coverImageAlt?: string;
  eventDate: string;
  dateLabelOverride?: string;
}

export function EventCardPreview({
  title,
  coverImageUrl,
  coverImageAlt,
  eventDate,
  dateLabelOverride,
}: EventCardPreviewProps) {
  const autoDateLabel = formatAutoEventDateLabel(eventDate);
  const displayDateLabel =
    resolveEventDateLabel(eventDate, dateLabelOverride) || "Month Year";
  const displayTitle = title.trim() || "Event title will appear here";
  const resolvedUrl = coverImageUrl
    ? buildCloudinaryUrl(coverImageUrl, { width: 800 })
    : "";
  const hasOverride = Boolean(dateLabelOverride?.trim());

  return (
    <div className="space-y-3 rounded-lg border border-[#E5E7EB] bg-white p-5">
      <div>
        <h3 className="text-[14px] font-semibold text-[#111827]">
          Live Card Preview
        </h3>
        <p className="text-[11.5px] text-[#6B7280]">
          Preview of how this event card appears on the reader page.
        </p>
      </div>

      <article className="rounded-md border border-[#E5E7EB] bg-[#F4F5F7] p-3">
        <div className="relative aspect-[1200/625] w-full overflow-hidden rounded-[4px] bg-[#E5E7EB]">
          {resolvedUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={resolvedUrl}
              alt={coverImageAlt?.trim() || displayTitle}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[#6B7280]">
              <FiImage className="h-6 w-6" />
              <span className="text-[12px]">1200 × 625 cover preview</span>
            </div>
          )}
        </div>

        <p className="font-malayalam mt-3 text-center text-[15px] font-bold leading-snug text-[#111827]">
          {displayTitle} | {displayDateLabel}
        </p>
      </article>

      <p className="text-[12px] text-[#6B7280]">
        {hasOverride ? (
          <>
            Custom date label override is active and will appear instead of{" "}
            <span className="font-medium text-[#374151]">
              {autoDateLabel || "the automatic month and year"}
            </span>
            .
          </>
        ) : autoDateLabel ? (
          <>
            Showing automatic month and year (
            <span className="font-medium text-[#374151]">{autoDateLabel}</span>
            ). Enter a date label override to display custom text instead.
          </>
        ) : (
          "Pick an event date or enter a date label override to preview the card caption."
        )}
      </p>
    </div>
  );
}
