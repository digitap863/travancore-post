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
  "header-wide-box": {
    key: "header-wide-box",
    label: "Header Wide Box (568×180)",
    width: 568,
    height: 180,
    mobile: { hidden: false },
  },
  "header-box": {
    key: "header-box",
    label: "Header Box (305×180)",
    width: 305,
    height: 180,
    mobile: { hidden: false },
  },
  "hero-banner": {
    key: "hero-banner",
    label: "Hero Banner (1000×184)",
    width: 1000,
    height: 184,
    mobile: { hidden: true },
  },
  "bottom-left": {
    key: "bottom-left",
    label: "Bottom Left (326×272)",
    width: 326,
    height: 272,
    mobile: { hidden: false },
  },
  "bottom-right": {
    key: "bottom-right",
    label: "Bottom Right (739×272)",
    width: 739,
    height: 272,
    mobile: { hidden: false },
  },
  leaderboard: {
    key: "leaderboard",
    label: "Leaderboard (728×90)",
    width: 728,
    height: 90,
    mobile: { hidden: true },
  },
  billboard: {
    key: "billboard",
    label: "Billboard (1352×169)",
    width: 1352,
    height: 169,
    mobile: { hidden: true },
  },
  strip: {
    key: "strip",
    label: "Strip Banner (1000×93 / Mobile 320×50)",
    width: 1000,
    height: 93,
    mobile: { hidden: false, width: 320, height: 50 },
  },
  "square-box": {
    key: "square-box",
    label: "Square Box (280×220)",
    width: 280,
    height: 220,
    mobile: { hidden: false },
  },
  "tall-box": {
    key: "tall-box",
    label: "Tall Box (280×440)",
    width: 280,
    height: 440,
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
