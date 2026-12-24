import Image from "next/image";
import Link from "next/link";
import { FiBookmark, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import AdSlot from "@/components/client/ads/AdSlot";
import {
  SUBCATEGORY_BOTTOM_AD_SLOT,
  SUBCATEGORY_SQUARE_AD_SLOT,
  SUBCATEGORY_TALL_AD_SLOT,
} from "@/lib/category/categoryAdCadence";
import type { SubCategoryListItem } from "@/lib/category/subCategoryData";

const WHATSAPP_URL =
  process.env.NEXT_PUBLIC_WHATSAPP_GROUP_URL ||
  "https://chat.whatsapp.com/LmY4b6ywrSFGIcRIOvQ3A9"; // replace with your channel link

interface SubCategoryPageProps {
  title: string;
  items: SubCategoryListItem[];
  currentPage: number;
  pageSize: number;
  totalResults: number;
  totalPages: number;
  basePath: string;
}

function pageHref(basePath: string, page: number) {
  return page <= 1 ? basePath : `${basePath}?page=${page}`;
}

// 1 2 3 … 65   |   1 … 4 5 6 … 65
function getPages(current: number, total: number): (number | "…")[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, "…", total];
  if (current >= total - 2) return [1, "…", total - 2, total - 1, total];
  return [1, "…", current - 1, current, current + 1, "…", total];
}

