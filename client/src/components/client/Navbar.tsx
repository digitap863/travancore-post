"use client";

/**
 * Travancore Post — site header
 *
 *  1. Top bar      (dark navy: Malayalam date/time, e-paper, advertise, phone, social icons)
 *  2. Masthead     (logo + auto-sliding ad banners + today's date)
 *  3. Main nav     (sticks to the top while scrolling)
 *       [≡ News] [‹]  all news categories in a swiper  [›] [More ▾]   LIVE TV · theme · search · account
 *       Hovering a category opens a FULL-WIDTH dropdown (sub-categories on the left, latest news on
 *       the right). The dropdown slides open between the two bars: the quick links bar stays
 *       visible and simply moves down with it.
 *  4. Quick links  (plain links, no dropdowns — meant to be managed from the admin panel)
 *
 * Put your files in /public:  /logo.png  and the banners listed in AD_BANNERS below.
 * Categories, sub-categories and links are placeholders — edit the data at the top of the file.
 *
 * Data hooks (replace the endpoints with your real ones):
 *   - GET /api/news/latest?category=<slug>&limit=3  ->  [{ id, title, href, image?, time? }]
 *   - GET /api/quick-links                           ->  [{ label, href }]
 * If an endpoint is missing or fails, sample data is shown instead.
 *
 * Needs react-icons >= 4.10 (fa6 icons).
 */

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import AdSlot from "@/components/client/ads/AdSlot";
import { SubscribeButton } from "@/components/client/SubscribeModal";
import { AD_SLOTS } from "@/constants/adSlots";
import { STATIC_VIDEO_ADS } from "@/constants/staticVideoAds";
import { api } from "@/lib/api";
import { buildCloudinaryUrl } from "@/lib/cloudinary";
import { timeAgo } from "@/lib/timeAgo";
import { fetchLatestCategoryArticlesClient } from "@/services/client/article.service";
import {
  FiMenu,
  FiX,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiSearch,
  FiSun,
  FiMoon,
  FiGlobe,
  FiZap,
  FiBookmark,
} from "react-icons/fi";
import {
  getActiveLanguage,
  switchGoogleTranslateLanguage,
} from "@/components/client/GoogleTranslate";
import { FaXTwitter, FaSquareFacebook, FaSquareInstagram } from "react-icons/fa6";
import { MdLiveTv } from "react-icons/md";
import {
  usePublicCategoryStore,
  type PublicCategory,
} from "@/stores/client/publicCategoryStore";

const DEFAULT_LIVE_TV_URL = "https://www.youtube.com/@travancoreportnews24";
const MAX_W = "max-w-[1400px]";
const NAV_ROW_H = 44; // px — height of the main nav row (the dropdown starts right below it)
const MORE_LABEL = "More"; // name of the right-hand dropdown

// Dropdown heights (px). The quick links bar moves down by the same amount while a dropdown is open.
const PANEL_H = { mega: 310, more: 150, search: 58 };
const EASE = "cubic-bezier(0.4, 0, 0.2, 1)";
const ANIM_MS = 260;

/* ------------------------------------------------------------------ */
/* Data (edit these)                                                   */
/* ------------------------------------------------------------------ */
// Categories are managed via usePublicCategoryStore (Zustand)

const MORE_ITEMS = [
  { label: "Video Production", href: "/video-production", desc: "Professional news, promo and corporate videos" },
  { label: "Advertisement", href: "/advertise", desc: "Advertise with Travancore Post" },
  { label: "Events", href: "/events", desc: "Upcoming and past events" },
  { label: "About Us", href: "/aboutus", desc: "Know our story and our team" },
  { label: "Contact Us", href: "/contactus", desc: "Get in touch with the newsroom" },
];

interface QuickLink {
  label: string;
  href: string;
}

// Default quick links — replace with links managed from the admin panel (see useQuickLinks)
const DEFAULT_QUICK_LINKS: QuickLink[] = [
  { label: "Ernakulam", href: "/category/ernakulam" },
  { label: "Latest News", href: "/category/latest-news" },
  { label: "Podcast", href: "/podcasts" },
  { label: "Videos", href: "/videos" },
  { label: "Movies", href: "/category/movies" },
  { label: "Sports", href: "/category/sports" },
  { label: "Business", href: "/category/business" },
  { label: "Crime", href: "/category/crime" },
  { label: "Lifestyle", href: "/category/lifestyle" },
  { label: "Tourism", href: "/category/tourism" },
];

interface NewsItem {
  id: string | number;
  title: string;
  href: string;
  image?: string;
  time?: string;
  /** The category / sub-category this story is filed under (e.g. "Malappuram"); shown on the card */
  categoryLabel?: string;
}

