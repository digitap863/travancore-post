"use client";

import type React from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { AdSlot } from "@/types/api";

interface SlotRenameModalProps {
  editingSlot: AdSlot | null;
  editName: string;
  busy: boolean;
  onNameChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function SlotRenameModal({
  editingSlot,
  editName,
  busy,
  onNameChange,
  onClose,
  onSubmit,
}: SlotRenameModalProps) {
  return (
    <Modal
      isOpen={Boolean(editingSlot)}
      onClose={onClose}
      title="Edit slot name"
      maxWidthClass="max-w-md"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="slot-edit-name"
            className="mb-1.5 block text-[13px] font-medium text-[#374151]"
          >
            Display Name
          </label>
          <input
            id="slot-edit-name"
            type="text"
            required
            value={editName}
            onChange={(e) => onNameChange(e.target.value)}
            className="h-10 w-full rounded-md border border-[#D1D5DB] px-3 text-[14px] outline-none focus:border-[#14306E]"
          />
          {editingSlot && (
            <div className="mt-2 space-y-1 text-[12px] text-[#6B7280]">
              <p>
                Key: <code>{editingSlot.key}</code> · Layout:{" "}
                <code>{editingSlot.layout}</code> · Format:{" "}
                <code>{editingSlot.format}</code>
              </p>
              {editingSlot.description && (
                <p className="text-[#4B5563]">{editingSlot.description}</p>
              )}
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" isLoading={busy}>
            Save
          </Button>
        </div>
      </form>
    </Modal>
  );
}
