"use client";

import { useMemo, useState } from "react";
import { FiInfo, FiSearch } from "react-icons/fi";
import { FormatBadge, getFormatLabel } from "@/components/ui/FormatBadge";
import type { AdFormatKey, AdSlot } from "@/types/api";

interface SlotPickerProps {
  slots: AdSlot[];
  selectedKeys: string[];
  onChange: (keys: string[]) => void;
  error?: string;
}

function getSlotNumber(key: string): number {
  const m = /-(\d+)$/.exec(key);
  return m ? Number(m[1]) : Number.MAX_SAFE_INTEGER;
}

export function SlotPicker({
  slots,
  selectedKeys,
  onChange,
  error,
}: SlotPickerProps) {
  const [search, setSearch] = useState("");

  const activeSlots = useMemo(
    () =>
      slots
        .filter((s) => s.isActive)
        .sort((a, b) => {
          if (a.layout !== b.layout) return a.layout.localeCompare(b.layout);
          const nDiff = getSlotNumber(a.key) - getSlotNumber(b.key);
          if (nDiff !== 0) return nDiff;
          return a.order - b.order;
        }),
    [slots],
  );

  const selectedSet = useMemo(() => new Set(selectedKeys), [selectedKeys]);

  const activeFormat: AdFormatKey | null = useMemo(() => {
    const firstSelected = activeSlots.find((s) => selectedSet.has(s.key));
    return firstSelected ? firstSelected.format : null;
  }, [activeSlots, selectedSet]);

  const selectedSlotSpec = useMemo(() => {
    if (!activeFormat) return null;
    return activeSlots.find((s) => s.format === activeFormat) ?? null;
  }, [activeSlots, activeFormat]);

  const groupedByLayout = useMemo(() => {
    const q = search.trim().toLowerCase();
    const map = new Map<string, AdSlot[]>();
    for (const slot of activeSlots) {
      if (q) {
        const match =
          slot.name.toLowerCase().includes(q) ||
          (slot.description ?? "").toLowerCase().includes(q) ||
          slot.key.toLowerCase().includes(q) ||
          slot.layout.toLowerCase().includes(q);
        if (!match) continue;
      }
      const list = map.get(slot.layout) ?? [];
      list.push(slot);
      map.set(slot.layout, list);
    }
    return Array.from(map.entries());
  }, [activeSlots, search]);

  const toggleSlot = (slot: AdSlot) => {
    if (selectedSet.has(slot.key)) {
      onChange(selectedKeys.filter((k) => k !== slot.key));
      return;
    }
    if (activeFormat && slot.format !== activeFormat) {
      return;
    }
    onChange([...selectedKeys, slot.key]);
  };

  const selectAllFormatInLayout = (layout: string, format: AdFormatKey) => {
    const matching = activeSlots
      .filter((s) => s.layout === layout && s.format === format)
      .map((s) => s.key);
    onChange(Array.from(new Set([...selectedKeys, ...matching])));
  };

  const selectAllFormatOnSite = (format: AdFormatKey) => {
    const matching = activeSlots
      .filter((s) => s.format === format)
      .map((s) => s.key);
    onChange(Array.from(new Set([...selectedKeys, ...matching])));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search slots by name, description, key, or layout…"
            aria-label="Search ad slots"
            className="h-9 w-full rounded-md border border-[#D1D5DB] bg-white pl-9 pr-3 text-[13px] outline-none focus:border-[#14306E]"
          />
        </div>
        {selectedKeys.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="cursor-pointer text-[12.5px] font-medium text-[#C81E2B] hover:underline"
          >
            Clear selection ({selectedKeys.length})
          </button>
        )}
      </div>

      {selectedSlotSpec && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#14306E]/25 bg-[#EFF6FF] px-3 py-2 text-[12.5px] text-[#14306E]">
          <div className="flex items-center gap-2">
            <FiInfo className="h-4 w-4 shrink-0" />
            <span>
              Upload an image of{" "}
              <strong>
                {selectedSlotSpec.width}×{selectedSlotSpec.height} px
              </strong>{" "}
              (or{" "}
              <strong>
                {selectedSlotSpec.width * 2}×{selectedSlotSpec.height * 2} px
              </strong>{" "}
              for sharp screens).
            </span>
          </div>
          <button
            type="button"
            onClick={() => selectAllFormatOnSite(selectedSlotSpec.format)}
            className="cursor-pointer font-semibold underline hover:text-[#0F2557]"
          >
            Select all {getFormatLabel(selectedSlotSpec.format)} slots on the site
          </button>
        </div>
      )}

      <div className="max-h-80 space-y-3 overflow-y-auto rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-3">
        {groupedByLayout.length === 0 ? (
          <p className="py-4 text-center text-[13px] text-[#6B7280]">
            No matching active slots.
          </p>
        ) : (
          groupedByLayout.map(([layout, layoutSlots]) => (
            <div
              key={layout}
              className="rounded-md border border-[#E5E7EB] bg-white p-3"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#F3F4F6] pb-2">
                <span className="text-[12.5px] font-semibold uppercase tracking-wide text-[#111827]">
                  {layout}
                </span>
                {activeFormat &&
                  layoutSlots.some((s) => s.format === activeFormat) && (
                    <button
                      type="button"
                      onClick={() =>
                        selectAllFormatInLayout(layout, activeFormat)
                      }
                      className="cursor-pointer text-[11.5px] font-medium text-[#14306E] hover:underline"
                    >
                      Select all {getFormatLabel(activeFormat)} slots in{" "}
                      {layout}
                    </button>
                  )}
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {layoutSlots.map((slot) => {
                  const checked = selectedSet.has(slot.key);
                  const disabled =
                    Boolean(activeFormat) && slot.format !== activeFormat;
                  return (
                    <label
                      key={slot.key}
                      title={disabled ? "Different size" : undefined}
                      className={`flex items-start gap-2.5 rounded border p-2.5 text-[13px] transition-colors ${
                        checked
                          ? "border-[#14306E] bg-[#EFF6FF]/60"
                          : disabled
                            ? "cursor-not-allowed border-[#F3F4F6] bg-[#F9FAFB] opacity-50"
                            : "cursor-pointer border-[#E5E7EB] hover:border-[#14306E]/50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={disabled}
                        onChange={() => toggleSlot(slot)}
                        className="mt-0.5 h-4 w-4 rounded border-[#D1D5DB] accent-[#14306E]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-[#111827]">
                          {slot.name}
                        </div>
                        {slot.description && (
                          <p className="mt-0.5 text-[11.5px] leading-snug text-[#6B7280]">
                            {slot.description}
                          </p>
                        )}
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <FormatBadge
                            format={slot.format}
                            width={slot.width}
                            height={slot.height}
                          />
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {error && <p className="text-[12.5px] text-[#C81E2B]">{error}</p>}
    </div>
  );
}
