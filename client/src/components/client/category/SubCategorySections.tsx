import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import AdSlot from "@/components/client/ads/AdSlot";
import {
  attachSectionAds,
  ROWS_PER_AD,
} from "@/lib/category/categoryAdCadence";
import type { CategorySubSectionData } from "@/lib/category/categoryData";

interface SubCategorySectionsProps {
  subCategories: CategorySubSectionData[];
  adEvery?: number;
}

export default function SubCategorySections({
  subCategories,
  adEvery = ROWS_PER_AD,
}: SubCategorySectionsProps) {
  // Skip empty sub categories first, so the "every 3" count only uses visible blocks
  const visible = subCategories.filter((s) => s.news.length > 0);
  if (visible.length === 0) return null;

  const sectionsWithAds = attachSectionAds(visible, adEvery);

  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-10 sm:gap-12">
        {sectionsWithAds.map(({ section: sub, adSlotAfter }) => {
          const news = sub.news.slice(0, 4);

          return (
            <Fragment key={sub.id}>
              <div>
                {/* Heading row + divider */}
                <div className="flex items-center justify-between pb-[14px] border-b border-[#E6E7EA] dark:border-[#1E293B]">
                  <h2 className="text-[20px] sm:text-[24px] leading-[30px] font-medium text-[#222] dark:text-white">
                    {sub.title}
                  </h2>
                  <Link
                    href={sub.href}
                    className="flex items-center gap-2 text-[12px] text-[#333] dark:text-[#CBD5E1] hover:text-[#1E6BB8] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    View All
                    <span className="w-[18px] h-[18px] rounded-full border border-current flex items-center justify-center">
                      <FiArrowRight className="w-[11px] h-[11px]" />
                    </span>
                  </Link>
                </div>

                {/* 4 news */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-6 mt-5">
                  {news.map((n) => (
                    <Link
                      key={n.id}
                      href={`/news/${n.slug || n.id}`}
                      className="group block"
                    >
                      <div className="relative w-full aspect-[16/10] rounded-[4px] overflow-hidden bg-neutral-300 dark:bg-[#1E293B]">
                        {n.image ? (
                          <Image
                            src={n.image}
                            alt={n.imageAlt || n.title}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 250px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="h-full w-full bg-neutral-300 dark:bg-[#1E293B]" />
                        )}
                      </div>
                      <h3 className="font-malayalam text-[14px] leading-[20px] font-medium text-[#1A1A1A] dark:text-[#F3F4F6] mt-2.5 line-clamp-3 group-hover:text-[#1E6BB8] dark:group-hover:text-[#60A5FA] transition-colors">
                        {n.title}
                      </h3>
                      <p className="text-[10px] leading-[12px] text-[#888] dark:text-[#9CA3AF] mt-2">
                        {n.time}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Full-width ad after every N sub categories */}
              {adSlotAfter && (
                <AdSlot
                  slotKey={adSlotAfter}
                  fallbackWidth={1352}
                  fallbackHeight={169}
                  fallbackMobileHidden
                  className="mx-auto"
                />
              )}
            </Fragment>
          );
        })}
      </div>
    </section>
  );
}
