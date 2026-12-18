"use client";

import { useRef, useState } from "react";
import { FiAlertTriangle, FiYoutube } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import {
  getApiErrorCode,
  getApiErrorMessage,
  podcastService,
} from "@/services/adminApi";
import type { YoutubePreview } from "@/types/podcast";

interface YoutubeFieldProps {
  id?: string;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  entityLabel?: string;
  value: string;
  videoId?: string;
  canUseTitle?: boolean;
  hasCustomThumbnail?: boolean;
  error?: string;
  onChange: (value: string) => void;
  onPreviewFetched?: (preview: YoutubePreview) => void;
  onUseTitle?: (title: string) => void;
  onUseYoutubeThumbnail?: () => void;
}

export function YoutubeField({
  id = "podcast-youtube-url",
  label = "YouTube Link",
  required = true,
  disabled = false,
  entityLabel = "podcast",
  value,
  videoId,
  canUseTitle = true,
  hasCustomThumbnail = false,
  error,
  onChange,
  onPreviewFetched,
  onUseTitle,
  onUseYoutubeThumbnail,
}: YoutubeFieldProps) {
  const [fetching, setFetching] = useState(false);
  const [preview, setPreview] = useState<YoutubePreview | null>(null);
  const [previewWarning, setPreviewWarning] = useState<string | null>(null);
  const [invalidUrlError, setInvalidUrlError] = useState<string | null>(null);
  const lastFetchedUrl = useRef<string>("");

  const fetchPreview = async (rawUrl: string) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      setPreview(null);
      setPreviewWarning(null);
      setInvalidUrlError(null);
      lastFetchedUrl.current = "";
      return;
    }
    if (fetching) return;
    if (trimmed === lastFetchedUrl.current && (preview || previewWarning)) {
      return;
    }

    lastFetchedUrl.current = trimmed;
    setFetching(true);
    setPreviewWarning(null);
    setInvalidUrlError(null);

    try {
      const result = await podcastService.youtubePreview(trimmed);
      setPreview(result);
      onPreviewFetched?.(result);
    } catch (err) {
      setPreview(null);
      const code = getApiErrorCode(err);
      const msg = getApiErrorMessage(
        err,
        `Could not fetch YouTube details. You can still save the ${entityLabel} manually.`,
      );
      if (code === "INVALID_YOUTUBE_URL") {
        setInvalidUrlError(msg);
      } else {
        setPreviewWarning(msg);
      }
    } finally {
      setFetching(false);
    }
  };

  const activeVideoId = preview?.videoId || videoId;
  const displayedError = error || invalidUrlError;

  return (
    <div className="space-y-2.5">
      <label
        htmlFor={id}
        className="block text-[13px] font-medium text-[#374151]"
      >
        {label} {required && <span className="text-[#C81E2B]">*</span>}
      </label>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <FiYoutube className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C81E2B]" />
          <input
            id={id}
            type="url"
            disabled={disabled}
            value={value}
            onChange={(e) => {
              const nextVal = e.target.value;
              onChange(nextVal);
              setInvalidUrlError(null);
              if (!nextVal.trim()) {
                setPreview(null);
                setPreviewWarning(null);
                lastFetchedUrl.current = "";
              }
            }}
            onBlur={(e) => void fetchPreview(e.target.value)}
            onPaste={(e) => {
              if (disabled) return;
              const pasted = e.clipboardData.getData("text");
              if (pasted) {
                setTimeout(() => void fetchPreview(pasted), 0);
              }
            }}
            placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
            className={`h-10 w-full rounded-md border bg-white pl-9 pr-3 text-[14px] text-[#111827] outline-none focus:border-[#14306E] disabled:cursor-not-allowed disabled:bg-[#F3F4F6] ${
              displayedError ? "border-[#C81E2B]" : "border-[#D1D5DB]"
            }`}
          />
        </div>
        <Button
          type="button"
          variant="secondary"
          isLoading={fetching}
          disabled={disabled || !value.trim()}
          onClick={() => {
            lastFetchedUrl.current = "";
            void fetchPreview(value);
          }}
        >
          {fetching ? "Fetching details..." : "Fetch details"}
        </Button>
      </div>

      <p className="text-[12px] text-[#6B7280]">
        Supports watch?v=, youtu.be/, /shorts/, /embed/, and /live/ links.
      </p>

      {fetching && (
        <p className="text-[12.5px] font-medium text-[#14306E]">
          Fetching details...
        </p>
      )}

      {displayedError && (
        <p role="alert" className="text-[12px] text-[#C81E2B]">
          {displayedError}
        </p>
      )}

      {previewWarning && (
        <div className="flex items-start gap-2 rounded-md border border-[#F59E0B]/40 bg-[#FFFBEB] px-3 py-2 text-[12.5px] text-[#92400E]">
          <FiAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {previewWarning} (You can still save this {entityLabel}.)
          </span>
        </div>
      )}

      {activeVideoId && !displayedError && (
        <div className="space-y-2.5 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-3">
          <div className="aspect-video w-full overflow-hidden rounded bg-black">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${activeVideoId}`}
              title={preview?.title || "YouTube preview player"}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>

          {preview && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-[#111827]">
                  {preview.title || "Untitled video"}
                </p>
                <p className="truncate text-[12px] text-[#6B7280]">
                  {preview.authorName} · ID: <code>{preview.videoId}</code>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {preview.title && canUseTitle && onUseTitle && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => onUseTitle(preview.title)}
                  >
                    Use YouTube title
                  </Button>
                )}
                {hasCustomThumbnail && onUseYoutubeThumbnail && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={onUseYoutubeThumbnail}
                  >
                    Use YouTube thumbnail
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
