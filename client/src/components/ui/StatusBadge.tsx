import type {
  ArticleStatus,
  ContactMessageStatus,
  EventStatus,
  PodcastStatus,
} from "@/types/api";

type BadgeStatus =
  | ArticleStatus
  | ContactMessageStatus
  | EventStatus
  | PodcastStatus;

const STATUS_STYLES: Record<BadgeStatus, string> = {
  draft: "bg-[#F3F4F6] text-[#374151]",
  scheduled: "bg-[#DBEAFE] text-[#1E40AF]",
  published: "bg-[#DCFCE7] text-[#166534]",
  archived: "bg-[#374151] text-white",
  new: "bg-[#DBEAFE] text-[#1E40AF]",
  read: "bg-[#F3F4F6] text-[#374151]",
  replied: "bg-[#DCFCE7] text-[#166534]",
};

export function StatusBadge({ status }: { status: BadgeStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-medium capitalize ${
        STATUS_STYLES[status] ?? "bg-[#F3F4F6] text-[#374151]"
      }`}
    >
      {status}
    </span>
  );
}
