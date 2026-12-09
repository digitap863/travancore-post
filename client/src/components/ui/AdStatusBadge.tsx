import type { ComputedAdState } from "@/types/api";

const AD_STATE_STYLES: Record<ComputedAdState, string> = {
  live: "bg-[#DCFCE7] text-[#166534]",
  scheduled: "bg-[#DBEAFE] text-[#1E40AF]",
  paused: "bg-[#FEF3C7] text-[#92400E]",
  ended: "bg-[#E5E7EB] text-[#374151]",
  draft: "bg-[#F3F4F6] text-[#6B7280]",
};

export function AdStatusBadge({ state }: { state: ComputedAdState }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-medium capitalize ${
        AD_STATE_STYLES[state] ?? AD_STATE_STYLES.draft
      }`}
    >
      {state}
    </span>
  );
}
