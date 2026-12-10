"use client";

import { localNews } from "@/lib/localNewsData";
import NewsCarousel from "./sectionthree/NewsCarousel";
import AdBanner from "./AdBanner";


export default function CarouselSection() {
  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8">
        <NewsCarousel title="Local News" items={localNews} />

        <AdBanner
          src="/images/temp/ad1.png"
          alt="Unihost server for video hosting advertisement"
          href="/advertisement"
          aspectClass="aspect-[864/80]"
          label=""
          className="mt-10 mx-auto max-w-[1000px]"
        />
      </div>
    </section>
  );
}