import { AD_SLOTS } from "@/constants/adSlots";

export interface StaticVideoAdItem {
  src: string;
  label: string;
  href?: string;
}

/**
 * Single central pool of static video ads.
 * Edit, add, or remove videos here and every mapped slot updates automatically.
 */
export const STATIC_VIDEO_POOL: readonly StaticVideoAdItem[] = [
  {
    src: "/videos/KERALA%20VISION%20FILM%2001%20UHD%20(1).mp4",
    label: "Kerala Vision",
  },
  {
    src: "/videos/Lazza%20Kulfi%20TVC%20(45%20Sec)%20(1).mp4",
    label: "Lazza Kulfi",
  },
  {
    src: "/videos/MBIFL%20Festival%20(1).mp4",
    label: "MBIFL Festival",
  },
  {
    src: "/videos/MYG_COCONUT_30_SEC%20(1).mp4",
    label: "myG Coconut",
  },
  {
    src: "/videos/MYG_FILM_01_LAPTOP_30_SEC.mp4",
    label: "myG Laptop",
  },
  {
    src: "/videos/MYG_HOME_APLAINCE_30_SEC%20(1).mp4",
    label: "myG Home Appliance",
  },
];

/**
 * Central static video ad mapping per slot.
 * Remove or empty a slot's array to fall back to the normal server ad / placeholder.
 */
export const STATIC_VIDEO_ADS: Partial<
  Record<string, readonly StaticVideoAdItem[]>
> = {
  [AD_SLOTS.SITE_02]: STATIC_VIDEO_POOL,
  [AD_SLOTS.HOME_06]: STATIC_VIDEO_POOL,
  [AD_SLOTS.HOME_03]: STATIC_VIDEO_POOL,
  [AD_SLOTS.SUBCATEGORY_01]: STATIC_VIDEO_POOL,
  [AD_SLOTS.ARTICLE_02]: STATIC_VIDEO_POOL,
  [AD_SLOTS.ARTICLE_03]: STATIC_VIDEO_POOL,
};
