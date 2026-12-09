"use client";

import { useEffect, useRef, useState } from "react";
import { FiPlus, FiX } from "react-icons/fi";
import { useToastStore } from "@/components/ui/Toast";
import { getApiErrorMessage, tagService } from "@/services/adminApi";
import type { Tag } from "@/types/api";

export interface SelectedTag {
  id: string;
  name: { en: string; ml?: string };
  slug: string;
}

interface TagSelectProps {
  value: SelectedTag[];
  onChange: (tags: SelectedTag[]) => void;
  maxTags?: number;
  disabled?: boolean;
  error?: string;
}

export function TagSelect({
  value,
  onChange,
  maxTags = 10,
  disabled = false,
  error,
}: TagSelectProps) {
  const showToast = useToastStore((state) => state.showToast);
  const containerRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Tag[]>([]);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!open || disabled) return;

    const timer = setTimeout(() => {
      setSearching(true);
      tagService
        .list({
          search: query.trim() || undefined,
          status: "active",
          limit: 15,
        })
        .then((res) => {
          setResults(res.items);
        })
        .catch(() => {
          setResults([]);
        })
        .finally(() => {
          setSearching(false);
        });
    }, 200);

    return () => clearTimeout(timer);
  }, [query, open, disabled]);

  const selectedIds = new Set(value.map((t) => t.id));
  const availableResults = results.filter((t) => !selectedIds.has(t.id));

  const trimmedQuery = query.trim();
  const hasExactMatch = results.some(
    (t) =>
      t.name.en.toLowerCase() === trimmedQuery.toLowerCase() ||
      t.slug === trimmedQuery.toLowerCase(),
  );

  const attachTag = (tag: SelectedTag) => {
    if (value.length >= maxTags) {
      showToast(`Maximum ${maxTags} tags allowed.`, "error");
      return;
    }
    if (!selectedIds.has(tag.id)) {
      onChange([...value, tag]);
    }
    setQuery("");
    setOpen(false);
  };

  const handleQuickCreate = async () => {
    if (!trimmedQuery || creating || disabled) return;
    if (value.length >= maxTags) {
      showToast(`Maximum ${maxTags} tags allowed.`, "error");
      return;
    }

    setCreating(true);
    try {
      const res = await tagService.quickCreate({ en: trimmedQuery });
      attachTag({
        id: res.tag.id,
        name: res.tag.name,
        slug: res.tag.slug,
      });
      if (!res.existing) {
        showToast(`Tag "${res.tag.name.en}" created.`, "success");
      }
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to create tag."), "error");
    } finally {
      setCreating(false);
    }
  };

  const handleRemove = (id: string) => {
    if (disabled) return;
    onChange(value.filter((t) => t.id !== id));
  };

  return (
    <div ref={containerRef} className="space-y-2">
      <div className="flex items-center justify-between">
        <label
          htmlFor="article-tags-input"
          className="block text-[13px] font-medium text-[#374151]"
        >
          Tags
        </label>
        <span className="text-[12px] text-[#6B7280]">
          {value.length}/{maxTags}
        </span>
      </div>

      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((tag) => (
            <span
              key={tag.id}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#14306E]/10 px-2.5 py-1 text-[12.5px] font-medium text-[#14306E]"
            >
              <span>{tag.name.en}</span>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => handleRemove(tag.id)}
                  aria-label={`Remove ${tag.name.en}`}
                  className="cursor-pointer rounded-full p-0.5 hover:bg-[#14306E]/20"
                >
                  <FiX className="h-3 w-3" />
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      <div className="relative">
        <input
          id="article-tags-input"
          type="text"
          value={query}
          disabled={disabled || value.length >= maxTags}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
          }}
          placeholder={
            value.length >= maxTags
              ? `Maximum ${maxTags} tags reached`
              : "Search or create a tag…"
          }
          className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] outline-none transition-colors focus:border-[#14306E] disabled:cursor-not-allowed disabled:bg-[#F3F4F6] disabled:text-[#6B7280]"
        />

        {open && !disabled && value.length < maxTags && (
          <div className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-md border border-[#E5E7EB] bg-white py-1 shadow-lg">
            {searching ? (
              <div className="px-3 py-2 text-[13px] text-[#6B7280]">
                Searching tags…
              </div>
            ) : (
              <>
                {availableResults.map((tag) => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() =>
                      attachTag({
                        id: tag.id,
                        name: tag.name,
                        slug: tag.slug,
                      })
                    }
                    className="flex w-full cursor-pointer items-center justify-between px-3 py-2 text-left text-[13.5px] text-[#111827] hover:bg-[#F3F4F6]"
                  >
                    <span>{tag.name.en}</span>
                    {tag.name.ml && (
                      <span className="font-ml text-[12.5px] text-[#6B7280]">
                        {tag.name.ml}
                      </span>
                    )}
                  </button>
                ))}

                {trimmedQuery && !hasExactMatch && (
                  <button
                    type="button"
                    disabled={creating}
                    onClick={handleQuickCreate}
                    className="flex w-full cursor-pointer items-center gap-2 border-t border-[#F3F4F6] px-3 py-2 text-left text-[13.5px] font-medium text-[#14306E] hover:bg-[#EFF6FF] disabled:opacity-60"
                  >
                    <FiPlus className="h-4 w-4" />
                    <span>
                      {creating
                        ? "Creating…"
                        : `Create tag: "${trimmedQuery}"`}
                    </span>
                  </button>
                )}

                {availableResults.length === 0 &&
                  (!trimmedQuery || hasExactMatch) && (
                    <div className="px-3 py-2 text-[13px] text-[#6B7280]">
                      No matching tags.
                    </div>
                  )}
              </>
            )}
          </div>
        )}
      </div>

      {error && <p className="text-[12.5px] text-[#C81E2B]">{error}</p>}
    </div>
  );
}
