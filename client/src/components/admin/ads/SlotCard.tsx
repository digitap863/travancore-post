"use client";

import Link from "next/link";
import { FiAlertTriangle, FiClock, FiPlus } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { FormatBadge } from "@/components/ui/FormatBadge";
import { buildCloudinaryUrl } from "@/lib/cloudinary";
import { formatKolkataDate } from "@/lib/dateFormat";
import type { SlotMapItem } from "@/types/api";

export function SlotCard({ slot }: { slot: SlotMapItem }) {
  return (
    <div
      className={`flex flex-col justify-between rounded-lg border bg-white p-4 shadow-xs ${
        slot.empty
          ? "border-[#F59E0B]/60 bg-[#FFFBEB]/40"
          : "border-[#E5E7EB]"
      }`}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="text-[14.5px] font-semibold text-[#111827]">
              {slot.name}
            </h4>
            <code className="mt-0.5 block font-mono text-[11.5px] text-[#6B7280]">
              {slot.key}
            </code>
            {slot.description && (
              <p className="mt-1 text-[12px] leading-snug text-[#6B7280]">
                {slot.description}
              </p>
            )}
          </div>
          {!slot.isActive && (
            <span className="rounded bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#6B7280]">
              Inactive
            </span>
          )}
        </div>

        <div>
          <FormatBadge
            format={slot.format}
            width={slot.width}
            height={slot.height}
          />
        </div>

        {slot.empty ? (
          <div className="rounded-md border border-[#F59E0B]/40 bg-[#FFFBEB] p-3">
            <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#92400E]">
              <FiAlertTriangle className="h-4 w-4 shrink-0" />
              <span>No live ad in this slot</span>
            </div>
            <Link
              href={`/admin/ads/new?slot=${encodeURIComponent(slot.key)}`}
              className="mt-2.5 inline-block"
            >
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<FiPlus className="h-3.5 w-3.5" />}
              >
                Add ad for this slot
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {slot.liveAds.map((ad) => (
              <Link
                key={ad.id}
                href={`/admin/ads/${ad.id}/edit`}
                className="flex items-center gap-3 rounded-md border border-[#E5E7EB] bg-white p-2.5 transition-colors hover:border-[#14306E]"
              >
                {ad.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={buildCloudinaryUrl(ad.thumbnail, { width: 120 })}
                    alt={ad.title}
                    className="h-10 w-14 shrink-0 rounded border border-[#E5E7EB] object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-14 shrink-0 items-center justify-center rounded bg-[#F3F4F6] text-[10px] text-[#9CA3AF]">
                    AD
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-[#111827]">
                    {ad.title}
                  </p>
                  <p className="truncate text-[11.5px] text-[#6B7280]">
                    {ad.advertiserName} · Ends {formatKolkataDate(ad.endDate)}
                  </p>
                </div>
                {slot.liveAds.length > 1 && (
                  <span className="shrink-0 rounded bg-[#14306E]/10 px-1.5 py-0.5 text-[11px] font-semibold text-[#14306E]">
                    w:{ad.weight}
                  </span>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>

      {slot.upcomingCount > 0 && (
        <div className="mt-3 border-t border-[#E5E7EB] pt-2.5">
          <Link
            href={`/admin/ads?slot=${encodeURIComponent(slot.key)}`}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#14306E] hover:underline"
          >
            <FiClock className="h-3.5 w-3.5" />
            {slot.upcomingCount} upcoming
          </Link>
        </div>
      )}
    </div>
  );
}
