import Image from "next/image";
import Link from "next/link";
import { FiBookmark, FiChevronRight } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import AdBanner from "../home/AdBanner";
import { ListNewsItem } from "@/lib/subCategoryListData";


const WHATSAPP_URL = "#"; // replace with your channel link

interface SubCategoryPageProps {
  title: string;               // e.g. "Sabarimala Pilgrimage"
  items: ListNewsItem[];       // the current page only
  currentPage: number;
  pageSize: number;
  totalResults: number;        // e.g. 642
  basePath: string;            // e.g. "/business/stock-market"
  sidebarAdImage: string;      // top ad in the sidebar
  sidebarVideoAdImage: string; // the video-style ad below the WhatsApp card
  bottomAdImage: string;       // wide ad under the list
}

function pageHref(basePath: string, page: number) {
  return page === 1 ? basePath : `${basePath}?page=${page}`;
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
  basePath,
  sidebarAdImage,
  sidebarVideoAdImage,
  bottomAdImage,
}: SubCategoryPageProps) {
  const totalPages = Math.max(1, Math.ceil(totalResults / pageSize));
  const from = (currentPage - 1) * pageSize + 1;
  const to = Math.min(currentPage * pageSize, totalResults);

  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-8 lg:gap-12">
        {/* ============ List column ============ */}
        <div className="min-w-0">
          <h1 className="text-[22px] sm:text-[28px] leading-[34px] font-bold uppercase text-[#161A45] dark:text-white tracking-[0.005em]">
            {title}
          </h1>

          <ul className="mt-4">
            {items.map((item) => {
              const href = `/news/${item.slug || item.id}`;
              return (
                <li key={item.id} className="flex gap-3 sm:gap-4 py-4 border-b border-[#E3E5E9] dark:border-[#1E293B] first:pt-1">
                  <Link
                    href={href}
                    className="relative shrink-0 block w-[110px] h-[78px] sm:w-[202px] sm:h-[106px] rounded-[6px] overflow-hidden bg-neutral-300 dark:bg-[#1E293B]"
                  >
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 110px, 202px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex flex-col flex-1 min-w-0">
                    <Link href={href}>
                      <h2 className="font-malayalam text-[14px] sm:text-[15.5px] leading-[22px] font-bold text-[#1A1A1A] dark:text-white line-clamp-3 hover:text-[#1E6BB8] dark:hover:text-[#60A5FA] transition-colors">
                        {item.title}
                      </h2>
                    </Link>

                    <p className="font-malayalam hidden sm:block text-[12px] leading-[18px] text-[#8A8D93] dark:text-[#9CA3AF] mt-2 truncate">
                      {item.description}
                    </p>

                    <div className="flex items-center justify-between mt-auto pt-2">
                      <span className="text-[9px] font-semibold uppercase tracking-wide text-[#3B3FA8] dark:text-[#93C5FD]">
                        {item.tag}
                      </span>
                      <button type="button" aria-label="Save" className="cursor-pointer text-[#777] dark:text-[#9CA3AF] hover:text-[#1E6BB8] dark:hover:text-[#60A5FA] transition-colors">
                        <FiBookmark className="w-[12px] h-[12px]" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Wide ad under the list */}
          <div className="mt-4 bg-[#E9ECF0] dark:bg-[#111827] px-4 sm:px-10 pt-2 pb-3 rounded-[4px]">
            <p className="text-center text-[8px] tracking-wider uppercase text-[#9AA0A8] mb-1">Advertisement</p>
            <AdBanner src={bottomAdImage} href="/advertise" aspectClass="aspect-[491/61]" label="" />
          </div>

          {/* Results + pagination */}
          <p className="text-center text-[11px] text-[#555] dark:text-[#9CA3AF] mt-4">
            Results {from}-{to} of <strong className="font-semibold text-[#333] dark:text-white">{totalResults}</strong>
          </p>

          {totalPages > 1 && (
            <nav aria-label="Pagination" className="flex items-center justify-center gap-2 mt-3">
              <div className="flex items-center gap-1 rounded-full border border-[#E1E4E8] dark:border-[#1E293B] px-1 py-1">
                {getPages(currentPage, totalPages).map((p, i) =>
                  p === "…" ? (
                    <span key={`dots-${i}`} className="w-[30px] text-center text-[11px] tracking-widest text-[#444] dark:text-[#9CA3AF]">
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
                  )
                )}
              </div>

              {currentPage < totalPages && (
                <Link
                  href={pageHref(basePath, currentPage + 1)}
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
          {/* Top ad */}
          <div className="bg-[#E9ECF0] dark:bg-[#111827] px-[10px] pt-2 pb-3 rounded-[4px]">
            <p className="text-center text-[8px] tracking-wider uppercase text-[#9AA0A8] mb-1.5">Advertisement</p>
            <AdBanner src={sidebarAdImage} href="/advertise" aspectClass="aspect-[203/170]" label="" />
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
            <Link
              href={WHATSAPP_URL}
              className="w-full mt-3 h-[28px] rounded-full bg-[#1FB36B] hover:bg-[#189a5b] transition-colors text-white text-[10px] font-semibold uppercase tracking-wide flex items-center justify-center"
            >
              Click to join
            </Link>
          </div>

          <div className="border-t-[3px] border-[#E3E5E9] dark:border-[#1E293B]" />

          {/* Video-style ad (an image ad, not a YouTube link) */}
          <AdBanner src={sidebarVideoAdImage} href="/advertise" aspectClass="aspect-[212/173]" label="" />
        </aside>
      </div>
    </section>
  );
}