export default function SubCategoryPage({
  title,
  items,
  currentPage,
  pageSize,
  totalResults,
  totalPages,
  basePath,
}: SubCategoryPageProps) {
  const safeTotalPages = Math.max(1, totalPages || Math.ceil(totalResults / pageSize));
  const from = totalResults > 0 ? (currentPage - 1) * pageSize + 1 : 0;
  const to =
    totalResults > 0
      ? Math.min((currentPage - 1) * pageSize + items.length, totalResults)
      : 0;

  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-8 lg:gap-12">
        {/* ============ List column ============ */}
        <div className="min-w-0">
          <h1 className="text-[22px] sm:text-[28px] leading-[34px] font-bold uppercase text-[#161A45] dark:text-white tracking-[0.005em]">
            {title}
          </h1>

          {items.length === 0 ? (
            <div className="mt-6 rounded-[6px] border border-[#E3E5E9] bg-white px-5 py-10 text-center text-[14px] text-[#6B7280] dark:border-[#1E293B] dark:bg-[#111827] dark:text-[#9CA3AF]">
              <p>
                {currentPage > 1
                  ? "No articles found on this page."
                  : "No articles published in this subcategory yet."}
              </p>
              {currentPage > 1 && (
                <Link
                  href={basePath}
                  className="mt-3 inline-block text-[13px] font-medium text-[#0BB4F0] hover:underline"
                >
                  Go back to page 1
                </Link>
              )}
            </div>
          ) : (
            <ul className="mt-4">
              {items.map((item) => {
                const href = `/news/${item.slug || item.id}`;
                return (
                  <li
                    key={item.id}
                    className="flex gap-3 sm:gap-4 py-4 border-b border-[#E3E5E9] dark:border-[#1E293B] first:pt-1"
                  >
                    <Link
                      href={href}
                      className="relative shrink-0 block w-[110px] h-[78px] sm:w-[202px] sm:h-[106px] rounded-[6px] overflow-hidden bg-neutral-300 dark:bg-[#1E293B]"
                    >
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.imageAlt || item.title}
                          fill
                          sizes="(max-width: 640px) 110px, 202px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="h-full w-full bg-neutral-300 dark:bg-[#1E293B]" />
                      )}
                    </Link>

                    <div className="flex flex-col flex-1 min-w-0">
                      <Link href={href}>
                        <h2 className="font-malayalam text-[14px] sm:text-[15.5px] leading-[22px] font-bold text-[#1A1A1A] dark:text-white line-clamp-3 hover:text-[#1E6BB8] dark:hover:text-[#60A5FA] transition-colors">
                          {item.title}
                        </h2>
                      </Link>

                      {item.description && (
                        <p className="font-malayalam hidden sm:block text-[12px] leading-[18px] text-[#8A8D93] dark:text-[#9CA3AF] mt-2 truncate">
                          {item.description}
                        </p>
                      )}

                      <div className="flex items-center justify-between mt-auto pt-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-[9px] font-semibold uppercase tracking-wide text-[#3B3FA8] dark:text-[#93C5FD]">
                            {item.tag}
                          </span>
                          {item.time && (
                            <span className="text-[10px] text-[#888] dark:text-[#9CA3AF]">
                              {item.time}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          aria-label="Save"
                          className="cursor-pointer text-[#777] dark:text-[#9CA3AF] hover:text-[#1E6BB8] dark:hover:text-[#60A5FA] transition-colors"
                        >
                          <FiBookmark className="w-[12px] h-[12px]" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Wide ad under the list */}
          <div className="mt-4 hidden md:block bg-[#E9ECF0] dark:bg-[#111827] px-4 sm:px-10 pt-2 pb-3 rounded-[4px]">
            <p className="text-center text-[8px] tracking-wider uppercase text-[#9AA0A8] mb-1">
              Advertisement
            </p>
            <AdSlot
              slotKey={SUBCATEGORY_BOTTOM_AD_SLOT}
              fallbackWidth={1352}
              fallbackHeight={169}
              fallbackMobileHidden
              className="mx-auto"
            />
          </div>

          {/* Results + pagination */}
          {totalResults > 0 && items.length > 0 && (
            <p className="text-center text-[11px] text-[#555] dark:text-[#9CA3AF] mt-4">
              Results {from}-{to} of{" "}
              <strong className="font-semibold text-[#333] dark:text-white">
                {totalResults}
              </strong>
            </p>
          )}

          {safeTotalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="flex items-center justify-center gap-2 mt-3"
            >
              {currentPage > 1 && (
                <Link
                  href={pageHref(basePath, currentPage - 1)}
                  rel="prev"
                  aria-label="Previous page"
                  className="w-[30px] h-[30px] flex items-center justify-center text-[#333] dark:text-[#CBD5E1] hover:text-[#0BB4F0] transition-colors"
                >
                  <FiChevronLeft className="w-4 h-4" />
                </Link>
              )}

              <div className="flex items-center gap-1 rounded-full border border-[#E1E4E8] dark:border-[#1E293B] px-1 py-1">
                {getPages(currentPage, safeTotalPages).map((p, i) =>
                  p === "…" ? (
                    <span
                      key={`dots-${i}`}
                      className="w-[30px] text-center text-[11px] tracking-widest text-[#444] dark:text-[#9CA3AF]"
                    >
                      •••
                    </span>
                  ) : (
                    <Link
                      key={p}
                      href={pageHref(basePath, p)}
                      aria-current={p === currentPage ? "page" : undefined}
                      className={`w-[30px] h-[30px] rounded-full flex items-center justify-center text-[12px] transition-colors ${
                        p === currentPage
                          ? "bg-[#0BB4F0] text-white"
                          : "text-[#333] dark:text-[#CBD5E1] hover:bg-[#E9ECF0] dark:hover:bg-[#1E293B]"
                      }`}
                    >
                      {p}
                    </Link>
                  ),
                )}
              </div>

              {currentPage < safeTotalPages && (
                <Link
                  href={pageHref(basePath, currentPage + 1)}
                  rel="next"
                  aria-label="Next page"
                  className="w-[30px] h-[30px] flex items-center justify-center text-[#333] dark:text-[#CBD5E1] hover:text-[#0BB4F0] transition-colors"
                >
                  <FiChevronRight className="w-4 h-4" />
                </Link>
              )}
            </nav>
          )}
        </div>

        {/* ============ Sidebar ============ */}
        <aside className="flex flex-col gap-8 min-w-0 lg:pt-[18px]">
          {/* Top square ad */}
          <div className="bg-[#E9ECF0] dark:bg-[#111827] px-[10px] pt-2 pb-3 rounded-[4px]">
            <p className="text-center text-[8px] tracking-wider uppercase text-[#9AA0A8] mb-1.5">
              Advertisement
            </p>
            <AdSlot
              slotKey={SUBCATEGORY_SQUARE_AD_SLOT}
              fallbackWidth={280}
              fallbackHeight={220}
              fallbackMobileHidden={false}
              eager
              className="mx-auto"
            />
          </div>

          {/* WhatsApp channel */}
          <div className="flex flex-col items-center text-center">
            <span className="w-[32px] h-[32px] rounded-full bg-[#1FB36B] flex items-center justify-center">
              <FaWhatsapp className="w-5 h-5 text-white" />
            </span>
            <p className="font-malayalam text-[12px] leading-[18px] font-medium text-[#222] dark:text-[#F3F4F6] mt-3">
              വാർത്തകളും വിശേഷങ്ങളും
              <br />
              ഇനി വാട്സാപ്പിലും
            </p>
            <p className="font-malayalam text-[11px] leading-[17px] text-[#555] dark:text-[#9CA3AF] mt-1.5">
              ഫോളോ ചെയ്യൂ ട്രാവൻകൂർ പോസ്റ്റ്
              <br />
              ഓൺലൈൻ വാട്സാപ്പ് ചാനൽ
            </p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full mt-3 h-[28px] rounded-full bg-[#1FB36B] hover:bg-[#189a5b] transition-colors text-white text-[10px] font-semibold uppercase tracking-wide flex items-center justify-center"
            >
              Click to join
            </a>
          </div>

          <div className="border-t-[3px] border-[#E3E5E9] dark:border-[#1E293B]" />

          {/* Lower sidebar tall ad */}
          <div className="w-full max-w-[300px] mx-auto lg:max-w-none">
            <AdSlot
              slotKey={SUBCATEGORY_TALL_AD_SLOT}
              fallbackWidth={280}
              fallbackHeight={440}
              fallbackMobileHidden={false}
              className="mx-auto lg:max-w-none"
            />
          </div>
        </aside>
      </div>
    </section>
  );
}