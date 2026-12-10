"use client";

import Image from "next/image";
import Link from "next/link";
import { FiShare2 } from "react-icons/fi";
import { CategoryNews } from "@/lib/homeNewsData";

interface CategoryColumnProps {
  data: CategoryNews;
}

export default function CategoryColumn({ data }: CategoryColumnProps) {
  const { featured, list } = data;

  return (
    <div className="min-w-0">
      {/* Featured card */}
      <Link
        href={`/news/${featured.slug || featured.id}`}
        className="block relative w-full aspect-[297/205] overflow-hidden bg-neutral-800"
      >
        {featured.image ? (
          <Image
            src={featured.image}
            alt={featured.title}
            fill
            sizes="(max-width: 768px) 100vw, 300px"
            className="object-cover"
          />
        ) : (
          <div className="h-full w-full bg-neutral-800" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 px-4 pb-3">
          <span className="inline-block bg-[#D9141E] text-white text-[11px] leading-none px-2.5 py-[7px] rounded-[2px]">
            {featured.category}
          </span>
          <h3 className="font-malayalam text-white font-semibold text-[15px] sm:text-[17px] leading-[1.35] mt-2.5 line-clamp-3">
            {featured.title}
          </h3>
          <p className="text-white/80 text-[10px] mt-1.5">{featured.time}</p>
        </div>
      </Link>

      {/* List */}
      <ul>
        {list.map((item) => (
          <li key={item.id} className="border-b border-[#E2E4E8] dark:border-[#1E293B] pt-3.5 pb-2.5">
            <p className="text-[10px] font-bold uppercase text-[#222] dark:text-[#E5E7EB] leading-none">
              {item.category}
              <span className="font-normal text-neutral-500 dark:text-[#9CA3AF] normal-case">
                {" "}
                | NEWS
              </span>
            </p>

            <Link
              href={`/news/${item.slug || item.id}`}
              className="flex items-start justify-between gap-3 mt-2.5 group"
            >
              <h4 className="font-malayalam text-[13.5px] font-semibold text-[#111] dark:text-[#F3F4F6] leading-[1.45] line-clamp-2 group-hover:text-[#1E6BB8] dark:group-hover:text-[#60A5FA] transition-colors">
                {item.title}
              </h4>
              <div className="relative w-[82px] h-[56px] shrink-0 rounded-lg overflow-hidden bg-neutral-200 dark:bg-[#1E293B]">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="82px"
                    className="object-cover"
                  />
                ) : (
                  <div className="h-full w-full bg-neutral-200 dark:bg-[#1E293B]" />
                )}
              </div>
            </Link>

            <div className="flex items-center justify-between mt-3 text-neutral-500 dark:text-[#9CA3AF]">
              <span className="text-[10px]">{item.time}</span>
              <button type="button" aria-label="Share" className="cursor-pointer hover:text-[#1E6BB8] dark:hover:text-[#60A5FA] transition-colors">
                <FiShare2 className="w-3 h-3" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}