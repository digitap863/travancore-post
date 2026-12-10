"use client";

import { CategoryNews } from "@/lib/homeNewsData";
import CategoryColumn from "./CategoryColumn";
import AdBanner from "../AdBanner";

interface NewsRowProps {
  left: CategoryNews;
  right: CategoryNews;
  topAdImage?: string;    // apartment ad
  bottomAdImage?: string; // movie ad
}

export default function NewsRow({
  left,
  right,
  topAdImage = "/images/temp/ad1.png",
  bottomAdImage = "/images/temp/news2.png",
}: NewsRowProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-18">
      {/* Two category columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-x-20">
        <CategoryColumn data={left} />
        <CategoryColumn data={right} />
      </div>

      {/* Stacked ads */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 content-start">
        <AdBanner
          src={topAdImage}
          alt="Apartments for sale advertisement"
          href="/advertisement"
          aspectClass="aspect-[216/340]"
          label="BookMyAd Here"
          className="max-w-[280px] mx-auto lg:max-w-none"
        />
        <AdBanner
          src={bottomAdImage}
          alt="Movie advertisement"
          href="/advertisement"
          aspectClass="aspect-[216/170]"
          label=""
          className="max-w-[280px] mx-auto lg:max-w-none"
        />
      </div>
    </div>
  );
}