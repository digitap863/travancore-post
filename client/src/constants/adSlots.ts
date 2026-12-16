export const AD_LAYOUTS = {
  SITE: "site",
  HOME: "home",
  CATEGORY: "category",
  SUBCATEGORY: "subcategory",
  TAG: "tag",
  ARTICLE: "article",
  SEARCH: "search",
  PODCASTS: "podcasts",
  PODCAST: "podcast",
  EVENTS: "events",
} as const;

export const AD_SLOTS = {
  // Global site masthead & footer
  SITE_01: "site-01",
  SITE_02: "site-02",
  SITE_03: "site-03",

  // Home page
  HOME_01: "home-01",
  HOME_02: "home-02",
  HOME_03: "home-03",
  HOME_04: "home-04",
  HOME_05: "home-05",
  HOME_06: "home-06",
  HOME_07: "home-07",

  // Category page
  CATEGORY_01: "category-01",
  CATEGORY_02: "category-02",
  CATEGORY_03: "category-03",
  CATEGORY_04: "category-04",

  // Subcategory page
  SUBCATEGORY_01: "subcategory-01",
  SUBCATEGORY_02: "subcategory-02",
  SUBCATEGORY_03: "subcategory-03",

  // Tag page (reserved)
  TAG_01: "tag-01",

  // Article detail view
  ARTICLE_01: "article-01",
  ARTICLE_02: "article-02",
  ARTICLE_03: "article-03",
  ARTICLE_04: "article-04",

  // Search page
  SEARCH_01: "search-01",

  // Podcasts listing page
  PODCASTS_01: "podcasts-01",

  // Podcast detail view
  PODCAST_01: "podcast-01",
  PODCAST_02: "podcast-02",

  // Events page
  EVENTS_01: "events-01",
} as const;
