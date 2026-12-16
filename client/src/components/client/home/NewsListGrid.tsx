"use client";

import Image from "next/image";
import Link from "next/link";
import { FiShare2 } from "react-icons/fi";
import { type ListGridItem } from "@/types/home";
import AdSlot from "../ads/AdSlot";
import { AD_SLOTS } from "@/constants/adSlots";

interface NewsListGridProps {
  items: ListGridItem[];
}

export default function NewsListGrid({ items }: NewsListGridProps) {
  if (items.length === 0) return null;
  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 lg:gap-x-[24px]">
          {items.map((item) => {
            const href = `/news/${item.slug || item.id}`;
            return (
              <article
                key={item.id}
                className="flex gap-3 sm:gap-[23px] py-[15px] border-b border-[#E6E7EA] dark:border-[#1E293B]"
              >
                {/* Image: 230 x 154 on desktop */}
                <Link
                  href={href}
                  className="relative shrink-0 block w-[140px] h-[105px] sm:w-[230px] sm:h-[154px] rounded-[6px] overflow-hidden bg-neutral-200 dark:bg-[#1E293B]"
                >
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 140px, 230px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="h-full w-full bg-neutral-200 dark:bg-[#1E293B]" />
                  )}
                </Link>

                {/* Text */}
                <div className="flex flex-col flex-1 min-w-0">
                  <p className="text-[10px] sm:text-[11px] leading-[12px] font-bold uppercase text-[#444] dark:text-[#E5E7EB]">
                    {item.category}
                    {item.subCategory && (
                      <span className="font-normal text-[#888] dark:text-[#9CA3AF]">
                        {" "}
                        <span className="mx-0.5">|</span> {item.subCategory}
                      </span>
                    )}
                  </p>

                  <Link href={href} className="mt-2">
                    <h3 className="font-malayalam text-[14px] sm:text-[17px] leading-[21px] sm:leading-[23px] font-medium text-[#1A1A1A] dark:text-white line-clamp-4 hover:text-[#1E6BB8] dark:hover:text-[#60A5FA] transition-colors">
                      {item.title}
                    </h3>
                  </Link>

                  {item.description && (
                    <p className="font-malayalam hidden sm:block text-[12px] leading-[18px] text-[#777] dark:text-[#CBD5E1] mt-2 line-clamp-2">
                      {item.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between mt-auto pt-2 text-[#888] dark:text-[#9CA3AF]">
                    <span className="text-[10px] leading-[12px]">{item.time}</span>
                    <button
                      type="button"
                      aria-label="Share"
                      className="cursor-pointer hover:text-[#1E6BB8] dark:hover:text-[#60A5FA] transition-colors"
                    >
                      <FiShare2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <AdSlot
          slotKey={AD_SLOTS.SITE_03}
          fallbackWidth={1352}
          fallbackHeight={169}
          fallbackMobileHidden
          className="mt-2 mx-auto"
        />
      </div>
    </section>
  );
}