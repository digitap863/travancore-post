"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FiChevronLeft, FiChevronRight, FiTv } from "react-icons/fi";
import AdSlot from "@/components/client/ads/AdSlot";
import { AdsProvider } from "@/components/client/ads/AdsProvider";
import { AD_LAYOUTS, AD_SLOTS } from "@/constants/adSlots";
import { api } from "@/lib/api";
import type { LiveTvItem } from "@/services/admin/liveTv.service";
import { usePublicEventStore } from "@/stores/client/publicEventStore";

function formatUpcomingIST(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

const EVENTS_PAGE_SIZE = 9;
const BASE_PATH = "/events";

function pageHref(basePath: string, page: number) {
  return page === 1 ? basePath : `${basePath}?page=${page}`;
}

// 1 2 3 … 9   |   1 … 4 5 6 … 9
function getPages(current: number, total: number): (number | "…")[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, "…", total];
  if (current >= total - 2) return [1, "…", total - 2, total - 1, total];
  return [1, "…", current - 1, current, current + 1, "…", total];
}

export default function EventsPage() {
  const searchParams = useSearchParams();
  const currentPage = Math.max(1, Number(searchParams.get("page")) || 1);

  const { items, totalPages, loading, error, fetchList } = usePublicEventStore();
  const [upcomingLives, setUpcomingLives] = useState<LiveTvItem[]>([]);

  useEffect(() => {
    void fetchList({ page: currentPage, limit: EVENTS_PAGE_SIZE });
  }, [currentPage, fetchList]);

  useEffect(() => {
    let cancelled = false;
    api
      .get<{ success?: boolean; data?: { upcoming?: LiveTvItem[] } }>("/live-tv")
      .then(({ data }) => {
        if (!cancelled && Array.isArray(data?.data?.upcoming)) {
          setUpcomingLives(data.data.upcoming);
        }
      })
      .catch(() => {
        // Ignore if live-tv endpoint fails
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AdsProvider layout={AD_LAYOUTS.EVENTS}>
      <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 pt-6 sm:pt-[22px] pb-12 sm:pb-[40px]">
          <h1 className="text-[24px] sm:text-[28px] leading-[34px] font-bold uppercase text-[#161A45] dark:text-white">
            Events
          </h1>

          <AdSlot
            slotKey={AD_SLOTS.EVENTS_01}
            fallbackWidth={1000}
            fallbackHeight={93}
            eager
            className="mt-6 mx-auto"
          />

          {upcomingLives.length > 0 && (
            <div className="mt-8 sm:px-[13px]">
              <div className="flex items-center gap-2 text-[#C81E2B]">
                <FiTv className="h-4 w-4" />
                <h2 className="text-[16px] font-bold uppercase tracking-wide">
                  Upcoming Live
                </h2>
              </div>
              <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-3 sm:gap-x-[13px] gap-y-6">
                {upcomingLives.map((stream) => (
                  <li key={stream.id}>
                    <a
                      href={stream.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block"
                    >
                      <div className="relative w-full aspect-[273/142] rounded-t-[6px] overflow-hidden bg-neutral-300 dark:bg-[#1E293B]">
                        {stream.thumbnail?.url ? (
                          <Image
                            src={stream.thumbnail.url}
                            alt={stream.thumbnail.alt || stream.title || "Upcoming Live"}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 440px"
                            className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-[#04162F] text-white/70">
                            <FiTv className="h-8 w-8" />
                          </div>
                        )}
                        <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded bg-[#C81E2B] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow">
                          Upcoming Live
                        </span>
                      </div>
                      <p className="font-malayalam mt-[10px] text-center text-[11px] sm:text-[12px] leading-[16px] font-bold text-[#222] dark:text-[#E5E7EB] group-hover:text-[#1E6BB8] dark:group-hover:text-[#60A5FA] transition-colors">
                        {stream.title || "Live Broadcast"}
                        {stream.scheduledAt
                          ? ` | ${formatUpcomingIST(stream.scheduledAt)} IST`
                          : ""}
                      </p>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

        {loading ? (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-3 sm:gap-x-[13px] gap-y-8 sm:gap-y-[44px] mt-8 sm:mt-[44px] sm:px-[13px]">
            {Array.from({ length: 6 }).map((_, idx) => (
              <li key={idx}>
                <div className="w-full aspect-[273/142] rounded-t-[6px] animate-pulse bg-[#E5E7EB] dark:bg-[#1E293B]" />
                <div className="mt-[10px] mx-auto h-3.5 w-3/4 rounded animate-pulse bg-[#E5E7EB] dark:bg-[#1E293B]" />
              </li>
            ))}
          </ul>
        ) : error ? (
          <div className="mt-8 rounded-md bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1E293B] p-6 text-center text-[13px] text-[#B42318] dark:text-[#FCA5A5]">
            {error}
          </div>
        ) : items.length === 0 ? (
          <div className="mt-8 rounded-md bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1E293B] p-8 text-center text-[14px] text-[#555] dark:text-[#9CA3AF]">
            No events available right now.
          </div>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-3 sm:gap-x-[13px] gap-y-8 sm:gap-y-[44px] mt-8 sm:mt-[44px] sm:px-[13px]">
            {items.map((event) => {
              const imageSrc = event.coverImage?.url ?? "";
              const imageAlt = event.coverImage?.alt || event.title;
              const label = event.dateLabel
                ? `${event.title} | ${event.dateLabel}`
                : event.title;
              const href = event.linkUrl || `/events/${event.slug || event.id}`;
              const isExternal = Boolean(event.linkUrl);

              const cardContent = (
                <>
                  <div className="relative w-full aspect-[273/142] rounded-t-[6px] overflow-hidden bg-neutral-300 dark:bg-[#1E293B]">
                    {imageSrc && (
                      <Image
                        src={imageSrc}
                        alt={imageAlt}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 440px"
                        className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    )}
                  </div>
                  <p className="font-malayalam mt-[10px] text-center text-[11px] sm:text-[12px] leading-[16px] font-bold text-[#222] dark:text-[#E5E7EB] group-hover:text-[#1E6BB8] dark:group-hover:text-[#60A5FA] transition-colors">
                    {label}
                  </p>
                </>
              );

              return (
                <li key={event.id}>
                  {isExternal ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block"
                    >
                      {cardContent}
                    </a>
                  ) : (
                    <Link href={href} className="group block">
                      {cardContent}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <nav aria-label="Pagination" className="flex items-center justify-center gap-2 mt-10 sm:mt-[48px]">
            {currentPage > 1 && (
              <Link
                href={pageHref(BASE_PATH, currentPage - 1)}
                aria-label="Previous page"
                className="w-[30px] h-[30px] flex items-center justify-center text-[#333] dark:text-[#CBD5E1] hover:text-[#0BB4F0] transition-colors"
              >
                <FiChevronLeft className="w-4 h-4" />
              </Link>
            )}

            <div className="flex items-center gap-1 rounded-full border border-[#E1E4E8] dark:border-[#1E293B] px-1 py-1">
              {getPages(currentPage, totalPages).map((p, i) =>
                p === "…" ? (
                  <span key={`dots-${i}`} className="w-[30px] text-center text-[11px] tracking-widest text-[#444] dark:text-[#9CA3AF]">
                    •••
                  </span>
                ) : (
                  <Link
                    key={p}
                    href={pageHref(BASE_PATH, p)}
                    aria-current={p === currentPage ? "page" : undefined}
                    className={`w-[30px] h-[30px] rounded-full flex items-center justify-center text-[12px] transition-colors ${
                      p === currentPage
                        ? "bg-[#0BB4F0] text-white"
                        : "text-[#333] dark:text-[#CBD5E1] hover:bg-[#E9ECF0] dark:hover:bg-[#1E293B]"
                    }`}
                  >
                    {p}
                  </Link>
                )
              )}
            </div>

            {currentPage < totalPages && (
              <Link
                href={pageHref(BASE_PATH, currentPage + 1)}
                aria-label="Next page"
                className="w-[30px] h-[30px] flex items-center justify-center text-[#333] dark:text-[#CBD5E1] hover:text-[#0BB4F0] transition-colors"
              >
                <FiChevronRight className="w-4 h-4" />
              </Link>
            )}
          </nav>
        )}

        {/* Tagline + button */}
        <div className="flex flex-col items-center text-center mt-12 sm:mt-[72px]">
          <h2 className="max-w-[600px] text-[20px] sm:text-[24px] leading-[32px] font-semibold text-[#111] dark:text-white">
            Planning An Event?
            <br />
            Let Travancore Post Bring It To Life.
          </h2>
          <Link
            href="/contactus"
            className="mt-6 sm:mt-[34px] inline-flex items-center justify-center h-[34px] px-[30px] rounded-[2px] bg-[#E41E2B] hover:bg-[#c91923] transition-colors text-white text-[11px] font-medium uppercase"
          >
            Contact us
          </Link>
        </div>
      </div>
    </section>
    </AdsProvider>
  );
}
