import { latestNews, trendingNews } from "@/lib/newsData";
import LatestNews from "./sectionone/LatestNews";
import AdBanner from "./AdBanner";
import TrendingNews from "./sectionone/TrendingNews";


export default function NewsSectionOne() {
  return (
    <section className="w-full bg-[#F3F4F6] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-4 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 lg:gap-[32px]">
          {/* Left: Latest + banner ad */}
          <div className="min-w-0">
            <LatestNews items={latestNews} />
            <AdBanner
              src="/images/temp/ad1.png"
              alt="River Side Resort advertisement"
              href="/advertisement"
              aspectClass="aspect-[750/138]"
              className="mt-4"
            />
          </div>

          {/* Right: Trending */}
          <TrendingNews items={trendingNews} />
        </div>
      </div>
    </section>
  );
}