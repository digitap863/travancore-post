"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { IconType } from "react-icons";
import {
  FiAlertCircle,
  FiArrowRight,
  FiCalendar,
  FiClock,
  FiEye,
  FiFileText,
  FiFolder,
  FiMail,
  FiMic,
  FiMonitor,
  FiPlus,
  FiRefreshCw,
  FiUsers,
} from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { formatKolkataDateTime } from "@/lib/dateFormat";
import { dashboardService, getApiErrorMessage } from "@/services/adminApi";
import { useAuthStore } from "@/stores/admin/authStore";
import type { DashboardStatsResponse } from "@/types/api";

function fmt(n: number): string {
  return n.toLocaleString("en-IN");
}

interface KpiCard {
  label: string;
  value: number;
  subtitle: string;
  href: string;
  icon: IconType;
  accent: string;
}

interface ModuleCard {
  label: string;
  value: string;
  subtitle: string;
  href: string;
  icon: IconType;
}

export function Dashboard() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === "admin";

  const [data, setData] = useState<DashboardStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    dashboardService
      .getStats()
      .then((stats) => {
        if (cancelled) return;
        setData(stats);
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(getApiErrorMessage(err, "Failed to load dashboard stats."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    setError(null);
    try {
      const stats = await dashboardService.getStats();
      setData(stats);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load dashboard stats."));
    } finally {
      setRefreshing(false);
    }
  };

  const articles = data?.articles ?? {
    draft: 0,
    review: 0,
    scheduled: 0,
    published: 0,
    archived: 0,
    total: 0,
  };
  const views = data?.views ?? { total: 0, today: 0, last7Days: 0 };
  const topArticles = data?.topArticles ?? [];
  const waitingReview = data?.waitingForReview ?? [];
  const system = data?.system ?? null;

  const kpiCards: KpiCard[] =
    isAdmin && system
      ? [
          {
            label: "Published Articles",
            value: articles.published,
            subtitle: `${fmt(views.today)} views today · ${fmt(views.last7Days)} this week`,
            href: "/admin/articles",
            icon: FiFileText,
            accent: "border-t-[#14306E]",
          },
          {
            label: "Waiting for Review",
            value: articles.review,
            subtitle: `${fmt(articles.draft)} drafts · ${fmt(articles.scheduled)} scheduled`,
            href: "/admin/articles",
            icon: FiClock,
            accent:
              articles.review > 0
                ? "border-t-[#F59E0B]"
                : "border-t-[#6B7280]",
          },
          {
            label: "Live Ads",
            value: system.ads.live,
            subtitle:
              system.ads.endingSoon > 0
                ? `${fmt(system.ads.filledSlots)}/${fmt(system.ads.activeSlots)} slots filled · ${fmt(system.ads.endingSoon)} ending soon`
                : `${fmt(system.ads.filledSlots)}/${fmt(system.ads.activeSlots)} active slots filled`,
            href: "/admin/ads/map",
            icon: FiMonitor,
            accent: "border-t-[#16A34A]",
          },
          {
            label: "Unread Messages",
            value: system.messages.new,
            subtitle:
              system.messages.failedEmails > 0
                ? `${fmt(system.messages.last7Days)} this week · ${fmt(system.messages.failedEmails)} failed email(s)`
                : `${fmt(system.messages.last7Days)} received in last 7 days`,
            href: "/admin/messages",
            icon: FiMail,
            accent:
              system.messages.new > 0
                ? "border-t-[#C81E2B]"
                : "border-t-[#6B7280]",
          },
        ]
      : [
          {
            label: "Published Articles",
            value: articles.published,
            subtitle: `${fmt(articles.total)} total articles`,
            href: "/admin/articles",
            icon: FiFileText,
            accent: "border-t-[#16A34A]",
          },
          {
            label: "Drafts & Review",
            value: articles.draft + articles.review,
            subtitle: `${fmt(articles.draft)} drafts · ${fmt(articles.review)} in review`,
            href: "/admin/articles",
            icon: FiClock,
            accent: "border-t-[#F59E0B]",
          },
          {
            label: "Views (Last 7 Days)",
            value: views.last7Days,
            subtitle: `${fmt(views.today)} views today`,
            href: "/admin/articles",
            icon: FiEye,
            accent: "border-t-[#2563EB]",
          },
          {
            label: "All-Time Views",
            value: views.total,
            subtitle: "Cumulative readership on your stories",
            href: "/admin/articles",
            icon: FiEye,
            accent: "border-t-[#14306E]",
          },
        ];

  const moduleCards: ModuleCard[] = system
    ? [
        {
          label: "Podcasts",
          value: `${fmt(system.podcasts.published)} published`,
          subtitle: `${fmt(system.podcasts.draft)} drafts`,
          href: "/admin/podcasts",
          icon: FiMic,
        },
        {
          label: "Events",
          value: `${fmt(system.events.upcoming)} upcoming`,
          subtitle: `${fmt(system.events.published)} published · ${fmt(system.events.draft)} drafts`,
          href: "/admin/events",
          icon: FiCalendar,
        },
        {
          label: "Categories & Tags",
          value: `${fmt(system.taxonomy.categoriesActive)} categories`,
          subtitle: `${fmt(system.taxonomy.tagsActive)} active tags`,
          href: "/admin/categories",
          icon: FiFolder,
        },
        {
          label: "Team",
          value: `${fmt(system.users.active)} active users`,
          subtitle: `${fmt(system.users.admins)} admin · ${fmt(system.users.editors)} editor`,
          href: "/admin/users",
          icon: FiUsers,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div className="flex flex-col gap-3 rounded-lg border border-[#E5E7EB] bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[20px] font-semibold text-[#111827]">
            Welcome back{user ? `, ${user.name}` : ""}
          </h2>
          <p className="mt-0.5 text-[13.5px] text-[#6B7280]">
            {isAdmin
              ? "Key numbers and items that need attention today."
              : "Your stories and readership overview."}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={
              <FiRefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
            }
            onClick={() => void handleRefresh()}
            disabled={loading || refreshing}
          >
            Refresh
          </Button>
          <Link href="/admin/articles/new">
            <Button leftIcon={<FiPlus className="h-4 w-4" />}>New article</Button>
          </Link>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#C81E2B]/30 bg-white px-5 py-3.5"
        >
          <div className="flex items-center gap-2 text-[13.5px] text-[#C81E2B]">
            <FiAlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void handleRefresh()}
          >
            Retry
          </Button>
        </div>
      )}

      {/* Primary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-[#E5E7EB] border-t-4 border-t-[#E5E7EB] bg-white p-5 shadow-xs"
              >
                <div className="h-3.5 w-28 animate-pulse rounded bg-[#E5E7EB]" />
                <div className="mt-3 h-8 w-16 animate-pulse rounded bg-[#E5E7EB]" />
                <div className="mt-2 h-3 w-40 animate-pulse rounded bg-[#E5E7EB]" />
              </div>
            ))
          : kpiCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.label}
                  href={card.href}
                  className={`group rounded-lg border border-[#E5E7EB] border-t-4 ${card.accent} bg-white p-5 shadow-xs transition-colors hover:border-[#14306E]/40`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-medium text-[#6B7280]">
                      {card.label}
                    </span>
                    <Icon className="h-4 w-4 text-[#9CA3AF] group-hover:text-[#14306E]" />
                  </div>
                  <p className="mt-2 text-[28px] font-bold leading-none text-[#111827]">
                    {fmt(card.value)}
                  </p>
                  <p className="mt-2.5 text-[12px] text-[#6B7280]">
                    {card.subtitle}
                  </p>
                </Link>
              );
            })}
      </div>

      {/* Work Queues & Top Articles */}
      <div
        className={`grid grid-cols-1 gap-5 ${isAdmin ? "lg:grid-cols-2" : ""}`}
      >
        {/* Admin: Waiting for review */}
        {isAdmin && (
          <div className="rounded-lg border border-[#E5E7EB] bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <FiClock className="h-4 w-4 text-[#92400E]" />
                <h3 className="text-[15px] font-semibold text-[#111827]">
                  Waiting for Review
                </h3>
              </div>
              <Link
                href="/admin/articles"
                className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#14306E] hover:underline"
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
                  <li key={article.id}>
                    <Link
                      href={`/admin/articles/${article.id}/edit`}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[#F9FAFB]"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-ml truncate text-[14px] font-medium text-[#111827]">
                          {article.title}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#6B7280]">
                          By {article.authorName} · {article.categoryName}
                        </p>
                      </div>
                      <span className="whitespace-nowrap text-[12px] text-[#6B7280]">
                        {formatKolkataDateTime(article.updatedAt)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Top Articles by Views */}
        <div className="rounded-lg border border-[#E5E7EB] bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-3.5">
            <div className="flex items-center gap-2">
              <FiEye className="h-4 w-4 text-[#14306E]" />
              <h3 className="text-[15px] font-semibold text-[#111827]">
                Top Published Articles
              </h3>
            </div>
            <Link
              href="/admin/articles"
              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#14306E] hover:underline"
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
          ) : topArticles.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-10 text-center text-[13.5px] text-[#6B7280]">
              <FiFileText className="mb-2 h-6 w-6 text-[#9CA3AF]" />
              No published articles yet.
            </div>
          ) : (
            <ul className="divide-y divide-[#E5E7EB]">
              {topArticles.map((article, idx) => (
                <li key={article.id}>
                  <Link
                    href={`/admin/articles/${article.id}/edit`}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[#F9FAFB]"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6] text-[11.5px] font-semibold text-[#374151]">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-ml truncate text-[14px] font-medium text-[#111827]">
                          {article.title}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#6B7280]">
                          {article.categoryName}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[12px] font-semibold text-[#14306E]">
                      <FiEye className="h-3 w-3" />
                      {fmt(article.viewCount)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Admin: Compact Other Sections */}
      {isAdmin && system && !loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {moduleCards.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className="group flex items-start justify-between rounded-lg border border-[#E5E7EB] bg-white p-4 shadow-xs transition-colors hover:border-[#14306E]/40"
              >
                <div>
                  <p className="text-[12.5px] font-medium text-[#6B7280]">
                    {item.label}
                  </p>
                  <p className="mt-1 text-[17px] font-semibold text-[#111827]">
                    {item.value}
                  </p>
                  <p className="mt-1 text-[12px] text-[#6B7280]">
                    {item.subtitle}
                  </p>
                </div>
                <Icon className="mt-0.5 h-4 w-4 text-[#9CA3AF] group-hover:text-[#14306E]" />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
