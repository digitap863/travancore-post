"use client";

import Link from "next/link";
import { FiArrowLeft, FiCalendar, FiRotateCcw, FiSave, FiSend } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { ArticleStatus } from "@/types/api";

export type ArticleWorkflowDialogType =
  | "schedule"
  | "publish"
  | "archive"
  | "restore";

interface ArticleActionBarProps {
  isEditMode: boolean;
  isAdmin: boolean;
  isReadOnly: boolean;
  status: ArticleStatus;
  lastSavedAt: string | null;
  saving: boolean;
  workflowBusy: boolean;
  onSave: () => void;
  onOpenDialog: (dialog: ArticleWorkflowDialogType) => void;
}

export function ArticleActionBar({
  isEditMode,
  isAdmin,
  isReadOnly,
  status,
  lastSavedAt,
  saving,
  workflowBusy,
  onSave,
  onOpenDialog,
}: ArticleActionBarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-[#E5E7EB] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/admin/articles"
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#4B5563] hover:text-[#14306E]"
        >
          <FiArrowLeft className="h-4 w-4" />
          Articles
        </Link>
        <span className="text-[#D1D5DB]">/</span>
        <h2 className="text-[17px] font-semibold text-[#111827]">
          {isEditMode ? "Edit article" : "New article"}
        </h2>
        {isEditMode && <StatusBadge status={status} />}
        {lastSavedAt && (
          <span className="text-[12px] text-[#6B7280]">
            Saved at {lastSavedAt}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {!isEditMode && (
          <>
            {isAdmin && (
              <Button
                variant="secondary"
                leftIcon={<FiCalendar className="h-4 w-4" />}
                disabled={isReadOnly || saving || workflowBusy}
                onClick={() => onOpenDialog("schedule")}
              >
                Schedule
              </Button>
            )}
            <Button
              leftIcon={<FiSend className="h-4 w-4" />}
              isLoading={saving}
              disabled={isReadOnly || workflowBusy}
              onClick={onSave}
            >
              Publish
            </Button>
          </>
        )}

        {isEditMode && status === "scheduled" && (
          <>
            <Button
              variant="secondary"
              leftIcon={<FiSave className="h-4 w-4" />}
              isLoading={saving}
              disabled={workflowBusy}
              onClick={onSave}
            >
              Save changes
            </Button>
            {isAdmin && (
              <Button
                variant="secondary"
                leftIcon={<FiCalendar className="h-4 w-4" />}
                disabled={saving || workflowBusy}
                onClick={() => onOpenDialog("schedule")}
              >
                Reschedule
              </Button>
            )}
            <Button
              leftIcon={<FiSend className="h-4 w-4" />}
              disabled={saving || workflowBusy}
              onClick={() => onOpenDialog("publish")}
            >
              Publish now
            </Button>
          </>
        )}

        {isEditMode && status === "published" && (
          <>
            <Button
              variant="secondary"
              leftIcon={<FiSave className="h-4 w-4" />}
              isLoading={saving}
              disabled={workflowBusy}
              onClick={onSave}
            >
              Save changes
            </Button>
            {isAdmin && (
              <Button
                variant="danger"
                disabled={saving || workflowBusy}
                onClick={() => onOpenDialog("archive")}
              >
                Archive
              </Button>
            )}
          </>
        )}

        {isEditMode && isAdmin && status === "archived" && (
          <Button
            leftIcon={<FiRotateCcw className="h-4 w-4" />}
            disabled={workflowBusy}
            onClick={() => onOpenDialog("restore")}
          >
            Restore &amp; publish
          </Button>
        )}
      </div>
    </div>
  );
}
