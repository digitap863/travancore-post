export type AdFormatKey =
  | "leaderboard"
  | "billboard"
  | "strip"
  | "square-box"
  | "tall-box"
  | "skyscraper";

export interface AdFormatMobileSpec {
  hidden: boolean;
  width?: number;
  height?: number;
}

export interface AdFormatSpec {
  key: AdFormatKey;
  label: string;
  width: number;
  height: number;
  mobile: AdFormatMobileSpec;
}

export const AD_FORMATS: Record<AdFormatKey, AdFormatSpec> = {
  leaderboard: {
    key: "leaderboard",
    label: "Leaderboard (728×90)",
    width: 728,
    height: 90,
    mobile: { hidden: true },
  },
  billboard: {
    key: "billboard",
    label: "Billboard (970×90)",
    width: 970,
    height: 90,
    mobile: { hidden: true },
  },
  strip: {
    key: "strip",
    label: "Strip Banner (468×60 / Mobile 320×50)",
    width: 468,
    height: 60,
    mobile: { hidden: false, width: 320, height: 50 },
  },
  "square-box": {
    key: "square-box",
    label: "Square Box (300×250)",
    width: 300,
    height: 250,
    mobile: { hidden: false },
  },
  "tall-box": {
    key: "tall-box",
    label: "Tall Box (300×600)",
    width: 300,
    height: 600,
    mobile: { hidden: false },
  },
  skyscraper: {
    key: "skyscraper",
    label: "Skyscraper (160×600)",
    width: 160,
    height: 600,
    mobile: { hidden: false },
  },
};

export const AD_FORMAT_KEYS = Object.keys(AD_FORMATS) as AdFormatKey[];

export function getAdFormatSpec(format: AdFormatKey): AdFormatSpec {
  return AD_FORMATS[format];
}
