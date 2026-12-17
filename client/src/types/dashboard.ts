export interface DashboardArticleStats {
  draft: number;
  review: number;
  scheduled: number;
  published: number;
  archived: number;
  total: number;
}

export interface DashboardViewsStats {
  total: number;
  today: number;
  last7Days: number;
}

export interface DashboardTopArticle {
  id: string;
  title: string;
  slug: string;
  categoryName: string;
  viewCount: number;
  publishedAt: string | null;
}

export interface DashboardReviewItem {
  id: string;
  title: string;
  authorName: string;
  categoryName: string;
  updatedAt: string;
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
  articles: DashboardArticleStats;
  views: DashboardViewsStats;
  topArticles: DashboardTopArticle[];
  waitingForReview: DashboardReviewItem[];
  system: DashboardSystemStats | null;
}
