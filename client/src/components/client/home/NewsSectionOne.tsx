import { type NewsItem } from "@/types/home";
import LatestNews from "./sectionone/LatestNews";
import AdSlot from "../ads/AdSlot";
import { AD_SLOTS } from "@/constants/adSlots";
import TrendingNews from "./sectionone/TrendingNews";

interface NewsSectionOneProps {
  latestItems: NewsItem[];
  trendingItems: NewsItem[];
}

export default function NewsSectionOne({
  latestItems,
  trendingItems,
}: NewsSectionOneProps) {
  return (
    <section className="w-full bg-[#F3F4F6] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-4 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 lg:gap-[32px]">
          {/* Left: Latest + banner ad */}
          <div className="min-w-0">
            <LatestNews items={latestItems} />
            <AdSlot
              slotKey={AD_SLOTS.HOME_01}
              fallbackWidth={1000}
              fallbackHeight={184}
              fallbackMobileHidden
              eager
              className="mt-4 mx-auto"
            />
          </div>

          {/* Right: Trending */}
          <TrendingNews items={trendingItems} />
        </div>
      </div>
    </section>
  );
}