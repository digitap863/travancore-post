"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FiArrowRight, FiClock, FiFileText, FiPlus } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { LanguageBadge } from "@/components/ui/LanguageBadge";
import { formatKolkataDateTime } from "@/lib/dateFormat";
import { articleService } from "@/services/adminApi";
import { useAuthStore } from "@/stores/admin/authStore";
import type { Article, ArticleStats } from "@/types/api";

const STAT_CARDS: {
  key: keyof ArticleStats;
  label: string;
  accent: string;
}[] = [
  { key: "total", label: "Total Articles", accent: "border-t-[#14306E]" },
  { key: "draft", label: "Drafts", accent: "border-t-[#6B7280]" },
  { key: "review", label: "In Review", accent: "border-t-[#F59E0B]" },
  { key: "scheduled", label: "Scheduled", accent: "border-t-[#2563EB]" },
  { key: "published", label: "Published", accent: "border-t-[#16A34A]" },
  { key: "archived", label: "Archived", accent: "border-t-[#374151]" },
];

export function Dashboard() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === "admin";

  const [stats, setStats] = useState<ArticleStats | null>(null);
  const [waitingReview, setWaitingReview] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const statsPromise = articleService.getStats();
    const reviewPromise = isAdmin
      ? articleService.list({
          status: "review",
          sort: "updatedAt",
          limit: 5,
          page: 1,
        })
      : Promise.resolve(null);

    Promise.all([statsPromise, reviewPromise])
      .then(([nextStats, reviewRes]) => {
        if (cancelled) return;
        setStats(nextStats);
        if (reviewRes) {
          setWaitingReview(reviewRes.items);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div className="flex flex-col gap-3 rounded-lg border border-[#E5E7EB] bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[20px] font-semibold text-[#111827]">
            Welcome back{user ? `, ${user.name}` : ""}
          </h2>
          <p className="mt-1 text-[14px] text-[#6B7280]">
            {isAdmin
              ? "Newsroom overview across all authors."
              : "Overview of your articles in the Travancore Post newsroom."}
          </p>
        </div>
        <Link href="/admin/articles/new">
          <Button leftIcon={<FiPlus className="h-4 w-4" />}>New article</Button>
        </Link>
      </div>

      {/* Status count cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {STAT_CARDS.map((card) => (
          <Link
            key={card.key}
            href="/admin/articles"
            className={`rounded-lg border border-[#E5E7EB] border-t-4 ${card.accent} bg-white p-4 shadow-xs transition-colors hover:border-[#14306E]/40`}
          >
            <p className="text-[12.5px] font-medium text-[#6B7280]">
              {card.label}
            </p>
            {loading || !stats ? (
              <div className="mt-2 h-7 w-12 animate-pulse rounded bg-[#E5E7EB]" />
            ) : (
              <p className="mt-1 text-[26px] font-bold text-[#111827]">
                {stats[card.key]}
              </p>
            )}
          </Link>
        ))}
      </div>

      {/* Admin: Waiting for review */}
      {isAdmin && (
        <div className="rounded-lg border border-[#E5E7EB] bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-4">
            <div className="flex items-center gap-2">
              <FiClock className="h-4 w-4 text-[#92400E]" />
              <h3 className="text-[15.5px] font-semibold text-[#111827]">
                Waiting for review
              </h3>
            </div>
            <Link
              href="/admin/articles"
              className="inline-flex items-center gap-1 text-[13px] font-medium text-[#14306E] hover:underline"
            >
              View all <FiArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="divide-y divide-[#E5E7EB] p-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="py-3">
                  <div className="h-4 w-64 animate-pulse rounded bg-[#E5E7EB]" />
                </div>
              ))}
            </div>
          ) : waitingReview.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-10 text-center text-[13.5px] text-[#6B7280]">
              <FiFileText className="mb-2 h-6 w-6 text-[#9CA3AF]" />
              No articles waiting for review.
            </div>
          ) : (
            <ul className="divide-y divide-[#E5E7EB]">
              {waitingReview.map((article) => (
                <li key={article._id}>
                  <Link
                    href={`/admin/articles/${article._id}/edit`}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[#F9FAFB]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <LanguageBadge language={article.language} />
                        <span
                          className={`truncate font-medium text-[#111827] ${
                            article.language === "ml" ? "font-ml" : ""
                          }`}
                        >
                          {article.title}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[12.5px] text-[#6B7280]">
                        By {article.author?.name ?? "Unknown"} ·{" "}
                        {article.category?.name?.en ?? "Uncategorized"}
                      </p>
                    </div>
                    <span className="whitespace-nowrap text-[12px] text-[#6B7280]">
                      Submitted {formatKolkataDateTime(article.updatedAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
