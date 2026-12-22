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

  // House placeholder ("BookMyAd Here" style box) while loading, when empty, or if request fails
  return (
    <div
      className={`${visibilityClass} relative w-full max-w-full overflow-hidden border border-[#D5D7DB] bg-[#E5E7EB] dark:border-[#1E293B] dark:bg-[#111827] ${loading ? "animate-pulse" : ""} ${className}`}
      style={{
        aspectRatio: `${width} / ${height}`,
        maxWidth: `${width}px`,
      }}
    >
      <div className="flex h-full w-full items-center justify-center px-3 text-center">
        <span className="text-[11px] sm:text-[12px] font-medium text-[#6B7280] dark:text-[#9CA3AF]">
          {width}×{height} Advertisement
        </span>
      </div>
      <Link
        href={fallbackHref}
        className="absolute bottom-2 right-3 z-10 text-[11px] sm:text-[12px] font-medium text-[#14306E] underline underline-offset-2 hover:opacity-80 dark:text-[#93C5FD]"
      >
        BookMyAd Here
      </Link>
    </div>
  );
}
