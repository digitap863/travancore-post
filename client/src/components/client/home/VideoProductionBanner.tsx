"use client";

import Image from "next/image";
import Link from "next/link";
import { FaVideo, FaPlay } from "react-icons/fa";
import { FiArrowRight } from "react-icons/fi";

const videos = [
  { label: "Ad Films", image: "/images/temp/news1.png", href: "/video-production#ad-films" },
  { label: "Corporate Videos", image: "/images/temp/news2.png", href: "/video-production#corporate" },
  { label: "Event Coverage", image: "/images/home/breaking.png", href: "/video-production#events" },
];

export default function VideoProductionBanner() {
  return (
    <section className="w-full bg-gradient-to-r from-[#3A0509] via-[#6B0B10] to-[#B0121A] text-white">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 py-8 lg:py-0 lg:h-[200px] grid grid-cols-1 lg:grid-cols-[240px_minmax(0,680px)_280px] lg:justify-between gap-6 lg:gap-8 items-center">
        {/* 1. Title block */}
        <div className="flex items-start gap-3">
          <FaVideo className="w-[34px] h-[26px] text-[#F0605A] shrink-0 mt-1" />
          <div>
            <h2 className="text-[22px] leading-[26px] font-bold">
              Video
              <br />
              Production
            </h2>
            <p className="font-malayalam text-[11px] leading-[17px] font-medium text-white/90 mt-3 max-w-[170px]">
              പ്രൊഫഷണൽ സൃഷ്ടികൾക്കായി വീഡിയോകൾ | ഇവന്റ് കവറേജ്
            </p>
          </div>
        </div>

        {/* 2. Three video cards: 190 x 135 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-[11px]">
          {videos.map((v) => (
            <Link
              key={v.label}
              href={v.href}
              className="group relative block w-full aspect-[190/135] rounded-[8px] overflow-hidden border border-white/30 bg-neutral-800"
            >
              <Image
                src={v.image}
                alt={v.label}
                fill
                sizes="(max-width: 640px) 100vw, 190px"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 to-transparent" />

              <span className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[38px] h-[38px] rounded-full bg-black/55 border border-white/60 flex items-center justify-center">
                <FaPlay className="w-[11px] h-[11px] ml-[2px] text-white/90" />
              </span>

              <span className="absolute left-[10px] bottom-[9px] text-[12px] leading-[14px] font-semibold">
                {v.label}
              </span>
            </Link>
          ))}
        </div>

        {/* 3. Text + button */}
        <div>
          <h3 className="text-[17px] leading-[22px] font-bold">
            Professional Video
            <br />
            Production for Your Brand
          </h3>
          <Link
            href="/video-production"
            className="flex items-center justify-center gap-2 w-full h-[37px] mt-[14px] rounded-[6px] bg-[#E41E2B] hover:bg-[#c91923] transition-colors text-[12px] font-semibold shadow-md"
          >
            Get Your Video Done
            <FiArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}