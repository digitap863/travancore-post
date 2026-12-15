export const ROWS_PER_AD = 3;

export const SIDEBAR_TALL_AD_SLOT = "category-sidebar-tall";
export const SIDEBAR_SQUARE_AD_SLOT = "category-sidebar-square";
export const TOP_WIDE_AD_SLOT = "category-inline-wide";
export const FLAT_GRID_AD_SLOT = "category-inline-wide-2";

const SECTION_AD_SLOTS = [
  "category-inline-wide-2",
  "category-inline-wide-3",
] as const;

export interface SectionWithAd<T> {
  section: T;
  adSlotAfter: string | null;
}

/**
 * Computes ad placements for visible subcategory sections.
 * Inserts a wide ad slot after every `rowsPerAd` visible sections, never after
 * the final section, cycling through category-inline-wide-2 and category-inline-wide-3.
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
