import crypto from "node:crypto";
import sanitizeHtml from "sanitize-html";

const eventDateLabelFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  month: "long",
  year: "numeric",
});

/**
 * Formats the display date label for an event.
 * Returns the custom dateLabel when set; otherwise formats eventDate as
 * "<Month> <Year>" in the Asia/Kolkata timezone using the 'en-IN' locale.
 */
export function formatEventDateLabel(event: {
  dateLabel?: string | null | undefined;
  eventDate: Date | string;
}): string {
  const custom = event.dateLabel?.trim();
  if (custom) {
    return custom;
  }

  const date =
    event.eventDate instanceof Date
      ? event.eventDate
      : new Date(event.eventDate);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return eventDateLabelFormatter.format(date);
}

/**
 * Generates a URL-safe lowercase slug from an event title.
 * Falls back to "event-<random>" when the title contains no ASCII alphanumerics (e.g. Malayalam).
 */
export function generateEventSlug(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (base) return base;
  return `event-${crypto.randomBytes(3).toString("hex")}`;
}

/**
 * Strips any HTML tags from an event description while preserving line breaks and plain text characters.
 */
export function sanitizeEventDescription(text: string): string {
  const normalized = text.replace(/\r\n/g, "\n");
  // Strip tags/scripts via sanitize-html, then restore standard plain-text punctuation escaped by HTML serialization
  const stripped = sanitizeHtml(normalized, {
    allowedTags: [],
    allowedAttributes: {},
  });

  return stripped
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}
