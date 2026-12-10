export type HomeSectionComponent =
  | "LatestNews"
  | "NewsSectionTwoLeft"
  | "NewsSectionTwoRight"
  | "NewsCarousel"
  | "NewsImageGrid"
  | "NewsListGrid";

export interface HomeSectionConfig {
  id: string;
  title?: { en: string; ml: string };
  categorySlug: string | "all";
  limit: number;
  component: HomeSectionComponent;
}

export const HOME_SECTIONS: HomeSectionConfig[] = [
  {
    id: "hero-latest",
    title: { en: "Latest", ml: "ഏറ്റവും പുതിയത്" },
    categorySlug: "all",
    limit: 5,
    component: "LatestNews",
  },
  {
    id: "top-left-column",
    categorySlug: "kerala",
    limit: 8,
    component: "NewsSectionTwoLeft",
  },
  {
    id: "top-right-column",
    categorySlug: "politics",
    limit: 8,
    component: "NewsSectionTwoRight",
  },
  {
    id: "local-carousel",
    title: { en: "Local News", ml: "പ്രാദേശിക വാർത്തകൾ" },
    categorySlug: "local",
    limit: 10,
    component: "NewsCarousel",
  },
  {
    id: "business-grid",
    title: { en: "Business News", ml: "ബിസിനസ് വാർത്തകൾ" },
    categorySlug: "business",
    limit: 6,
    component: "NewsImageGrid",
  },
  {
    id: "mixed-list-health",
    categorySlug: "health",
    limit: 4,
    component: "NewsListGrid",
  },
  {
    id: "mixed-list-technology",
    categorySlug: "technology",
    limit: 4,
    component: "NewsListGrid",
  },
  {
    id: "mixed-list-movies",
    categorySlug: "movies-music",
    limit: 4,
    component: "NewsListGrid",
  },
  {
    id: "mixed-list-india",
    categorySlug: "india",
    limit: 4,
    component: "NewsListGrid",
  },
];
