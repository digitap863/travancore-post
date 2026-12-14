const DIVISIONS: { amount: number; unit: Intl.RelativeTimeFormatUnit }[] = [
  { amount: 60, unit: "second" },
  { amount: 60, unit: "minute" },
  { amount: 24, unit: "hour" },
  { amount: 7, unit: "day" },
  { amount: 4.34524, unit: "week" },
  { amount: 12, unit: "month" },
  { amount: Number.POSITIVE_INFINITY, unit: "year" },
];

/**
 * Formats an ISO date string into a localized relative time string
 * (e.g. "34 min ago", "6 hrs ago") using Intl.RelativeTimeFormat.
 */
export function timeAgo(
  dateInput: string | Date | undefined | null,
  locale: "en" | "ml" = "ml",
): string {
  if (!dateInput) return "";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const timeMs = date.getTime();
  if (Number.isNaN(timeMs)) return "";

  let duration = (timeMs - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(locale, {
    numeric: "auto",
    style: "short",
  });

  for (const division of DIVISIONS) {
    if (Math.abs(duration) < division.amount) {
      return rtf.format(Math.round(duration), division.unit);
    }
    duration /= division.amount;
  }

  return "";
}
