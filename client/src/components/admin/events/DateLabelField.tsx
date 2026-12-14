"use client";

import { formatAutoEventDateLabel } from "@/lib/eventDate";

interface DateLabelFieldProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  eventDate: string;
  error?: string;
}

export function DateLabelField({
  id = "event-date-label",
  value,
  onChange,
  eventDate,
  error,
}: DateLabelFieldProps) {
  const autoLabel = formatAutoEventDateLabel(eventDate);

  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <label
          htmlFor={id}
          className="text-[13px] font-medium text-[#374151]"
        >
          Date Label Override (optional)
        </label>
        <span className="text-[11.5px] text-[#6B7280]">
          {value.length}/60
        </span>
      </div>
      <input
        id={id}
        type="text"
        maxLength={60}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={autoLabel || "July 2026"}
        className={`h-10 w-full rounded-md border bg-white px-3 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E] ${
          error ? "border-[#C81E2B]" : "border-[#D1D5DB]"
        }`}
      />
      <p className="mt-1 text-[12px] text-[#6B7280]">
        Shown on the card instead of the automatic month and year. Example:
        12-14 July 2026
      </p>
      {error && <p className="mt-1 text-[12px] text-[#C81E2B]">{error}</p>}
    </div>
  );
}
