"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCheckSquare,
  FiSave,
  FiSend,
} from "react-icons/fi";
import { PodcastCardPreview } from "@/components/admin/podcasts/PodcastCardPreview";
import { Button } from "@/components/ui/Button";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToastStore } from "@/components/ui/Toast";
import { Toggle } from "@/components/ui/Toggle";
import { YoutubeField } from "@/components/ui/YoutubeField";
import {
  getApiErrorCode,
  getApiErrorDetails,
  getApiErrorMessage,
  getApiFieldErrors,
  podcastService,
} from "@/services/adminApi";
import { useAuthStore } from "@/stores/admin/authStore";
import type { MediaImage } from "@/types/media";
import type {
  PodcastStatus,
  YoutubePreview,
} from "@/types/podcast";

interface PodcastFormProps {
  podcastId?: string;
}

interface FieldErrors {
  title?: string;
  slug?: string;
  podcasterName?: string;
  guestName?: string;
  youtubeUrl?: string;
  description?: string;
  durationMinutes?: string;
  publishedAt?: string;
}

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function extractVideoIdLoose(url: string): string {
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.toLowerCase();
    if (host.includes("youtu.be")) {
      return parsed.pathname.split("/").filter(Boolean)[0] ?? "";
    }
    const segs = parsed.pathname.split("/").filter(Boolean);
    if (segs[0] === "watch") return parsed.searchParams.get("v") ?? "";
    if (segs[0] === "shorts" || segs[0] === "embed" || segs[0] === "live") {
      return segs[1] ?? "";
    }
  } catch {
    return "";
  }
  return "";
}

