"use client";

import Image from "next/image";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import type { PodcastItem } from "@/types/home";

interface PodcastGridProps {
  title: string;            // e.g. "Podcasts"
  featured: PodcastItem | null;
  items: PodcastItem[];     // 4 items fill the 2x2 grid
  viewAllHref?: string;
}

function Meta({ duration, author, light = false }: { duration: string; author: string; light?: boolean }) {
  return (
    <p
      className={`flex items-center gap-2.5 text-[10px] leading-[12px] ${
        light ? "text-white/90" : "text-[#555] dark:text-[#9CA3AF]"
      }`}
    >
      <span>{duration}</span>
      <span className="w-[14px] border-t border-current opacity-70" />
      <span>{author}</span>
    </p>
  );
}

export default function PodcastGrid({ title, featured, items, viewAllHref = "#" }: PodcastGridProps) {
  if (!featured && items.length === 0) return null;
  const featuredHref = featured ? `/podcasts/${featured.slug || featured.id}` : viewAllHref;

  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8">
        {/* Heading row + divider */}
        <div className="flex items-center justify-between pb-[14px] border-b border-[#E6E7EA] dark:border-[#1E293B]">
          <h2 className="text-[24px] sm:text-[28px] leading-[34px] font-medium uppercase tracking-[0.01em] text-[#222] dark:text-white">
            {title}
          </h2>
          <Link
            href={viewAllHref}
            className="flex items-center gap-2 text-[12px] text-[#333] dark:text-[#CBD5E1] hover:text-[#1E6BB8] dark:hover:text-[#60A5FA] transition-colors"
          >
            View All
            <span className="w-[18px] h-[18px] rounded-full border border-current flex items-center justify-center">
              <FiArrowRight className="w-[11px] h-[11px]" />
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[380px_minmax(0,1fr)] gap-6 lg:gap-[24px] mt-6">
          {/* Featured card */}
          {featured && (
            <Link
              href={featuredHref}
              className="relative block w-full aspect-[380/374] lg:aspect-auto lg:h-full overflow-hidden rounded-[4px] bg-neutral-800"
            >
              {featured.image ? (
                <Image
                  src={featured.image}
                  alt={featured.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 380px"
                  className="object-cover"
                />
              ) : (
                <div className="h-full w-full bg-neutral-800" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 px-[14px] pb-[24px]">
                <h3 className="font-malayalam text-white font-medium text-[14px] leading-[20px] line-clamp-3">
                  {featured.title}
                </h3>
                <div className="mt-[14px]">
                  <Meta duration={featured.duration} author={featured.author} light />
                </div>
              </div>
            </Link>
          )}

          {/* 2 x 2 list */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 lg:gap-x-[24px] gap-y-6 content-start">
            {items.map((item) => {
              const href = `/podcasts/${item.slug || item.id}`;
              return (
                <article key={item.id} className="flex gap-[12px]">
                  <Link
                    href={href}
                    className="relative shrink-0 block w-[120px] h-[140px] sm:w-[150px] sm:h-[175px] rounded-[4px] overflow-hidden bg-neutral-300 dark:bg-[#1E293B]"
                  >
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="150px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex flex-col flex-1 min-w-0 pt-[2px]">
                    {item.name && (
                      <p className="font-malayalam text-[14px] leading-[18px] text-[#8A8A8A] dark:text-[#9CA3AF] mb-[12px]">
                        {item.name}
                      </p>
                    )}
                    <Link href={href}>
                      <h4 className="font-malayalam text-[13px] leading-[19px] text-[#555] dark:text-[#E5E7EB] line-clamp-4 hover:text-[#1E6BB8] dark:hover:text-[#60A5FA] transition-colors">
                        {item.title}
                      </h4>
                    </Link>
                    <div className="mt-auto pb-[2px]">
                      <Meta duration={item.duration} author={item.author} />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}