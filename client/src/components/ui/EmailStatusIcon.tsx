import { FiAlertCircle, FiCheckCircle, FiClock } from "react-icons/fi";
import type { ContactEmailStatus } from "@/types/contact";

interface EmailStatusIconProps {
  status: ContactEmailStatus;
  attempts?: number;
  error?: string | null;
  showLabel?: boolean;
}

const META: Record<
  ContactEmailStatus,
  { label: string; colorClass: string }
> = {
  sent: {
    label: "Notification email sent",
    colorClass: "text-[#16A34A]",
  },
  failed: {
    label: "Notification email failed",
    colorClass: "text-[#C81E2B]",
  },
  pending: {
    label: "Notification email pending",
    colorClass: "text-[#D97706]",
  },
};

export function EmailStatusIcon({
  status,
  attempts,
  error,
  showLabel = false,
}: EmailStatusIconProps) {
  const meta = META[status] ?? META.pending;
  const tooltip = [
    meta.label,
    typeof attempts === "number" ? `(${attempts} attempt${attempts === 1 ? "" : "s"})` : "",
    error ? `— ${error}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const Icon =
    status === "sent"
      ? FiCheckCircle
      : status === "failed"
        ? FiAlertCircle
        : FiClock;

  return (
    <span
      title={tooltip}
      aria-label={tooltip}
      className={`inline-flex items-center gap-1.5 ${meta.colorClass}`}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {showLabel && (
        <span className="text-[12.5px] font-medium capitalize">{status}</span>
      )}
    </span>
  );
}
