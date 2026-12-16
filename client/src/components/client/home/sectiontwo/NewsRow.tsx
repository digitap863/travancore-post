"use client";

import { type CategoryNews } from "@/types/home";
import CategoryColumn from "./CategoryColumn";
import AdSlot from "../../ads/AdSlot";
import { AD_SLOTS } from "@/constants/adSlots";

interface NewsRowProps {
  left: CategoryNews | null;
  right: CategoryNews | null;
}

export default function NewsRow({ left, right }: NewsRowProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-8 lg:gap-18">
      {/* Two category columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-x-20">
        {left ? <CategoryColumn data={left} /> : <div />}
        {right ? <CategoryColumn data={right} /> : <div />}
      </div>

      {/* Stacked ads */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 content-start">
        <AdSlot
          slotKey={AD_SLOTS.HOME_02}
          fallbackWidth={280}
          fallbackHeight={440}
          className="mx-auto lg:max-w-none"
        />
        <AdSlot
          slotKey={AD_SLOTS.HOME_03}
          fallbackWidth={280}
          fallbackHeight={220}
          className="mx-auto lg:max-w-none"
        />
      </div>
    </div>
  );
}