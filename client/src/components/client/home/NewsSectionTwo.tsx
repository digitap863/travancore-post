"use client";

import type { CategoryNews } from "@/lib/homeNewsData";
import NewsRow from "./sectiontwo/NewsRow";
import AdSlot from "../ads/AdSlot";

interface NewsSectionTwoProps {
  left: CategoryNews | null;
  right: CategoryNews | null;
}

export default function NewsSectionTwo({ left, right }: NewsSectionTwoProps) {
  if (!left && !right) return null;

  return (
    <section className="w-full bg-[#F3F4F6] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8">
        <NewsRow left={left} right={right} />

        {/* Mid wide banner */}
        <AdSlot
          slotKey="home-mid-wide"
          fallbackWidth={1352}
          fallbackHeight={169}
          fallbackMobileHidden
          className="mt-8 sm:mt-10 mx-auto"
        />
      </div>
    </section>
  );
}