"use client";

import AdSlot from "../ads/AdSlot";
import { AD_SLOTS } from "@/constants/adSlots";

export default function AdRow() {
  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-[28px]">
        <div className="grid grid-cols-1 lg:grid-cols-[326fr_739fr] gap-4 lg:gap-[32px]">
          {/* Left ad: 326 x 272 */}
          <AdSlot
            slotKey={AD_SLOTS.HOME_06}
            fallbackWidth={326}
            fallbackHeight={272}
            className="max-w-[360px] mx-auto lg:max-w-none"
          />

          {/* Right ad: 739 x 272 */}
          <AdSlot
            slotKey={AD_SLOTS.HOME_07}
            fallbackWidth={739}
            fallbackHeight={272}
            className="lg:max-w-none"
          />
        </div>
      </div>
    </section>
  );
}
