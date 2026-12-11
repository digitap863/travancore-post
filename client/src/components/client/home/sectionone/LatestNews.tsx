"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FiClock, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { type NewsItem } from "@/types/home";

interface LatestNewsProps {
  items: NewsItem[];
  autoPlayMs?: number; // 0 to disable
}

export default function LatestNews({ items, autoPlayMs = 6000 }: LatestNewsProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = items.length;

  const prev = useCallback(() => setIndex((i) => (i - 1 + total) % total), [total]);
  const next = useCallback(() => setIndex((i) => (i + 1) % total), [total]);

  useEffect(() => {
    if (!autoPlayMs || paused || total < 2) return;
    const t = setInterval(next, autoPlayMs);
    return () => clearInterval(t);
  }, [autoPlayMs, paused, next, total]);

  if (total === 0) return null;
  const item = items[index];
  const href = `/news/${item.slug || item.id}`;

  return (
    <div>
      {/* Heading */}
      <div className="flex items-center gap-2 text-[#1E6BB8] dark:text-[#60A5FA] mb-3 sm:mb-4">
        <FiClock className="w-[18px] h-[18px]" />
        <h2 className="font-sans text-[17px] sm:text-[18px] font-normal">Latest</h2>
      </div>

      {/* Row: white arrow strip | gray content | white arrow strip */}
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
    </div>
  );
}