import mongoose from "mongoose";
import type { AuthenticatedUser } from "../../middleware/auth.js";
import { Ad } from "../../models/Ad.js";
import { Article } from "../../models/Article.js";
import { ArticleDailyView } from "../../models/ArticleDailyView.js";
import { Category } from "../../models/Category.js";
import { Event } from "../../models/Event.js";
import { Podcast } from "../../models/Podcast.js";
import { Slot } from "../../models/Slot.js";
import { Subcategory } from "../../models/Subcategory.js";
import { Tag } from "../../models/Tag.js";
import { User } from "../../models/User.js";
import { daysAgoIST, todayIST } from "../../utils/date.js";
import { getArticleStats } from "./article.service.js";
import { getAdminContactStats } from "./contact.service.js";

export interface DashboardReviewItem {
  id: string;
  title: string;
  authorName: string;
  categoryName: string;
  updatedAt: Date;
}

export interface DashboardTopArticle {
  id: string;
  title: string;
  slug: string;
  categoryName: string;
  viewCount: number;
  publishedAt: Date | null;
}

export interface DashboardViewsStats {
  total: number;
  today: number;
  last7Days: number;
}

export interface DashboardSystemStats {
  taxonomy: {
    categoriesActive: number;
    categoriesTotal: number;
    subcategoriesActive: number;
    subcategoriesTotal: number;
    tagsActive: number;
    tagsTotal: number;
  };
  podcasts: {
    total: number;
    published: number;
    draft: number;
    featured: number;
  };
  events: {
    total: number;
    published: number;
    draft: number;
    upcoming: number;
  };
  ads: {
    total: number;
    live: number;
    scheduled: number;
    paused: number;
    draft: number;
    ended: number;
    endingSoon: number;
    activeSlots: number;
    filledSlots: number;
    emptySlots: number;
  };
  messages: {
    new: number;
    read: number;
    replied: number;
    archived: number;
    total: number;
    last7Days: number;
    failedEmails: number;
  };
  users: {
    total: number;
    active: number;
    inactive: number;
    admins: number;
    editors: number;
  };
}

export interface DashboardStatsResponse {
  articles: {
    draft: number;
    review: number;
    scheduled: number;
    published: number;
    archived: number;
    total: number;
  };
  views: DashboardViewsStats;
  topArticles: DashboardTopArticle[];
  waitingForReview: DashboardReviewItem[];
  system: DashboardSystemStats | null;
}

async function getViewStats(
  articleMatch: Record<string, unknown>,
  today: string,
  sevenDaysAgo: string,
  isEditor: boolean,
): Promise<DashboardViewsStats> {
  const totalViewsAgg = await Article.aggregate<{ total: number }>([
    { $match: articleMatch },
    { $group: { _id: null, total: { $sum: "$viewCount" } } },
  ]);
  const total = totalViewsAgg[0]?.total ?? 0;

  let dailyMatch: Record<string, unknown> = { date: { $gte: sevenDaysAgo } };
  if (isEditor) {
    const ownedIds = await Article.find(articleMatch).distinct("_id");
    if (ownedIds.length === 0) {
      return { total, today: 0, last7Days: 0 };
    }
    dailyMatch = {
      articleId: { $in: ownedIds },
      date: { $gte: sevenDaysAgo },
    };
  }

  const dailyAgg = await ArticleDailyView.aggregate<{
    today: number;
    last7Days: number;
  }>([
    { $match: dailyMatch },
    {
      $group: {
        _id: null,
        today: {
          $sum: { $cond: [{ $eq: ["$date", today] }, "$views", 0] },
        },
        last7Days: { $sum: "$views" },
      },
    },
  ]);

  return {
    total,
    today: dailyAgg[0]?.today ?? 0,
    last7Days: dailyAgg[0]?.last7Days ?? 0,
  };
}

