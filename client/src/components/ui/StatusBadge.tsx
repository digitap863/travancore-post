import type { ArticleStatus } from "@/types/api";

const STATUS_STYLES: Record<ArticleStatus, string> = {
  draft: "bg-[#F3F4F6] text-[#374151]",
  review: "bg-[#FEF3C7] text-[#92400E]",
  scheduled: "bg-[#DBEAFE] text-[#1E40AF]",
  published: "bg-[#DCFCE7] text-[#166534]",
  archived: "bg-[#374151] text-white",
};

export function StatusBadge({ status }: { status: ArticleStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-medium capitalize ${
        STATUS_STYLES[status] ?? STATUS_STYLES.draft
      }`}
    >
      {status}
    </span>
  );
}
