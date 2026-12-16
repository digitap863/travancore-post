"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import AdSlot from "@/components/client/ads/AdSlot";
import { AdsProvider } from "@/components/client/ads/AdsProvider";
import { AD_LAYOUTS, AD_SLOTS } from "@/constants/adSlots";
import { buildCloudinaryUrl } from "@/lib/cloudinary";
import { usePublicPodcastStore } from "@/stores/client/publicPodcastStore";

export function PodcastsListClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);

  const items = usePublicPodcastStore((state) => state.items);
  const total = usePublicPodcastStore((state) => state.total);
  const limit = usePublicPodcastStore((state) => state.limit);
  const loading = usePublicPodcastStore((state) => state.loading);
  const error = usePublicPodcastStore((state) => state.error);
  const fetchList = usePublicPodcastStore((state) => state.fetchList);

  useEffect(() => {
    void fetchList({ page, limit: 12 });
  }, [fetchList, page]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const updateUrl = (nextPage: number) => {
    const params = new URLSearchParams();
    if (nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    router.push(qs ? `/podcasts?${qs}` : "/podcasts");
  };

  return (
    <AdsProvider layout={AD_LAYOUTS.PODCASTS}>
      <main className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E7EA] pb-4 dark:border-[#1E293B]">
            <h1 className="text-[24px] sm:text-[28px] font-medium uppercase tracking-[0.01em] text-[#222] dark:text-white">
              Podcasts
            </h1>
          </div>

          <AdSlot
            slotKey={AD_SLOTS.PODCASTS_01}
            fallbackWidth={1000}
            fallbackHeight={93}
            eager
            className="mt-6 mx-auto"
          />

        {error ? (
          <div className="mt-6 rounded-lg border border-[#C81E2B]/30 bg-white px-5 py-8 text-center text-[14px] text-[#C81E2B] dark:bg-[#111827]">
            {error}
          </div>
        ) : loading ? (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-[175px] animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="mt-8 text-center text-[14px] text-[#6B7280] dark:text-[#9CA3AF]">
            No podcasts available yet.
          </p>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => {
                const href = `/podcasts/${item.slug}`;
                const thumb = item.thumbnailUrl
                  ? buildCloudinaryUrl(item.thumbnailUrl, { width: 480 })
                  : "";

                return (
                  <article
                    key={item.id}
                    className="flex gap-3 rounded-lg border border-[#E6E7EA] bg-white p-3 dark:border-[#1E293B] dark:bg-[#111827]"
                  >
                    <Link
                      href={href}
                      className="relative h-[140px] w-[120px] shrink-0 overflow-hidden rounded-[4px] bg-neutral-300 dark:bg-[#1E293B]"
                    >
                      {thumb ? (
                        <Image
                          src={thumb}
                          alt={item.title}
                          fill
                          sizes="120px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="h-full w-full bg-neutral-300 dark:bg-[#1E293B]" />
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      {item.guestName && (
                        <p className="font-malayalam mb-1.5 truncate text-[13px] text-[#8A8A8A] dark:text-[#9CA3AF]">
                          {item.guestName}
                        </p>
                      )}
                      <Link href={href}>
                        <h2 className="font-malayalam line-clamp-4 text-[14px] leading-[20px] font-medium text-[#222] hover:text-[#1E6BB8] dark:text-[#E5E7EB] dark:hover:text-[#60A5FA]">
                          {item.title}
                        </h2>
                      </Link>
                      <p className="mt-auto flex items-center gap-2 pt-2 text-[11px] text-[#555] dark:text-[#9CA3AF]">
                        {item.durationMinutes && (
                          <>
                            <span>{item.durationMinutes} Minutes</span>
                            <span className="w-3 border-t border-current opacity-70" />
                          </>
                        )}
                        <span>{item.podcasterName}</span>
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-between text-[13px] text-[#4B5563] dark:text-[#CBD5E1]">
                <span>
                  Page {page} of {totalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => updateUrl(page - 1)}
                    className="cursor-pointer rounded border border-[#D1D5DB] bg-white px-3 py-1.5 disabled:opacity-40 dark:border-[#334155] dark:bg-[#111827]"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => updateUrl(page + 1)}
                    className="cursor-pointer rounded border border-[#D1D5DB] bg-white px-3 py-1.5 disabled:opacity-40 dark:border-[#334155] dark:bg-[#111827]"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </main>
    </AdsProvider>
  );
}
