import type { AdFormatKey } from "@/types/api";

const FORMAT_LABELS: Record<AdFormatKey, string> = {
  "header-wide-box": "Header wide box",
  "header-box": "Header box",
  "hero-banner": "Hero banner",
  "bottom-left": "Bottom left",
  "bottom-right": "Bottom right",
  leaderboard: "Leaderboard",
  billboard: "Billboard",
  strip: "Strip",
  "square-box": "Square box",
  "tall-box": "Tall box",
  skyscraper: "Skyscraper",
};

export function getFormatLabel(format: AdFormatKey): string {
  return FORMAT_LABELS[format] ?? format;
}

export function FormatBadge({
  format,
  width,
  height,
}: {
  format: AdFormatKey;
  width?: number;
  height?: number;
}) {
  const label = getFormatLabel(format);
  return (
    <span className="inline-flex items-center gap-1 rounded bg-[#14306E]/10 px-2 py-0.5 text-[11.5px] font-medium text-[#14306E]">
      <span>{label}</span>
      {width && height && (
        <span className="font-mono text-[11px] opacity-80">
          {width}×{height}
        </span>
      )}
    </span>
  );
}