async function getAdminSystemStats(
  today: string,
): Promise<DashboardSystemStats> {
  const now = new Date();
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const startOfTodayIST = new Date(`${today}T00:00:00+05:30`);

  const [
    categoriesTotal,
    categoriesActive,
    subcategoriesTotal,
    subcategoriesActive,
    tagsTotal,
    tagsActive,
    podcastDocs,
    eventDocs,
    activeSlotDocs,
    adDocs,
    userDocs,
    messages,
  ] = await Promise.all([
    Category.countDocuments(),
    Category.countDocuments({ isActive: true }),
    Subcategory.countDocuments(),
    Subcategory.countDocuments({ isActive: true }),
    Tag.countDocuments(),
    Tag.countDocuments({ isActive: true }),
    Podcast.find().select("status isFeatured").lean(),
    Event.find().select("status eventDate endDate").lean(),
    Slot.find({ isActive: true }).select("key").lean(),
    Ad.find().select("status startDate endDate slots").lean(),
    User.find().select("role isActive").lean(),
    getAdminContactStats(),
  ]);

  const podcasts = {
    total: podcastDocs.length,
    published: podcastDocs.filter((p) => p.status === "published").length,
    draft: podcastDocs.filter((p) => p.status === "draft").length,
    featured: podcastDocs.filter(
      (p) => p.status === "published" && p.isFeatured,
    ).length,
  };

  const events = {
    total: eventDocs.length,
    published: eventDocs.filter((e) => e.status === "published").length,
    draft: eventDocs.filter((e) => e.status === "draft").length,
    upcoming: eventDocs.filter((e) => {
      if (e.status !== "published") return false;
      const effectiveEnd = e.endDate ?? e.eventDate;
      return effectiveEnd >= startOfTodayIST;
    }).length,
  };

  const activeSlotKeys = new Set(activeSlotDocs.map((s) => s.key));
  const filledSlotKeys = new Set<string>();
  let liveAds = 0;
  let scheduledAds = 0;
  let pausedAds = 0;
  let draftAds = 0;
  let endedAds = 0;
  let endingSoonAds = 0;

  for (const ad of adDocs) {
    if (ad.status === "draft") {
      draftAds += 1;
    } else if (ad.status === "paused") {
      pausedAds += 1;
    } else if (ad.status === "ended") {
      endedAds += 1;
    } else if (ad.status === "active") {
      if (ad.endDate <= now) {
        endedAds += 1;
      } else if (ad.startDate > now) {
        scheduledAds += 1;
      } else {
        liveAds += 1;
        if (ad.endDate <= sevenDaysFromNow) {
          endingSoonAds += 1;
        }
        for (const slotKey of ad.slots) {
          if (activeSlotKeys.has(slotKey)) {
            filledSlotKeys.add(slotKey);
          }
        }
      }
    }
  }

  const users = {
    total: userDocs.length,
    active: userDocs.filter((u) => u.isActive).length,
    inactive: userDocs.filter((u) => !u.isActive).length,
    admins: userDocs.filter((u) => u.role === "admin").length,
    editors: userDocs.filter((u) => u.role === "editor").length,
  };

  return {
    taxonomy: {
      categoriesActive,
      categoriesTotal,
      subcategoriesActive,
      subcategoriesTotal,
      tagsActive,
      tagsTotal,
    },
    podcasts,
    events,
    ads: {
      total: adDocs.length,
      live: liveAds,
      scheduled: scheduledAds,
      paused: pausedAds,
      draft: draftAds,
      ended: endedAds,
      endingSoon: endingSoonAds,
      activeSlots: activeSlotKeys.size,
      filledSlots: filledSlotKeys.size,
      emptySlots: activeSlotKeys.size - filledSlotKeys.size,
    },
    messages,
    users,
  };
}

export async function getDashboardStats(
  currentUser: AuthenticatedUser,
): Promise<DashboardStatsResponse> {
  const isAdmin = currentUser.role === "admin";
  const isEditor = currentUser.role === "editor";
  const articleMatch: Record<string, unknown> = isEditor
    ? { author: new mongoose.Types.ObjectId(currentUser.id) }
    : {};

  const today = todayIST();
  const sevenDaysAgo = daysAgoIST(6);

  const [articles, views, topRaw, reviewRaw, system] = await Promise.all([
    getArticleStats(currentUser),
    getViewStats(articleMatch, today, sevenDaysAgo, isEditor),
    Article.find({ ...articleMatch, status: "published" })
      .sort({ viewCount: -1, publishedAt: -1 })
      .limit(5)
      .select("title slug viewCount publishedAt category")
      .populate("category", "name")
      .lean(),
    isAdmin
      ? Article.find({ status: "review" })
          .sort({ updatedAt: -1 })
          .limit(5)
          .select("title updatedAt author category")
          .populate("author", "name")
          .populate("category", "name")
          .lean()
      : Promise.resolve([]),
    isAdmin ? getAdminSystemStats(today) : Promise.resolve(null),
  ]);

  const topArticles: DashboardTopArticle[] = topRaw.map((doc) => {
    const cat = doc.category as unknown as { name?: string } | null;
    return {
      id: doc._id.toString(),
      title: doc.title,
      slug: doc.slug,
      categoryName: cat?.name ?? "Uncategorized",
      viewCount: doc.viewCount ?? 0,
      publishedAt: doc.publishedAt ?? null,
    };
  });

  const waitingForReview: DashboardReviewItem[] = reviewRaw.map((doc) => {
    const author = doc.author as unknown as { name?: string } | null;
    const cat = doc.category as unknown as { name?: string } | null;
    return {
      id: doc._id.toString(),
      title: doc.title,
      authorName: author?.name ?? "Unknown",
      categoryName: cat?.name ?? "Uncategorized",
      updatedAt: doc.updatedAt,
    };
  });

  return {
    articles,
    views,
    topArticles,
    waitingForReview,
    system,
  };
}
