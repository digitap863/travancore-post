"use client";

interface AdMapSummaryProps {
  liveSlots: number;
  emptySlots: number;
  endingSoonCount: number;
  loading: boolean;
}

export function AdMapSummary({
  liveSlots,
  emptySlots,
  endingSoonCount,
  loading,
}: AdMapSummaryProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="rounded-lg border border-[#E5E7EB] border-t-4 border-t-[#16A34A] bg-white p-4">
        <p className="text-[12.5px] font-medium text-[#6B7280]">Live Slots</p>
        <p className="mt-1 text-[26px] font-bold text-[#111827]">
          {loading ? "—" : liveSlots}
        </p>
      </div>
      <div className="rounded-lg border border-[#E5E7EB] border-t-4 border-t-[#F59E0B] bg-white p-4">
        <p className="text-[12.5px] font-medium text-[#6B7280]">Empty Slots</p>
        <p className="mt-1 text-[26px] font-bold text-[#111827]">
          {loading ? "—" : emptySlots}
        </p>
      </div>
      <div className="rounded-lg border border-[#E5E7EB] border-t-4 border-t-[#C81E2B] bg-white p-4">
        <p className="text-[12.5px] font-medium text-[#6B7280]">
          Ending in Next 7 Days
        </p>
        <p className="mt-1 text-[26px] font-bold text-[#111827]">
          {loading ? "—" : endingSoonCount}
        </p>
      </div>
    </div>
  );
}
