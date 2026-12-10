import type { ArticleLanguage } from "@/types/article";

const MALAYALAM_REGEX = /[\u0D00-\u0D7F]/;
const LATIN_REGEX = /[A-Za-z]/;

/**
 * Detects whether a search query is Malayalam ("ml") or English ("en")
 * based on the characters in the input.
 */
export function detectSearchLanguage(
  text: string,
  fallback: ArticleLanguage = "ml",
): ArticleLanguage {
  if (MALAYALAM_REGEX.test(text)) {
    return "ml";
  }
  if (LATIN_REGEX.test(text)) {
    return "en";
  }
  return fallback;
}
