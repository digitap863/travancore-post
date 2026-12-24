"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { FaFacebookF, FaInstagram, FaYoutube, FaWhatsapp } from "react-icons/fa";
import {
  getActiveLanguage,
  switchGoogleTranslateLanguage,
} from "@/components/client/GoogleTranslate";
import { SubscribeButton } from "@/components/client/SubscribeModal";

const mainLinks = [
  { label: "E-Paper", href: "/epaper" },
  { label: "Latest News", href: "/category/latest-news" },
  { label: "Subscription", href: "/subscription" },
  { label: "Sports", href: "/category/sports" },
];

const subLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Use", href: "/terms" },
  { label: "Subscription", href: "/subscription" },
  { label: "Ad Tariff", href: "/ad-tariff" },
  { label: "Classifieds", href: "/classifieds" },
  { label: "Archives", href: "/archives" },
  { label: "BookMyAd", href: "/advertise" },
  { label: "About Us", href: "/aboutus" },
  { label: "Contact Us", href: "/contactus" },
  { label: "Complaints", href: "/complaints" },
];

const socials = [
  { label: "Facebook", href: "#", Icon: FaFacebookF },
  { label: "Instagram", href: "#", Icon: FaInstagram },
  { label: "YouTube", href: "#", Icon: FaYoutube },
  {
    label: "WhatsApp",
    href:
      process.env.NEXT_PUBLIC_WHATSAPP_GROUP_URL ||
      "https://chat.whatsapp.com/LmY4b6ywrSFGIcRIOvQ3A9",
    Icon: FaWhatsapp,
  },
];

export default function Footer() {
  const lang = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("tp-lang-change", onStoreChange);
      return () => window.removeEventListener("tp-lang-change", onStoreChange);
    },
    () => getActiveLanguage(),
    () => "ml" as const,
  );

  return (
    <footer className="w-full bg-[#F4F5F7] text-[#222] dark:bg-[#0B1220] dark:text-[#E5E7EB]">
      <div className="mx-auto max-w-[1170px] px-4 pt-10 sm:pt-[44px] flex flex-col items-center">
        {/* Logo */}
        <Link href="/" aria-label="Travancore Post home">
          <Image
            src="/images/logo.png"
            alt="Travancore Post - News 24x7"
            width={232}
            height={146}
            className="w-[170px] sm:w-[232px] h-auto"
          />
        </Link>

        {/* Main links */}
        <nav aria-label="Footer main" className="mt-10 sm:mt-[52px]">
          <ul className="flex flex-wrap justify-center gap-y-2">
            <li className="px-3 sm:px-[9px] leading-[16px]">
              <button
                type="button"
                onClick={() => switchGoogleTranslateLanguage("ml")}
                aria-pressed={lang === "ml"}
                className={`cursor-pointer text-[13px] sm:text-[14px] transition-colors ${
                  lang === "ml"
                    ? "font-semibold text-[#1E6BB8] dark:text-[#60A5FA]"
                    : "font-light text-[#333] dark:text-[#E5E7EB] hover:text-[#1E6BB8] dark:hover:text-[#60A5FA]"
                }`}
              >
                Malayalam
              </button>
            </li>
            <li className="px-3 sm:px-[9px] border-l border-[#333] dark:border-[#475569] leading-[16px]">
              <button
                type="button"
                onClick={() => switchGoogleTranslateLanguage("en")}
                aria-pressed={lang === "en"}
                className={`cursor-pointer text-[13px] sm:text-[14px] transition-colors ${
                  lang === "en"
                    ? "font-semibold text-[#1E6BB8] dark:text-[#60A5FA]"
                    : "font-light text-[#333] dark:text-[#E5E7EB] hover:text-[#1E6BB8] dark:hover:text-[#60A5FA]"
                }`}
              >
                English
              </button>
            </li>
            {mainLinks.map((l) => (
              <li key={l.label} className="px-3 sm:px-[9px] border-l border-[#333] dark:border-[#475569] leading-[16px]">
                <Link href={l.href} className="text-[13px] sm:text-[14px] font-light text-[#333] dark:text-[#E5E7EB] hover:text-[#1E6BB8] dark:hover:text-[#60A5FA] transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Subscribe button */}
        <div className="mt-6">
          <SubscribeButton
            label="Subscribe for Latest News"
            className="h-[38px] rounded-full bg-[#C81E2B] px-6 text-[13px] font-semibold text-white shadow-sm hover:bg-[#A81823]"
          />
        </div>

        {/* Social icons + store badges */}
        <div className="flex flex-wrap items-center justify-center gap-[7px] mt-[22px]">
          {socials.map(({ label, href, Icon }) => (
            <Link
              key={label}
              href={href}
              aria-label={label}
              {...(href.startsWith("http")
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="w-[25px] h-[25px] rounded-full bg-black dark:bg-[#1E293B] text-white flex items-center justify-center hover:opacity-80 transition-opacity"
            >
              <Icon className="w-[13px] h-[13px]" />
            </Link>
          ))}
        </div>

        {/* Secondary links */}
        <nav aria-label="Footer legal" className="mt-[22px]">
          <ul className="flex flex-wrap justify-center gap-y-2">
            {subLinks.map((l) => (
              <li key={l.label} className="px-2 sm:px-[8px] border-l border-[#999] dark:border-[#475569] first:border-l-0 leading-[13px]">
                <Link href={l.href} className="text-[11px] sm:text-[12px] text-[#777] dark:text-[#9CA3AF] hover:text-[#1E6BB8] dark:hover:text-[#60A5FA] transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <p className="text-[11px] sm:text-[12px] text-[#222] dark:text-[#9CA3AF] mt-[14px] mb-[38px] text-center">
          © Copyright Tapclone 2026. All rights reserved
        </p>
      </div>

      {/* Bottom decorative banner (blue to red, palm trees) */}
      <div className="relative w-full aspect-[1170/64] min-h-[40px]">
        <Image
          src="/images/footer.png"
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
        />
      </div>
    </footer>
  );
}