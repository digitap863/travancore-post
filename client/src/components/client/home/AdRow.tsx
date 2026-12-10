"use client";

import AdBanner from "./AdBanner";

export default function AdRow() {
  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-[28px]">
        <div className="grid grid-cols-1 lg:grid-cols-[326fr_739fr] gap-4 lg:gap-[32px]">
          {/* Left ad: 326 x 272 */}
          <AdBanner
            src="/images/temp/news2.png"
            alt="Flowers Top Singer advertisement"
            href="/advertisement"
            aspectClass="aspect-[326/272]"
            label=""
            className="max-w-[360px] mx-auto lg:max-w-none"
          />

          {/* Right ad: 739 x 272, stretches to match the left ad's height on desktop */}
          <AdBanner
            src="/images/temp/ad1.png"
            alt="Creative agency advertisement"
            href="/advertisement"
            aspectClass="aspect-[739/272] lg:aspect-auto"
          />
        </div>
      </div>
    </section>
  );
}