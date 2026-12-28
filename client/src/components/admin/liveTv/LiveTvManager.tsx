"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  FiAlertCircle,
  FiCalendar,
  FiEdit2,
  FiExternalLink,
  FiPlus,
  FiRefreshCw,
  FiTrash2,
  FiTv,
  FiX,
} from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { useToastStore } from "@/components/ui/Toast";
import {
  liveTvService,
  type LiveTvItem,
  type LiveTvState,
} from "@/services/admin/liveTv.service";
import { getApiErrorMessage } from "@/services/adminApi";
import type { MediaImage } from "@/types/media";

function formatIST(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/** Converts an ISO timestamp to `YYYY-MM-DDTHH:mm` in Asia/Kolkata for datetime-local input. */
function isoToIstInput(iso: string | null): string {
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
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const hour = get("hour") === "24" ? "00" : get("hour");
  return `${get("year")}-${get("month")}-${get("day")}T${hour}:${get("minute")}`;
}

/** Converts a `YYYY-MM-DDTHH:mm` datetime-local value (interpreted as IST) to ISO UTC string. */
function istInputToIso(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const date = new Date(`${trimmed}:00+05:30`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export function LiveTvManager() {
  const showToast = useToastStore((state) => state.showToast);

  const [state, setState] = useState<LiveTvState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form state (add or edit)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState("");
  const [titleInput, setTitleInput] = useState("");
  const [thumbnail, setThumbnail] = useState<MediaImage | null>(null);
  const [scheduledInput, setScheduledInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);

  // Delete dialog
  const [deletingItem, setDeletingItem] = useState<LiveTvItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadState = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await liveTvService.get();
      setState(data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load Live TV settings."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadState();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setUrlInput("");
    setTitleInput("");
    setThumbnail(null);
    setScheduledInput("");
    setFieldError(null);
  };

  const startEdit = (item: LiveTvItem) => {
    setEditingId(item.id);
    setUrlInput(item.url);
    setTitleInput(item.title);
    setThumbnail(item.thumbnail);
    setScheduledInput(isoToIstInput(item.scheduledAt));
    setFieldError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFieldError(null);

    const trimmedUrl = urlInput.trim();
    if (!trimmedUrl) {
      setFieldError("Please enter a Live TV / YouTube link.");
      return;
    }

    try {
      const parsed = new URL(trimmedUrl);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        setFieldError("URL must start with https:// or http://");
        return;
      }
    } catch {
      setFieldError("Please enter a valid URL.");
      return;
    }

    const scheduledIso = scheduledInput ? istInputToIso(scheduledInput) : null;
    if (scheduledInput && !scheduledIso) {
      setFieldError("Please enter a valid schedule date and time.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        url: trimmedUrl,
        title: titleInput.trim(),
        thumbnail: thumbnail
          ? {
              url: thumbnail.url,
              publicId: thumbnail.publicId,
              alt: thumbnail.alt.trim() || titleInput.trim() || "Live TV thumbnail",
            }
          : null,
        scheduledAt: scheduledIso,
      };

      const nextState = editingId
        ? await liveTvService.update(editingId, payload)
        : await liveTvService.create(payload);

      setState(nextState);
      showToast(
        editingId
          ? "Live TV stream updated."
          : scheduledIso
            ? "Live stream scheduled — thumbnail will show on Events page."
            : "Live TV stream is now live on the homepage.",
        "success",
      );
      resetForm();
    } catch (err) {
      const msg = getApiErrorMessage(err, "Failed to save Live TV stream.");
      setFieldError(msg);
      showToast(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem || deleting) return;
    setDeleting(true);
    try {
      const nextState = await liveTvService.remove(deletingItem.id);
      setState(nextState);
      if (editingId === deletingItem.id) {
        resetForm();
      }
      setDeletingItem(null);
      showToast("Live TV stream removed.", "success");
    } catch (err) {
      showToast(
        getApiErrorMessage(err, "Failed to delete Live TV stream."),
        "error",
      );
      setDeletingItem(null);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-56 animate-pulse rounded-lg border border-[#E5E7EB] bg-white" />
        <div className="h-32 animate-pulse rounded-lg border border-[#E5E7EB] bg-white" />
      </div>
    );
  }

  if (error || !state) {
    return (
      <div
        role="alert"
        className="flex max-w-3xl flex-col items-center justify-center rounded-lg border border-[#C81E2B]/25 bg-white px-6 py-12 text-center"
      >
        <FiAlertCircle className="h-8 w-8 text-[#C81E2B]" />
        <p className="mt-3 text-[15px] font-medium text-[#111827]">
          Could not load Live TV settings
        </p>
        <p className="mt-1 text-[13.5px] text-[#6B7280]">{error}</p>
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<FiRefreshCw className="h-3.5 w-3.5" />}
          onClick={() => void loadState()}
          className="mt-4"
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Add / Edit form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-[#E5E7EB] bg-white p-5 sm:p-6"
        noValidate
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C81E2B]/10 text-[#C81E2B]">
              <FiTv className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-[15px] font-semibold text-[#111827]">
                {editingId ? "Edit Live TV Stream" : "Add Live or Scheduled Stream"}
              </h2>
              <p className="text-[12.5px] text-[#6B7280]">
                You can keep one stream live now and schedule multiple upcoming
                streams for later.
              </p>
            </div>
          </div>

          {editingId && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              leftIcon={<FiX className="h-3.5 w-3.5" />}
              onClick={resetForm}
            >
              Cancel edit
            </Button>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="live-tv-url"
                className="mb-1.5 block text-[13px] font-medium text-[#374151]"
              >
                YouTube / Live Link <span className="text-[#C81E2B]">*</span>
              </label>
              <input
                id="live-tv-url"
                type="url"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  setFieldError(null);
                }}
                placeholder="https://www.youtube.com/watch?v=... or /live/..."
                className={`h-10 w-full rounded-md border bg-white px-3 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E] ${
                  fieldError ? "border-[#C81E2B]" : "border-[#D1D5DB]"
                }`}
              />
              {fieldError && (
                <p className="mt-1 text-[12.5px] text-[#C81E2B]">{fieldError}</p>
              )}
              <p className="mt-1 text-[12px] text-[#6B7280]">
                Video/live links embed directly inside the Home{" "}
                <strong>Latest</strong> section when live.
              </p>
            </div>

            <div>
              <label
                htmlFor="live-tv-title"
                className="mb-1.5 block text-[13px] font-medium text-[#374151]"
              >
                Title <span className="font-normal text-[#6B7280]">(optional)</span>
              </label>
              <input
                id="live-tv-title"
                type="text"
                maxLength={160}
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                placeholder="e.g. Budget 2026 Live Discussion"
                className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E]"
              />
            </div>

            <div>
              <label
                htmlFor="live-tv-schedule"
                className="mb-1.5 block text-[13px] font-medium text-[#374151]"
              >
                Schedule Go-Live Time (IST){" "}
                <span className="font-normal text-[#6B7280]">(optional)</span>
              </label>
              <input
                id="live-tv-schedule"
                type="datetime-local"
                value={scheduledInput}
                onChange={(e) => setScheduledInput(e.target.value)}
                className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E]"
              />
              <p className="mt-1 text-[12px] text-[#6B7280]">
                Leave empty to go <strong>LIVE immediately</strong> on the
                homepage. Future dates show as an upcoming thumbnail on the{" "}
                <strong>Events</strong> page until it starts.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                type="submit"
                disabled={saving}
                leftIcon={editingId ? undefined : <FiPlus className="h-4 w-4" />}
              >
                {saving
                  ? "Saving…"
                  : editingId
                    ? "Save Changes"
                    : scheduledInput
                      ? "Schedule Stream"
                      : "Go Live Now"}
              </Button>
              {urlInput.trim() && (
                <a
                  href={urlInput.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#14306E] hover:underline"
                >
                  Test link
                  <FiExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>

          <div>
            <ImageUploader
              value={thumbnail}
              onChange={(img) => setThumbnail(img)}
              type="events"
              label="Thumbnail (optional)"
              required={false}
              altInputId="live-tv-thumb-alt"
            />
            <p className="mt-1.5 text-[12px] text-[#6B7280]">
              Recommended 1200×625 px. Shown on the Events page for scheduled
              streams.
            </p>
          </div>
        </div>
      </form>

      {/* Active & Scheduled List */}
      <div className="rounded-lg border border-[#E5E7EB] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] px-5 py-3.5">
          <h3 className="text-[14.5px] font-semibold text-[#111827]">
            Live &amp; Scheduled Streams ({state.items.length})
          </h3>
          <span className="text-[12px] text-[#6B7280]">
            Default fallback:{" "}
            <a
              href={state.defaultUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[#14306E] hover:underline"
            >
              {state.defaultUrl}
            </a>
          </span>
        </div>

        {state.items.length === 0 ? (
          <div className="px-6 py-10 text-center text-[13.5px] text-[#6B7280]">
            No custom Live TV streams yet. The Navbar LIVE TV button currently
            uses the default YouTube channel above.
          </div>
        ) : (
          <div className="divide-y divide-[#E5E7EB]">
            {state.items.map((item) => {
              const isPrimaryLive = state.live?.id === item.id;
              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center gap-4 px-5 py-4"
                >
                  <div className="h-[64px] w-[112px] shrink-0 overflow-hidden rounded-md bg-[#F3F4F6]">
                    {item.thumbnail?.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.thumbnail.url}
                        alt={item.thumbnail.alt || item.title || "Live TV"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#9CA3AF]">
                        <FiTv className="h-5 w-5" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-[200px] flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase ${
                          item.status === "live"
                            ? "bg-[#FEE2E2] text-[#B91C1C]"
                            : "bg-[#DBEAFE] text-[#1D4ED8]"
                        }`}
                      >
                        {item.status === "live" ? (
                          <>
                            <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
                            {isPrimaryLive ? "Live Now (Homepage)" : "Live (older)"}
                          </>
                        ) : (
                          <>
                            <FiCalendar className="h-3 w-3" />
                            Scheduled
                          </>
                        )}
                      </span>
                      {item.scheduledAt && (
                        <span className="text-[12px] text-[#6B7280]">
                          {formatIST(item.scheduledAt)} IST
                        </span>
                      )}
                    </div>

                    <p className="mt-1 font-medium text-[#111827]">
                      {item.title || "Untitled Live Stream"}
                    </p>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 break-all text-[12.5px] text-[#14306E] hover:underline"
                    >
                      {item.url}
                      <FiExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      aria-label="Edit stream"
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#4B5563] transition-colors hover:bg-[#14306E]/10 hover:text-[#14306E]"
                    >
                      <FiEdit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingItem(item)}
                      aria-label="Delete stream"
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#4B5563] transition-colors hover:bg-[#FEF2F2] hover:text-[#C81E2B]"
                    >
                      <FiTrash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={() => void handleConfirmDelete()}
        title="Delete Live TV stream"
        message={`Are you sure you want to remove "${deletingItem?.title || deletingItem?.url || "this stream"}"?`}
        confirmLabel="Delete"
        isLoading={deleting}
      />
    </div>
  );
}
