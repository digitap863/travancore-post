"use client";

import Link from "next/link";
import { FiArrowLeft, FiRotateCcw, FiSave, FiSend } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { LanguageBadge } from "@/components/ui/LanguageBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { ArticleLanguage, ArticleStatus } from "@/types/api";

export type ArticleWorkflowDialogType =
  | "submit"
  | "reject"
  | "schedule"
  | "publish"
  | "unschedule"
  | "archive"
  | "restore";

interface ArticleActionBarProps {
  isEditMode: boolean;
  isAdmin: boolean;
  isReadOnly: boolean;
  status: ArticleStatus;
  language: ArticleLanguage;
  lastSavedAt: string | null;
  saving: boolean;
  workflowBusy: boolean;
  onSaveDraft: () => void;
  onOpenDialog: (dialog: ArticleWorkflowDialogType) => void;
}

export function ArticleActionBar({
  isEditMode,
  isAdmin,
  isReadOnly,
  status,
  language,
  lastSavedAt,
  saving,
  workflowBusy,
  onSaveDraft,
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
        <StatusBadge status={status} />
        <LanguageBadge language={language} />
        {lastSavedAt && (
          <span className="text-[12px] text-[#6B7280]">
            Saved at {lastSavedAt}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {!isEditMode && (
          <Button
            leftIcon={<FiSave className="h-4 w-4" />}
            isLoading={saving}
            disabled={isReadOnly || workflowBusy}
            onClick={onSaveDraft}
          >
            Save draft
          </Button>
        )}

        {isEditMode && !isAdmin && status === "draft" && (
          <>
            <Button
              variant="secondary"
              leftIcon={<FiSave className="h-4 w-4" />}
              isLoading={saving}
              disabled={workflowBusy}
              onClick={onSaveDraft}
            >
              Save draft
            </Button>
            <Button
              leftIcon={<FiSend className="h-4 w-4" />}
              disabled={saving || workflowBusy}
              onClick={() => onOpenDialog("submit")}
            >
              Submit for review
            </Button>
          </>
        )}

        {isEditMode && isAdmin && status === "draft" && (
          <>
            <Button
              variant="secondary"
              leftIcon={<FiSave className="h-4 w-4" />}
              isLoading={saving}
              disabled={workflowBusy}
              onClick={onSaveDraft}
            >
              Save draft
            </Button>
            <Button
              variant="secondary"
              disabled={saving || workflowBusy}
              onClick={() => onOpenDialog("submit")}
            >
              Submit for review
            </Button>
            <Button
              variant="secondary"
              disabled={saving || workflowBusy}
              onClick={() => onOpenDialog("schedule")}
            >
              Schedule
            </Button>
            <Button
              disabled={saving || workflowBusy}
              onClick={() => onOpenDialog("publish")}
            >
              Publish
            </Button>
          </>
        )}

        {isEditMode && isAdmin && status === "review" && (
          <>
            <Button
              variant="danger"
              disabled={workflowBusy}
              onClick={() => onOpenDialog("reject")}
            >
              Send back
            </Button>
            <Button
              variant="secondary"
              disabled={workflowBusy}
              onClick={() => onOpenDialog("schedule")}
            >
              Schedule
            </Button>
            <Button
              disabled={workflowBusy}
              onClick={() => onOpenDialog("publish")}
            >
              Approve and publish
            </Button>
          </>
        )}

        {isEditMode && isAdmin && status === "scheduled" && (
          <>
            <Button
              variant="secondary"
              disabled={workflowBusy}
              onClick={() => onOpenDialog("unschedule")}
            >
              Unschedule
            </Button>
            <Button
              disabled={workflowBusy}
              onClick={() => onOpenDialog("publish")}
            >
              Publish now
            </Button>
          </>
        )}

        {isEditMode && isAdmin && status === "published" && (
          <>
            <Button
              variant="secondary"
              leftIcon={<FiSave className="h-4 w-4" />}
              isLoading={saving}
              disabled={workflowBusy}
              onClick={onSaveDraft}
            >
              Save changes
            </Button>
            <Button
              variant="danger"
              disabled={saving || workflowBusy}
              onClick={() => onOpenDialog("archive")}
            >
              Archive
            </Button>
          </>
        )}

        {isEditMode && isAdmin && status === "archived" && (
          <Button
            leftIcon={<FiRotateCcw className="h-4 w-4" />}
            disabled={workflowBusy}
            onClick={() => onOpenDialog("restore")}
          >
            Restore to draft
          </Button>
        )}
      </div>
    </div>
  );
}
