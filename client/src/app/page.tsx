import { Suspense } from "react";
import { AdsProvider } from "@/components/client/ads/AdsProvider";
import { AD_LAYOUTS } from "@/constants/adSlots";
import Footer from "@/components/client/Footer";
import AdRow from "@/components/client/home/AdRow";
import BusinessMediaBanner from "@/components/client/home/BusinessMediaBanner";
import CarouselSection from "@/components/client/home/CarouselSection";
import { HomeSkeleton } from "@/components/client/home/HomeSkeleton";
import NewsImageGrid from "@/components/client/home/NewsImageGrid";
import NewsListGrid from "@/components/client/home/NewsListGrid";
import NewsSectionOne from "@/components/client/home/NewsSectionOne";
import NewsSectionTwo from "@/components/client/home/NewsSectionTwo";
import PodcastGrid from "@/components/client/home/PodcastGrid";
import VideoProductionBanner from "@/components/client/home/VideoProductionBanner";
import Navbar from "@/components/client/Navbar";
import { loadHomeFeed } from "@/lib/homeArticles";

async function HomeFeed() {
  const feed = await loadHomeFeed();

  return (
    <>
      <NewsSectionOne
        latestItems={feed.latest}
        trendingItems={feed.trending}
      />
      <NewsSectionTwo left={feed.topLeft} right={feed.topRight} />
      <CarouselSection title={feed.carouselTitle} items={feed.localCarousel} />
      <div translate="no" className="notranslate">
        <BusinessMediaBanner />
      </div>
      <NewsImageGrid title={feed.gridTitle} items={feed.businessGrid} />
      <NewsListGrid items={feed.mixedList} />
      <PodcastGrid
        title="Podcasts"
        featured={feed.podcastFeatured}
        items={feed.podcastItems}
        viewAllHref="/podcasts"
      />
      <div translate="no" className="notranslate">
        <AdRow />
        <VideoProductionBanner />
      </div>
    </>
  );
}

export default function Home() {
  return (
    <AdsProvider layout={AD_LAYOUTS.HOME}>
      <Suspense fallback={<HomeSkeleton />}>
        <HomeFeed />
      </Suspense>
    </AdsProvider>
  );
}
