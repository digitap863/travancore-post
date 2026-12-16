"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";
import { FiPlus, FiX } from "react-icons/fi";
import { articleService } from "@/services/adminApi";

export const MAX_ARTICLE_KEYWORDS = 15;
export const MIN_KEYWORD_LENGTH = 2;
export const MAX_KEYWORD_LENGTH = 40;

const URL_OR_EMAIL_PATTERN =
  /\b(?:https?:\/\/\S+|ftp:\/\/\S+|www\.\S+|mailto:\S+|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})\b/gi;
const CONTROL_CHARS_PATTERN =
  /[\u0000-\u001F\u007F-\u009F\u200B\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

function cleanKeywordLocal(raw: string): string {
  return raw
    .replace(CONTROL_CHARS_PATTERN, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(URL_OR_EMAIL_PATTERN, " ")
    .normalize("NFC")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeKeywordKey(value: string): string {
  return value
    .normalize("NFC")
    .replace(/[\u200C\u200D]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

interface ArticleKeywordsSectionProps {
  value: string[];
  onChange: (nextKeywords: string[]) => void;
  disabled?: boolean;
  error?: string;
  localCandidates: string[];
}

export function ArticleKeywordsSection({
  value,
  onChange,
  disabled = false,
  error,
  localCandidates,
}: ArticleKeywordsSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hintTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [input, setInput] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loadingSuggest, setLoadingSuggest] = useState(false);
  const [showLocalSuggestions, setShowLocalSuggestions] = useState(false);

  const normalizedExisting = useMemo(
    () => new Set(value.map(normalizeKeywordKey)),
    [value],
  );

  const availableLocalCandidates = useMemo(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const raw of localCandidates) {
      const cleaned = cleanKeywordLocal(raw);
      if (
        cleaned.length < MIN_KEYWORD_LENGTH ||
        cleaned.length > MAX_KEYWORD_LENGTH
      ) {
        continue;
      }
      const key = normalizeKeywordKey(cleaned);
      if (normalizedExisting.has(key) || seen.has(key)) continue;
      seen.add(key);
      out.push(cleaned);
    }
    return out;
  }, [localCandidates, normalizedExisting]);

  const showTemporaryHint = (msg: string) => {
    setHint(msg);
    if (hintTimeoutRef.current) {
      clearTimeout(hintTimeoutRef.current);
    }
    hintTimeoutRef.current = setTimeout(() => {
      setHint(null);
    }, 2500);
  };

  useEffect(() => {
    return () => {
      if (hintTimeoutRef.current) {
        clearTimeout(hintTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced type-ahead from GET /api/v1/admin/articles/keywords/suggest?q=
  useEffect(() => {
    const trimmed = input.trim();
    if (disabled || trimmed.length < 2) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(() => {
      setLoadingSuggest(true);
      articleService
        .suggestKeywords(trimmed)
        .then((items) => {
          if (!cancelled) {
            setSuggestions(items);
            setDropdownOpen(true);
          }
        })
        .catch(() => {
          if (!cancelled) setSuggestions([]);
        })
        .finally(() => {
          if (!cancelled) setLoadingSuggest(false);
        });
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [input, disabled]);

  const visibleSuggestions = useMemo(() => {
    if (disabled || input.trim().length < 2) return [];
    return suggestions.filter(
      (item) => !normalizedExisting.has(normalizeKeywordKey(item)),
    );
  }, [disabled, input, suggestions, normalizedExisting]);

  const addKeywordsBatch = (rawCandidates: string[]) => {
    if (disabled) return;
    setLocalError(null);

    const next = [...value];
    const seen = new Set(value.map(normalizeKeywordKey));
    let mergedDuplicate = false;

    for (const raw of rawCandidates) {
      const cleaned = cleanKeywordLocal(raw);
      if (!cleaned) continue;

      if (cleaned.length < MIN_KEYWORD_LENGTH) {
        setLocalError(
          `Keyword "${cleaned}" must be at least ${MIN_KEYWORD_LENGTH} characters.`,
        );
        return;
      }
      if (cleaned.length > MAX_KEYWORD_LENGTH) {
        setLocalError(
          `Keyword "${cleaned}" must be ${MAX_KEYWORD_LENGTH} characters or fewer (${cleaned.length}).`,
        );
        return;
      }

      const key = normalizeKeywordKey(cleaned);
      if (seen.has(key)) {
        mergedDuplicate = true;
        continue;
      }

      if (next.length >= MAX_ARTICLE_KEYWORDS) {
        setLocalError(
          `Maximum ${MAX_ARTICLE_KEYWORDS} keywords allowed per article.`,
        );
        if (next.length !== value.length) {
          onChange(next);
        }
        return;
      }

      seen.add(key);
      next.push(cleaned);
    }

    if (next.length !== value.length) {
      onChange(next);
    }
    if (mergedDuplicate) {
      showTemporaryHint("Already added");
    }
    setInput("");
    setDropdownOpen(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (input.trim()) {
        addKeywordsBatch(input.split(","));
      }
      return;
    }

    if (e.key === "Backspace" && !input && value.length > 0) {
      e.preventDefault();
      setLocalError(null);
      onChange(value.slice(0, -1));
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    const pasted = e.clipboardData.getData("text");
    if (/[,\r\n]/.test(pasted)) {
      e.preventDefault();
      const combined = input ? `${input},${pasted}` : pasted;
      const parts = combined.split(/[\r\n,]+/);
      addKeywordsBatch(parts);
    }
  };

  const handleRemove = (index: number) => {
    if (disabled) return;
    setLocalError(null);
    onChange(value.filter((_, idx) => idx !== index));
  };

  const displayedError = localError || error;

  return (
    <div
      ref={containerRef}
      id="article-keywords-section"
      className="rounded-lg border border-[#E5E7EB] bg-white p-5 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="article-keywords-input"
          className="block text-[13px] font-medium text-[#374151]"
        >
          Search keywords
        </label>
        <span className="text-[12px] text-[#6B7280]">
          {value.length} / {MAX_ARTICLE_KEYWORDS}
        </span>
      </div>

      {value.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {value.map((kw, idx) => (
            <span
              key={`${kw}-${idx}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#14306E]/10 px-2.5 py-1 text-[12.5px] font-medium text-[#14306E]"
            >
              <span>{kw}</span>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  aria-label={`Remove ${kw}`}
                  className="cursor-pointer rounded-full p-0.5 hover:bg-[#14306E]/20"
                >
                  <FiX className="h-3 w-3" />
                </button>
              )}
            </span>
          ))}
        </div>
      ) : (
        disabled && (
          <p className="text-[12.5px] text-[#6B7280]">No search keywords added.</p>
        )
      )}

      {!disabled && (
        <>
          <div className="relative">
            <input
              id="article-keywords-input"
              type="text"
              value={input}
              maxLength={80}
              onFocus={() => {
                if (visibleSuggestions.length > 0) setDropdownOpen(true);
              }}
              onChange={(e) => {
                const nextVal = e.target.value;
                setInput(nextVal);
                if (nextVal.trim().length < 2) {
                  setSuggestions([]);
                  setLoadingSuggest(false);
                }
                if (localError) setLocalError(null);
              }}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              placeholder={
                value.length >= MAX_ARTICLE_KEYWORDS
                  ? "Maximum 15 keywords reached"
                  : "Type a keyword and press Enter or comma…"
              }
              className={`h-10 w-full rounded-md border bg-white px-3 text-[13.5px] text-[#111827] outline-none transition-colors focus:border-[#14306E] ${
                displayedError ? "border-[#C81E2B]" : "border-[#D1D5DB]"
              }`}
            />

            {dropdownOpen &&
              input.trim().length >= 2 &&
              (loadingSuggest || visibleSuggestions.length > 0) && (
                <div className="absolute z-20 mt-1 max-h-48 w-full overflow-auto rounded-md border border-[#E5E7EB] bg-white py-1 shadow-lg">
                  {loadingSuggest ? (
                    <div className="px-3 py-2 text-[12.5px] text-[#6B7280]">
                      Looking up existing keywords…
                    </div>
                  ) : (
                    visibleSuggestions.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => addKeywordsBatch([item])}
                        className="flex w-full cursor-pointer items-center justify-between px-3 py-2 text-left text-[13px] text-[#111827] hover:bg-[#F3F4F6]"
                      >
                        <span>{item}</span>
                        <span className="text-[11px] text-[#6B7280]">
                          Existing
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowLocalSuggestions((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1 text-[12px] font-medium text-[#14306E] hover:underline"
            >
              <FiPlus className="h-3.5 w-3.5" />
              Suggest from article
            </button>

            {hint && (
              <span className="text-[12px] font-medium text-[#B45309]">
                {hint}
              </span>
            )}
          </div>

          {showLocalSuggestions && (
            <div className="rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-2.5">
              {availableLocalCandidates.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {availableLocalCandidates.map((candidate) => (
                    <button
                      key={candidate}
                      type="button"
                      onClick={() => addKeywordsBatch([candidate])}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D1D5DB] bg-white px-2.5 py-0.5 text-[12px] text-[#374151] transition-colors hover:border-[#14306E] hover:text-[#14306E]"
                    >
                      <FiPlus className="h-3 w-3" />
                      {candidate}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-[12px] text-[#6B7280]">
                  No additional tag or category suggestions available.
                </p>
              )}
            </div>
          )}
        </>
      )}

      <p className="text-[12px] leading-relaxed text-[#6B7280]">
        Not shown to readers. Add words people might type to find this story,
        such as English spellings of Malayalam names, other names, or common
        misspellings.
      </p>

      {displayedError && (
        <p className="text-[12.5px] text-[#C81E2B]">{displayedError}</p>
      )}
    </div>
  );
}
