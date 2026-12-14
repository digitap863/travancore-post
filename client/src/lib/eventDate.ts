const KOLKATA_TZ = "Asia/Kolkata";

const eventMonthYearFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: KOLKATA_TZ,
  month: "long",
  year: "numeric",
});

const kolkataYmdFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: KOLKATA_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * Formats a YYYY-MM-DD calendar date or ISO timestamp as "<Month> <Year>"
 * in Asia/Kolkata using the en-IN locale (matching the server's formatEventDateLabel).
 */
export function formatAutoEventDateLabel(dateInput?: string | null): string {
  const trimmed = dateInput?.trim();
  if (!trimmed) return "";

  const date = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
    ? new Date(`${trimmed}T00:00:00+05:30`)
    : new Date(trimmed);

  if (Number.isNaN(date.getTime())) return "";
  return eventMonthYearFormatter.format(date);
}

/**
 * Resolves the displayed event date label (override if set, otherwise automatic month & year).
 */
export function resolveEventDateLabel(
  dateInput?: string | null,
  dateLabelOverride?: string | null,
): string {
  const custom = dateLabelOverride?.trim();
  if (custom) return custom;
  return formatAutoEventDateLabel(dateInput);
}

/**
 * Converts an ISO date string from the server into a YYYY-MM-DD value in Asia/Kolkata
 * so dates on the 1st or last day of a month never shift across UTC boundaries.
 */
export function isoToKolkataDateInput(iso?: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return kolkataYmdFormatter.format(date);
}

/**
 * Converts a YYYY-MM-DD date picked in Asia/Kolkata into an ISO timestamp at 00:00:00 IST.
 */
export function kolkataDateToStartIso(ymd: string): string {
  return new Date(`${ymd.trim()}T00:00:00+05:30`).toISOString();
}

/**
 * Converts an optional end YYYY-MM-DD date picked in Asia/Kolkata into an ISO timestamp at 23:59:59 IST,
 * keeping same-day start/end ranges valid without shifting the IST calendar day.
 */
export function kolkataDateToEndIso(ymd: string): string {
  return new Date(`${ymd.trim()}T23:59:59+05:30`).toISOString();
}

/**
 * Returns the current year in Asia/Kolkata.
 */
export function getCurrentKolkataYear(): number {
  const ymd = kolkataYmdFormatter.format(new Date());
  return Number(ymd.slice(0, 4)) || new Date().getFullYear();
}