/* ------------------------------------------------------------------ */
/* Data hooks                                                          */
/* ------------------------------------------------------------------ */
const newsCache = new Map<string, NewsItem[]>();

/**
 * Latest news of a MAIN category, including every story filed under any of its sub-categories
 * (cached per slug). The API returns stories whose category is the slug OR one of its
 * sub-categories, newest first.
 */
function useLatestNews(slug: string) {
  const [result, setResult] = useState<{
    slug: string;
    items: NewsItem[];
  } | null>(null);

  const cached = newsCache.get(slug);
  const resolvedItems =
    cached ?? (result?.slug === slug ? result.items : null);
  const loading = resolvedItems === null;

  useEffect(() => {
    if (newsCache.has(slug)) return;
    let cancelled = false;

    fetchLatestCategoryArticlesClient({ category: slug, limit: 3 })
      .then((articles) => {
        const list: NewsItem[] = articles.slice(0, 3).map((a) => ({
          id: a.id,
          title: a.title,
          href: `/news/${a.slug || a.id}`,
          image: a.coverImage?.url
            ? buildCloudinaryUrl(a.coverImage.url, { width: 480 })
            : undefined,
          time: timeAgo(a.publishedAt, "ml"),
          categoryLabel: a.subcategory?.name ?? a.category?.name,
        }));
        newsCache.set(slug, list);
        if (!cancelled) {
          setResult({ slug, items: list });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResult({ slug, items: [] });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  return { items: resolvedItems ?? [], loading };
}

/** Quick links: pass `quickLinks` to <Navbar/> to override, otherwise they load from the API */
function useQuickLinks(override?: QuickLink[]) {
  const [links, setLinks] = useState<QuickLink[]>(override ?? DEFAULT_QUICK_LINKS);

  useEffect(() => {
    if (override) {
      setLinks(override);
      return;
    }
    let cancelled = false;
    fetch("/api/quick-links")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: QuickLink[]) => {
        if (!cancelled && Array.isArray(data) && data.length) setLinks(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [override]);

  return links;
}

/* ------------------------------------------------------------------ */
/* Date helpers                                                        */
/* ------------------------------------------------------------------ */
function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function malayalamDate(d: Date) {
  const weekday = new Intl.DateTimeFormat("ml-IN", { weekday: "long" }).format(d);
  const day = new Intl.DateTimeFormat("en-IN", { day: "numeric" }).format(d);
  const month = new Intl.DateTimeFormat("ml-IN", { month: "long" }).format(d);
  const time = d
    .toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })
    .replace(":", ".")
    .toLowerCase();
  return `${weekday}  ${day}- ${month}  ${time}`;
}

function englishDate(d: Date) {
  const weekday = d.toLocaleDateString("en-GB", { weekday: "long" });
  const day = d.getDate();
  const month = d.toLocaleDateString("en-GB", { month: "long" });
  return `${weekday}, ${day} ${month} ${d.getFullYear()}`;
}

/* ------------------------------------------------------------------ */
/* 1. Top bar                                                          */
/* ------------------------------------------------------------------ */
function TopBar({ now }: { now: Date | null }) {
  return (
    <div translate="no" className="notranslate bg-[#04162F] text-white">
      <div className={`mx-auto max-w-[1400px] flex h-[30px] ${MAX_W} items-center justify-between px-4 text-[12px]`}>
        <span className="truncate">{now ? malayalamDate(now) : "\u00A0"}</span>

        <div className="flex items-center gap-3 sm:gap-5">
          <Link href="/epaper" className="hidden hover:opacity-80 md:inline">
            ഇ- പേപ്പർ
          </Link>
          <Link href="/advertise" className="hidden hover:opacity-80 md:inline">
            പരസ്യത്തിന്
          </Link>
          <span className="hidden lg:inline">
            Ph: 98470 33403 / 98950 48018
          </span>

          <SubscribeButton
            label="Subscribe"
            className="h-[22px] rounded-full bg-[#C81E2B] px-3 text-[11px] font-semibold uppercase tracking-wide text-white hover:bg-[#A81823]"
          />

          <div className="flex items-center gap-4">
            <a href="#" aria-label="X" className="hover:opacity-80">
              <FaXTwitter className="h-[16px] w-[16px]" />
            </a>
            <a href="#" aria-label="Facebook" className="hover:opacity-80">
              <FaSquareFacebook className="h-[18px] w-[18px]" />
            </a>
            <a href="#" aria-label="Instagram" className="hover:opacity-80">
              <FaSquareInstagram className="h-[18px] w-[18px]" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Masthead: logo + company banner + ad + date                      */
/* ------------------------------------------------------------------ */
function Masthead({ now }: { now: Date | null }) {
  const adAnchorRef = useRef<HTMLDivElement | null>(null);
  const [isPinned, setIsPinned] = useState(false);

  useEffect(() => {
    const el = adAnchorRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setIsPinned(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div translate="no" className="notranslate bg-[#F5F6F8] dark:bg-[#0F172A]">
      <div className={`mx-auto ${MAX_W} px-4 pt-3 sm:pt-6`}>
        <div className="flex flex-col items-center gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <Link href="/" aria-label="Travancore Post home" className="shrink-0">
            <Image
              src="/images/logo.png"
              alt="Travancore Post"
              width={311}
              height={195}
              priority
              className="h-auto w-[165px] sm:w-[230px] lg:w-[311px]"
            />
          </Link>

          <div className="flex h-[115px] w-full min-w-0 items-center justify-center gap-1.5 sm:h-[155px] lg:h-[180px] lg:w-auto lg:justify-end">
            {/* Left header advertisement */}
            <AdSlot
              slotKey={AD_SLOTS.SITE_01}
              fallbackWidth={568}
              fallbackHeight={180}
              fallbackMobileHidden={false}
              eager
              className="h-full min-w-0 rounded-lg lg:w-[568px]"
            />

            {/* Right header advertisement (persists at top-right while scrolling on mobile & desktop) */}
            <div
              ref={adAnchorRef}
              className="h-full w-[195px] shrink-0 sm:w-[260px] lg:w-[305px]"
            >
              <div
                className={
                  isPinned
                    ? "fixed right-2 top-[116px] z-30 h-[112px] w-[190px] rounded-lg bg-white shadow-xl ring-1 ring-black/10 sm:right-3 sm:h-[135px] sm:w-[230px] lg:right-4 lg:top-[92px] lg:h-[180px] lg:w-[305px] dark:bg-[#0F172A] dark:ring-white/10"
                    : "h-full"
                }
              >
                <AdSlot
                  slotKey={AD_SLOTS.SITE_02}
                  fallbackWidth={305}
                  fallbackHeight={180}
                  fallbackMobileHidden={false}
                  eager
                  staticVideos={STATIC_VIDEO_ADS[AD_SLOTS.SITE_02]}
                  className="h-full w-full rounded-lg"
                />
              </div>
            </div>
          </div>
        </div>

        <p className="mt-3 pb-3 text-center text-[12px] text-[#9AA1AF] sm:mt-5" suppressHydrationWarning>
          {now ? englishDate(now) : "\u00A0"}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dropdown panels                                                     */
/* ------------------------------------------------------------------ */

/** Category dropdown: sub-categories on the left, latest news of the MAIN category on the right */
function MegaPanel({
  category,
  onClose,
}: {
  category: PublicCategory;
  onClose: () => void;
}) {
  // Always the main category's latest news (including stories filed under any sub-category).
  // Hovering a sub-category does NOT change it.
  const { items, loading } = useLatestNews(category.slug);
  const categoryLabel = category.name;

  return (
    <div className={`mx-auto grid h-full ${MAX_W} grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 px-4 py-5`}>
      {/* Left: title + sub-categories (plain links) */}
      <div className="flex min-h-0 flex-col">
        <Link
          href={`/category/${category.slug}`}
          onClick={onClose}
          className="w-fit text-[18px] font-bold uppercase tracking-wide text-[#1F2937] transition-colors hover:text-[#E53935] dark:text-white dark:hover:text-[#E53935]"
        >
          {categoryLabel}
        </Link>

        <ul className="tp-scroll mt-3 grid min-h-0 flex-1 grid-cols-2 content-start gap-x-8 overflow-y-auto pr-1">
          {category.subs.map((s) => (
            <li key={s.slug} className="border-t border-[#E5E7EB] dark:border-[#1E293B]">
              <Link
                href={`/category/${category.slug}/${s.slug}`}
                onClick={onClose}
                className="block py-3 text-[14px] font-medium uppercase tracking-wide text-[#374151] transition-colors hover:text-[#E53935] dark:text-white dark:hover:text-[#E53935]"
              >
                {s.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Right: latest news */}
      <div className="grid min-h-0 grid-cols-3 gap-5">
        {loading ? (
          [0, 1, 2].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[1.9/1] rounded-lg bg-[#E8EAF0] dark:bg-[#1E293B]" />
              <div className="mt-3 h-3 w-[92%] rounded bg-[#E8EAF0] dark:bg-[#1E293B]" />
              <div className="mt-2 h-3 w-[75%] rounded bg-[#E8EAF0] dark:bg-[#1E293B]" />
              <div className="mt-2 h-3 w-[55%] rounded bg-[#E8EAF0] dark:bg-[#1E293B]" />
            </div>
          ))
        ) : items.length === 0 ? (
          <div className="col-span-3 flex items-center justify-center text-[13px] text-[#6B7280] dark:text-white/75">
            No stories published in this category yet.
          </div>
        ) : (
          items.map((n) => (
            <div key={n.id} className="group min-w-0">
              <Link href={n.href} onClick={onClose} className="block">
                <div className="aspect-[1.9/1] overflow-hidden rounded-lg bg-[#E8EAF0] dark:bg-[#1E293B]">
                  {n.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={n.image}
                      alt={n.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                </div>
                <p className="mt-3 line-clamp-3 text-[14.5px] font-semibold leading-snug text-[#1F2937] transition-colors group-hover:text-[#E53935] dark:text-white dark:group-hover:text-[#E53935]">
                  {n.title}
                </p>
              </Link>
              <div className="mt-2.5 flex items-center justify-between">
                <span className="truncate text-[12px] font-medium uppercase tracking-wide text-[#3949AB] dark:text-[#93C5FD]">
                  {n.categoryLabel ?? categoryLabel}
                </span>
                <button
                  type="button"
                  aria-label="Save story"
                  className="cursor-pointer text-[#9CA3AF] transition-colors hover:text-[#1F2937] dark:text-white/70 dark:hover:text-[#E53935]"
                >
                  <FiBookmark className="h-[16px] w-[16px]" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/** "More" dropdown (plain cards, no icons) */
function MorePanel({ onClose }: { onClose: () => void }) {
  return (
    <div className={`mx-auto h-full ${MAX_W} px-4 py-5`}>
      <div className="grid h-full grid-cols-5 gap-4">
        {MORE_ITEMS.map(({ label, href, desc }) => (
          <Link
            key={label}
            href={href}
            onClick={onClose}
            className="group flex flex-col justify-center rounded-xl border border-[#E5E7EB] p-4 transition-colors hover:border-[#1F2937] dark:border-[#1E293B] dark:hover:border-[#475569]"
          >
            <p className="text-[15px] font-semibold text-[#1F2937] transition-colors group-hover:text-[#E53935] dark:text-white dark:group-hover:text-[#E53935]">
              {label}
            </p>
            <p className="mt-1.5 text-[12.5px] leading-snug text-[#6B7280] dark:text-white/75">
              {desc}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}

function SearchPanel({
  query,
  setQuery,
  onSubmit,
}: {
  query: string;
  setQuery: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="h-full">
      <div className={`mx-auto flex h-full ${MAX_W} items-center gap-3 px-4`}>
        <FiSearch className="h-4 w-4 shrink-0 text-[#9CA3AF]" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search news, videos, events…"
          className="h-10 flex-1 bg-transparent text-[14.5px] text-[#111827] outline-none placeholder:text-[#9CA3AF] dark:text-white"
        />
        <button type="submit" className="cursor-pointer text-[13px] font-semibold text-[#1565C0] dark:text-[#60A5FA]">
          Search
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Main nav (sticky) + 4. quick links                               */
/* ------------------------------------------------------------------ */
function MainNav({ quickLinks }: { quickLinks?: QuickLink[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const categories = usePublicCategoryStore((state) => state.categories);
  const storeQuickLinks = usePublicCategoryStore((state) => state.quickLinks);
  const fetchCategories = usePublicCategoryStore(
    (state) => state.fetchCategories,
  );

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openMobileItem, setOpenMobileItem] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [liveTvUrl, setLiveTvUrl] = useState(DEFAULT_LIVE_TV_URL);

  useEffect(() => {
    let cancelled = false;
    api
      .get<{ success?: boolean; data?: { url?: string } }>("/live-tv")
      .then(({ data }) => {
        const nextUrl = data?.data?.url?.trim();
        if (!cancelled && nextUrl) {
          setLiveTvUrl(nextUrl);
        }
      })
      .catch(() => {
        // Keep DEFAULT_LIVE_TV_URL fallback if API is unavailable.
      });
    return () => {
      cancelled = true;
    };
  }, []);
  const lang = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("tp-lang-change", onStoreChange);
      return () => window.removeEventListener("tp-lang-change", onStoreChange);
    },
    () => getActiveLanguage(),
    () => "ml" as const,
  );
  const dark = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("tp-theme-change", onStoreChange);
      window.addEventListener("storage", onStoreChange);
      return () => {
        window.removeEventListener("tp-theme-change", onStoreChange);
        window.removeEventListener("storage", onStoreChange);
      };
    },
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );

  // Which dropdown is open: a category slug, "more", or null
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (openTimer.current) clearTimeout(openTimer.current);
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };
  // Hover intent: switch instantly when a dropdown is already open, otherwise wait a moment
  const openMenuSoon = (key: string) => {
    clearTimers();
    if (openMenu) setOpenMenu(key);
    else openTimer.current = setTimeout(() => setOpenMenu(key), 90);
  };
  const closeSoon = () => {
    clearTimers();
    closeTimer.current = setTimeout(() => setOpenMenu(null), 160);
  };
  const closeNow = () => {
    clearTimers();
    setOpenMenu(null);
  };

  // Main-nav swiper
  const swiperRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);
  const updateArrows = () => {
    const el = swiperRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  };
  useEffect(() => {
    updateArrows();
    window.addEventListener("resize", updateArrows);
    return () => window.removeEventListener("resize", updateArrows);
  }, [categories]);
  const swipe = (dir: "left" | "right") =>
    swiperRef.current?.scrollBy({ left: dir === "left" ? -320 : 320, behavior: "smooth" });

  // close menus on route change
  useEffect(() => {
    setDrawerOpen(false);
    setOpenMenu(null);
    setSearchOpen(false);
  }, [pathname]);

  // Escape closes the dropdown / search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => () => clearTimers(), []);

  // lock page scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const themeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toggleTheme = () => {
    const next = !dark;
    const root = document.documentElement;
    if (themeTimer.current) clearTimeout(themeTimer.current);
    root.classList.add("theme-transition");
    root.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new Event("tp-theme-change"));
    themeTimer.current = setTimeout(() => {
      root.classList.remove("theme-transition");
    }, 320);
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  // ----- dropdown panel state (kept mounted so it can animate closed) -----
  const panelKey = openMenu ?? (searchOpen ? "search" : null);
  const [lastKey, setLastKey] = useState<string | null>(null);
  useEffect(() => {
    if (panelKey) setLastKey(panelKey);
  }, [panelKey]);
  const contentKey = panelKey ?? lastKey;
  const heightFor = (k: string | null) =>
    k === "search" ? PANEL_H.search : k === "more" ? PANEL_H.more : k ? PANEL_H.mega : 0;
  const panelH = heightFor(panelKey);
  const contentCategory = categories.find((c) => c.slug === contentKey);

  return (
    <>
      <style>{`
        @keyframes tp-panel-in { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
        .tp-scroll { scrollbar-width: thin; scrollbar-color: #CBD0DA transparent; }
        @media (prefers-reduced-motion: reduce) { .tp-motion { transition: none !important; animation: none !important; } }
      `}</style>

      <div
        translate="no"
        className="notranslate sticky top-0 z-40 border-t border-[#E5E7EB] bg-white dark:border-[#1E293B] dark:bg-[#111827]"
        onMouseEnter={() => closeTimer.current && clearTimeout(closeTimer.current)}
        onMouseLeave={closeSoon}
      >
        {/* Row 1 */}
        <div
          className={`relative z-20 mx-auto flex ${MAX_W} items-center bg-white px-4 dark:bg-[#111827]`}
          style={{ height: NAV_ROW_H }}
        >
          {/* Mobile: menu button */}
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setDrawerOpen(true)}
            className="-ml-2 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center text-[#1F2937] dark:text-[#E5E7EB] lg:hidden"
          >
            <FiMenu className="h-[22px] w-[22px]" />
          </button>

          {/* Desktop: News · ‹ swiper of all categories › · More ▾ */}
          <div className="hidden min-w-0 flex-1 items-center lg:flex">
            <Link
              href="/"
              onMouseEnter={closeNow}
              className={`mr-2 flex shrink-0 items-center gap-1.5 py-3 text-[13.5px] font-semibold transition-colors ${
                pathname === "/" ? "text-[#E53935]" : "text-[#E53935]"
              }`}
            >
              <FiMenu className="h-[15px] w-[15px]" />
              News
            </Link>

            <button
              type="button"
              aria-label="Scroll categories left"
              onClick={() => swipe("left")}
              disabled={!canLeft}
              className="mr-1 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#374151] transition-colors hover:bg-[#F1F3F8] disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent dark:text-white dark:hover:bg-[#1E293B]"
            >
              <FiChevronLeft className="h-[18px] w-[18px]" />
            </button>

            <nav
              ref={swiperRef}
              onScroll={updateArrows}
              aria-label="News categories"
              className="flex min-w-0 flex-1 items-center gap-6 overflow-x-auto scroll-smooth [&::-webkit-scrollbar]:hidden"
              style={{ scrollbarWidth: "none" }}
            >
              {categories.map((c) => {
                const open = openMenu === c.slug;
                const active = open || isActive(`/category/${c.slug}`);
                return (
                  <Link
                    key={c.slug}
                    href={`/category/${c.slug}`}
                    onMouseEnter={() => (c.subs.length ? openMenuSoon(c.slug) : closeNow())}
                    onFocus={() => (c.subs.length ? openMenuSoon(c.slug) : closeNow())}
                    aria-haspopup={c.subs.length ? "true" : undefined}
                    aria-expanded={c.subs.length ? open : undefined}
                    className={`shrink-0 whitespace-nowrap border-b-2 py-[10px] text-[13.5px] font-medium transition-colors ${
                      active
                        ? "border-[#E53935] text-[#E53935]"
                        : "border-transparent text-[#1F2937] hover:text-[#E53935] dark:text-white dark:hover:text-[#E53935]"
                    }`}
                  >
                    {c.name}
                  </Link>
                );
              })}
            </nav>

            <button
              type="button"
              aria-label="Scroll categories right"
              onClick={() => swipe("right")}
              disabled={!canRight}
              className="ml-1 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#374151] transition-colors hover:bg-[#F1F3F8] disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent dark:text-white dark:hover:bg-[#1E293B]"
            >
              <FiChevronRight className="h-[18px] w-[18px]" />
            </button>

            <button
              type="button"
              aria-expanded={openMenu === "more"}
              aria-haspopup="true"
              onMouseEnter={() => openMenuSoon("more")}
              onFocus={() => openMenuSoon("more")}
              onClick={() => (openMenu === "more" ? closeNow() : setOpenMenu("more"))}
              className={`ml-3 flex shrink-0 cursor-pointer items-center gap-1 py-3 text-[13.5px] font-medium transition-colors ${
                openMenu === "more"
                  ? "text-[#E53935]"
                  : "text-[#1F2937] hover:text-[#E53935] dark:text-white dark:hover:text-[#E53935]"
              }`}
            >
              {MORE_LABEL}
              <FiChevronDown
                className={`tp-motion h-[13px] w-[13px] text-[#6B7280] transition-transform duration-200 dark:text-white/75 ${
                  openMenu === "more" ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>

          {/* Right: LIVE TV · theme · search · account */}
          <div
            className="ml-auto flex shrink-0 items-center gap-3 pl-2 text-[#1F2937] dark:text-white sm:gap-4 sm:pl-4 lg:ml-0 lg:border-l lg:border-[#E5E7EB] lg:dark:border-[#1E293B] lg:pl-5"
            onMouseEnter={closeNow}
          >
            <a
              href={liveTvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#6B7280] transition-colors hover:text-[#1F2937] dark:text-white dark:hover:text-[#E53935]"
            >
              <MdLiveTv className="h-[18px] w-[18px] text-[#E53935]" />
              LIVE TV
            </a>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              className="cursor-pointer transition-colors hover:text-[#E53935] dark:hover:text-[#E53935]"
            >
              {dark ? <FiMoon className="h-[17px] w-[17px]" /> : <FiSun className="h-[17px] w-[17px]" />}
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search"
              aria-expanded={searchOpen}
              className="cursor-pointer transition-colors hover:text-[#E53935] dark:hover:text-[#E53935]"
            >
              <FiSearch className="h-[17px] w-[17px]" />
            </button>
            <button
              type="button"
              onClick={() =>
                switchGoogleTranslateLanguage(lang === "ml" ? "en" : "ml")
              }
              aria-label={
                lang === "ml"
                  ? "Translate news to English"
                  : "Switch news back to Malayalam"
              }
              title={
                lang === "ml"
                  ? "Translate news to English"
                  : "Switch news back to Malayalam"
              }
              className="flex cursor-pointer items-center gap-1 rounded border border-[#E5E7EB] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#374151] transition-colors hover:border-[#E53935] hover:text-[#E53935] dark:border-[#334155] dark:text-[#E5E7EB] dark:hover:border-[#E53935] dark:hover:text-[#E53935]"
            >
              <FiGlobe className="h-[13px] w-[13px]" />
              <span>{lang === "ml" ? "EN" : "മലയാളം"}</span>
            </button>
          </div>
        </div>

        {/* Dropdown panel: slides open right below the main row, over the page (no layout shift) */}
        <div
          aria-hidden={!panelKey}
          className={`tp-motion absolute inset-x-0 z-10 overflow-hidden bg-white dark:bg-[#111827] ${
            panelKey ? "border-t border-[#E5E7EB] dark:border-[#1E293B]" : "border-t border-transparent"
          }`}
          style={{
            top: NAV_ROW_H,
            height: panelH,
            boxSizing: "border-box",
            visibility: panelKey ? "visible" : "hidden",
            pointerEvents: panelKey ? "auto" : "none",
            transition: `height ${ANIM_MS}ms ${EASE}, visibility 0s linear ${panelKey ? 0 : ANIM_MS}ms`,
          }}
        >
          {contentKey && (
            <div key={contentKey} className="tp-motion h-full" style={{ animation: "tp-panel-in 220ms ease-out" }}>
              {contentKey === "search" ? (
                <SearchPanel query={query} setQuery={setQuery} onSubmit={submitSearch} />
              ) : contentKey === "more" ? (
                <MorePanel onClose={closeNow} />
              ) : contentCategory ? (
                <MegaPanel category={contentCategory} onClose={closeNow} />
              ) : null}
            </div>
          )}
        </div>

        {/* Mobile: horizontally scrollable categories strip */}
        {categories.length > 0 && (
          <nav
            aria-label="Categories"
            className="flex lg:hidden items-center gap-4 overflow-x-auto border-t border-[#EEF0F3] bg-white px-4 py-2 dark:border-[#1E293B] dark:bg-[#111827] [&::-webkit-scrollbar]:hidden"
            style={{ scrollbarWidth: "none" }}
          >
            <Link
              href="/"
              className={`shrink-0 whitespace-nowrap text-[12.5px] font-semibold transition-colors ${
                pathname === "/"
                  ? "text-[#E53935]"
                  : "text-[#1F2937] hover:text-[#E53935] dark:text-white dark:hover:text-[#E53935]"
              }`}
            >
              News
            </Link>
            {categories.map((c) => {
              const active = isActive(`/category/${c.slug}`);
              return (
                <Link
                  key={c.slug}
                  href={`/category/${c.slug}`}
                  className={`shrink-0 whitespace-nowrap border-b-2 pb-0.5 text-[12.5px] font-medium transition-colors ${
                    active
                      ? "border-[#E53935] text-[#E53935]"
                      : "border-transparent text-[#374151] hover:text-[#E53935] dark:text-white dark:hover:text-[#E53935]"
                  }`}
                >
                  {c.name}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Row 2: quick links — stays visible and moves down together with the dropdown */}
        {(quickLinks ? quickLinks.length > 0 : storeQuickLinks.length > 0) && (
          <div
            className="tp-motion relative z-20 border-y border-[#EEF0F3] bg-white dark:border-[#1E293B] dark:bg-[#111827]"
            style={{
              transform: `translateY(${panelH}px)`,
              transition: `transform ${ANIM_MS}ms ${EASE}`,
            }}
          >
            <div className={`mx-auto flex ${MAX_W} items-center justify-center px-4`}>
              <span className="mr-3 sm:mr-4 flex shrink-0 items-center gap-1.5 py-2 text-[11px] sm:text-[12px] font-semibold uppercase tracking-wide text-[#1F2937] dark:text-white">
                <FiZap className="h-[14px] w-[14px] text-[#E53935]" />
                Quick Links
              </span>
              <span className="mr-3 sm:mr-5 h-4 w-px shrink-0 bg-[#E5E7EB] dark:bg-[#1E293B]" />

              <nav
                aria-label="Quick links"
                className="flex min-w-0 items-center gap-4 sm:gap-6 overflow-x-auto [&::-webkit-scrollbar]:hidden"
                style={{ scrollbarWidth: "none" }}
              >
                {quickLinks
                  ? quickLinks.map((c) => {
                      const active = isActive(c.href);
                      return (
                        <Link
                          key={`${c.label}-${c.href}`}
                          href={c.href}
                          className={`shrink-0 whitespace-nowrap border-b-2 py-2 text-[12.5px] transition-colors ${
                            active
                              ? "border-[#1F2937] font-medium text-[#1F2937] dark:border-white dark:text-white"
                              : "border-transparent text-[#6B7280] hover:text-[#1F2937] dark:text-white dark:hover:text-[#E53935]"
                          }`}
                        >
                          {c.label}
                        </Link>
                      );
                    })
                  : storeQuickLinks.map((q) => {
                      const active = isActive(q.href);
                      return (
                        <Link
                          key={q.id}
                          href={q.href}
                          className={`shrink-0 whitespace-nowrap border-b-2 py-2 text-[12.5px] transition-colors ${
                            active
                              ? "border-[#1F2937] font-medium text-[#1F2937] dark:border-white dark:text-white"
                              : "border-transparent text-[#6B7280] hover:text-[#1F2937] dark:text-white dark:hover:text-[#E53935]"
                          }`}
                        >
                          {q.name}
                        </Link>
                      );
                    })}
              </nav>
            </div>
          </div>
        )}
      </div>

      {/* Mobile drawer */}
      <div
        translate="no"
        className={`notranslate fixed inset-0 z-50 lg:hidden ${drawerOpen ? "visible" : "invisible"}`}
        aria-hidden={!drawerOpen}
      >
        <div
          onClick={() => setDrawerOpen(false)}
          className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${
            drawerOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          className={`absolute left-0 top-0 flex h-full w-[82%] max-w-[330px] flex-col bg-white transition-transform duration-300 dark:bg-[#111827] ${
            drawerOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-[56px] shrink-0 items-center justify-between border-b border-[#E5E7EB] px-4 dark:border-[#1E293B]">
            <Image src="/images/logo.png" alt="Travancore Post" width={110} height={72} className="h-10 w-auto object-contain" />
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setDrawerOpen(false)}
              className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#1F2937] hover:text-[#E53935] dark:text-white dark:hover:text-[#E53935]"
            >
              <FiX className="h-[22px] w-[22px]" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-2 py-2">
            <div className="border-b border-[#F1F2F5] dark:border-[#1E293B]">
              <Link href="/" className="block px-3 py-3.5 text-[15px] font-semibold text-[#E53935]">
                News
              </Link>
            </div>

            {categories.map((c) => {
              const open = openMobileItem === c.slug;
              const catLabel = c.name;
              return (
                <div key={c.slug} className="border-b border-[#F1F2F5] dark:border-[#1E293B]">
                  <div className="flex items-center">
                    <Link
                      href={`/category/${c.slug}`}
                      className={`flex-1 px-3 py-3.5 text-[15px] font-medium transition-colors ${
                        isActive(`/category/${c.slug}`)
                          ? "text-[#E53935]"
                          : "text-[#1F2937] hover:text-[#E53935] dark:text-white dark:hover:text-[#E53935]"
                      }`}
                    >
                      {catLabel}
                    </Link>
                    {c.subs.length > 0 && (
                      <button
                        type="button"
                        aria-label={`Toggle ${catLabel}`}
                        onClick={() => setOpenMobileItem(open ? null : c.slug)}
                        className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#6B7280] dark:text-white/75"
                      >
                        <FiChevronDown className={`h-5 w-5 transition-transform ${open ? "rotate-180" : ""}`} />
                      </button>
                    )}
                  </div>

                  {open && (
                    <div className="pb-2 pl-6">
                      {c.subs.map((s) => (
                        <Link
                          key={s.slug}
                          href={`/category/${c.slug}/${s.slug}`}
                          className="block px-3 py-2.5 text-[14px] text-[#4B5563] transition-colors hover:text-[#E53935] dark:text-white dark:hover:text-[#E53935]"
                        >
                          {s.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {MORE_ITEMS.map((item) => (
              <div key={item.label} className="border-b border-[#F1F2F5] dark:border-[#1E293B]">
                <Link
                  href={item.href}
                  className={`block px-3 py-3.5 text-[15px] font-medium transition-colors ${
                    isActive(item.href)
                      ? "text-[#E53935]"
                      : "text-[#1F2937] hover:text-[#E53935] dark:text-white dark:hover:text-[#E53935]"
                  }`}
                >
                  {item.label}
                </Link>
              </div>
            ))}
          </nav>

          <div className="shrink-0 border-t border-[#E5E7EB] px-5 py-4 text-[13px] text-[#6B7280] dark:border-[#1E293B] dark:text-white/75 flex flex-col gap-0.5">
            <span>Ph: 98470 33403</span>
            <span className="pl-[26px]">98950 48018</span>
          </div>
        </aside>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Header (use this one)                                               */
/* ------------------------------------------------------------------ */
export default function Navbar({ quickLinks }: { quickLinks?: QuickLink[] }) {
  const now = useNow();

  // A fragment (no wrapper element): the main nav is `position: sticky`, and it can only stay stuck
  // for as long as its parent is on screen. Rendering it as a sibling of the page content (not
  // inside a short <header>) lets it stay at the top of the screen while the whole page scrolls.
  return (
    <>
      <div className="w-full bg-white dark:bg-[#0F172A]">
        <TopBar now={now} />
        <Masthead now={now} />
      </div>
      <MainNav quickLinks={quickLinks} />
    </>
  );
}