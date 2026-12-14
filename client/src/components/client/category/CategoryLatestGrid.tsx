import Image from "next/image";
import Link from "next/link";
import AdSlot from "@/components/client/ads/AdSlot";
import { FLAT_GRID_AD_SLOT } from "@/lib/category/categoryAdCadence";
import type { CategoryArticleCardItem } from "@/lib/category/categoryData";

interface CategoryLatestGridProps {
  categoryName: string;
  categorySlug: string;
  items: CategoryArticleCardItem[];
  page: number;
  totalPages: number;
}

function buildPageHref(categorySlug: string, pageNumber: number): string {
  if (pageNumber <= 1) {
    return `/category/${categorySlug}`;
  }
  return `/category/${categorySlug}?page=${pageNumber}`;
}

export default function CategoryLatestGrid({
  categoryName,
  categorySlug,
  items,
  page,
  totalPages,
}: CategoryLatestGridProps) {
  if (items.length === 0 && page <= 1) {
    return null;
  }

  const hasThirdRow = items.length > 8;
  const pageNumbers: number[] = [];
  const startPage = Math.max(1, page - 2);
  const endPage = Math.min(totalPages, page + 2);
  for (let p = startPage; p <= endPage; p += 1) {
    pageNumbers.push(p);
  }

  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-10 sm:gap-12">
        <div>
          {/* Heading row + divider */}
          <div className="flex items-center justify-between pb-[14px] border-b border-[#E6E7EA] dark:border-[#1E293B]">
            <h2 className="text-[20px] sm:text-[24px] leading-[30px] font-medium text-[#222] dark:text-white">
              Latest in {categoryName}
            </h2>
          </div>

          {items.length === 0 ? (
            <p className="mt-6 text-[14px] text-[#6B7280] dark:text-[#9CA3AF]">
              No articles on this page.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-6 mt-5">
              {items.map((n) => (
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
          )}
        </div>

        {/* One wide ad after the 3rd row only */}
        {hasThirdRow && (
          <AdSlot
            slotKey={FLAT_GRID_AD_SLOT}
            fallbackWidth={1352}
            fallbackHeight={169}
            fallbackMobileHidden
            className="mx-auto"
          />
        )}

        {/* Crawlable pagination */}
        {(totalPages > 1 || page > 1) && (
          <nav
            aria-label="Category pagination"
            className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E6E7EA] pt-5 text-[13px] text-[#4B5563] dark:border-[#1E293B] dark:text-[#CBD5E1]"
          >
            <span>
              Page {page} of {totalPages}
            </span>

            <div className="flex flex-wrap items-center gap-2">
              {page > 1 ? (
                <Link
                  href={buildPageHref(categorySlug, page - 1)}
                  rel="prev"
                  className="rounded border border-[#D1D5DB] bg-white px-3 py-1.5 hover:border-[#1E6BB8] hover:text-[#1E6BB8] dark:border-[#334155] dark:bg-[#111827] dark:hover:border-[#60A5FA] dark:hover:text-[#60A5FA]"
                >
                  Previous
                </Link>
              ) : (
                <span className="rounded border border-[#D1D5DB] bg-white px-3 py-1.5 opacity-40 dark:border-[#334155] dark:bg-[#111827]">
                  Previous
                </span>
              )}

              {pageNumbers.map((p) => (
                <Link
                  key={p}
                  href={buildPageHref(categorySlug, p)}
                  aria-current={p === page ? "page" : undefined}
                  className={`rounded border px-3 py-1.5 ${
                    p === page
                      ? "border-[#14306E] bg-[#14306E] text-white dark:border-[#60A5FA] dark:bg-[#60A5FA] dark:text-[#0B1220]"
                      : "border-[#D1D5DB] bg-white hover:border-[#1E6BB8] hover:text-[#1E6BB8] dark:border-[#334155] dark:bg-[#111827] dark:hover:border-[#60A5FA] dark:hover:text-[#60A5FA]"
                  }`}
                >
                  {p}
                </Link>
              ))}

              {page < totalPages ? (
                <Link
                  href={buildPageHref(categorySlug, page + 1)}
                  rel="next"
                  className="rounded border border-[#D1D5DB] bg-white px-3 py-1.5 hover:border-[#1E6BB8] hover:text-[#1E6BB8] dark:border-[#334155] dark:bg-[#111827] dark:hover:border-[#60A5FA] dark:hover:text-[#60A5FA]"
                >
                  Next
                </Link>
              ) : (
                <span className="rounded border border-[#D1D5DB] bg-white px-3 py-1.5 opacity-40 dark:border-[#334155] dark:bg-[#111827]">
                  Next
                </span>
              )}
            </div>
          </nav>
        )}
      </div>
    </section>
  );
}
