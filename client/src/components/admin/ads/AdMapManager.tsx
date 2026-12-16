"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  FiAlertCircle,
  FiChevronDown,
  FiPlus,
  FiRefreshCw,
} from "react-icons/fi";
import { AdMapSummary } from "@/components/admin/ads/AdMapSummary";
import { SlotCard } from "@/components/admin/ads/SlotCard";
import { Button } from "@/components/ui/Button";
import { getFormatLabel } from "@/components/ui/FormatBadge";
import { Toggle } from "@/components/ui/Toggle";
import { useAdStore } from "@/stores/admin/adStore";
import type { AdFormatKey } from "@/types/api";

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

export function AdMapManager() {
  const mapByLayout = useAdStore((state) => state.slotMap);
  const layouts = useAdStore((state) => state.layouts);
  const loading = useAdStore((state) => state.loadingSlots);
  const error = useAdStore((state) => state.slotsError);
  const fetchAdMap = useAdStore((state) => state.fetchAdMap);

  const [layoutFilter, setLayoutFilter] = useState("");
  const [formatFilter, setFormatFilter] = useState<"" | AdFormatKey>("");
  const [emptyOnly, setEmptyOnly] = useState(false);
  const [collapsedLayouts, setCollapsedLayouts] = useState<
    Record<string, boolean>
  >({});

  const loadData = () => {
    void fetchAdMap();
  };

  useEffect(() => {
    void fetchAdMap();
  }, [fetchAdMap]);

  const summary = useMemo(() => {
    let liveSlots = 0;
    let emptySlots = 0;
    const endingSoonIds = new Set<string>();
    const sevenDaysMs = Date.now() + 7 * 24 * 60 * 60 * 1000;

    for (const items of Object.values(mapByLayout)) {
      for (const slot of items) {
        if (slot.empty) {
          emptySlots += 1;
        } else {
          liveSlots += 1;
          for (const ad of slot.liveAds) {
            if (Date.parse(ad.endDate) <= sevenDaysMs) {
              endingSoonIds.add(ad.id);
            }
          }
        }
      }
    }

    return {
      liveSlots,
      emptySlots,
      endingSoonCount: endingSoonIds.size,
    };
  }, [mapByLayout]);

  const filteredLayouts = useMemo(() => {
    const keys = (
      layouts.length > 0
        ? layouts.map((l) => l.layout)
        : Object.keys(mapByLayout)
    )
      .slice()
      .sort((a, b) => a.localeCompare(b));

    const getNum = (key: string) => {
      const m = /-(\d+)$/.exec(key);
      return m ? Number(m[1]) : Number.MAX_SAFE_INTEGER;
    };

    return keys
      .filter((l) => !layoutFilter || l === layoutFilter)
      .map((layout) => {
        const items = (mapByLayout[layout] ?? [])
          .filter((slot) => {
            if (formatFilter && slot.format !== formatFilter) return false;
            if (emptyOnly && !slot.empty) return false;
            return true;
          })
          .slice()
          .sort((a, b) => getNum(a.key) - getNum(b.key) || a.key.localeCompare(b.key));
        const meta = layouts.find((l) => l.layout === layout);
        return {
          layout,
          slotCount: meta?.slotCount ?? items.length,
          items,
        };
      })
      .filter((group) => group.items.length > 0);
  }, [layouts, mapByLayout, layoutFilter, formatFilter, emptyOnly]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[20px] font-semibold text-[#111827]">Ad Map</h2>
          <p className="mt-0.5 text-[13.5px] text-[#6B7280]">
            Visual overview of live and empty ad slots grouped by layout.
          </p>
        </div>
        <Link href="/admin/ads/new">
          <Button leftIcon={<FiPlus className="h-4 w-4" />}>New ad</Button>
        </Link>
      </div>

      <AdMapSummary
        liveSlots={summary.liveSlots}
        emptySlots={summary.emptySlots}
        endingSoonCount={summary.endingSoonCount}
        loading={loading}
      />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#E5E7EB] bg-white p-3.5">
        <select
          aria-label="Filter by layout"
          value={layoutFilter}
          onChange={(e) => setLayoutFilter(e.target.value)}
          className="h-9 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] outline-none focus:border-[#14306E]"
        >
          <option value="">All layouts</option>
          {layouts.map((l) => (
            <option key={l.layout} value={l.layout}>
              {l.layout} ({l.slotCount})
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by format"
          value={formatFilter}
          onChange={(e) => setFormatFilter(e.target.value as "" | AdFormatKey)}
          className="h-9 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] outline-none focus:border-[#14306E]"
        >
          <option value="">All formats</option>
          {FORMAT_OPTIONS.map((fmt) => (
            <option key={fmt} value={fmt}>
              {getFormatLabel(fmt)}
            </option>
          ))}
        </select>

        <Toggle
          id="ad-map-empty-only"
          checked={emptyOnly}
          onChange={setEmptyOnly}
          label="Empty only"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-lg border border-[#E5E7EB] bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-lg border border-[#C81E2B]/25 bg-white px-6 py-12 text-center"
        >
          <FiAlertCircle className="h-8 w-8 text-[#C81E2B]" />
          <p className="mt-3 text-[15px] font-medium text-[#111827]">
            Could not load ad map
          </p>
          <p className="mt-1 text-[13.5px] text-[#6B7280]">{error}</p>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<FiRefreshCw className="h-3.5 w-3.5" />}
            onClick={loadData}
            className="mt-4"
          >
            Retry
          </Button>
        </div>
      ) : filteredLayouts.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#D1D5DB] bg-white px-6 py-12 text-center text-[14px] text-[#6B7280]">
          No slots match the selected filters. Run{" "}
          <code className="rounded bg-[#F3F4F6] px-1.5 py-0.5 font-mono text-[12.5px]">
            npm run seed:slots
          </code>{" "}
          in server/ if slots haven&apos;t been seeded yet.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredLayouts.map((group) => {
            const isCollapsed = Boolean(collapsedLayouts[group.layout]);
            return (
              <section
                key={group.layout}
                className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white"
              >
                <button
                  type="button"
                  onClick={() =>
                    setCollapsedLayouts((prev) => ({
                      ...prev,
                      [group.layout]: !prev[group.layout],
                    }))
                  }
                  aria-expanded={!isCollapsed}
                  className="flex w-full cursor-pointer items-center justify-between bg-[#F9FAFB] px-5 py-3.5 text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-[14.5px] font-semibold uppercase tracking-wide text-[#111827]">
                      {group.layout}
                    </span>
                    <span className="rounded-full bg-[#14306E]/10 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#14306E]">
                      {group.items.length} / {group.slotCount} slots
                    </span>
                  </div>
                  <FiChevronDown
                    className={`h-4 w-4 text-[#6B7280] transition-transform ${
                      isCollapsed ? "-rotate-90" : ""
                    }`}
                  />
                </button>

                {!isCollapsed && (
                  <div className="grid grid-cols-1 gap-4 border-t border-[#E5E7EB] p-5 md:grid-cols-2 lg:grid-cols-3">
                    {group.items.map((slot) => (
                      <SlotCard key={slot.key} slot={slot} />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
