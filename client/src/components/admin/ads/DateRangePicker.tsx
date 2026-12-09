"use client";

import { FiCalendar } from "react-icons/fi";
import { kolkataInputToIso } from "@/lib/dateFormat";

interface DateRangePickerProps {
  startDateInput: string;
  endDateInput: string;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
  error?: string;
}

function formatDuration(startInput: string, endInput: string): string | null {
  if (!startInput || !endInput) return null;
  const startMs = Date.parse(kolkataInputToIso(startInput));
  const endMs = Date.parse(kolkataInputToIso(endInput));
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
    return null;
  }

  const diffHours = Math.round((endMs - startMs) / (1000 * 60 * 60));
  if (diffHours < 24) {
    return `Runs for ${diffHours} hour${diffHours === 1 ? "" : "s"}`;
  }
  const diffDays = Math.round(diffHours / 24);
  return `Runs for ${diffDays} day${diffDays === 1 ? "" : "s"}`;
}

export function DateRangePicker({
  startDateInput,
  endDateInput,
  onStartChange,
  onEndChange,
  error,
}: DateRangePickerProps) {
  const durationLabel = formatDuration(startDateInput, endDateInput);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-[12px] text-[#6B7280]">
        <span className="flex items-center gap-1.5">
          <FiCalendar className="h-3.5 w-3.5 text-[#14306E]" />
          Times in <strong>Asia/Kolkata (IST)</strong>
        </span>
        {durationLabel && (
          <span className="rounded bg-[#14306E]/10 px-2 py-0.5 font-medium text-[#14306E]">
            {durationLabel}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="ad-start-date"
            className="mb-1 block text-[13px] font-medium text-[#374151]"
          >
            Start Date &amp; Time <span className="text-[#C81E2B]">*</span>
          </label>
          <input
            id="ad-start-date"
            type="datetime-local"
            value={startDateInput}
            onChange={(e) => onStartChange(e.target.value)}
            className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] outline-none focus:border-[#14306E]"
          />
        </div>

        <div>
          <label
            htmlFor="ad-end-date"
            className="mb-1 block text-[13px] font-medium text-[#374151]"
          >
            End Date &amp; Time <span className="text-[#C81E2B]">*</span>
          </label>
          <input
            id="ad-end-date"
            type="datetime-local"
            value={endDateInput}
            onChange={(e) => onEndChange(e.target.value)}
            className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] outline-none focus:border-[#14306E]"
          />
        </div>
      </div>

      {error && <p className="text-[12.5px] text-[#C81E2B]">{error}</p>}
    </div>
  );
}
