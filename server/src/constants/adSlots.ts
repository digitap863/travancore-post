import type { AdFormatKey } from "./adFormats.js";

export const SLOT_KEY_REGEX = /^[a-z]+(-[a-z]+)*-\d{2}$/;

export interface SeedSlotDefinition {
  key: string;
  name: string;
  description: string;
  layout: string;
  format: AdFormatKey;
  order: number;
}

export const SEED_SLOTS: SeedSlotDefinition[] = [
  // Site (global)
  {
    key: "site-01",
    name: "Site 01: Header left banner",
    description: "Left banner in the site top masthead (Navbar), desktop and mobile",
    layout: "site",
    format: "header-wide-box",
    order: 1,
  },
  {
    key: "site-02",
    name: "Site 02: Header right banner",
    description: "Right banner in the site top masthead (Navbar), desktop and mobile",
    layout: "site",
    format: "header-box",
    order: 2,
  },
  {
    key: "site-03",
    name: "Site 03: Footer billboard",
    description: "Wide billboard below the mixed news list above Podcasts/footer (NewsListGrid), desktop only",
    layout: "site",
    format: "billboard",
    order: 3,
  },

  // Home
  {
    key: "home-01",
    name: "Home 01: Below hero",
    description: "Wide banner directly below the Latest News hero block (NewsSectionOne), desktop only",
    layout: "home",
    format: "hero-banner",
    order: 1,
  },
  {
    key: "home-02",
    name: "Home 02: Sidebar tall",
    description: "Upper tall sidebar box beside the two category columns (NewsRow)",
    layout: "home",
    format: "tall-box",
    order: 2,
  },
  {
    key: "home-03",
    name: "Home 03: Sidebar square",
    description: "Lower square sidebar box stacked under Home 02 (NewsRow)",
    layout: "home",
    format: "square-box",
    order: 3,
  },
  {
    key: "home-04",
    name: "Home 04: Mid-page billboard",
    description: "Full-width billboard below the two-column category block (NewsSectionTwo), desktop only",
    layout: "home",
    format: "billboard",
    order: 4,
  },
  {
    key: "home-05",
    name: "Home 05: Mid-page strip",
    description: "Strip banner below the Local News carousel (CarouselSection), mobile 320x50",
    layout: "home",
    format: "strip",
    order: 5,
  },
  {
    key: "home-06",
    name: "Home 06: Bottom left box",
    description: "Left ad box in the bottom two-column AdRow above VideoProductionBanner",
    layout: "home",
    format: "bottom-left",
    order: 6,
  },
  {
    key: "home-07",
    name: "Home 07: Bottom right banner",
    description: "Right wide banner in the bottom two-column AdRow above VideoProductionBanner",
    layout: "home",
    format: "bottom-right",
    order: 7,
  },

  // Category
  {
    key: "category-01",
    name: "Category 01: Sidebar tall",
    description: "Tall sidebar box right of the category hero block (CategoryHero)",
    layout: "category",
    format: "tall-box",
    order: 1,
  },
  {
    key: "category-02",
    name: "Category 02: Below hero billboard",
    description: "Wide billboard below the category hero block (CategoryHero), desktop only",
    layout: "category",
    format: "billboard",
    order: 2,
  },
  {
    key: "category-03",
    name: "Category 03: Inline billboard A",
    description: "Wide billboard after every 3 subcategory sections or row 3 of flat grid (SubCategorySections / CategoryLatestGrid), desktop only",
    layout: "category",
    format: "billboard",
    order: 3,
  },
  {
    key: "category-04",
    name: "Category 04: Inline billboard B",
    description: "Alternating wide billboard between subcategory sections (SubCategorySections), desktop only",
    layout: "category",
    format: "billboard",
    order: 4,
  },

  // Subcategory
  {
    key: "subcategory-01",
    name: "Subcategory 01: Sidebar square",
    description: "Top square box in the subcategory page sidebar (SubCategoryPage)",
    layout: "subcategory",
    format: "square-box",
    order: 1,
  },
  {
    key: "subcategory-02",
    name: "Subcategory 02: Bottom billboard",
    description: "Wide billboard below the subcategory article list (SubCategoryPage), desktop only",
    layout: "subcategory",
    format: "billboard",
    order: 2,
  },
  {
    key: "subcategory-03",
    name: "Subcategory 03: Sidebar tall",
    description: "Lower tall box in the subcategory page sidebar below the WhatsApp card (SubCategoryPage)",
    layout: "subcategory",
    format: "tall-box",
    order: 3,
  },

  // Tag
  {
    key: "tag-01",
    name: "Tag 01: Top strip",
    description: "Top strip banner on tag listing pages (/tag/[slug]), mobile 320x50",
    layout: "tag",
    format: "strip",
    order: 1,
  },

  // Article
  {
    key: "article-01",
    name: "Article 01: Sidebar tall",
    description: "Top tall box in the article detail right sidebar beside the headline (NewsDetail)",
    layout: "article",
    format: "tall-box",
    order: 1,
  },
  {
    key: "article-02",
    name: "Article 02: Inline body",
    description: "Square box inside article body after the second paragraph (NewsDetail)",
    layout: "article",
    format: "square-box",
    order: 2,
  },
  {
    key: "article-03",
    name: "Article 03: Sidebar square",
    description: "Lower square box in the article detail sidebar below Recommended (NewsDetail)",
    layout: "article",
    format: "square-box",
    order: 3,
  },
  {
    key: "article-04",
    name: "Article 04: Bottom leaderboard",
    description: "Wide leaderboard banner below the article detail layout (NewsDetail), desktop only",
    layout: "article",
    format: "leaderboard",
    order: 4,
  },

  // Search
  {
    key: "search-01",
    name: "Search 01: Top strip",
    description: "Strip banner above the search bar (SearchResults), mobile 320x50",
    layout: "search",
    format: "strip",
    order: 1,
  },

  // Podcasts list
  {
    key: "podcasts-01",
    name: "Podcasts 01: Top strip",
    description: "Strip banner below the Podcasts page heading (PodcastsListClient), mobile 320x50",
    layout: "podcasts",
    format: "strip",
    order: 1,
  },

  // Podcast detail
  {
    key: "podcast-01",
    name: "Podcast 01: Left skyscraper",
    description: "Left skyscraper rail beside the video player on podcast detail pages, desktop only",
    layout: "podcast",
    format: "skyscraper",
    order: 1,
  },
  {
    key: "podcast-02",
    name: "Podcast 02: Right skyscraper",
    description: "Right skyscraper rail beside the video player on podcast detail pages, desktop only",
    layout: "podcast",
    format: "skyscraper",
    order: 2,
  },

  // Events list
  {
    key: "events-01",
    name: "Events 01: Top strip",
    description: "Strip banner below the Events page heading (EventsPage), mobile 320x50",
    layout: "events",
    format: "strip",
    order: 1,
  },
];

