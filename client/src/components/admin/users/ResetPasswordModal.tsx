"use client";

import { useEffect, useState } from "react";
import { FiAlertCircle, FiCheckCircle } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Modal } from "@/components/ui/Modal";
import { PasswordField } from "@/components/ui/PasswordField";
import { useToastStore } from "@/components/ui/Toast";
import { getApiErrorMessage } from "@/services/adminApi";
import { useUserStore } from "@/stores/admin/userStore";
import type { AdminUser } from "@/types/auth";

interface ResetPasswordModalProps {
  user: AdminUser | null;
  onClose: () => void;
}

export function ResetPasswordModal({ user, onClose }: ResetPasswordModalProps) {
  const showToast = useToastStore((state) => state.showToast);
  const resetPassword = useUserStore((state) => state.resetPassword);

  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [savedPassword, setSavedPassword] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setPassword("");
    setError(undefined);
    setSavedPassword(null);
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || submitting) return;

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    setError(undefined);
    try {
      await resetPassword(user.id, password);
      showToast(
        `Password reset for ${user.name}. Active sessions revoked.`,
        "success",
      );
      setSavedPassword(password);
      setPassword("");
    } catch (err) {
      const msg = getApiErrorMessage(err, "Failed to reset password.");
      setError(msg);
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setPassword("");
    setSavedPassword(null);
    onClose();
  };

  return (
    <Modal
      isOpen={Boolean(user)}
      onClose={handleClose}
      title={user ? `Reset password — ${user.name}` : "Reset password"}
      maxWidthClass="max-w-md"
    >
      {savedPassword && user ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-md border border-[#16A34A]/30 bg-[#DCFCE7] px-3.5 py-3 text-[13px] text-[#166534]">
            <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Password updated and all active sessions for{" "}
              <strong>{user.email}</strong> have been signed out. Copy and
              share this password securely — it is shown only once.
            </span>
          </div>

          <div className="rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-3.5 font-mono text-[13.5px] text-[#111827]">
            {savedPassword}
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <CopyButton
              value={savedPassword}
              label="Copy password"
              copiedLabel="Copied"
              toastMessage="New password copied to clipboard."
            />
            <Button onClick={handleClose}>Done</Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="flex items-start gap-2 rounded-md border border-[#14306E]/20 bg-[#EFF6FF] px-3 py-2.5 text-[12.5px] text-[#14306E]">
            <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Resetting the password will immediately sign this user out of all
              devices.
            </span>
          </div>

          <PasswordField
            id="reset-user-password"
            label="New Password"
            value={password}
            error={error}
            onChange={setPassword}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={handleClose}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting}>
              Reset password
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
