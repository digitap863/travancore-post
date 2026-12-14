"use client";

import { FiSearch } from "react-icons/fi";
import { getFormatLabel } from "@/components/ui/FormatBadge";
import type { AdFormatKey, AdSlot, ComputedAdState } from "@/types/api";

const FORMAT_OPTIONS: AdFormatKey[] = [
  "header-wide-box",
  "header-box",
  "hero-banner",
  "bottom-left",
  "bottom-right",
  "leaderboard",
  "billboard",
  "strip",
  "square-box",
  "tall-box",
  "skyscraper",
];

interface AdFiltersProps {
  advertiserSearch: string;
  stateFilter: "" | ComputedAdState;
  slotFilter: string;
  layoutFilter: string;
  formatFilter: "" | AdFormatKey;
  slots: AdSlot[];
  layouts: string[];
  onSearchChange: (value: string) => void;
  onStateChange: (value: "" | ComputedAdState) => void;
  onSlotChange: (value: string) => void;
  onLayoutChange: (value: string) => void;
  onFormatChange: (value: "" | AdFormatKey) => void;
}

export function AdFilters({
  advertiserSearch,
  stateFilter,
  slotFilter,
  layoutFilter,
  formatFilter,
  slots,
  layouts,
  onSearchChange,
  onStateChange,
  onSlotChange,
  onLayoutChange,
  onFormatChange,
}: AdFiltersProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <div className="relative">
        <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
        <input
          type="search"
          value={advertiserSearch}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search advertiser or title…"
          aria-label="Search ads"
          className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white pl-9 pr-3 text-[13.5px] outline-none focus:border-[#14306E]"
        />
      </div>

      <select
        aria-label="Filter by state"
        value={stateFilter}
        onChange={(e) => onStateChange(e.target.value as "" | ComputedAdState)}
        className="h-10 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] outline-none focus:border-[#14306E]"
      >
        <option value="">All states</option>
        <option value="live">Live</option>
        <option value="scheduled">Scheduled</option>
        <option value="paused">Paused</option>
        <option value="ended">Ended</option>
        <option value="draft">Draft</option>
      </select>

      <select
        aria-label="Filter by slot"
        value={slotFilter}
        onChange={(e) => onSlotChange(e.target.value)}
        className="h-10 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] outline-none focus:border-[#14306E]"
      >
        <option value="">All slots</option>
        {slots.map((s) => (
          <option key={s.key} value={s.key}>
            {s.name} ({s.key})
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by layout"
        value={layoutFilter}
        onChange={(e) => onLayoutChange(e.target.value)}
        className="h-10 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] outline-none focus:border-[#14306E]"
      >
        <option value="">All layouts</option>
        {layouts.map((l) => (
          <option key={l} value={l}>
            {l}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by format"
        value={formatFilter}
        onChange={(e) => onFormatChange(e.target.value as "" | AdFormatKey)}
        className="h-10 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] outline-none focus:border-[#14306E]"
      >
        <option value="">All formats</option>
        {FORMAT_OPTIONS.map((f) => (
          <option key={f} value={f}>
            {getFormatLabel(f)}
          </option>
        ))}
      </select>
    </div>
  );
}
