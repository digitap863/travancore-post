"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  FiAlertCircle,
  FiExternalLink,
  FiRefreshCw,
  FiTrash2,
  FiTv,
} from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToastStore } from "@/components/ui/Toast";
import {
  liveTvService,
  type LiveTvSettings,
} from "@/services/admin/liveTv.service";
import { getApiErrorMessage } from "@/services/adminApi";

export function LiveTvManager() {
  const showToast = useToastStore((state) => state.showToast);

  const [settings, setSettings] = useState<LiveTvSettings | null>(null);
  const [urlInput, setUrlInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const loadSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await liveTvService.get();
      setSettings(data);
      setUrlInput(data.url ?? "");
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load Live TV settings."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSettings();
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFieldError(null);

    const trimmed = urlInput.trim();
    if (!trimmed) {
      setFieldError("Please enter a Live TV link.");
      return;
    }

    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        setFieldError("URL must start with https:// or http://");
        return;
      }
    } catch {
      setFieldError("Please enter a valid URL.");
      return;
    }

    setSaving(true);
    try {
      const updated = await liveTvService.save(trimmed);
      setSettings(updated);
      setUrlInput(updated.url ?? "");
      showToast("Live TV link updated (previous link replaced).", "success");
    } catch (err) {
      const msg = getApiErrorMessage(err, "Failed to save Live TV link.");
      setFieldError(msg);
      showToast(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmClear = async () => {
    setClearing(true);
    try {
      const updated = await liveTvService.clear();
      setSettings(updated);
      setUrlInput("");
      setConfirmClearOpen(false);
      showToast("Custom Live TV link removed. Using default YouTube channel.", "success");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to reset Live TV link."), "error");
      setConfirmClearOpen(false);
    } finally {
      setClearing(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl rounded-lg border border-[#E5E7EB] bg-white p-6">
        <div className="h-5 w-40 animate-pulse rounded bg-[#F3F4F6]" />
        <div className="mt-4 h-10 w-full animate-pulse rounded bg-[#F3F4F6]" />
        <div className="mt-4 h-9 w-28 animate-pulse rounded bg-[#F3F4F6]" />
      </div>
    );
  }

  if (error || !settings) {
    return (
      <div
        role="alert"
        className="flex max-w-2xl flex-col items-center justify-center rounded-lg border border-[#C81E2B]/25 bg-white px-6 py-12 text-center"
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
          onClick={() => void loadSettings()}
          className="mt-4"
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-5">
      {/* Current active link */}
      <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C81E2B]/10 text-[#C81E2B]">
              <FiTv className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[15px] font-semibold text-[#111827]">
                  Active Live TV Link
                </h2>
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-[11.5px] font-medium ${
                    settings.isDefault
                      ? "bg-[#F3F4F6] text-[#4B5563]"
                      : "bg-[#DCFCE7] text-[#166534]"
                  }`}
                >
                  {settings.isDefault ? "Default fallback" : "Custom link"}
                </span>
              </div>
              <a
                href={settings.effectiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1.5 break-all text-[13.5px] text-[#14306E] hover:underline"
              >
                {settings.effectiveUrl}
                <FiExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
              {settings.updatedAt && (
                <p className="mt-1 text-[12px] text-[#6B7280]">
                  Last updated:{" "}
                  {new Intl.DateTimeFormat("en-IN", {
                    timeZone: "Asia/Kolkata",
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(new Date(settings.updatedAt))}
                </p>
              )}
            </div>
          </div>

          {!settings.isDefault && (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<FiTrash2 className="h-3.5 w-3.5 text-[#C81E2B]" />}
              onClick={() => setConfirmClearOpen(true)}
            >
              Remove
            </Button>
          )}
        </div>
      </div>

      {/* Add / replace link form */}
      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-lg border border-[#E5E7EB] bg-white p-5"
        noValidate
      >
        <div>
          <label
            htmlFor="live-tv-url"
            className="mb-1.5 block text-[13.5px] font-medium text-[#374151]"
          >
            Live TV Link
          </label>
          <input
            id="live-tv-url"
            type="url"
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              setFieldError(null);
            }}
            placeholder="https://www.youtube.com/watch?v=..."
            className={`h-10 w-full rounded-md border bg-white px-3 text-[14px] text-[#111827] outline-none transition-colors focus:border-[#14306E] ${
              fieldError ? "border-[#C81E2B]" : "border-[#D1D5DB]"
            }`}
          />
          {fieldError && (
            <p className="mt-1 text-[12.5px] text-[#C81E2B]">{fieldError}</p>
          )}
          <p className="mt-1.5 text-[12.5px] text-[#6B7280]">
            Saving a new link automatically replaces and removes the old one. If
            no link is saved, the Live TV button opens{" "}
            <span className="font-mono text-[12px]">{settings.defaultUrl}</span>.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save Live TV Link"}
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
      </form>

      <ConfirmDialog
        isOpen={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        onConfirm={() => void handleConfirmClear()}
        title="Remove custom Live TV link"
        message={`This will remove the saved Live TV link and revert to the default YouTube channel (${settings.defaultUrl}).`}
        confirmLabel="Remove"
        isLoading={clearing}
      />
    </div>
  );
}
