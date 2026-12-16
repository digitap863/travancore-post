import type { ArticleCategoryRef } from "./article";

export type AdFormatKey =
  | "header-wide-box"
  | "header-box"
  | "hero-banner"
  | "bottom-left"
  | "bottom-right"
  | "leaderboard"
  | "billboard"
  | "strip"
  | "square-box"
  | "tall-box"
  | "skyscraper";

export type AdStatus = "draft" | "active" | "paused" | "ended";
export type ComputedAdState = "draft" | "paused" | "scheduled" | "live" | "ended";

export interface AdSlot {
  id: string;
  key: string;
  name: string;
  description?: string;
  layout: string;
  format: AdFormatKey;
  width: number;
  height: number;
  mobile: {
    hidden: boolean;
    width?: number;
    height?: number;
  };
  isActive: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdLayoutSummary {
  layout: string;
  slotCount: number;
  activeSlotCount: number;
}

export interface SlotMapLiveAd {
  id: string;
  title: string;
  advertiserName: string;
  thumbnail?: string;
  weight: number;
  endDate: string;
}

export interface SlotMapItem {
  id: string;
  key: string;
  name: string;
  description?: string;
  format: AdFormatKey;
  width: number;
  height: number;
  isActive: boolean;
  liveAds: SlotMapLiveAd[];
  upcomingCount: number;
  empty: boolean;
}

export type SlotMapByLayout = Record<string, SlotMapItem[]>;

export interface AdCreative {
  url: string;
  publicId: string;
  alt: string;
  width: number;
  height: number;
}

export interface AdTargeting {
  layouts: string[];
  categories: ArticleCategoryRef[] | string[];
}

export interface AdSlotSummary {
  key: string;
  name: string;
  description: string;
  layout: string;
  format: AdFormatKey;
  width: number;
  height: number;
  isActive: boolean;
}

export interface Ad {
  id: string;
  advertiserName: string;
  title: string;
  creative: AdCreative;
  mobileCreative?: AdCreative;
  targetUrl: string;
  slots: string[];
  slotDetails?: AdSlotSummary[];
  targeting: AdTargeting;
  startDate: string;
  endDate: string;
  status: AdStatus;
  state: ComputedAdState;
  weight: number;
  createdBy: { _id: string; name: string } | string;
  createdAt: string;
  updatedAt: string;
}
