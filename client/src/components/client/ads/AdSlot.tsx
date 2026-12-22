"use client";

import Link from "next/link";
import StaticVideoAd from "@/components/client/ads/StaticVideoAd";
import {
  STATIC_VIDEO_ADS,
  type StaticVideoAdItem,
} from "@/constants/staticVideoAds";
import { buildCloudinaryUrl } from "@/lib/cloudinary";
import { usePublicAdStore } from "@/stores/client/publicAdStore";

interface AdSlotProps {
  slotKey: string;
  /** Fallback width/height used to reserve space before the API responds or if the request fails */
  fallbackWidth?: number;
  fallbackHeight?: number;
  fallbackMobileHidden?: boolean;
  eager?: boolean;
  className?: string;
  fallbackHref?: string;
  /** Optional static video playlist override for this slot (leaves normal ad logic intact when omitted/empty) */
  staticVideos?: readonly StaticVideoAdItem[];
}

export default function AdSlot({
  slotKey,
  fallbackWidth = 728,
  fallbackHeight = 90,
  fallbackMobileHidden = false,
  eager = false,
  className = "",
  fallbackHref = "/advertise",
  staticVideos,
}: AdSlotProps) {
  const slot = usePublicAdStore((state) => state.slots[slotKey]);
  const loading = usePublicAdStore((state) => state.loading);
  const failed = usePublicAdStore((state) => state.failed);

  const width = slot?.width ?? fallbackWidth;
  const height = slot?.height ?? fallbackHeight;
  const mobileHidden = slot?.mobile?.hidden ?? fallbackMobileHidden;
  const mobileWidth = slot?.mobile?.width;
  const mobileHeight = slot?.mobile?.height;

  const resolvedStaticVideos = staticVideos ?? STATIC_VIDEO_ADS[slotKey];

  if (resolvedStaticVideos && resolvedStaticVideos.length > 0) {
    return (
      <StaticVideoAd
        videos={resolvedStaticVideos}
        width={width}
        height={height}
        mobileHidden={mobileHidden}
        className={className}
      />
    );
  }

  const visibilityClass = mobileHidden ? "hidden md:block" : "block";
  const loadingAttr = eager ? "eager" : "lazy";
  const ad = !failed ? slot?.ad ?? null : null;

  if (ad) {
    const desktopSrc = buildCloudinaryUrl(ad.creative.url, {
      width: Math.min(width * 2, 1920),
    });
    const mobileCreative = ad.mobileCreative;
    const mobileSrc = mobileCreative
      ? buildCloudinaryUrl(mobileCreative.url, {
          width: Math.min((mobileWidth ?? mobileCreative.width) * 2, 1200),
        })
      : null;

    return (
      <div
        className={`${visibilityClass} w-full max-w-full overflow-hidden ${className}`}
        style={{ maxWidth: `${width}px` }}
      >
        {mobileSrc && mobileCreative && !mobileHidden ? (
          <>
            <a
              href={ad.targetUrl}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="block w-full md:hidden"
              style={{
                aspectRatio: `${mobileWidth ?? mobileCreative.width} / ${mobileHeight ?? mobileCreative.height}`,
                maxWidth: "100%",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mobileSrc}
                alt={mobileCreative.alt || ad.creative.alt}
                loading={loadingAttr}
                className="h-full w-full object-cover"
              />
            </a>
            <a
              href={ad.targetUrl}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="hidden w-full md:block"
              style={{
                aspectRatio: `${width} / ${height}`,
                maxWidth: "100%",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={desktopSrc}
                alt={ad.creative.alt}
                loading={loadingAttr}
                className="h-full w-full object-cover"
              />
            </a>
          </>
        ) : (
          <a
            href={ad.targetUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="block w-full"
            style={{
              aspectRatio: `${width} / ${height}`,
              maxWidth: "100%",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={desktopSrc}
              alt={ad.creative.alt}
              loading={loadingAttr}
              className="h-full w-full object-cover"
            />
          </a>
        )}
      </div>
    );
  }

  // Branded "Book Your Slot" placeholder with Travancore Post logo while loading, when empty, or if request fails
  const ratio = width / Math.max(height, 1);
  const isWideStrip = height <= 190 && ratio >= 3.2;
  const isTall = height > width;

  return (
    <Link
      href={fallbackHref}
      aria-label={`Book your ad slot (${width}×${height})`}
      className={`${visibilityClass} group relative block w-full max-w-full overflow-hidden border border-[#CBD5E1] bg-gradient-to-br from-[#F8FAFC] via-white to-[#EEF2F6] transition-all hover:border-[#14306E]/50 hover:shadow-md dark:border-[#1E293B] dark:from-[#0B1220] dark:via-[#0F172A] dark:to-[#13203A] ${loading ? "animate-pulse" : ""} ${className}`}
      style={{
        aspectRatio: `${width} / ${height}`,
        maxWidth: `${width}px`,
      }}
    >
      {/* Subtle brand top accent stripe */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#14306E] via-[#1E4A9E] to-[#C81E2B]"
      />

      {isWideStrip ? (
        <div className="flex h-full w-full items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3 sm:gap-5">
            <div className="shrink-0 rounded bg-white px-2 py-1 shadow-xs ring-1 ring-black/5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logo.png"
                alt="Travancore Post"
                className="h-7 w-auto object-contain sm:h-10"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-bold tracking-tight text-[#04162F] sm:text-[17px] dark:text-white">
                Book Your Slot
              </p>
              <p className="hidden text-[11px] font-medium text-[#64748B] sm:block dark:text-[#94A3B8]">
                Promote your brand on Travancore Post · {width}×{height}
              </p>
            </div>
          </div>

          <span className="shrink-0 rounded-full bg-[#C81E2B] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-white shadow-xs transition-colors group-hover:bg-[#A81823] sm:px-5 sm:py-2 sm:text-[12px]">
            Advertise Here
          </span>
        </div>
      ) : isTall ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-3 py-4 text-center">
          <div className="rounded-md bg-white px-3 py-2 shadow-xs ring-1 ring-black/5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo.png"
              alt="Travancore Post"
              className="h-auto w-[96px] max-w-full object-contain sm:w-[116px]"
            />
          </div>
          <div>
            <p className="text-[14px] font-bold leading-snug text-[#04162F] sm:text-[16px] dark:text-white">
              Book Your Slot
            </p>
            <p className="mt-1 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
              {width}×{height} Ad Space
            </p>
          </div>
          <span className="mt-1 rounded-full bg-[#C81E2B] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-white shadow-xs transition-colors group-hover:bg-[#A81823]">
            Book Now
          </span>
        </div>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-3 py-3 text-center">
          <div className="rounded-md bg-white px-2.5 py-1.5 shadow-xs ring-1 ring-black/5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo.png"
              alt="Travancore Post"
              className="h-8 w-auto object-contain sm:h-11"
            />
          </div>
          <div className="leading-tight">
            <p className="text-[13px] font-bold text-[#04162F] sm:text-[15px] dark:text-white">
              Book Your Slot
            </p>
            <p className="mt-0.5 text-[10px] font-medium text-[#64748B] sm:text-[11px] dark:text-[#94A3B8]">
              {width}×{height} Advertisement
            </p>
          </div>
          <span className="rounded-full bg-[#C81E2B] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white shadow-xs transition-colors group-hover:bg-[#A81823] sm:text-[11px]">
            Advertise Here
          </span>
        </div>
      )}
    </Link>
  );
}
