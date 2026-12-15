"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiChevronLeft,
  FiChevronRight,
  FiMail,
  FiRefreshCw,
  FiTrash2,
} from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CopyButton } from "@/components/ui/CopyButton";
import { EmailStatusIcon } from "@/components/ui/EmailStatusIcon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToastStore } from "@/components/ui/Toast";
import { formatKolkataDateTime } from "@/lib/dateFormat";
import { contactService, getApiErrorMessage } from "@/services/adminApi";
import { useAuthStore } from "@/stores/admin/authStore";
import { useContactStore } from "@/stores/admin/contactStore";
import type {
  ContactMessageDetail,
  ContactMessageStatus,
} from "@/types/contact";

interface MessageDetailViewProps {
  messageId: string;
}

export function MessageDetailView({ messageId }: MessageDetailViewProps) {
  const router = useRouter();
  const showToast = useToastStore((state) => state.showToast);
  const currentUser = useAuthStore((state) => state.user);
  const listMessages = useContactStore((state) => state.messages);
  const fetchStats = useContactStore((state) => state.fetchStats);

  const [message, setMessage] = useState<ContactMessageDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [retryingEmail, setRetryingEmail] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  useEffect(() => {
    if (currentUser && currentUser.role !== "admin") {
      showToast("Only administrators can view contact messages.", "error");
      router.replace("/admin/dashboard");
    }
  }, [currentUser, router, showToast]);

  useEffect(() => {
    if (!messageId || (currentUser && currentUser.role !== "admin")) return;
    let cancelled = false;

    contactService
      .getById(messageId)
      .then(async (loaded) => {
        if (cancelled) return;

        // Auto-mark new messages as read on open
        if (loaded.status === "new") {
          try {
            const marked = await contactService.update(messageId, {
              status: "read",
            });
            if (!cancelled) {
              setMessage(marked);
              void fetchStats();
              return;
            }
          } catch {
            // Fall back to showing loaded record if auto-read fails
          }
        }

        if (!cancelled) {
          setMessage(loaded);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(getApiErrorMessage(err, "Failed to load message."));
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
  }, [messageId, currentUser, fetchStats]);

  if (currentUser && currentUser.role !== "admin") {
    return null;
  }

  const currentIdx = listMessages.findIndex((m) => m.id === messageId);
  const prevId = currentIdx > 0 ? listMessages[currentIdx - 1]?.id : undefined;
  const nextId =
    currentIdx >= 0 && currentIdx < listMessages.length - 1
      ? listMessages[currentIdx + 1]?.id
      : undefined;

  const handleStatusChange = async (nextStatus: ContactMessageStatus) => {
    if (!message || updatingStatus || nextStatus === message.status) return;
    setUpdatingStatus(true);
    try {
      const updated = await contactService.update(message.id, {
        status: nextStatus,
      });
      setMessage(updated);
      void fetchStats();
      showToast(`Status updated to ${nextStatus}.`, "success");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to update status."), "error");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleRetryEmail = async () => {
    if (!message || retryingEmail) return;
    setRetryingEmail(true);
    try {
      const updated = await contactService.retryEmail(message.id);
      setMessage(updated);
      showToast("Notification email sent.", "success");
    } catch (err) {
      showToast(
        getApiErrorMessage(err, "Failed to resend notification email."),
        "error",
      );
      try {
        const refreshed = await contactService.getById(message.id);
        setMessage(refreshed);
      } catch {
        // Ignore refresh error
      }
    } finally {
      setRetryingEmail(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!message || deleting) return;
    setDeleting(true);
    try {
      await contactService.remove(message.id);
      setDeleteDialogOpen(false);
      void fetchStats();
      showToast("Message deleted.", "success");
      router.replace("/admin/messages");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to delete message."), "error");
      setDeleteDialogOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-lg border border-[#E5E7EB] bg-white">
        <div className="flex items-center gap-3 text-[14px] text-[#4B5563]">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#14306E] border-t-transparent" />
          Loading message…
        </div>
      </div>
    );
  }

  if (loadError || !message) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center rounded-lg border border-[#C81E2B]/25 bg-white px-6 py-12 text-center"
      >
        <FiAlertCircle className="h-8 w-8 text-[#C81E2B]" />
        <p className="mt-3 text-[15px] font-medium text-[#111827]">
          Could not load message
        </p>
        <p className="mt-1 text-[13.5px] text-[#6B7280]">
          {loadError || "Message not found."}
        </p>
        <Link href="/admin/messages" className="mt-4">
          <Button variant="secondary" size="sm">
            Back to list
          </Button>
        </Link>
      </div>
    );
  }

  const mailtoHref = `mailto:${message.email}?subject=${encodeURIComponent(
    "Re: Your message to Travancore Post",
  )}`;
  const handledByName =
    message.handledBy && typeof message.handledBy === "object"
      ? message.handledBy.name
      : null;

  return (
    <div className="space-y-5">
      {/* Top action bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-[#E5E7EB] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/messages"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#4B5563] hover:text-[#14306E]"
          >
            <FiArrowLeft className="h-4 w-4" />
            Back to list
          </Link>
          <span className="text-[#D1D5DB]">/</span>
          <h2 className="text-[17px] font-semibold text-[#111827]">
            {message.name}
          </h2>
          <StatusBadge status={message.status} />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {currentIdx !== -1 && (
            <div className="mr-1 flex items-center gap-1">
              <Button
                size="sm"
                variant="secondary"
                disabled={!prevId}
                onClick={() => prevId && router.push(`/admin/messages/${prevId}`)}
                leftIcon={<FiChevronLeft className="h-4 w-4" />}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={!nextId}
                onClick={() => nextId && router.push(`/admin/messages/${nextId}`)}
              >
                Next
                <FiChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}

          <a
            href={mailtoHref}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-[#14306E] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#0F2454]"
          >
            <FiMail className="h-4 w-4" />
            Reply by email
          </a>

          <Button
            size="sm"
            variant="danger"
            leftIcon={<FiTrash2 className="h-4 w-4" />}
            onClick={() => setDeleteDialogOpen(true)}
          >
            Delete
          </Button>
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        {/* Left: Sender details + Message body */}
        <div className="space-y-5">
          <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
            <h3 className="border-b border-[#E5E7EB] pb-3 text-[15px] font-semibold text-[#111827]">
              Sender Details
            </h3>

            <dl className="mt-4 grid grid-cols-1 gap-4 text-[13.5px] sm:grid-cols-2">
              <div>
                <dt className="text-[12px] font-medium text-[#6B7280]">Name</dt>
                <dd className="mt-0.5 font-medium text-[#111827]">
                  {message.name}
                </dd>
              </div>

              <div>
                <dt className="text-[12px] font-medium text-[#6B7280]">
                  Company
                </dt>
                <dd className="mt-0.5 font-medium text-[#111827]">
                  {message.company}
                </dd>
              </div>

              <div>
                <dt className="text-[12px] font-medium text-[#6B7280]">
                  Industry
                </dt>
                <dd className="mt-0.5 text-[#111827]">{message.industry}</dd>
              </div>

              <div>
                <dt className="text-[12px] font-medium text-[#6B7280]">
                  Email
                </dt>
                <dd className="mt-0.5">
                  <a
                    href={`mailto:${message.email}`}
                    className="text-[#14306E] hover:underline"
                  >
                    {message.email}
                  </a>
                </dd>
              </div>

              <div>
                <dt className="text-[12px] font-medium text-[#6B7280]">
                  Mobile
                </dt>
                <dd className="mt-0.5 flex flex-wrap items-center gap-2">
                  <a
                    href={`tel:${message.mobile.replace(/\s+/g, "")}`}
                    className="font-medium text-[#14306E] hover:underline"
                  >
                    {message.mobile}
                  </a>
                  <CopyButton
                    value={message.mobile}
                    label="Copy"
                    toastMessage="Mobile number copied."
                  />
                </dd>
              </div>

              <div>
                <dt className="text-[12px] font-medium text-[#6B7280]">
                  Country &amp; Region
                </dt>
                <dd className="mt-0.5 text-[#111827]">
                  {message.country} — {message.region}
                </dd>
              </div>

              <div>
                <dt className="text-[12px] font-medium text-[#6B7280]">
                  Source
                </dt>
                <dd className="mt-0.5 uppercase tracking-wide text-[12px] font-semibold text-[#374151]">
                  {message.source}
                </dd>
              </div>

              <div>
                <dt className="text-[12px] font-medium text-[#6B7280]">
                  Received (Asia/Kolkata)
                </dt>
                <dd className="mt-0.5 text-[#111827]">
                  {formatKolkataDateTime(message.createdAt)}
                </dd>
              </div>

              <div className="sm:col-span-2">
                <dt className="text-[12px] font-medium text-[#6B7280]">
                  Consent
                </dt>
                <dd className="mt-0.5 text-[#111827]">
                  {message.consent ? "Given" : "No"} on{" "}
                  {formatKolkataDateTime(message.consentAt)} (Asia/Kolkata)
                </dd>
              </div>

              {message.handledAt && (
                <div className="sm:col-span-2">
                  <dt className="text-[12px] font-medium text-[#6B7280]">
                    First Handled
                  </dt>
                  <dd className="mt-0.5 text-[#4B5563]">
                    {handledByName ? `${handledByName} · ` : ""}
                    {formatKolkataDateTime(message.handledAt)}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {/* Full message (strictly plain text) */}
          <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
            <h3 className="border-b border-[#E5E7EB] pb-3 text-[15px] font-semibold text-[#111827]">
              Message
            </h3>
            <p className="font-malayalam mt-4 whitespace-pre-wrap break-words text-[14.5px] leading-relaxed text-[#111827]">
              {message.message}
            </p>
          </div>
        </div>

        {/* Right: Status, Email Delivery */}
        <div className="space-y-5">
          {/* Status */}
          <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
            <label
              htmlFor="message-status-select"
              className="block text-[14px] font-semibold text-[#111827]"
            >
              Status
            </label>
            <select
              id="message-status-select"
              disabled={updatingStatus}
              value={message.status}
              onChange={(e) =>
                void handleStatusChange(e.target.value as ContactMessageStatus)
              }
              className="mt-2 h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] outline-none focus:border-[#14306E] disabled:opacity-60"
            >
              <option value="new">New</option>
              <option value="read">Read</option>
              <option value="replied">Replied</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {/* Email delivery panel */}
          <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
            <h3 className="text-[14px] font-semibold text-[#111827]">
              Email Delivery
            </h3>

            <dl className="mt-3 space-y-2.5 text-[13px]">
              <div className="flex items-center justify-between">
                <dt className="text-[#6B7280]">Notification status</dt>
                <dd>
                  <EmailStatusIcon
                    status={message.emailStatus}
                    attempts={message.emailAttempts}
                    error={message.emailError}
                    showLabel
                  />
                </dd>
              </div>

              <div className="flex items-center justify-between">
                <dt className="text-[#6B7280]">Attempts</dt>
                <dd className="font-medium text-[#111827]">
                  {message.emailAttempts}
                </dd>
              </div>
            </dl>

            {message.emailStatus === "failed" && message.emailError && (
              <div className="mt-3 rounded-md bg-[#FEF2F2] px-3 py-2 text-[12px] text-[#B42318]">
                {message.emailError}
              </div>
            )}

            {(message.emailStatus === "failed" ||
              message.emailStatus === "pending") && (
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<FiRefreshCw className="h-3.5 w-3.5" />}
                isLoading={retryingEmail}
                onClick={() => void handleRetryEmail()}
                className="mt-4 w-full"
              >
                Retry sending
              </Button>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={() => void handleDeleteConfirm()}
        title="Delete message"
        message={`Are you sure you want to permanently delete the message from "${message.name}"?`}
        confirmLabel="Delete"
        isLoading={deleting}
      />
    </div>
  );
}
