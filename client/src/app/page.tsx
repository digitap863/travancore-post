import Footer from "@/components/client/Footer";
import AdRow from "@/components/client/home/AdRow";
import BusinessMediaBanner from "@/components/client/home/BusinessMediaBanner";
import CarouselSection from "@/components/client/home/CarouselSection";
import NewsImageGrid from "@/components/client/home/NewsImageGrid";
import NewsListGrid from "@/components/client/home/NewsListGrid";
import NewsSectionOne from "@/components/client/home/NewsSectionOne";
import NewsSectionTwo from "@/components/client/home/NewsSectionTwo";
import PodcastGrid from "@/components/client/home/PodcastGrid";
import NewsCarousel from "@/components/client/home/sectionthree/NewsCarousel";
import VideoProductionBanner from "@/components/client/home/VideoProductionBanner";
import Navbar from "@/components/client/Navbar";
import { businessItems } from "@/lib/imageGridData";
import { listGridItems } from "@/lib/listGridData";
import { localNews } from "@/lib/localNewsData";
import { podcastFeatured, podcastList } from "@/lib/podcastData";
import Image from "next/image";

export default function Home() {
  return (
    <>
      <Navbar />
      <NewsSectionOne />
      <NewsSectionTwo />
      <CarouselSection />
      <BusinessMediaBanner />
      <NewsImageGrid title="Business News" items={businessItems} />
      <NewsListGrid items={listGridItems} />
      <PodcastGrid title="Podcasts" featured={podcastFeatured} items={podcastList} viewAllHref="/podcasts" />
      <AdRow />
      <VideoProductionBanner />
      <Footer />
    </>
  );
}
