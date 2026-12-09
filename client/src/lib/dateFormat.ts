const KOLKATA_TZ = "Asia/Kolkata";

export function formatKolkataDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    timeZone: KOLKATA_TZ,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatKolkataDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    timeZone: KOLKATA_TZ,
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Formats a Date into `YYYY-MM-DDTHH:mm` in Asia/Kolkata for `<input type="datetime-local" />`.
 */
export function toKolkataDateTimeInput(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: KOLKATA_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const get = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? "00";

  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

/**
 * Converts an Asia/Kolkata `YYYY-MM-DDTHH:mm` string to an ISO UTC string.
 */
export function kolkataInputToIso(value: string): string {
  return new Date(`${value}:00+05:30`).toISOString();
}
