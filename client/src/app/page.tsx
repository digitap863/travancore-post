import { Suspense } from "react";
import { AdsProvider } from "@/components/client/ads/AdsProvider";
import BusinessMediaBanner from "@/components/client/home/BusinessMediaBanner";
import CarouselSection from "@/components/client/home/CarouselSection";
import { HomeSkeleton } from "@/components/client/home/HomeSkeleton";
import NewsImageGrid from "@/components/client/home/NewsImageGrid";
import NewsListGrid from "@/components/client/home/NewsListGrid";
import NewsSectionOne from "@/components/client/home/NewsSectionOne";
import NewsSectionTwo from "@/components/client/home/NewsSectionTwo";
import Navbar from "@/components/client/Navbar";
import { loadHomeFeed } from "@/lib/homeArticles";

async function HomeFeed() {
  const feed = await loadHomeFeed("ml");

  return (
    <>
      <NewsSectionOne latestItems={feed.latest} />
      <NewsSectionTwo left={feed.topLeft} right={feed.topRight} />
      <CarouselSection title="Local News" items={feed.localCarousel} />
      <BusinessMediaBanner />
      <NewsImageGrid title="Business News" items={feed.businessGrid} />
      <NewsListGrid items={feed.mixedList} />
    </>
  );
}

export default function Home() {
  return (
    <AdsProvider layout="home" lang="ml">
      <Navbar />
      <Suspense fallback={<HomeSkeleton />}>
        <HomeFeed />
      </Suspense>
    </AdsProvider>
  );
}
