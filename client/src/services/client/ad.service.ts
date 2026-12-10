import { api } from "@/lib/api";
import type { ArticleLanguage } from "@/types/article";

export interface PublicPageAdCreative {
  url: string;
  alt: string;
  width: number;
  height: number;
}

export interface PublicPageAd {
  id: string;
  creative: PublicPageAdCreative;
  mobileCreative: PublicPageAdCreative | null;
  targetUrl: string;
  sponsored: true;
}

export interface PublicPageSlot {
  width: number;
  height: number;
  mobile: {
    hidden: boolean;
    width?: number;
    height?: number;
  };
  ad: PublicPageAd | null;
}

export type PublicPageSlotsMap = Record<string, PublicPageSlot>;

interface PublicPageAdsApiResponse {
  success: boolean;
  data?: {
    slots: PublicPageSlotsMap;
  };
}

export async function fetchPublicPageAds(params: {
  layout: string;
  lang: ArticleLanguage;
  category?: string;
}): Promise<PublicPageSlotsMap> {
  const { data } = await api.get<PublicPageAdsApiResponse>("/ads/page", {
    params: {
      layout: params.layout,
      lang: params.lang,
      ...(params.category ? { category: params.category } : {}),
    },
  });

  if (!data?.success || !data.data?.slots) {
    throw new Error("Failed to load page ads");
  }

  return data.data.slots;
}
