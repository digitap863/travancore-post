"use client";

import { useEffect, useState } from "react";
import { FiAlertCircle, FiAlertTriangle, FiCheckCircle } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CopyButton } from "@/components/ui/CopyButton";
import { Modal } from "@/components/ui/Modal";
import { PasswordField } from "@/components/ui/PasswordField";
import { useToastStore } from "@/components/ui/Toast";
import { Toggle } from "@/components/ui/Toggle";
import {
  getApiErrorCode,
  getApiErrorMessage,
  getApiFieldErrors,
} from "@/services/adminApi";
import type { ListAdminUsersParams } from "@/services/admin/auth.service";
import { useUserStore } from "@/stores/admin/userStore";
import type { AdminUser, UserRole } from "@/types/auth";

interface UserFormModalProps {
  isOpen: boolean;
  editingUser: AdminUser | null;
  currentAdminId: string;
  isLastActiveAdmin: boolean;
  listParams: ListAdminUsersParams;
  onClose: () => void;
}

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  role?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function UserFormModal({
  isOpen,
  editingUser,
  currentAdminId,
  isLastActiveAdmin,
  listParams,
  onClose,
}: UserFormModalProps) {
  const showToast = useToastStore((state) => state.showToast);
  const createUser = useUserStore((state) => state.createUser);
  const updateUser = useUserStore((state) => state.updateUser);

  const isEdit = Boolean(editingUser);
  const isSelf = editingUser?.id === currentAdminId;
  const roleLocked =
    isEdit &&
    (isSelf ||
      (editingUser?.role === "admin" &&
        editingUser.isActive &&
        isLastActiveAdmin));

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("editor");
  const [password, setPassword] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmRoleChangeOpen, setConfirmRoleChangeOpen] = useState(false);

  // Shown once after successful creation
  const [createdCredentials, setCreatedCredentials] = useState<{
    email: string;
    password: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setFormError(null);
    setConfirmRoleChangeOpen(false);
    setCreatedCredentials(null);

    if (editingUser) {
      setName(editingUser.name);
      setEmail(editingUser.email);
      setRole(editingUser.role);
      setIsActive(editingUser.isActive);
      setPassword("");
    } else {
      setName("");
      setEmail("");
      setRole("editor");
      setPassword("");
      setIsActive(true);
    }
  }, [isOpen, editingUser]);

  const validate = (): boolean => {
    const next: FieldErrors = {};
    if (!name.trim()) {
      next.name = "Full name is required.";
    } else if (name.trim().length > 100) {
      next.name = "Name must be 100 characters or fewer.";
    }

    if (!isEdit) {
      if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
        next.email = "Enter a valid email address.";
      }
      if (password.length < 8) {
        next.password = "Password must be at least 8 characters.";
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const performSave = async () => {
    setSubmitting(true);
    setFormError(null);

    try {
      if (isEdit && editingUser) {
        await updateUser(
          editingUser.id,
          {
            name: name.trim(),
            role,
          },
          listParams,
        );
        showToast("User updated successfully.", "success");
        onClose();
      } else {
        const created = await createUser(
          {
            name: name.trim(),
            email: email.trim(),
            password,
            role,
            isActive,
          },
          listParams,
        );
        showToast("User created successfully.", "success");
        setCreatedCredentials({
          email: created.email,
          password,
        });
        setPassword("");
      }
    } catch (err) {
      const code = getApiErrorCode(err);
      const serverMsg = getApiErrorMessage(err, "Failed to save user.");
      const fieldErrs = getApiFieldErrors(err);

      if (code === "EMAIL_EXISTS") {
        setErrors((prev) => ({
          ...prev,
          email: "This email is already in use.",
        }));
      } else if (fieldErrs) {
        const mapped: FieldErrors = {};
        if (fieldErrs.name?.[0]) mapped.name = fieldErrs.name[0];
        if (fieldErrs.email?.[0]) mapped.email = fieldErrs.email[0];
        if (fieldErrs.password?.[0]) mapped.password = fieldErrs.password[0];
        if (fieldErrs.role?.[0]) mapped.role = fieldErrs.role[0];
        setErrors(mapped);
      }

      setFormError(serverMsg);
      showToast(serverMsg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!validate()) return;

    if (isEdit && editingUser && role !== editingUser.role) {
      setConfirmRoleChangeOpen(true);
      return;
    }

    void performSave();
  };

  const handleClose = () => {
    setCreatedCredentials(null);
    setPassword("");
    onClose();
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        title={
          createdCredentials
            ? "User created"
            : isEdit
              ? "Edit user"
              : "Add user"
        }
        maxWidthClass="max-w-lg"
      >
        {createdCredentials ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-md border border-[#16A34A]/30 bg-[#DCFCE7] px-3.5 py-3 text-[13px] text-[#166534]">
              <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Account created. This password is shown only once — share these
                login details securely.
              </span>
            </div>

            <div className="space-y-2 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-4 text-[13.5px]">
              <div>
                <span className="text-[#6B7280]">Email:</span>{" "}
                <span className="font-mono font-medium text-[#111827]">
                  {createdCredentials.email}
                </span>
              </div>
              <div>
                <span className="text-[#6B7280]">Password:</span>{" "}
                <span className="font-mono font-medium text-[#111827]">
                  {createdCredentials.password}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <CopyButton
                value={`Email: ${createdCredentials.email}\nPassword: ${createdCredentials.password}`}
                label="Copy login details"
                copiedLabel="Login details copied"
                toastMessage="Login details copied to clipboard."
              />
              <Button onClick={handleClose}>Done</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-[#C81E2B]/30 bg-[#FEF2F2] px-3 py-2.5 text-[13px] text-[#991B1B]"
              >
                <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="user-full-name"
                className="mb-1.5 block text-[13px] font-medium text-[#374151]"
              >
                Full Name <span className="text-[#C81E2B]">*</span>
              </label>
              <input
                id="user-full-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ananya Nair"
                className={`h-10 w-full rounded-md border px-3 text-[14px] text-[#111827] outline-none focus:border-[#14306E] ${
                  errors.name ? "border-[#C81E2B]" : "border-[#D1D5DB]"
                }`}
              />
              {errors.name && (
                <p className="mt-1 text-[12px] text-[#C81E2B]">{errors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="user-email"
                className="mb-1.5 block text-[13px] font-medium text-[#374151]"
              >
                Email <span className="text-[#C81E2B]">*</span>
              </label>
              <input
                id="user-email"
                type="email"
                value={email}
                disabled={isEdit}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@travancorepost.com"
                className={`h-10 w-full rounded-md border px-3 text-[14px] text-[#111827] outline-none focus:border-[#14306E] disabled:cursor-not-allowed disabled:bg-[#F3F4F6] disabled:text-[#6B7280] ${
                  errors.email ? "border-[#C81E2B]" : "border-[#D1D5DB]"
                }`}
              />
              {isEdit && (
                <p className="mt-1 text-[12px] text-[#6B7280]">
                  Email cannot be changed after account creation.
                </p>
              )}
              {errors.email && (
                <p className="mt-1 text-[12px] text-[#C81E2B]">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="user-role"
                className="mb-1.5 block text-[13px] font-medium text-[#374151]"
              >
                Role
              </label>
              <select
                id="user-role"
                value={role}
                disabled={roleLocked}
                title={
                  roleLocked
                    ? isSelf
                      ? "You cannot change your own role"
                      : "Cannot demote the last active admin"
                    : undefined
                }
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3 text-[14px] text-[#111827] outline-none focus:border-[#14306E] disabled:cursor-not-allowed disabled:bg-[#F3F4F6]"
              >
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </select>
              {roleLocked && (
                <p className="mt-1 text-[12px] text-[#6B7280]">
                  {isSelf
                    ? "You cannot change your own role."
                    : "Cannot demote the last active admin."}
                </p>
              )}
              {role === "admin" && (
                <div className="mt-2 flex items-start gap-2 rounded-md border border-[#F59E0B]/40 bg-[#FFFBEB] px-3 py-2 text-[12.5px] text-[#92400E]">
                  <FiAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Admins can publish, manage ads and manage users.
                  </span>
                </div>
              )}
            </div>

            {!isEdit && (
              <>
                <PasswordField
                  id="user-password"
                  value={password}
                  error={errors.password}
                  onChange={setPassword}
                />

                <div className="rounded-md border border-[#E5E7EB] bg-[#F9FAFB] px-3.5 py-2.5">
                  <Toggle
                    id="user-is-active"
                    checked={isActive}
                    onChange={setIsActive}
                    label="Active (user can sign in immediately)"
                  />
                </div>
              </>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="secondary"
                onClick={handleClose}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button type="submit" isLoading={submitting}>
                {isEdit ? "Save changes" : "Create user"}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={confirmRoleChangeOpen}
        onClose={() => setConfirmRoleChangeOpen(false)}
        onConfirm={() => {
          setConfirmRoleChangeOpen(false);
          void performSave();
        }}
        title="Confirm role change"
        message={
          editingUser
            ? `Are you sure you want to change ${editingUser.name}'s role from ${editingUser.role} to ${role}?`
            : ""
        }
        confirmLabel="Change role"
        isLoading={submitting}
      />
    </>
  );
}
