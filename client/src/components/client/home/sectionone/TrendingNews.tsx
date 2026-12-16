"use client";

import Image from "next/image";
import Link from "next/link";
import { FiTrendingUp, FiArrowRight } from "react-icons/fi";
import { type NewsItem } from "@/types/home";

interface TrendingNewsProps {
  items: NewsItem[];
  banner?: string; // top banner image
  viewAllHref?: string;
}

export default function TrendingNews({
  items,
  banner = "/images/home/breaking.png",
  viewAllHref = "/news",
}: TrendingNewsProps) {
  return (
    <div className="flex h-full flex-col">
      {/* Heading */}
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div className="flex items-center gap-2 text-[#1E6BB8] dark:text-[#60A5FA]">
          <FiTrendingUp className="w-[18px] h-[18px]" />
          <h2 className="font-sans text-[17px] sm:text-[18px] font-normal">Trending</h2>
        </div>
        <Link
          href={viewAllHref}
          className="flex items-center gap-1 text-[#0F3D78] dark:text-[#93C5FD] text-[12px] font-bold hover:underline"
        >
          View all <FiArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* TODO: needs server endpoint for Breaking News banner */}
      {/* Top banner image only */}
      <div className="relative w-full aspect-[246/177] overflow-hidden">
        <Image src={banner} alt="Breaking News" fill className="object-cover" />
      </div>

      {/* List */}
      <ul className="mt-4 flex flex-col gap-4 px-0 sm:px-[6px]">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={`/news/${item.slug || item.id}`}
              className="flex items-start gap-3 group"
            >
              <div className="relative w-[76px] h-[76px] sm:w-[92px] sm:h-[92px] shrink-0 rounded-[4px] overflow-hidden bg-neutral-200 dark:bg-[#1E293B]">
                {item.image ? (
                  <Image src={item.image} alt={item.title} fill className="object-cover" />
                ) : (
                  <div className="h-full w-full bg-neutral-200 dark:bg-[#1E293B]" />
                )}
              </div>
              <h4 className="font-malayalam font-medium text-[13.5px] leading-[1.45] text-[#111] dark:text-[#E5E7EB] line-clamp-3 underline underline-offset-2 group-hover:text-[#1E6BB8] dark:group-hover:text-[#60A5FA] transition-colors">
                {item.title}
              </h4>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}