export const OLD_TO_NEW_SLOT_KEY: Record<string, string> = {
  "site-header-left": "site-01",
  "site-header-banner": "site-02",
  "site-footer-banner": "site-03",

  "home-hero-below": "home-01",
  "home-sidebar-tall": "home-02",
  "home-sidebar-square": "home-03",
  "home-mid-wide": "home-04",
  "home-mid-strip": "home-05",
  "home-bottom-left": "home-06",
  "home-bottom-right": "home-07",

  "category-sidebar-tall": "category-01",
  "category-inline-wide": "category-02",
  "category-inline-wide-2": "category-03",
  "category-inline-wide-3": "category-04",

  "category-sidebar-square": "subcategory-01",

  "article-sidebar-tall": "article-01",
  "article-inline": "article-02",
  "article-sidebar-square": "article-03",
  "article-bottom-wide": "article-04",

  "search-top-strip": "search-01",

  "podcast-sidebar-left": "podcast-01",
  "podcast-sidebar-right": "podcast-02",
};

export const OLD_TO_NEW_LAYOUT: Record<string, string> = {
  "category-default": "category",
};

export const RETIRED_SLOT_KEYS = [
  "home-business-top",
  "home-podcast-top",
] as const;

export function validateSeedSlots(slots: SeedSlotDefinition[]): void {
  const seenKeys = new Set<string>();
  const seenNumbersByLayout = new Map<string, Set<string>>();

  for (const slot of slots) {
    if (!SLOT_KEY_REGEX.test(slot.key)) {
      throw new Error(
        `Invalid slot key "${slot.key}": must match ^[a-z]+(-[a-z]+)*-\\d{2}$`,
      );
    }

    if (seenKeys.has(slot.key)) {
      throw new Error(`Duplicate slot key "${slot.key}" in SEED_SLOTS`);
    }
    seenKeys.add(slot.key);

    const lastDash = slot.key.lastIndexOf("-");
    const prefix = slot.key.slice(0, lastDash);
    const num = slot.key.slice(lastDash + 1);

    if (prefix !== slot.layout) {
      throw new Error(
        `Slot key "${slot.key}" prefix "${prefix}" does not match layout "${slot.layout}"`,
      );
    }

    const layoutNums = seenNumbersByLayout.get(slot.layout) ?? new Set<string>();
    if (layoutNums.has(num)) {
      throw new Error(
        `Duplicate slot number "${num}" within layout "${slot.layout}" (key "${slot.key}")`,
      );
    }
    layoutNums.add(num);
    seenNumbersByLayout.set(slot.layout, layoutNums);
  }
}
