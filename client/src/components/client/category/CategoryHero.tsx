"use client";

import Image from "next/image";
import Link from "next/link";
import { CategoryHeroItem } from "@/lib/category/categoryHeroData";
import AdBanner from "../home/AdBanner";


interface CategoryHeroProps {
    title: string;                 // category name, e.g. "Business"
    items: CategoryHeroItem[];     // first = featured, next 4 = grid (5 total)
    adImage: string;
    adHref?: string;
    bottomAdImage?: string;
    bottomAdHref?: string;
}

export default function CategoryHero({
    title,
    items,
    adImage,
    adHref = "/advertisement",
    bottomAdImage = "/images/temp/ad1.png",
    bottomAdHref = "/advertisement",
}: CategoryHeroProps) {
    const [featured, ...rest] = items.slice(0, 5);
    if (!featured) return null;

    return (
        <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
            <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8">
                {/* Heading + divider */}
                <h2 className="text-[24px] sm:text-[28px] leading-[34px] font-medium uppercase tracking-[0.01em] text-[#222] dark:text-white pb-[14px] border-b border-[#E6E7EA] dark:border-[#1E293B]">
                    {title}
                </h2>

                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-6 mt-6">
                    {/* News: featured + 2x2 */}
                    <div className="grid grid-cols-1 md:grid-cols-[340px_minmax(0,1fr)] gap-5 lg:gap-[18px]">
                        {/* Featured: stretches to match the grid height */}
                        <Link
                            href={`/news/${featured.slug || featured.id}`}
                            className="group relative block w-full aspect-[4/3] md:aspect-auto md:min-h-[340px] overflow-hidden rounded-[4px] bg-neutral-800"
                        >
                            <Image
                                src={featured.image}
                                alt={featured.title}
                                fill
                                sizes="(max-width: 768px) 100vw, 340px"
                                priority
                                className="object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                            <div className="absolute inset-x-0 bottom-0 px-3.5 pb-4">
                                <h3 className="font-malayalam text-white font-medium text-[15px] leading-[21px] line-clamp-4 group-hover:underline underline-offset-2">
                                    {featured.title}
                                </h3>
                                <p className="text-white/85 text-[10px] leading-[12px] mt-2">{featured.time}</p>
                            </div>
                        </Link>

                        {/* 2 x 2 */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5 content-start">
                            {rest.map((item) => (
                                <Link
                                    key={item.id}
                                    href={`/news/${item.slug || item.id}`}
                                    className="group block"
                                >
                                    <div className="relative w-full aspect-[16/10] rounded-[4px] overflow-hidden bg-neutral-300 dark:bg-[#1E293B]">
                                        <Image
                                            src={item.image}
                                            alt={item.title}
                                            fill
                                            sizes="(max-width: 640px) 100vw, 240px"
                                            className="object-cover"
                                        />
                                    </div>
                                    <h4 className="font-malayalam text-[13px] leading-[19px] font-medium text-[#1A1A1A] dark:text-[#F3F4F6] mt-2.5 line-clamp-3 group-hover:text-[#1E6BB8] dark:group-hover:text-[#60A5FA] transition-colors">
                                        {item.title}
                                    </h4>
                                    <p className="text-[10px] leading-[12px] text-[#888] dark:text-[#9CA3AF] mt-2">{item.time}</p>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Ad column */}
                    <div className="w-full max-w-[300px] mx-auto lg:max-w-none">
                        <AdBanner
                            src={adImage}
                            alt="Advertisement"
                            href={adHref}
                            aspectClass="aspect-[216/392]"
                        />
                    </div>
                </div>
                <AdBanner
                    src={bottomAdImage}
                    alt="Advertisement"
                    href={bottomAdHref}
                    aspectClass="aspect-[1040/120]"
                    className="mt-8 sm:mt-10"
                />
            </div>
        </section>
    );
}