function toKolkataInputValue(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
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

export function PodcastForm({ podcastId }: PodcastFormProps) {
  const router = useRouter();
  const showToast = useToastStore((state) => state.showToast);
  const currentUser = useAuthStore((state) => state.user);
  const isEditMode = Boolean(podcastId);

  const [loading, setLoading] = useState(isEditMode);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const [status, setStatus] = useState<PodcastStatus>("draft");
  const [hasBeenPublished, setHasBeenPublished] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [podcasterName, setPodcasterName] = useState("");
  const [guestName, setGuestName] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [previewVideoId, setPreviewVideoId] = useState("");
  const [description, setDescription] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("");
  const [thumbnail, setThumbnail] = useState<MediaImage | null>(null);
  const [isFeatured, setIsFeatured] = useState(false);
  const [publishedAtInput, setPublishedAtInput] = useState("");
  const [order, setOrder] = useState("0");

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [missingFields, setMissingFields] = useState<string[]>([]);

  useEffect(() => {
    if (currentUser && currentUser.role !== "admin") {
      showToast("Only administrators can manage podcasts.", "error");
      router.replace("/admin/dashboard");
    }
  }, [currentUser, router, showToast]);

  const loadPodcast = useCallback(async () => {
    if (!podcastId) return;
    setLoading(true);
    setLoadError(null);
    try {
      const p = await podcastService.getById(podcastId);
      setStatus(p.status);
      setHasBeenPublished(p.status === "published" || Boolean(p.publishedAt));
      setTitle(p.title);
      setSlug(p.slug);
      setSlugEdited(true);
      setPodcasterName(p.podcasterName);
      setGuestName(p.guestName ?? "");
      setYoutubeUrl(p.youtubeUrl);
      setPreviewVideoId(p.youtubeVideoId);
      setDescription(p.description ?? "");
      setDurationMinutes(p.durationMinutes ? String(p.durationMinutes) : "");
      setThumbnail(
        p.thumbnail
          ? { url: p.thumbnail.url, publicId: p.thumbnail.publicId, alt: p.title }
          : null,
      );
      setIsFeatured(p.isFeatured);
      setPublishedAtInput(toKolkataInputValue(p.publishedAt));
      setOrder(String(p.order ?? 0));
      setIsDirty(false);
    } catch (err) {
      setLoadError(getApiErrorMessage(err, "Failed to load podcast."));
    } finally {
      setLoading(false);
    }
  }, [podcastId]);

  useEffect(() => {
    void loadPodcast();
  }, [loadPodcast]);

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (!isDirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    setIsDirty(true);
  };

  const handleYoutubeChange = (val: string) => {
    setYoutubeUrl(val);
    setIsDirty(true);
    const id = extractVideoIdLoose(val);
    if (id) setPreviewVideoId(id);
  };

  const handlePreviewFetched = (preview: YoutubePreview) => {
    setPreviewVideoId(preview.videoId);
    if (!podcasterName.trim() && preview.authorName) {
      setPodcasterName(preview.authorName.slice(0, 80));
    }
    setIsDirty(true);
  };

  const handleUseYoutubeTitle = (ytTitle: string) => {
    if (title.trim() || !ytTitle) return;
    setTitle(ytTitle.slice(0, 200));
    setIsDirty(true);
  };

  const validate = (): boolean => {
    const next: FieldErrors = {};
    if (!title.trim()) {
      next.title = "Title is required.";
    } else if (title.trim().length > 200) {
      next.title = "Title must be 200 characters or fewer.";
    }

    if (slug.trim() && !SLUG_REGEX.test(slug.trim())) {
      next.slug = "Slug must use lowercase letters, numbers, and hyphens.";
    }

    if (!podcasterName.trim()) {
      next.podcasterName = "Podcaster name is required.";
    } else if (podcasterName.trim().length > 80) {
      next.podcasterName = "Podcaster name must be 80 characters or fewer.";
    }

    if (guestName.trim().length > 120) {
      next.guestName = "Guest name must be 120 characters or fewer.";
    }

    if (!youtubeUrl.trim()) {
      next.youtubeUrl = "YouTube URL is required.";
    }

    if (description.trim().length > 2000) {
      next.description = "Description must be 2000 characters or fewer.";
    }

    if (durationMinutes.trim()) {
      const dur = Number(durationMinutes);
      if (!Number.isInteger(dur) || dur < 1 || dur > 600) {
        next.durationMinutes = "Duration must be a whole number from 1 to 600.";
      }
    }

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const applyServerErrors = (err: unknown) => {
    const code = getApiErrorCode(err);
    const details = getApiErrorDetails<{ missingFields?: string[] }>(err);
    const fieldErrs = getApiFieldErrors(err);

    if (code === "INCOMPLETE_PODCAST") {
      setMissingFields(details?.missingFields ?? []);
    } else if (code === "INVALID_YOUTUBE_URL") {
      setFieldErrors((prev) => ({
        ...prev,
        youtubeUrl: getApiErrorMessage(err, "Invalid YouTube URL."),
      }));
    } else if (code === "SLUG_EXISTS" || code === "SLUG_LOCKED") {
      setFieldErrors((prev) => ({
        ...prev,
        slug: getApiErrorMessage(err, "Invalid slug."),
      }));
    } else if (fieldErrs) {
      const mapped: FieldErrors = {};
      if (fieldErrs.title?.[0]) mapped.title = fieldErrs.title[0];
      if (fieldErrs.slug?.[0]) mapped.slug = fieldErrs.slug[0];
      if (fieldErrs.podcasterName?.[0])
        mapped.podcasterName = fieldErrs.podcasterName[0];
      if (fieldErrs.guestName?.[0]) mapped.guestName = fieldErrs.guestName[0];
      if (fieldErrs.youtubeUrl?.[0])
        mapped.youtubeUrl = fieldErrs.youtubeUrl[0];
      if (fieldErrs.description?.[0])
        mapped.description = fieldErrs.description[0];
      if (fieldErrs.durationMinutes?.[0])
        mapped.durationMinutes = fieldErrs.durationMinutes[0];
      setFieldErrors(mapped);
    }
  };

  const buildPublishedAtIso = (): string | null | undefined => {
    if (!publishedAtInput.trim()) return isEditMode ? null : undefined;
    return new Date(`${publishedAtInput.trim()}:00+05:30`).toISOString();
  };

  const handleSave = async (targetStatus?: PodcastStatus) => {
    if (saving || publishing) return;
    if (!validate()) {
      showToast("Please fix the highlighted errors.", "error");
      return;
    }

    setSaving(true);
    setMissingFields([]);
    setFieldErrors({});

    try {
      const parsedDuration = durationMinutes.trim()
        ? Number(durationMinutes)
        : null;
      const publishedIso = buildPublishedAtIso();
      const thumbPayload = thumbnail
        ? { url: thumbnail.url, publicId: thumbnail.publicId }
        : null;

      if (isEditMode && podcastId) {
        const updated = await podcastService.update(podcastId, {
          title: title.trim(),
          ...(!hasBeenPublished && slug.trim() ? { slug: slug.trim() } : {}),
          description: description.trim(),
          podcasterName: podcasterName.trim(),
          guestName: guestName.trim() || null,
          youtubeUrl: youtubeUrl.trim(),
          thumbnail: thumbPayload,
          durationMinutes: parsedDuration,
          isFeatured,
          ...(publishedIso !== undefined ? { publishedAt: publishedIso } : {}),
          order: Number(order) || 0,
        });
        setStatus(updated.status);
        setPreviewVideoId(updated.youtubeVideoId);
        setIsDirty(false);
        showToast("Podcast saved.", "success");
      } else {
        const created = await podcastService.create({
          title: title.trim(),
          ...(slug.trim() ? { slug: slug.trim() } : {}),
          description: description.trim(),
          podcasterName: podcasterName.trim(),
          ...(guestName.trim() ? { guestName: guestName.trim() } : {}),
          youtubeUrl: youtubeUrl.trim(),
          thumbnail: thumbPayload,
          durationMinutes: parsedDuration,
          isFeatured,
          status: targetStatus ?? "draft",
          ...(publishedIso ? { publishedAt: publishedIso } : {}),
          order: Number(order) || 0,
        });
        setIsDirty(false);
        showToast(
          targetStatus === "published"
            ? "Podcast published!"
            : "Podcast draft created.",
          "success",
        );
        router.replace(`/admin/podcasts/${created.id}/edit`);
      }
    } catch (err) {
      applyServerErrors(err);
      showToast(getApiErrorMessage(err, "Failed to save podcast."), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async () => {
    if (!podcastId || publishing || saving) return;
    if (isDirty) {
      await handleSave();
    }

    setPublishing(true);
    setMissingFields([]);
    try {
      const updated =
        status === "published"
          ? await podcastService.unpublish(podcastId)
          : await podcastService.publish(podcastId);
      setStatus(updated.status);
      setHasBeenPublished(
        updated.status === "published" || Boolean(updated.publishedAt),
      );
      if (updated.publishedAt) {
        setPublishedAtInput(toKolkataInputValue(updated.publishedAt));
      }
      showToast(
        updated.status === "published"
          ? "Podcast published!"
          : "Podcast moved back to draft.",
        "success",
      );
    } catch (err) {
      applyServerErrors(err);
      showToast(getApiErrorMessage(err, "Failed to update status."), "error");
    } finally {
      setPublishing(false);
    }
  };

  if (currentUser && currentUser.role !== "admin") {
    return null;
  }

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-lg border border-[#E5E7EB] bg-white">
        <div className="flex items-center gap-3 text-[14px] text-[#4B5563]">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#14306E] border-t-transparent" />
          Loading podcast…
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center rounded-lg border border-[#C81E2B]/25 bg-white px-6 py-12 text-center"
      >
        <FiAlertCircle className="h-8 w-8 text-[#C81E2B]" />
        <p className="mt-3 text-[15px] font-medium text-[#111827]">
          Could not load podcast
        </p>
        <p className="mt-1 text-[13.5px] text-[#6B7280]">{loadError}</p>
        <Link href="/admin/podcasts" className="mt-4">
          <Button variant="secondary" size="sm">
            Back to podcasts
          </Button>
        </Link>
      </div>
    );
  }

  const effectivePreviewThumb =
    thumbnail?.url ||
    (previewVideoId
      ? `https://i.ytimg.com/vi/${previewVideoId}/hqdefault.jpg`
      : "");

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-[#E5E7EB] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/podcasts"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#4B5563] hover:text-[#14306E]"
          >
            <FiArrowLeft className="h-4 w-4" />
            Podcasts
          </Link>
          <span className="text-[#D1D5DB]">/</span>
          <h2 className="text-[17px] font-semibold text-[#111827]">
            {isEditMode ? "Edit podcast" : "New podcast"}
          </h2>
          <StatusBadge status={status} />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isEditMode ? (
            <>
              <Button
                variant="secondary"
                leftIcon={<FiSave className="h-4 w-4" />}
                isLoading={saving}
                onClick={() => void handleSave("draft")}
              >
                Save draft
              </Button>
              <Button
                leftIcon={<FiSend className="h-4 w-4" />}
                isLoading={saving}
                onClick={() => void handleSave("published")}
              >
                Save &amp; publish
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="secondary"
                leftIcon={<FiSave className="h-4 w-4" />}
                isLoading={saving}
                disabled={publishing}
                onClick={() => void handleSave()}
              >
                Save changes
              </Button>
              <Button
                variant={status === "published" ? "secondary" : "primary"}
                leftIcon={<FiSend className="h-4 w-4" />}
                isLoading={publishing}
                disabled={saving}
                onClick={() => void handleTogglePublish()}
              >
                {status === "published" ? "Unpublish" : "Publish"}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* 422 missing fields banner */}
      {missingFields.length > 0 && (
        <div
          role="alert"
          className="rounded-lg border border-[#C81E2B]/30 bg-[#FEF2F2] px-4 py-3 text-[13.5px] text-[#991B1B]"
        >
          <div className="flex items-center gap-2 font-semibold">
            <FiCheckSquare className="h-4 w-4" />
            <span>Complete these required fields before publishing:</span>
          </div>
          <ul className="mt-1.5 list-disc pl-6">
            {missingFields.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Two-column form */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        {/* Left: Main fields */}
        <div className="space-y-5 rounded-lg border border-[#E5E7EB] bg-white p-5">
          <YoutubeField
            value={youtubeUrl}
            videoId={previewVideoId}
            canUseTitle={!title.trim()}
            hasCustomThumbnail={Boolean(thumbnail)}
            error={fieldErrors.youtubeUrl}
            onChange={handleYoutubeChange}
            onPreviewFetched={handlePreviewFetched}
            onUseTitle={handleUseYoutubeTitle}
            onUseYoutubeThumbnail={() => {
              setThumbnail(null);
              setIsDirty(true);
            }}
          />

          {/* Title */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="podcast-title"
                className="text-[13px] font-medium text-[#374151]"
              >
                Title <span className="text-[#C81E2B]">*</span>
              </label>
              <span className="text-[11.5px] text-[#6B7280]">
                {title.length}/200
              </span>
            </div>
            <input
              id="podcast-title"
              type="text"
              maxLength={200}
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="പോഡ്‌കാസ്റ്റ് തലക്കെട്ട്..."
              className={`font-ml h-10 w-full rounded-md border px-3 text-[14px] outline-none focus:border-[#14306E] ${fieldErrors.title ? "border-[#C81E2B]" : "border-[#D1D5DB]"}`}
            />
            {fieldErrors.title && (
              <p className="mt-1 text-[12px] text-[#C81E2B]">
                {fieldErrors.title}
              </p>
            )}
          </div>

          {/* Podcaster & Guest */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="podcast-podcaster"
                className="mb-1.5 block text-[13px] font-medium text-[#374151]"
              >
                Podcaster Name <span className="text-[#C81E2B]">*</span>
              </label>
              <input
                id="podcast-podcaster"
                type="text"
                maxLength={80}
                value={podcasterName}
                onChange={(e) => {
                  setPodcasterName(e.target.value);
                  setIsDirty(true);
                }}
                placeholder="e.g. Guy Hawkins"
                className={`h-10 w-full rounded-md border px-3 text-[14px] outline-none focus:border-[#14306E] ${
                  fieldErrors.podcasterName
                    ? "border-[#C81E2B]"
                    : "border-[#D1D5DB]"
                }`}
              />
              {fieldErrors.podcasterName && (
                <p className="mt-1 text-[12px] text-[#C81E2B]">
                  {fieldErrors.podcasterName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="podcast-guest"
                className="mb-1.5 block text-[13px] font-medium text-[#374151]"
              >
                Guest Name (optional)
              </label>
              <input
                id="podcast-guest"
                type="text"
                maxLength={120}
                value={guestName}
                onChange={(e) => {
                  setGuestName(e.target.value);
                  setIsDirty(true);
                }}
                placeholder="e.g. Dr. Kavitha Menon"
                className={`h-10 w-full rounded-md border px-3 text-[14px] outline-none focus:border-[#14306E] ${
                  fieldErrors.guestName
                    ? "border-[#C81E2B]"
                    : "border-[#D1D5DB]"
                }`}
              />
              <p className="mt-1 text-[11.5px] text-[#6B7280]">
                Small line shown above the title on the small cards.
              </p>
              {fieldErrors.guestName && (
                <p className="mt-1 text-[12px] text-[#C81E2B]">
                  {fieldErrors.guestName}
                </p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="podcast-description"
                className="text-[13px] font-medium text-[#374151]"
              >
                Description (plain text)
              </label>
              <span className="text-[11.5px] text-[#6B7280]">
                {description.length}/2000
              </span>
            </div>
            <textarea
              id="podcast-description"
              rows={5}
              maxLength={2000}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setIsDirty(true);
              }}
              placeholder="Episode notes (shown with line breaks, no HTML)..."
              className={`font-ml w-full rounded-md border px-3 py-2 text-[14px] outline-none focus:border-[#14306E] ${
                fieldErrors.description
                  ? "border-[#C81E2B]"
                  : "border-[#D1D5DB]"
              }`}
            />
            {fieldErrors.description && (
              <p className="mt-1 text-[12px] text-[#C81E2B]">
                {fieldErrors.description}
              </p>
            )}
          </div>
        </div>

        {/* Right: Settings & Live Card Preview */}
        <div className="space-y-5">
          <PodcastCardPreview
            title={title}
            podcasterName={podcasterName}
            guestName={guestName}
            durationMinutes={durationMinutes}
            thumbnailUrl={effectivePreviewThumb}
            thumbnailSource={
              thumbnail ? "custom" : previewVideoId ? "youtube" : "none"
            }
            isFeatured={isFeatured}
          />

          <div className="space-y-4 rounded-lg border border-[#E5E7EB] bg-white p-5">
            <ImageUploader
              value={thumbnail}
              onChange={(val) => {
                setThumbnail(val);
                setIsDirty(true);
              }}
              type="podcasts"
              label="Custom Thumbnail (optional)"
              required={false}
              hideAltInput
            />
            <p className="text-[12px] text-[#6B7280]">
              Recommended: 16:9 image of at least 1280×720 px.{" "}
              {!thumbnail && previewVideoId
                ? "Currently using the YouTube thumbnail fallback."
                : thumbnail
                  ? "Click Remove above to return to the YouTube thumbnail fallback."
                  : ""}
            </p>

            <div>
              <label
                htmlFor="podcast-slug"
                className="mb-1 block text-[13px] font-medium text-[#374151]"
              >
                Slug
              </label>
              <input
                id="podcast-slug"
                type="text"
                disabled={hasBeenPublished}
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value.toLowerCase());
                  setSlugEdited(true);
                  setIsDirty(true);
                }}
                placeholder="Leave empty to auto-generate (podcast-...)"
                className={`h-9 w-full rounded-md border px-3 font-mono text-[13px] outline-none focus:border-[#14306E] disabled:bg-[#F3F4F6] ${
                  fieldErrors.slug ? "border-[#C81E2B]" : "border-[#D1D5DB]"
                }`}
              />
              {hasBeenPublished && (
                <p className="mt-1 text-[11.5px] text-[#6B7280]">
                  Slug is locked once published.
                </p>
              )}
              {fieldErrors.slug && (
                <p className="mt-1 text-[12px] text-[#C81E2B]">
                  {fieldErrors.slug}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="podcast-duration"
                  className="mb-1 block text-[13px] font-medium text-[#374151]"
                >
                  Duration (min)
                </label>
                <input
                  id="podcast-duration"
                  type="number"
                  min={1}
                  max={600}
                  value={durationMinutes}
                  onChange={(e) => {
                    setDurationMinutes(e.target.value);
                    setIsDirty(true);
                  }}
                  placeholder="e.g. 24"
                  className="h-9 w-full rounded-md border border-[#D1D5DB] px-3 text-[13.5px] outline-none focus:border-[#14306E]"
                />
                {fieldErrors.durationMinutes && (
                  <p className="mt-1 text-[12px] text-[#C81E2B]">
                    {fieldErrors.durationMinutes}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="podcast-order"
                  className="mb-1 block text-[13px] font-medium text-[#374151]"
                >
                  Order
                </label>
                <input
                  id="podcast-order"
                  type="number"
                  min={0}
                  value={order}
                  onChange={(e) => {
                    setOrder(e.target.value);
                    setIsDirty(true);
                  }}
                  className="h-9 w-full rounded-md border border-[#D1D5DB] px-3 text-[13.5px] outline-none focus:border-[#14306E]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="podcast-published-at"
                className="mb-1 block text-[13px] font-medium text-[#374151]"
              >
                Publish Date (Asia/Kolkata, optional)
              </label>
              <input
                id="podcast-published-at"
                type="datetime-local"
                value={publishedAtInput}
                onChange={(e) => {
                  setPublishedAtInput(e.target.value);
                  setIsDirty(true);
                }}
                className="h-9 w-full rounded-md border border-[#D1D5DB] px-3 text-[13px] outline-none focus:border-[#14306E]"
              />
            </div>

            <div className="space-y-1 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] px-3.5 py-2.5">
              <Toggle
                id="podcast-is-featured"
                checked={isFeatured}
                onChange={(val) => {
                  setIsFeatured(val);
                  setIsDirty(true);
                }}
                label="Feature on home page"
              />
              <p className="text-[11.5px] text-[#6B7280]">
                Replaces the current featured podcast.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
