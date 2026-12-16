import sanitizeHtml from "sanitize-html";

export const MAX_ARTICLE_KEYWORDS = 15;
export const MIN_KEYWORD_LENGTH = 2;
export const MAX_KEYWORD_LENGTH = 40;

const URL_OR_EMAIL_PATTERN =
  /\b(?:https?:\/\/\S+|ftp:\/\/\S+|www\.\S+|mailto:\S+|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})\b/gi;

// Strip C0/C1 control characters, zero-width space, BOM, and bidi isolates,
// while explicitly preserving ZWJ (\u200D) and ZWNJ (\u200C) inside words
// because they are semantically significant in Malayalam script.
const CONTROL_CHARS_PATTERN =
  /[\u0000-\u001F\u007F-\u009F\u200B\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

export interface NormalizeKeywordsResult {
  keywords: string[];
  keywordsNormalized: string[];
  errors: string[];
}

function decodeBasicEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

/**
 * Cleans a single keyword for display:
 * - Unicode NFC normalization
 * - strips HTML tags, URLs, emails, and control characters
 * - preserves ZWJ/ZWNJ inside words
 * - trims and collapses repeated whitespace
 * - preserves original capitalization
 */
export function cleanKeyword(raw: string): string {
  const withoutControl = raw.replace(CONTROL_CHARS_PATTERN, " ");
  const strippedHtml = decodeBasicEntities(
    sanitizeHtml(withoutControl, {
      allowedTags: [],
      allowedAttributes: {},
    }),
  );
  const withoutUrlsOrEmails = strippedHtml.replace(URL_OR_EMAIL_PATTERN, " ");
  return withoutUrlsOrEmails
    .normalize("NFC")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Converts a cleaned keyword or query to its canonical search/dedup form:
 * NFC, ZWJ/ZWNJ removed, trimmed, collapsed spaces, and lowercased.
 */
export function toKeywordNormalized(value: string): string {
  return value
    .normalize("NFC")
    .replace(/[\u200C\u200D]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/**
 * Normalizes a reader search query using the same canonical rules as keywords
 * (cleaning HTML/control chars, NFC, lowercase, ZWJ/ZWNJ removed, collapsed spaces).
 */
export function normalizeSearchQuery(rawQuery: string): string {
  const withoutControl = rawQuery.replace(CONTROL_CHARS_PATTERN, " ");
  const strippedHtml = decodeBasicEntities(
    sanitizeHtml(withoutControl, {
      allowedTags: [],
      allowedAttributes: {},
    }),
  );
  return toKeywordNormalized(strippedHtml);
}

/**
 * Shared validator + normalizer for Article keywords.
 * - Cleans each item
 * - Silently merges duplicates (case-insensitive, ignoring ZWJ/ZWNJ), keeping first
 * - Enforces 2..40 character length per keyword and max 15 keywords
 * - Names the offending keyword in every error message
 */
export function normalizeKeywords(rawList: unknown): NormalizeKeywordsResult {
  if (!Array.isArray(rawList)) {
    return {
      keywords: [],
      keywordsNormalized: [],
      errors: ["Keywords must be an array of strings"],
    };
  }

  const keywords: string[] = [];
  const keywordsNormalized: string[] = [];
  const errors: string[] = [];
  const seen = new Set<string>();

  for (const item of rawList) {
    if (typeof item !== "string") {
      errors.push("Each keyword must be a string");
      continue;
    }

    const rawTrimmed = item.trim();
    const cleaned = cleanKeyword(item);
    const labelSource = cleaned || rawTrimmed || "(empty)";
    const label =
      labelSource.length > 50 ? `${labelSource.slice(0, 47)}...` : labelSource;

    if (cleaned.length < MIN_KEYWORD_LENGTH) {
      errors.push(
        `Keyword "${label}" must be at least ${MIN_KEYWORD_LENGTH} characters after cleaning`,
      );
      continue;
    }

    if (cleaned.length > MAX_KEYWORD_LENGTH) {
      errors.push(
        `Keyword "${label}" must be ${MAX_KEYWORD_LENGTH} characters or fewer (got ${cleaned.length})`,
      );
      continue;
    }

    const normalizedKey = toKeywordNormalized(cleaned);
    if (normalizedKey.length < MIN_KEYWORD_LENGTH) {
      errors.push(
        `Keyword "${label}" must contain at least ${MIN_KEYWORD_LENGTH} searchable characters`,
      );
      continue;
    }

    if (seen.has(normalizedKey)) {
      // Silently merge duplicates, keeping the first occurrence
      continue;
    }

    if (keywords.length >= MAX_ARTICLE_KEYWORDS) {
      errors.push(
        `Maximum ${MAX_ARTICLE_KEYWORDS} keywords allowed (too many keywords starting at "${label}")`,
      );
      break;
    }

    seen.add(normalizedKey);
    keywords.push(cleaned);
    keywordsNormalized.push(normalizedKey);
  }

  return { keywords, keywordsNormalized, errors };
}
