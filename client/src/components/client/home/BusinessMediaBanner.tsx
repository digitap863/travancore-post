"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { FaIndustry, FaUsers, FaQuoteLeft } from "react-icons/fa";
import { TbChartLine } from "react-icons/tb";
import { FiArrowRight, FiX } from "react-icons/fi";

const VIDEO_SRC = ""; // set an mp4 URL here to enable the play modal

export default function BusinessMediaBanner() {
  const [open, setOpen] = useState(false);

  return (
    <section className="relative w-full overflow-hidden bg-[#10131A] text-white">
      {/* Background photo + dark overlay */}
      <Image
        src="/images/admin/login.png"
        alt=""
        fill
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#10131A]/95 via-[#10131A]/85 to-[#10131A]/75" />

      <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 py-8 lg:py-0 lg:h-[260px] flex flex-col sm:grid sm:grid-cols-2 lg:flex lg:flex-row lg:items-center lg:justify-between gap-8">
        {/* 1. Title, subtitle, button */}
        <div>
          <h2 className="text-[28px] lg:text-[30px] leading-[34px] font-bold">
            Business <span className="text-[#F5B82E]">Media</span>
          </h2>
          <p className="font-malayalam text-[13px] leading-[21px] text-white/90 mt-3 max-w-[260px]">
            പരസ്യങ്ങൾ | ബ്രാൻഡിംഗ് | ബിസിനസ് പ്രൊമോഷൻ
          </p>
          <Link
            href="/advertise"
            className="inline-flex items-center gap-2 bg-[#E41E2B] hover:bg-[#c91923] transition-colors text-white text-[12.5px] font-semibold rounded-md px-4 h-[38px] mt-5 shadow-md"
          >
            Promote Your Business
            <FiArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 2. Video card */}
        <div className="relative w-full max-w-[300px] lg:w-[250px] lg:max-w-none shrink-0 mx-auto lg:mx-0 aspect-[250/240] lg:aspect-auto lg:h-[240px] lg:self-end rounded-t-[14px] rounded-b-[14px] lg:rounded-b-none overflow-hidden bg-neutral-700">
          <Image
            src="/images/temp/news1.png"
            alt="Business Media video"
            fill
            sizes="(max-width: 1024px) 300px, 250px"
            className="object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#10131A] via-[#10131A]/50 to-transparent hidden lg:block" />
          <button
            type="button"
            aria-label="Play video"
            onClick={() => VIDEO_SRC && setOpen(true)}
            className="absolute top-[48%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[48px] h-[48px] rounded-full border-2 border-white bg-black/45 hover:bg-black/70 transition-colors cursor-pointer flex items-center justify-center"
          >
            <span className="ml-[3px] border-y-[7px] border-y-transparent border-l-[12px] border-l-white" />
          </button>
        </div>

        {/* 3. Quote */}
        <div>
          <FaQuoteLeft className="w-[22px] h-[22px] text-[#F5B82E]" />
          <p className="font-malayalam text-[13.5px] leading-[22px] font-semibold text-white mt-3 max-w-[290px]">
            ട്രാവൻകൂർ പോസ്റ്റിലൂടെ നിങ്ങളുടെ ബിസിനസ്സ് ലക്ഷക്കണക്കിന് വായനക്കാരിലേക്ക് എത്തിക്കൂ.
          </p>
          <p className="text-[11px] leading-[14px] text-white/70 mt-4">
            Advertise with Travancore Post
          </p>
        </div>

        {/* 4. Links */}
        <ul className="font-malayalam flex flex-col gap-[16px] text-[13px] font-medium lg:pr-4">
          <li>
            <Link href="/advertise" className="flex items-center gap-3 hover:text-[#F5B82E] transition-colors">
              <span className="w-[18px] flex justify-center shrink-0">
                <FaIndustry className="w-[15px] h-[15px] text-[#E8483A]" />
              </span>
              ബ്രാൻഡ് പ്രൊമോഷൻ
            </Link>
          </li>
          <li>
            <Link href="/advertise" className="flex items-center gap-3 hover:text-[#F5B82E] transition-colors">
              <span className="w-[18px] flex justify-center shrink-0">
                <TbChartLine className="w-[16px] h-[16px] text-white" />
              </span>
              ലക്ഷ്യമിട്ട പ്രേക്ഷകർ
            </Link>
          </li>
          <li>
            <Link href="/advertise" className="flex items-center gap-3 hover:text-[#F5B82E] transition-colors">
              <span className="w-[18px] flex justify-center shrink-0">
                <FaUsers className="w-[17px] h-[17px] text-[#8FB8F0]" />
              </span>
              ഡിജിറ്റൽ &amp; വീഡിയോ പരസ്യങ്ങൾ
            </Link>
          </li>
        </ul>
      </div>

      {/* Video modal */}
      {open && VIDEO_SRC && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <button
            type="button"
            aria-label="Close"
            className="absolute top-4 right-4 text-white"
            onClick={() => setOpen(false)}
          >
            <FiX className="w-7 h-7" />
          </button>
          <video
            src={VIDEO_SRC}
            controls
            autoPlay
            className="max-w-full max-h-[85vh] rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
}