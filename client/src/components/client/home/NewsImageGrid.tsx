import Image from "next/image";
import Link from "next/link";
import { ImageGridItem } from "@/lib/imageGridData";

interface NewsImageGridProps {
  title: string; // section heading, e.g. "Business News"
  items: ImageGridItem[];
}

export default function NewsImageGrid({ title, items }: NewsImageGridProps) {
  if (items.length === 0) return null;
  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8">
        {/* Heading + thin divider */}
        <h2 className="text-[18px] leading-[24px] font-medium text-[#1F1F1F] dark:text-white pt-2 pb-[15px] border-b border-[#E6E7EA] dark:border-[#1E293B]">
          {title}
        </h2>

        {/* 3-column grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 lg:gap-[9px] mt-[26px]">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/news/${item.slug || item.id}`}
              className="group relative block w-full aspect-[336/232] overflow-hidden bg-neutral-800 border border-[#D5D7DB] dark:border-[#1E293B]"
            >
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 336px"
                  className="object-cover"
                />
              ) : (
                <div className="h-full w-full bg-neutral-800" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 px-3 pb-2.5">
                <span className="inline-block bg-[#D9141E] text-white text-[12px] leading-none px-2.5 py-[7px] rounded-[2px]">
                  {item.category}
                </span>
                <h3 className="font-malayalam text-white font-medium text-[15px] leading-[20px] mt-2 line-clamp-3 group-hover:underline underline-offset-2">
                  {item.title}
                </h3>
                <p className="text-white/85 text-[10px] leading-[12px] mt-1.5">{item.time}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}