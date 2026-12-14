"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCheckSquare,
  FiExternalLink,
  FiLock,
  FiSave,
  FiSend,
  FiTrash2,
} from "react-icons/fi";
import { DateLabelField } from "@/components/admin/events/DateLabelField";
import { EventCardPreview } from "@/components/admin/events/EventCardPreview";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToastStore } from "@/components/ui/Toast";
import {
  formatAutoEventDateLabel,
  isoToKolkataDateInput,
  kolkataDateToEndIso,
  kolkataDateToStartIso,
} from "@/lib/eventDate";
import {
  eventService,
  getApiErrorCode,
  getApiErrorDetails,
  getApiErrorMessage,
  getApiFieldErrors,
} from "@/services/adminApi";
import { useAuthStore } from "@/stores/admin/authStore";
import type { EventStatus } from "@/types/event";
import type { MediaImage } from "@/types/media";

interface EventFormProps {
  eventId?: string;
}

interface FieldErrors {
  title?: string;
  slug?: string;
  coverImage?: string;
  eventDate?: string;
  endDate?: string;
  dateLabel?: string;
  description?: string;
  linkUrl?: string;
}

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const MISSING_FIELD_META: Record<
  string,
  { label: string; elementId: string }
> = {
  title: { label: "Enter a title", elementId: "event-title" },
  coverImage: { label: "Add a cover image", elementId: "event-cover-section" },
  eventDate: { label: "Set an event date", elementId: "event-date" },
};

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function isValidHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function EventForm({ eventId }: EventFormProps) {
  const router = useRouter();
  const showToast = useToastStore((state) => state.showToast);
  const currentUser = useAuthStore((state) => state.user);

  const [savedEventId, setSavedEventId] = useState<string | undefined>(eventId);
  const activeEventId = eventId ?? savedEventId;
  const isEditMode = Boolean(activeEventId);

  const [loading, setLoading] = useState(Boolean(eventId));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const [status, setStatus] = useState<EventStatus>("draft");
  const [hasBeenPublished, setHasBeenPublished] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(Boolean(eventId));
  const [coverImage, setCoverImage] = useState<MediaImage | null>(null);
  const [eventDate, setEventDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [dateLabel, setDateLabel] = useState("");
  const [description, setDescription] = useState("");
  const [linkUrl, setLinkUrl] = useState("");

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [missingFields, setMissingFields] = useState<string[]>([]);

  useEffect(() => {
    if (currentUser && currentUser.role !== "admin") {
      showToast("Only administrators can manage events.", "error");
      router.replace("/admin/dashboard");
    }
  }, [currentUser, router, showToast]);

  const populateFromEvent = useCallback(
    (ev: Awaited<ReturnType<typeof eventService.getById>>) => {
      const nextEventDate = isoToKolkataDateInput(ev.eventDate);
      const autoLabel = formatAutoEventDateLabel(nextEventDate);
      const overrideLabel =
        ev.dateLabel && ev.dateLabel !== autoLabel ? ev.dateLabel : "";

      setStatus(ev.status);
      setHasBeenPublished(ev.status === "published" || Boolean(ev.publishedAt));
      setTitle(ev.title);
      setSlug(ev.slug);
      setSlugTouched(true);
      setCoverImage(
        ev.coverImage
          ? {
              url: ev.coverImage.url,
              publicId: ev.coverImage.publicId,
              alt: ev.coverImage.alt,
            }
          : null,
      );
      setEventDate(nextEventDate);
      setEndDate(isoToKolkataDateInput(ev.endDate));
      setDateLabel(overrideLabel);
      setDescription(ev.description ?? "");
      setLinkUrl(ev.linkUrl ?? "");
      setIsDirty(false);
    },
    [],
  );

  useEffect(() => {
    if (!eventId) return;
    let cancelled = false;

    eventService
      .getById(eventId)
      .then((ev) => {
        if (!cancelled) {
          populateFromEvent(ev);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(getApiErrorMessage(err, "Failed to load event."));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [eventId, populateFromEvent]);

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (!isDirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const isNonLatinTitle =
    title.trim().length > 0 && toSlug(title).length === 0;

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!hasBeenPublished && !slugTouched) {
      setSlug(toSlug(val));
    }
    setIsDirty(true);
  };

  const scrollToElement = (elementId: string) => {
    setTimeout(() => {
      const el = document.getElementById(elementId);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
        el.focus({ preventScroll: true });
      }
    }, 50);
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

    if (!eventDate.trim()) {
      next.eventDate = "Event date is required.";
    }

    if (endDate.trim() && eventDate.trim() && endDate < eventDate) {
      next.endDate = "End date cannot be before event date.";
    }

    if (dateLabel.trim().length > 60) {
      next.dateLabel = "Date label must be 60 characters or fewer.";
    }

    if (description.length > 5000) {
      next.description = "Description must be 5000 characters or fewer.";
    }

    if (linkUrl.trim() && !isValidHttpsUrl(linkUrl.trim())) {
      next.linkUrl = "External link must be a valid https:// URL.";
    }

    setFieldErrors(next);

    const firstErrorKey = Object.keys(next)[0] as keyof FieldErrors | undefined;
    if (firstErrorKey) {
      const idMap: Record<keyof FieldErrors, string> = {
        title: "event-title",
        slug: "event-slug",
        coverImage: "event-cover-section",
        eventDate: "event-date",
        endDate: "event-end-date",
        dateLabel: "event-date-label",
        description: "event-description",
        linkUrl: "event-link-url",
      };
      scrollToElement(idMap[firstErrorKey]);
      return false;
    }

    return true;
  };

  const applyServerErrors = (err: unknown) => {
    const code = getApiErrorCode(err);
    const details = getApiErrorDetails<{ missingFields?: string[] }>(err);
    const fieldErrs = getApiFieldErrors(err);

    if (code === "INCOMPLETE_EVENT") {
      const missing = details?.missingFields ?? [];
      setMissingFields(missing);
      const firstMissing = missing[0];
      const targetId = firstMissing
        ? MISSING_FIELD_META[firstMissing]?.elementId
        : undefined;
      if (targetId) {
        scrollToElement(targetId);
      }
      return;
    }

    if (code === "SLUG_EXISTS" || code === "SLUG_LOCKED") {
      setFieldErrors((prev) => ({
        ...prev,
        slug: getApiErrorMessage(err, "Invalid slug."),
      }));
      scrollToElement("event-slug");
      return;
    }

    if (code === "INVALID_DATE_RANGE") {
      setFieldErrors((prev) => ({
        ...prev,
        endDate: getApiErrorMessage(err, "End date cannot be before event date."),
      }));
      scrollToElement("event-end-date");
      return;
    }

    if (fieldErrs) {
      const mapped: FieldErrors = {};
      if (fieldErrs.title?.[0]) mapped.title = fieldErrs.title[0];
      if (fieldErrs.slug?.[0]) mapped.slug = fieldErrs.slug[0];
      if (fieldErrs.coverImage?.[0]) mapped.coverImage = fieldErrs.coverImage[0];
      if (fieldErrs.eventDate?.[0]) mapped.eventDate = fieldErrs.eventDate[0];
      if (fieldErrs.endDate?.[0]) mapped.endDate = fieldErrs.endDate[0];
      if (fieldErrs.dateLabel?.[0]) mapped.dateLabel = fieldErrs.dateLabel[0];
      if (fieldErrs.description?.[0]) mapped.description = fieldErrs.description[0];
      if (fieldErrs.linkUrl?.[0]) mapped.linkUrl = fieldErrs.linkUrl[0];
      setFieldErrors(mapped);
    }
  };

  const buildPayload = () => {
    const trimmedTitle = title.trim();
    const coverPayload = coverImage
      ? {
          url: coverImage.url,
          publicId: coverImage.publicId,
          alt: coverImage.alt?.trim() || trimmedTitle,
        }
      : null;

    return {
      title: trimmedTitle,
      ...(!hasBeenPublished && slug.trim() ? { slug: slug.trim() } : {}),
      coverImage: coverPayload,
      eventDate: kolkataDateToStartIso(eventDate),
      endDate: endDate.trim() ? kolkataDateToEndIso(endDate) : null,
      dateLabel: dateLabel.trim() || null,
      description: description.trim() ? description : null,
      linkUrl: linkUrl.trim() || null,
    };
  };

  const saveCurrentForm = async (): Promise<string | null> => {
    if (!validate()) {
      showToast("Please fix the highlighted errors.", "error");
      return null;
    }

    setMissingFields([]);
    setFieldErrors({});

    const payload = buildPayload();
    if (activeEventId) {
      const updated = await eventService.update(activeEventId, payload);
      populateFromEvent(updated);
      return updated.id;
    }

    const created = await eventService.create(payload);
    setSavedEventId(created.id);
    populateFromEvent(created);
    return created.id;
  };

  const handleSaveOnly = async () => {
    if (saving || publishing) return;
    setSaving(true);
    try {
      const wasNew = !activeEventId;
      const id = await saveCurrentForm();
      if (!id) return;

      showToast(wasNew ? "Event draft saved." : "Changes saved.", "success");
      if (wasNew) {
        router.replace(`/admin/events/${id}/edit`);
      }
    } catch (err) {
      applyServerErrors(err);
      showToast(getApiErrorMessage(err, "Failed to save event."), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAndPublish = async () => {
    if (saving || publishing) return;
    setPublishing(true);
    let currentId = activeEventId;
    const wasNew = !currentId;

    try {
      const savedId = await saveCurrentForm();
      if (!savedId) return;
      currentId = savedId;

      const published = await eventService.publish(savedId);
      populateFromEvent(published);
      showToast("Event published!", "success");
      if (wasNew) {
        router.replace(`/admin/events/${published.id}/edit`);
      }
    } catch (err) {
      applyServerErrors(err);
      showToast(getApiErrorMessage(err, "Failed to publish event."), "error");
    } finally {
      setPublishing(false);
    }
  };

  const handleTogglePublish = async () => {
    if (!activeEventId || publishing || saving) return;

    if (status === "published") {
      setPublishing(true);
      setMissingFields([]);
      try {
        if (isDirty) {
          const savedId = await saveCurrentForm();
          if (!savedId) return;
        }
        const updated = await eventService.unpublish(activeEventId);
        populateFromEvent(updated);
        showToast("Event moved back to draft.", "success");
      } catch (err) {
        applyServerErrors(err);
        showToast(getApiErrorMessage(err, "Failed to unpublish event."), "error");
      } finally {
        setPublishing(false);
      }
      return;
    }

    await handleSaveAndPublish();
  };

  const handleDeleteConfirm = async () => {
    if (!activeEventId || deleting) return;
    setDeleting(true);
    try {
      await eventService.remove(activeEventId);
      setIsDirty(false);
      setDeleteDialogOpen(false);
      showToast("Event deleted successfully.", "success");
      router.replace("/admin/events");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to delete event."), "error");
      setDeleteDialogOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  const handleTestLink = () => {
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      setFieldErrors((prev) => ({
        ...prev,
        linkUrl: "Enter an external link URL first.",
      }));
      return;
    }
    if (!isValidHttpsUrl(trimmed)) {
      setFieldErrors((prev) => ({
        ...prev,
        linkUrl: "External link must start with https:// and be a valid URL.",
      }));
      return;
    }
    setFieldErrors((prev) => ({ ...prev, linkUrl: undefined }));
    window.open(trimmed, "_blank", "noopener,noreferrer");
  };

  if (currentUser && currentUser.role !== "admin") {
    return null;
  }

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-lg border border-[#E5E7EB] bg-white">
        <div className="flex items-center gap-3 text-[14px] text-[#4B5563]">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#14306E] border-t-transparent" />
          Loading event…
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
          Could not load event
        </p>
        <p className="mt-1 text-[13.5px] text-[#6B7280]">{loadError}</p>
        <Link href="/admin/events" className="mt-4">
          <Button variant="secondary" size="sm">
            Back to events
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-[#E5E7EB] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/events"
            onClick={(e) => {
              if (
                isDirty &&
                !window.confirm(
                  "You have unsaved changes. Leave without saving?",
                )
              ) {
                e.preventDefault();
              }
            }}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#4B5563] hover:text-[#14306E]"
          >
            <FiArrowLeft className="h-4 w-4" />
            Events
          </Link>
          <span className="text-[#D1D5DB]">/</span>
          <h2 className="text-[17px] font-semibold text-[#111827]">
            {isEditMode ? "Edit event" : "New event"}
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
                disabled={publishing}
                onClick={() => void handleSaveOnly()}
              >
                Save draft
              </Button>
              <Button
                leftIcon={<FiSend className="h-4 w-4" />}
                isLoading={publishing}
                disabled={saving}
                onClick={() => void handleSaveAndPublish()}
              >
                Save and publish
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="secondary"
                leftIcon={<FiSave className="h-4 w-4" />}
                isLoading={saving}
                disabled={publishing || deleting}
                onClick={() => void handleSaveOnly()}
              >
                Save changes
              </Button>
              <Button
                variant={status === "published" ? "secondary" : "primary"}
                leftIcon={<FiSend className="h-4 w-4" />}
                isLoading={publishing}
                disabled={saving || deleting}
                onClick={() => void handleTogglePublish()}
              >
                {status === "published" ? "Unpublish" : "Publish"}
              </Button>
              <Button
                variant="danger"
                leftIcon={<FiTrash2 className="h-4 w-4" />}
                disabled={saving || publishing || deleting}
                onClick={() => setDeleteDialogOpen(true)}
              >
                Delete
              </Button>
            </>
          )}
        </div>
      </div>

      {/* 422 missing fields checklist */}
      {missingFields.length > 0 && (
        <div
          role="alert"
          className="rounded-lg border border-[#C81E2B]/30 bg-[#FEF2F2] px-4 py-3 text-[13.5px] text-[#991B1B]"
        >
          <div className="flex items-center gap-2 font-semibold">
            <FiCheckSquare className="h-4 w-4" />
            <span>Complete these required fields before publishing:</span>
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            {missingFields.map((field) => {
              const meta = MISSING_FIELD_META[field];
              return (
                <li key={field}>
                  {meta ? (
                    <button
                      type="button"
                      onClick={() => scrollToElement(meta.elementId)}
                      className="cursor-pointer underline hover:text-[#7F1D1D]"
                    >
                      {meta.label}
                    </button>
                  ) : (
                    field
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Two-column layout: fields left, live preview right */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        {/* Left: Form fields */}
        <div className="space-y-5 rounded-lg border border-[#E5E7EB] bg-white p-5">
          {/* Title */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="event-title"
                className="text-[13px] font-medium text-[#374151]"
              >
                Title <span className="text-[#C81E2B]">*</span>
              </label>
              <span className="text-[11.5px] text-[#6B7280]">
                {title.length}/200
              </span>
            </div>
            <input
              id="event-title"
              type="text"
              maxLength={200}
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="ഇവന്റിന്റെ തലക്കെട്ട് അല്ലെങ്കിൽ Event Title..."
              className={`font-malayalam h-10 w-full rounded-md border bg-white px-3 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E] ${
                fieldErrors.title ? "border-[#C81E2B]" : "border-[#D1D5DB]"
              }`}
            />
            {fieldErrors.title && (
              <p className="mt-1 text-[12px] text-[#C81E2B]">
                {fieldErrors.title}
              </p>
            )}
          </div>

          {/* Slug */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="event-slug"
                className="text-[13px] font-medium text-[#374151]"
              >
                Slug
              </label>
              {hasBeenPublished && (
                <span className="inline-flex items-center gap-1 text-[11.5px] text-[#6B7280]">
                  <FiLock className="h-3 w-3" />
                  Locked
                </span>
              )}
            </div>
            <input
              id="event-slug"
              type="text"
              disabled={hasBeenPublished}
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value.toLowerCase());
                setSlugTouched(true);
                setIsDirty(true);
              }}
              placeholder={
                isNonLatinTitle
                  ? "Enter an English slug (or leave blank for event-...)"
                  : "Auto-generated from title (e.g. kochi-summit-2026)"
              }
              className={`h-10 w-full rounded-md border bg-white px-3 font-mono text-[13px] text-[#111827] outline-none transition-colors focus:border-[#14306E] disabled:cursor-not-allowed disabled:bg-[#F3F4F6] ${
                fieldErrors.slug ? "border-[#C81E2B]" : "border-[#D1D5DB]"
              }`}
            />
            {hasBeenPublished ? (
              <p className="mt-1 text-[12px] text-[#6B7280]">
                Slug is read-only once the event has been published.
              </p>
            ) : isNonLatinTitle && !slug.trim() ? (
              <p className="mt-1 text-[12px] text-[#92400E]">
                Malayalam title detected — please enter an English slug (e.g.
                kochi-tech-summit), or leave blank to auto-generate (event-…).
              </p>
            ) : (
              <p className="mt-1 text-[12px] text-[#6B7280]">
                URL identifier using lowercase letters, numbers, and hyphens.
              </p>
            )}
            {fieldErrors.slug && (
              <p className="mt-1 text-[12px] text-[#C81E2B]">
                {fieldErrors.slug}
              </p>
            )}
          </div>

          {/* Cover image */}
          <div id="event-cover-section" className="space-y-1.5">
            <ImageUploader
              value={coverImage}
              onChange={(val) => {
                setCoverImage(
                  val
                    ? {
                        ...val,
                        alt: val.alt?.trim() ? val.alt : title.trim(),
                      }
                    : null,
                );
                setMissingFields((prev) =>
                  prev.filter((f) => f !== "coverImage"),
                );
                setIsDirty(true);
              }}
              type="events"
              label="Cover Image (required to publish)"
              required={false}
              altInputId="event-cover-alt"
            />
            <p className="text-[12px] text-[#6B7280]">
              Recommended 1200 x 625 px (about 2 : 1). Other sizes are cropped to
              fit the card. Alt text defaults to the title if left empty.
            </p>
            {fieldErrors.coverImage && (
              <p className="text-[12px] text-[#C81E2B]">
                {fieldErrors.coverImage}
              </p>
            )}
          </div>

          {/* Event date & End date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="event-date"
                className="mb-1.5 block text-[13px] font-medium text-[#374151]"
              >
                Event Date <span className="text-[#C81E2B]">*</span>{" "}
                <span className="font-normal text-[#6B7280]">
                  (Asia/Kolkata, IST)
                </span>
              </label>
              <input
                id="event-date"
                type="date"
                value={eventDate}
                onChange={(e) => {
                  setEventDate(e.target.value);
                  setMissingFields((prev) =>
                    prev.filter((f) => f !== "eventDate"),
                  );
                  setIsDirty(true);
                }}
                className={`h-10 w-full rounded-md border bg-white px-3 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E] ${
                  fieldErrors.eventDate ? "border-[#C81E2B]" : "border-[#D1D5DB]"
                }`}
              />
              {fieldErrors.eventDate && (
                <p className="mt-1 text-[12px] text-[#C81E2B]">
                  {fieldErrors.eventDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="event-end-date"
                className="mb-1.5 block text-[13px] font-medium text-[#374151]"
              >
                End Date (optional){" "}
                <span className="font-normal text-[#6B7280]">
                  (Asia/Kolkata, IST)
                </span>
              </label>
              <input
                id="event-end-date"
                type="date"
                min={eventDate || undefined}
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setIsDirty(true);
                }}
                className={`h-10 w-full rounded-md border bg-white px-3 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E] ${
                  fieldErrors.endDate ? "border-[#C81E2B]" : "border-[#D1D5DB]"
                }`}
              />
              {fieldErrors.endDate && (
                <p className="mt-1 text-[12px] text-[#C81E2B]">
                  {fieldErrors.endDate}
                </p>
              )}
            </div>
          </div>

          {/* Date label override */}
          <DateLabelField
            id="event-date-label"
            value={dateLabel}
            onChange={(val) => {
              setDateLabel(val);
              setIsDirty(true);
            }}
            eventDate={eventDate}
            error={fieldErrors.dateLabel}
          />

          {/* Description */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="event-description"
                className="text-[13px] font-medium text-[#374151]"
              >
                Description (optional, plain text)
              </label>
              <span className="text-[11.5px] text-[#6B7280]">
                {description.length}/5000
              </span>
            </div>
            <textarea
              id="event-description"
              rows={5}
              maxLength={5000}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setIsDirty(true);
              }}
              placeholder="Event details (plain text, line breaks preserved)..."
              className={`font-malayalam w-full rounded-md border bg-white px-3 py-2 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E] ${
                fieldErrors.description ? "border-[#C81E2B]" : "border-[#D1D5DB]"
              }`}
            />
            {fieldErrors.description && (
              <p className="mt-1 text-[12px] text-[#C81E2B]">
                {fieldErrors.description}
              </p>
            )}
          </div>

          {/* External link */}
          <div>
            <label
              htmlFor="event-link-url"
              className="mb-1.5 block text-[13px] font-medium text-[#374151]"
            >
              External Link (optional, https:// only)
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="event-link-url"
                type="url"
                value={linkUrl}
                onChange={(e) => {
                  setLinkUrl(e.target.value);
                  setIsDirty(true);
                }}
                placeholder="https://example.com/event-page"
                className={`h-10 flex-1 rounded-md border bg-white px-3 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E] ${
                  fieldErrors.linkUrl ? "border-[#C81E2B]" : "border-[#D1D5DB]"
                }`}
              />
              <Button
                type="button"
                variant="secondary"
                leftIcon={<FiExternalLink className="h-4 w-4" />}
                onClick={handleTestLink}
              >
                Test link
              </Button>
            </div>
            {fieldErrors.linkUrl && (
              <p className="mt-1 text-[12px] text-[#C81E2B]">
                {fieldErrors.linkUrl}
              </p>
            )}
          </div>
        </div>

        {/* Right: Live preview */}
        <div className="space-y-5">
          <div className="lg:sticky lg:top-20">
            <EventCardPreview
              title={title}
              coverImageUrl={coverImage?.url}
              coverImageAlt={coverImage?.alt || title}
              eventDate={eventDate}
              dateLabelOverride={dateLabel}
            />
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={() => void handleDeleteConfirm()}
        title="Delete event"
        message={`Are you sure you want to delete "${title || "this event"}"? This action cannot be undone.`}
        confirmLabel="Delete"
        isLoading={deleting}
      />
    </div>
  );
}
