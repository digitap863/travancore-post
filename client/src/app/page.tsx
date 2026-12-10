import BusinessMediaBanner from "@/components/client/home/BusinessMediaBanner";
import CarouselSection from "@/components/client/home/CarouselSection";
import NewsImageGrid from "@/components/client/home/NewsImageGrid";
import NewsListGrid from "@/components/client/home/NewsListGrid";
import NewsSectionOne from "@/components/client/home/NewsSectionOne";
import NewsSectionTwo from "@/components/client/home/NewsSectionTwo";
import NewsCarousel from "@/components/client/home/sectionthree/NewsCarousel";
import Navbar from "@/components/client/Navbar";
import { businessItems } from "@/lib/imageGridData";
import { listGridItems } from "@/lib/listGridData";
import { localNews } from "@/lib/localNewsData";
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
    </>
  );
}
