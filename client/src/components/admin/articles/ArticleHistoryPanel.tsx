"use client";

import { useState } from "react";
import { FiChevronDown, FiClock } from "react-icons/fi";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatKolkataDateTime } from "@/lib/dateFormat";
import type { ArticleStatusHistoryEntry } from "@/types/api";

interface ArticleHistoryPanelProps {
  history: ArticleStatusHistoryEntry[];
}

export function ArticleHistoryPanel({ history }: ArticleHistoryPanelProps) {
  const [open, setOpen] = useState(false);
  const ordered = history.slice().reverse();

  return (
    <div className="rounded-lg border border-[#E5E7EB] bg-white">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between px-5 py-4 text-left text-[14px] font-semibold text-[#111827]"
      >
        <span className="flex items-center gap-2">
          <FiClock className="h-4 w-4 text-[#14306E]" />
          History ({history.length})
        </span>
        <FiChevronDown
          className={`h-4 w-4 text-[#6B7280] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="border-t border-[#E5E7EB] p-4">
          {ordered.length === 0 ? (
            <p className="text-[13px] text-[#6B7280]">
              No status changes recorded yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {ordered.map((entry, idx) => (
                <li
                  key={`${entry.at}-${idx}`}
                  className="rounded-md border border-[#F3F4F6] bg-[#F9FAFB] p-3 text-[12.5px]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#111827]">
                      {entry.by?.name ?? "System"}
                    </span>
                    <span className="text-[11.5px] text-[#6B7280]">
                      {formatKolkataDateTime(entry.at)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <StatusBadge status={entry.from} />
                    <span className="text-[#6B7280]">→</span>
                    <StatusBadge status={entry.to} />
                  </div>
                  {entry.note && (
                    <p className="mt-2 rounded border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12.5px] text-[#374151]">
                      &ldquo;{entry.note}&rdquo;
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
