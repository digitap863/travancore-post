"use client";

import Image from "next/image";
import Link from "next/link";

interface AdBannerProps {
  src: string;
  alt?: string;
  href?: string;
  /** Tailwind aspect/height classes, e.g. "aspect-[750/138]" */
  aspectClass?: string;
  /** Small red tag in the top-right corner, e.g. "Live" */
  badge?: string;
  /** Text link shown bottom-right over the ad */
  label?: string;
  className?: string;
}

export default function AdBanner({
  src,
  alt = "Advertisement",
  href = "#",
  aspectClass = "aspect-[750/138]",
  badge,
  label = "BookMyAd Here",
  className = "",
}: AdBannerProps) {
  return (
    <div className={`relative w-full overflow-hidden ${aspectClass} ${className}`}>
      <Image src={src} alt={alt} fill className="object-cover" />

      {badge && (
        <span className="absolute top-2 right-3 z-10 flex items-center gap-1.5 bg-[#D9141E] text-white text-[10px] sm:text-[11px] font-medium px-2 py-0.5 rounded-[3px]">
          {badge}
        </span>
      )}

      {label && (
        <Link
          href={href}
          className="absolute bottom-2 right-3 z-10 text-white text-[11px] sm:text-[12px] underline underline-offset-2 hover:opacity-80 transition-opacity"
        >
          {label}
        </Link>
      )}
    </div>
  );
}