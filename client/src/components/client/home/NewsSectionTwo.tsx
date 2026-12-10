"use client";

import { trendingColumn, businessColumn } from "@/lib/homeNewsData";
import NewsRow from "./sectiontwo/NewsRow";
import AdBanner from "./AdBanner";

export default function NewsSectionTwo() {
  return (
    <section className="w-full bg-[#F3F4F6] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8">
        <NewsRow left={trendingColumn} right={businessColumn} />

        {/* Horoscope banner */}
        <AdBanner
          src="/images/temp/ad1.png"
          alt="Free horoscope advertisement"
          href="/advertisement"
          aspectClass="aspect-[904/113]"
          className="mt-8 sm:mt-10"
        />
      </div>
    </section>
  );
}