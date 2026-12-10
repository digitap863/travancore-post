const istDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * Returns a YYYY-MM-DD date string in the Asia/Kolkata (IST) timezone.
 */
export function todayIST(date: Date = new Date()): string {
  return istDateFormatter.format(date);
}

/**
 * Returns a YYYY-MM-DD date string in IST for N days ago.
 */
export function daysAgoIST(days: number): string {
  const target = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return todayIST(target);
}
