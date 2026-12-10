"use client";

import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { FiShare2 } from "react-icons/fi";

import "swiper/css";
import { LocalNewsItem } from "@/lib/localNewsData";

interface NewsCarouselProps {
  items: LocalNewsItem[];
  title: string;
}

export default function NewsCarousel({ items, title }: NewsCarouselProps) {
  if (items.length === 0) return null;
  return (
    <div className="news-carousel">
      {/* Heading + thin divider */}
      <h2 className="text-[18px] leading-[24px] font-medium text-[#1F1F1F] dark:text-white pt-2 pb-[15px] border-b border-[#E6E7EA] dark:border-[#1E293B]">
        {title}
      </h2>

      <Swiper
        spaceBetween={26}
        slidesPerView={1.25}
        breakpoints={{
          520: { slidesPerView: 2.2, spaceBetween: 20 },
          768: { slidesPerView: 3.2, spaceBetween: 22 },
          1024: { slidesPerView: 4.3, spaceBetween: 26 },
        }}
        className="!pt-5 !pb-1"
      >
        {items.map((item) => (
          <SwiperSlide key={item.id} className="!h-auto">
            <article className="h-full flex flex-col bg-white dark:bg-[#111827] rounded-lg overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.08)] dark:shadow-none dark:border dark:border-[#1E293B]">
              {/* Image: 221 x 147 */}
              <Link
                href={`/news/${item.slug || item.id}`}
                className="block relative w-full aspect-[221/147] bg-neutral-200 dark:bg-[#1E293B] shrink-0"
              >
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 520px) 80vw, (max-width: 1024px) 33vw, 222px"
                    className="object-cover"
                  />
                ) : (
                  <div className="h-full w-full bg-neutral-200 dark:bg-[#1E293B]" />
                )}
              </Link>

              {/* Text block: fixed 167px so every card is the same height */}
              <div className="flex flex-col h-[167px] px-3.5 pt-[11px] pb-[14px]">
                <p className="text-[11px] leading-[12px] font-bold uppercase text-[#6B6B6B] dark:text-[#9CA3AF]">
                  {item.category}
                </p>

                <Link href={`/news/${item.slug || item.id}`} className="mt-[10px]">
                  <h3 className="font-malayalam text-[13px] leading-[18px] font-medium text-[#222] dark:text-[#F3F4F6] line-clamp-5 hover:text-[#1E6BB8] dark:hover:text-[#60A5FA] transition-colors">
                    {item.title}
                  </h3>
                </Link>

                <div className="flex items-center justify-between mt-auto text-[#888] dark:text-[#9CA3AF]">
                  <span className="text-[10px] leading-[12px]">{item.time}</span>
                  <button
                    type="button"
                    aria-label="Share"
                    className="-mr-[3px] cursor-pointer hover:text-[#1E6BB8] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    <FiShare2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </article>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}