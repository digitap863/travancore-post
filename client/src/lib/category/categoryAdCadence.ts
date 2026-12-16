import { AD_SLOTS } from "@/constants/adSlots";

export const ROWS_PER_AD = 3;

export const SIDEBAR_TALL_AD_SLOT = AD_SLOTS.CATEGORY_01;
export const TOP_WIDE_AD_SLOT = AD_SLOTS.CATEGORY_02;
export const FLAT_GRID_AD_SLOT = AD_SLOTS.CATEGORY_03;

export const SUBCATEGORY_SQUARE_AD_SLOT = AD_SLOTS.SUBCATEGORY_01;
export const SUBCATEGORY_BOTTOM_AD_SLOT = AD_SLOTS.SUBCATEGORY_02;
export const SUBCATEGORY_TALL_AD_SLOT = AD_SLOTS.SUBCATEGORY_03;

const SECTION_AD_SLOTS = [
  AD_SLOTS.CATEGORY_03,
  AD_SLOTS.CATEGORY_04,
] as const;

export interface SectionWithAd<T> {
  section: T;
  adSlotAfter: string | null;
}

/**
 * Computes ad placements for visible subcategory sections.
 * Inserts a wide ad slot after every `rowsPerAd` visible sections, never after
 * the final section, cycling through category-03 and category-04.
 */
export function attachSectionAds<T>(
  visibleSections: T[],
  rowsPerAd: number = ROWS_PER_AD,
): SectionWithAd<T>[] {
  let adCount = 0;

  return visibleSections.map((section, index) => {
    const position = index + 1;
    const isLast = index === visibleSections.length - 1;
    const shouldShowAd =
      rowsPerAd > 0 && position % rowsPerAd === 0 && !isLast;

    if (!shouldShowAd) {
      return { section, adSlotAfter: null };
    }

    const slotKey = SECTION_AD_SLOTS[adCount % SECTION_AD_SLOTS.length]!;
    adCount += 1;
    return { section, adSlotAfter: slotKey };
  });
}
