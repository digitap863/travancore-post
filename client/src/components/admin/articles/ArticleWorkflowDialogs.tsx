"use client";

import { useEffect, useState } from "react";
import { FiAlertCircle, FiCalendar } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";
import {
  kolkataInputToIso,
  toKolkataDateTimeInput,
} from "@/lib/dateFormat";

export type WorkflowDialogType =
  | "submit"
  | "reject"
  | "schedule"
  | "publish"
  | "unschedule"
  | "archive"
  | "restore"
  | null;

interface ArticleWorkflowDialogsProps {
  activeDialog: WorkflowDialogType;
  isLoading: boolean;
  onClose: () => void;
  onConfirmSubmit: () => void;
  onConfirmReject: (note: string) => void;
  onConfirmSchedule: (scheduledAtIso: string) => void;
  onConfirmPublish: () => void;
  onConfirmUnschedule: () => void;
  onConfirmArchive: () => void;
  onConfirmRestore: () => void;
}

export function ArticleWorkflowDialogs({
  activeDialog,
  isLoading,
  onClose,
  onConfirmSubmit,
  onConfirmReject,
  onConfirmSchedule,
  onConfirmPublish,
  onConfirmUnschedule,
  onConfirmArchive,
  onConfirmRestore,
}: ArticleWorkflowDialogsProps) {
  const [rejectNote, setRejectNote] = useState("");
  const [rejectError, setRejectError] = useState("");

  const [scheduleInput, setScheduleInput] = useState("");
  const [scheduleError, setScheduleError] = useState("");

  useEffect(() => {
    if (activeDialog === "reject") {
      setRejectNote("");
      setRejectError("");
    }
    if (activeDialog === "schedule") {
      const fiveMinsLater = new Date(Date.now() + 5 * 60 * 1000);
      setScheduleInput(toKolkataDateTimeInput(fiveMinsLater));
      setScheduleError("");
    }
  }, [activeDialog]);

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = rejectNote.trim();
    if (!trimmed) {
      setRejectError("Please enter a note explaining what needs revision.");
      return;
    }
    setRejectError("");
    onConfirmReject(trimmed);
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleInput) {
      setScheduleError("Please select a date and time.");
      return;
    }

    const iso = kolkataInputToIso(scheduleInput);
    const targetMs = new Date(iso).getTime();
    if (Number.isNaN(targetMs) || targetMs < Date.now() + 2 * 60 * 1000) {
      setScheduleError(
        "Scheduled time must be at least 2 minutes in the future (Asia/Kolkata).",
      );
      return;
    }

    setScheduleError("");
    onConfirmSchedule(iso);
  };

  const minInput = toKolkataDateTimeInput(new Date(Date.now() + 2 * 60 * 1000));

  return (
    <>
      <ConfirmDialog
        isOpen={activeDialog === "submit"}
        onClose={onClose}
        onConfirm={onConfirmSubmit}
        title="Submit for review"
        message="Submit this article for admin review? While in review, editors cannot make further edits unless an admin sends it back."
        confirmLabel="Submit for review"
        variant="primary"
        isLoading={isLoading}
      />

      <ConfirmDialog
        isOpen={activeDialog === "publish"}
        onClose={onClose}
        onConfirm={onConfirmPublish}
        title="Publish article"
        message="Are you sure you want to publish this article immediately? It will become visible to all readers."
        confirmLabel="Publish"
        variant="primary"
        isLoading={isLoading}
      />

      <ConfirmDialog
        isOpen={activeDialog === "unschedule"}
        onClose={onClose}
        onConfirm={onConfirmUnschedule}
        title="Unschedule article"
        message="Cancel the scheduled publish and move this article back to draft?"
        confirmLabel="Unschedule"
        variant="primary"
        isLoading={isLoading}
      />

      <ConfirmDialog
        isOpen={activeDialog === "archive"}
        onClose={onClose}
        onConfirm={onConfirmArchive}
        title="Archive article"
        message="Archive this article? It will be removed from public listings and return 404 on public URLs."
        confirmLabel="Archive"
        variant="danger"
        isLoading={isLoading}
      />

      <ConfirmDialog
        isOpen={activeDialog === "restore"}
        onClose={onClose}
        onConfirm={onConfirmRestore}
        title="Restore to draft"
        message="Restore this archived article back to draft for editing?"
        confirmLabel="Restore to draft"
        variant="primary"
        isLoading={isLoading}
      />

      {/* Send back (Reject) modal */}
      <Modal
        isOpen={activeDialog === "reject"}
        onClose={onClose}
        title="Send article back for revision"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="reject-note"
              className="mb-1.5 block text-[13px] font-medium text-[#374151]"
            >
              Review Note <span className="text-[#C81E2B]">*</span>
            </label>
            <textarea
              id="reject-note"
              rows={4}
              maxLength={500}
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              placeholder="Explain what the author should update before resubmitting…"
              className="w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-[14px] text-[#111827] outline-none focus:border-[#14306E]"
            />
            {rejectError && (
              <p className="mt-1 text-[12.5px] text-[#C81E2B]">{rejectError}</p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" isLoading={isLoading}>
              Send back
            </Button>
          </div>
        </form>
      </Modal>

      {/* Schedule modal */}
      <Modal
        isOpen={activeDialog === "schedule"}
        onClose={onClose}
        title="Schedule publish"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleScheduleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="schedule-datetime"
              className="mb-1.5 flex items-center gap-1.5 text-[13px] font-medium text-[#374151]"
            >
              <FiCalendar className="h-4 w-4 text-[#14306E]" />
              <span>Publish date &amp; time (Asia/Kolkata — IST)</span>
            </label>
            <input
              id="schedule-datetime"
              type="datetime-local"
              min={minInput}
              value={scheduleInput}
              onChange={(e) => setScheduleInput(e.target.value)}
              className="h-10 w-full rounded-md border border-[#D1D5DB] px-3 text-[14px] text-[#111827] outline-none focus:border-[#14306E]"
            />
            <p className="mt-1 text-[12px] text-[#6B7280]">
              Must be at least 2 minutes in the future in Asia/Kolkata (UTC+5:30).
            </p>
            {scheduleError && (
              <div className="mt-2 flex items-start gap-1.5 rounded bg-[#FEF2F2] px-2.5 py-2 text-[12.5px] text-[#B42318]">
                <FiAlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{scheduleError}</span>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isLoading}>
              Schedule
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
