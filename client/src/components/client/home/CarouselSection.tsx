"use client";

import type { LocalNewsItem } from "@/types/home";
import NewsCarousel from "./sectionthree/NewsCarousel";
import AdSlot from "../ads/AdSlot";
import { AD_SLOTS } from "@/constants/adSlots";

interface CarouselSectionProps {
  title?: string;
  items: LocalNewsItem[];
}

export default function CarouselSection({
  title = "Local News",
  items,
}: CarouselSectionProps) {
  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8">
        <NewsCarousel title={title} items={items} />

        <AdSlot
          slotKey={AD_SLOTS.HOME_05}
          fallbackWidth={1000}
          fallbackHeight={93}
          className="mt-10 mx-auto"
        />
      </div>
    </section>
  );
}