"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FiSearch } from "react-icons/fi";
import AdSlot from "@/components/client/ads/AdSlot";
import { AdsProvider } from "@/components/client/ads/AdsProvider";
import { buildCloudinaryUrl } from "@/lib/cloudinary";
import { detectSearchLanguage } from "@/lib/searchLanguage";
import { timeAgo } from "@/lib/timeAgo";
import { usePublicCategoryStore } from "@/stores/client/publicCategoryStore";
import { usePublicSearchStore } from "@/stores/client/publicSearchStore";
import type { ArticleLanguage } from "@/types/article";

export function SearchResults() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialQ = searchParams.get("q") ?? "";
  const urlLang = searchParams.get("lang") as ArticleLanguage | null;
  const initialLang =
    urlLang === "en" || urlLang === "ml"
      ? urlLang
      : detectSearchLanguage(initialQ, "ml");
  const initialCategory = searchParams.get("category") ?? "";
  const initialPage = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);

  const [queryInput, setQueryInput] = useState(initialQ);
  const [lang, setLang] = useState<ArticleLanguage>(initialLang);
  const [category, setCategory] = useState(initialCategory);
  const [page, setPage] = useState(initialPage);

  const categories = usePublicCategoryStore((state) => state.categories);
  const fetchCategories = usePublicCategoryStore(
    (state) => state.fetchCategories,
  );

  const items = usePublicSearchStore((state) => state.items);
  const total = usePublicSearchStore((state) => state.total);
  const limit = usePublicSearchStore((state) => state.limit);
  const loading = usePublicSearchStore((state) => state.loading);
  const error = usePublicSearchStore((state) => state.error);
  const runSearch = usePublicSearchStore((state) => state.search);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    setQueryInput(initialQ);
    setLang(initialLang);
    setCategory(initialCategory);
    setPage(initialPage);
  }, [initialQ, initialLang, initialCategory, initialPage]);

  useEffect(() => {
    void runSearch({
      q: initialQ,
      lang: initialLang,
      category: initialCategory || undefined,
      page: initialPage,
      limit: 12,
    });
  }, [initialQ, initialLang, initialCategory, initialPage, runSearch]);

  const updateUrl = (next: {
    q: string;
    lang: ArticleLanguage;
    category: string;
    page: number;
  }) => {
    const params = new URLSearchParams();
    if (next.q.trim()) params.set("q", next.q.trim());
    params.set("lang", next.lang);
    if (next.category) params.set("category", next.category);
    if (next.page > 1) params.set("page", String(next.page));
    router.push(`/search?${params.toString()}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUrl({ q: queryInput, lang, category, page: 1 });
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <AdsProvider layout="search" lang={lang}>
      <main className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8">
          {/* Top strip ad */}
          <div className="mb-6 flex justify-center">
            <AdSlot
              slotKey="search-top-strip"
              fallbackWidth={1000}
              fallbackHeight={93}
              eager
              className="mx-auto"
            />
          </div>

          {/* Search bar + filters */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 rounded-lg border border-[#E5E7EB] bg-white p-4 dark:border-[#1E293B] dark:bg-[#111827] sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
              <input
                type="search"
                value={queryInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setQueryInput(val);
                  setLang((prev) => detectSearchLanguage(val, prev));
                }}
                placeholder="Search news articles..."
                aria-label="Search news articles"
                className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white pl-9 pr-3 text-[14px] text-[#111827] outline-none focus:border-[#14306E] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white"
              />
            </div>

            <select
              aria-label="Filter by language"
              value={lang}
              onChange={(e) => {
                const nextLang = e.target.value as ArticleLanguage;
                setLang(nextLang);
                updateUrl({
                  q: queryInput,
                  lang: nextLang,
                  category,
                  page: 1,
                });
              }}
              className="h-10 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] outline-none focus:border-[#14306E] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white"
            >
              <option value="ml">മലയാളം (ML)</option>
              <option value="en">English (EN)</option>
            </select>

            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => {
                const nextCat = e.target.value;
                setCategory(nextCat);
                updateUrl({
                  q: queryInput,
                  lang,
                  category: nextCat,
                  page: 1,
                });
              }}
              className="h-10 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] outline-none focus:border-[#14306E] dark:border-[#334155] dark:bg-[#0F172A] dark:text-white"
            >
              <option value="">All categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {lang === "ml" ? cat.name.ml : cat.name.en}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="h-10 cursor-pointer rounded-md bg-[#14306E] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0F2454]"
            >
              Search
            </button>
          </form>

          {/* Status & counts */}
          <div className="mt-5 flex items-center justify-between border-b border-[#E6E7EA] pb-3 dark:border-[#1E293B]">
            <h1 className="text-[18px] font-medium text-[#1F1F1F] dark:text-white">
              {initialQ.trim()
                ? `Search results for "${initialQ.trim()}"`
                : "Search News"}
            </h1>
            {!loading && initialQ.trim().length >= 2 && (
              <span className="text-[13px] text-[#6B7280] dark:text-[#9CA3AF]">
                {total} result{total === 1 ? "" : "s"}
              </span>
            )}
          </div>

          {error ? (
            <div className="mt-6 rounded-lg border border-[#C81E2B]/30 bg-white px-5 py-8 text-center text-[14px] text-[#C81E2B] dark:bg-[#111827]">
              {error}
            </div>
          ) : loading ? (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-[154px] animate-pulse rounded-lg bg-[#E5E7EB] dark:bg-[#1E293B]"
                />
              ))}
            </div>
          ) : initialQ.trim().length < 2 ? (
            <p className="mt-8 text-center text-[14px] text-[#6B7280] dark:text-[#9CA3AF]">
              Enter at least 2 characters above to search articles.
            </p>
          ) : items.length === 0 ? (
            <p className="mt-8 text-center text-[14px] text-[#6B7280] dark:text-[#9CA3AF]">
              No matching articles found.
            </p>
          ) : (
            <>
              <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 lg:gap-x-[24px]">
                {items.map((item) => {
                  const href = `/news/${item.slug || item.id}`;
                  const catName =
                    lang === "ml"
                      ? item.category?.name?.ml
                      : item.category?.name?.en;
                  const imageUrl = item.coverImage?.url
                    ? buildCloudinaryUrl(item.coverImage.url, { width: 480 })
                    : "";

                  return (
                    <article
                      key={item.id}
                      className="flex gap-3 sm:gap-[23px] py-[15px] border-b border-[#E6E7EA] dark:border-[#1E293B]"
                    >
                      <Link
                        href={href}
                        className="relative shrink-0 block w-[140px] h-[105px] sm:w-[230px] sm:h-[154px] rounded-[6px] overflow-hidden bg-neutral-200 dark:bg-[#1E293B]"
                      >
                        {imageUrl ? (
                          <Image
                            src={imageUrl}
                            alt={item.coverImage?.alt || item.title}
                            fill
                            sizes="(max-width: 640px) 140px, 230px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="h-full w-full bg-neutral-200 dark:bg-[#1E293B]" />
                        )}
                      </Link>

                      <div className="flex flex-col flex-1 min-w-0">
                        <p className="text-[10px] sm:text-[11px] leading-[12px] font-bold uppercase text-[#444] dark:text-[#E5E7EB]">
                          {catName}
                        </p>

                        <Link href={href} className="mt-2">
                          <h2 className="font-malayalam text-[14px] sm:text-[17px] leading-[21px] sm:leading-[23px] font-medium text-[#1A1A1A] dark:text-white line-clamp-3 hover:text-[#1E6BB8] dark:hover:text-[#60A5FA] transition-colors">
                            {item.title}
                          </h2>
                        </Link>

                        {item.summary && (
                          <p className="font-malayalam hidden sm:block text-[12px] leading-[18px] text-[#777] dark:text-[#CBD5E1] mt-2 line-clamp-2">
                            {item.summary}
                          </p>
                        )}

                        <span className="mt-auto pt-2 text-[10px] leading-[12px] text-[#888] dark:text-[#9CA3AF]">
                          {timeAgo(item.publishedAt, lang)}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div className="mt-6 flex items-center justify-between text-[13px] text-[#4B5563] dark:text-[#CBD5E1]">
                  <span>
                    Page {page} of {totalPages}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() =>
                        updateUrl({
                          q: queryInput,
                          lang,
                          category,
                          page: page - 1,
                        })
                      }
                      className="cursor-pointer rounded border border-[#D1D5DB] bg-white px-3 py-1.5 disabled:opacity-40 dark:border-[#334155] dark:bg-[#111827]"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() =>
                        updateUrl({
                          q: queryInput,
                          lang,
                          category,
                          page: page + 1,
                        })
                      }
                      className="cursor-pointer rounded border border-[#D1D5DB] bg-white px-3 py-1.5 disabled:opacity-40 dark:border-[#334155] dark:bg-[#111827]"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </AdsProvider>
  );
}
