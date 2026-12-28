"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FiClock, FiChevronLeft, FiChevronRight, FiPlay } from "react-icons/fi";
import { api } from "@/lib/api";
import type { LiveTvItem } from "@/services/admin/liveTv.service";
import { type NewsItem } from "@/types/home";

interface LatestNewsProps {
  items: NewsItem[];
  autoPlayMs?: number; // 0 to disable
}

export default function LatestNews({ items, autoPlayMs = 6000 }: LatestNewsProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [liveStream, setLiveStream] = useState<LiveTvItem | null>(null);
  const [showNewsOverride, setShowNewsOverride] = useState(false);
  const total = items.length;

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const loadLive = () => {
      api
        .get<{
          success?: boolean;
          data?: { live?: LiveTvItem | null; upcoming?: LiveTvItem[] };
        }>("/live-tv")
        .then(({ data }) => {
          if (cancelled) return;
          const activeLive = data?.data?.live ?? null;
          setLiveStream(activeLive);

          // If there is a scheduled stream starting soon, re-check right when it goes live.
          const nextUpcoming = data?.data?.upcoming?.[0];
          if (nextUpcoming?.scheduledAt) {
            const delay = new Date(nextUpcoming.scheduledAt).getTime() - Date.now();
            if (delay > 0 && delay < 24 * 60 * 60 * 1000) {
              timer = setTimeout(loadLive, delay + 1500);
            }
          }
        })
        .catch(() => {
          // Keep normal Latest News slider if Live TV request fails
        });
    };

    loadLive();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  const prev = useCallback(() => setIndex((i) => (i - 1 + total) % total), [total]);
  const next = useCallback(() => setIndex((i) => (i + 1) % total), [total]);

  useEffect(() => {
    if (!autoPlayMs || paused || total < 2 || (liveStream && !showNewsOverride)) {
      return;
    }
    const t = setInterval(next, autoPlayMs);
    return () => clearInterval(t);
  }, [autoPlayMs, paused, next, total, liveStream, showNewsOverride]);

  const showingLive = Boolean(liveStream && !showNewsOverride);

  if (!showingLive && total === 0) return null;
  const item = items[index];
  const href = item ? `/news/${item.slug || item.id}` : "#";

  return (
    <div>
      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 sm:mb-4">
        <div className="flex items-center gap-2 text-[#1E6BB8] dark:text-[#60A5FA]">
          <FiClock className="w-[18px] h-[18px]" />
          <h2 className="font-sans text-[17px] sm:text-[18px] font-normal">
            {showingLive ? "Live TV" : "Latest"}
          </h2>
          {showingLive && (
            <span className="inline-flex items-center gap-1.5 rounded bg-[#D9141E] px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-white">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
              Live Now
            </span>
          )}
        </div>

        {liveStream && total > 0 && (
          <button
            type="button"
            onClick={() => setShowNewsOverride((prev) => !prev)}
            className="cursor-pointer rounded-full border border-[#D1D5DB] bg-white px-3 py-1 text-[11.5px] font-semibold text-[#14306E] transition-colors hover:bg-[#F3F4F6] dark:border-[#334155] dark:bg-[#111827] dark:text-[#93C5FD] dark:hover:bg-[#1E293B]"
          >
            {showingLive ? "View Latest News" : "Watch Live"}
          </button>
        )}
      </div>

      {showingLive && liveStream ? (
        <div className="bg-[#F3F4F6] dark:bg-[#0B1220] pb-4 sm:pb-5">
          <div className="relative w-full aspect-[613/345] rounded-lg overflow-hidden bg-black">
            {liveStream.youtubeVideoId ? (
              <iframe
                src={`https://www.youtube.com/embed/${liveStream.youtubeVideoId}?autoplay=0&rel=0`}
                title={liveStream.title || "Travancore Post Live TV"}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full border-0"
              />
            ) : (
              <a
                href={liveStream.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block h-full w-full"
              >
                {liveStream.thumbnail?.url ? (
                  <Image
                    src={liveStream.thumbnail.url}
                    alt={liveStream.thumbnail.alt || liveStream.title || "Live TV"}
                    fill
                    priority
                    className="object-cover"
                  />
                ) : (
                  <div className="h-full w-full bg-[#04162F]" />
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/35 transition-colors group-hover:bg-black/45">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#D9141E] px-5 py-2.5 text-[13px] font-bold uppercase tracking-wide text-white shadow-lg">
                    <FiPlay className="h-4 w-4 fill-current" />
                    Watch Live
                  </span>
                </div>
              </a>
            )}
          </div>

          {liveStream.title && (
            <h3 className="font-malayalam font-bold text-[20px] sm:text-[26px] text-[#111] dark:text-white leading-tight mt-3 sm:mt-4">
              {liveStream.title}
            </h3>
          )}
        </div>
      ) : (
        /* Normal Latest News slider */
        <div
          className="flex items-stretch"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Prev (white strip) */}
          <button
            type="button"
            onClick={prev}
            aria-label="Previous"
            className="w-9 sm:w-[52px] shrink-0 cursor-pointer bg-white dark:bg-[#111827] flex items-center justify-center text-[#0F3D78] dark:text-[#60A5FA] hover:bg-neutral-50 dark:hover:bg-[#1E293B] transition-colors"
          >
            <FiChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.5} />
          </button>

          {/* Slide (gray, same as page background) */}
          <div className="flex-1 min-w-0 bg-[#F3F4F6] dark:bg-[#0B1220] px-3 sm:px-[18px] pb-4 sm:pb-5">
            {item && (
              <Link href={href} className="block">
                <div className="relative w-full aspect-[613/345] rounded-lg overflow-hidden bg-neutral-200 dark:bg-[#1E293B]">
                  {item.image ? (
                    <Image
                      key={item.id}
                      src={item.image}
                      alt={item.title}
                      fill
                      priority={index === 0}
                      className="object-cover"
                    />
                  ) : (
                    <div className="h-full w-full bg-neutral-200 dark:bg-[#1E293B]" />
                  )}
                  {item.category && (
                    <span className="absolute top-3 left-3 sm:top-[22px] sm:left-[22px] bg-[#D9141E] text-white text-[11px] sm:text-[12px] px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-[2px]">
                      {item.category}
                    </span>
                  )}
                </div>

                <h3 className="font-malayalam font-bold text-[20px] sm:text-[26px] text-[#111] dark:text-white leading-tight mt-3 sm:mt-4">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="font-malayalam text-[14px] sm:text-[17px] text-[#333] dark:text-[#CBD5E1] leading-[1.45] mt-1.5 sm:mt-2 line-clamp-3">
                    {item.description}
                  </p>
                )}
              </Link>
            )}
          </div>

          {/* Next (white strip) */}
          <button
            type="button"
            onClick={next}
            aria-label="Next"
            className="w-9 sm:w-[52px] shrink-0 cursor-pointer bg-white dark:bg-[#111827] flex items-center justify-center text-[#0F3D78] dark:text-[#60A5FA] hover:bg-neutral-50 dark:hover:bg-[#1E293B] transition-colors"
          >
            <FiChevronRight className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.5} />
          </button>
        </div>
      )}
    </div>
  );
}
