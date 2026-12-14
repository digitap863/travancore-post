"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiAlertCircle,
  FiEdit2,
  FiKey,
  FiPlus,
  FiRefreshCw,
  FiTrash2,
  FiUserCheck,
  FiUsers,
  FiUserX,
} from "react-icons/fi";
import { ResetPasswordModal } from "@/components/admin/users/ResetPasswordModal";
import { UserFilters } from "@/components/admin/users/UserFilters";
import { UserFormModal } from "@/components/admin/users/UserFormModal";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { RoleBadge } from "@/components/ui/RoleBadge";
import { Table, type TableColumn } from "@/components/ui/Table";
import { useToastStore } from "@/components/ui/Toast";
import { UserStatusBadge } from "@/components/ui/UserStatusBadge";
import { formatKolkataDate, formatKolkataDateTime } from "@/lib/dateFormat";
import { getApiErrorCode, getApiErrorMessage } from "@/services/adminApi";
import { useAuthStore } from "@/stores/admin/authStore";
import { useUserStore } from "@/stores/admin/userStore";
import type { AdminUser, UserRole } from "@/types/auth";

export function UsersManager() {
  const router = useRouter();
  const showToast = useToastStore((state) => state.showToast);
  const currentUser = useAuthStore((state) => state.user);

  const users = useUserStore((state) => state.users);
  const pagination = useUserStore((state) => state.pagination);
  const loading = useUserStore((state) => state.loading);
  const error = useUserStore((state) => state.error);
  const fetchUsers = useUserStore((state) => state.fetchUsers);
  const updateUser = useUserStore((state) => state.updateUser);
  const deleteUser = useUserStore((state) => state.deleteUser);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"" | UserRole>("");
  const [statusFilter, setStatusFilter] = useState<"" | "active" | "inactive">(
    "",
  );
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [resetUser, setResetUser] = useState<AdminUser | null>(null);
  const [togglingUser, setTogglingUser] = useState<AdminUser | null>(null);
  const [deletingUser, setDeletingUser] = useState<AdminUser | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  // Redirect non-admin editors away
  useEffect(() => {
    if (currentUser && currentUser.role !== "admin") {
      showToast("Only administrators can manage users.", "error");
      router.replace("/admin/dashboard");
    }
  }, [currentUser, router, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const listParams = useMemo(
    () => ({
      page,
      limit: 20,
      ...(roleFilter ? { role: roleFilter } : {}),
      ...(statusFilter === "active"
        ? { isActive: true }
        : statusFilter === "inactive"
          ? { isActive: false }
          : {}),
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
    }),
    [page, roleFilter, statusFilter, debouncedSearch],
  );

  const loadUsers = useCallback(() => {
    if (currentUser?.role !== "admin") return;
    void fetchUsers(listParams);
  }, [currentUser?.role, fetchUsers, listParams]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const activeAdminCount = useMemo(
    () => users.filter((u) => u.role === "admin" && u.isActive).length,
    [users],
  );

  const handleToggleActiveConfirm = async () => {
    if (!togglingUser || actionBusy) return;
    setActionBusy(true);
    try {
      const nextActive = !togglingUser.isActive;
      await updateUser(
        togglingUser.id,
        { isActive: nextActive },
        listParams,
      );
      showToast(
        nextActive
          ? `${togglingUser.name} activated.`
          : `${togglingUser.name} deactivated and sessions revoked.`,
        "success",
      );
      setTogglingUser(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to update user."), "error");
      setTogglingUser(null);
    } finally {
      setActionBusy(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingUser || actionBusy) return;
    setActionBusy(true);
    try {
      await deleteUser(deletingUser.id, listParams);
      showToast("User deleted successfully.", "success");
      setDeletingUser(null);
    } catch (err) {
      const code = getApiErrorCode(err);
      const msg = getApiErrorMessage(err, "Failed to delete user.");
      showToast(
        code === "USER_HAS_ARTICLES"
          ? `${msg} Use Deactivate instead.`
          : msg,
        "error",
      );
      setDeletingUser(null);
    } finally {
      setActionBusy(false);
    }
  };

  if (currentUser && currentUser.role !== "admin") {
    return null;
  }

  const columns: TableColumn<AdminUser>[] = [
    {
      key: "name",
      header: "Name",
      render: (row) => (
        <div className="font-medium text-[#111827]">
          {row.name}
          {row.id === currentUser?.id && (
            <span className="ml-1.5 text-[11.5px] font-normal text-[#6B7280]">
              (You)
            </span>
          )}
        </div>
      ),
    },
    {
      key: "email",
      header: "Email",
      render: (row) => (
        <span className="text-[13px] text-[#374151]">{row.email}</span>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (row) => <RoleBadge role={row.role} />,
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <UserStatusBadge isActive={row.isActive} />,
    },
    {
      key: "articles",
      header: "Articles",
      render: (row) => (
        <span className="text-[13px] font-medium text-[#374151]">
          {row.articleCount}
        </span>
      ),
    },
    {
      key: "lastLoginAt",
      header: "Last Login",
      render: (row) => (
        <span className="whitespace-nowrap text-[12.5px] text-[#6B7280]">
          {row.lastLoginAt ? formatKolkataDateTime(row.lastLoginAt) : "Never"}
        </span>
      ),
    },
    {
      key: "createdAt",
      header: "Created",
      render: (row) => (
        <span className="whitespace-nowrap text-[12.5px] text-[#6B7280]">
          {formatKolkataDate(row.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (row) => {
        const isSelf = row.id === currentUser?.id;
        const isLastActiveAdmin =
          row.role === "admin" && row.isActive && activeAdminCount <= 1;
        const disableDeactivate =
          row.isActive && (isSelf || isLastActiveAdmin);
        const disableDelete =
          isSelf || isLastActiveAdmin || row.articleCount > 0;

        const deactivateTooltip = isSelf
          ? "You cannot deactivate your own account"
          : isLastActiveAdmin
            ? "Cannot deactivate the last active admin"
            : row.isActive
              ? "Deactivate user"
              : "Activate user";

        const deleteTooltip = isSelf
          ? "You cannot delete your own account"
          : isLastActiveAdmin
            ? "Cannot delete the last active admin"
            : row.articleCount > 0
              ? "User has articles — deactivate instead"
              : "Delete user";

        return (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => {
                setEditingUser(row);
                setFormOpen(true);
              }}
              aria-label={`Edit ${row.name}`}
              title="Edit user"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#4B5563] hover:bg-[#14306E]/10 hover:text-[#14306E]"
            >
              <FiEdit2 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setResetUser(row)}
              aria-label={`Reset password for ${row.name}`}
              title="Reset password"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#4B5563] hover:bg-[#14306E]/10 hover:text-[#14306E]"
            >
              <FiKey className="h-4 w-4" />
            </button>

            <button
              type="button"
              disabled={disableDeactivate}
              onClick={() => setTogglingUser(row)}
              aria-label={
                row.isActive
                  ? `Deactivate ${row.name}`
                  : `Activate ${row.name}`
              }
              title={deactivateTooltip}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#4B5563] hover:bg-[#FFFBEB] hover:text-[#92400E] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {row.isActive ? (
                <FiUserX className="h-4 w-4" />
              ) : (
                <FiUserCheck className="h-4 w-4 text-[#16A34A]" />
              )}
            </button>

            <button
              type="button"
              disabled={disableDelete}
              onClick={() => setDeletingUser(row)}
              aria-label={`Delete ${row.name}`}
              title={deleteTooltip}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#4B5563] hover:bg-[#FEF2F2] hover:text-[#C81E2B] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <FiTrash2 className="h-4 w-4" />
            </button>
          </div>
        );
      },
    },
  ];

  const hasFilters = Boolean(debouncedSearch || roleFilter || statusFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[20px] font-semibold text-[#111827]">Users</h2>
          <p className="mt-0.5 text-[13.5px] text-[#6B7280]">
            Manage newsroom admins and editors, roles, and account access.
          </p>
        </div>
        <Button
          leftIcon={<FiPlus className="h-4 w-4" />}
          onClick={() => {
            setEditingUser(null);
            setFormOpen(true);
          }}
        >
          Add user
        </Button>
      </div>

      <UserFilters
        search={search}
        roleFilter={roleFilter}
        statusFilter={statusFilter}
        onSearchChange={setSearch}
        onRoleChange={(next) => {
          setRoleFilter(next);
          setPage(1);
        }}
        onStatusChange={(next) => {
          setStatusFilter(next);
          setPage(1);
        }}
      />

      {error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-lg border border-[#C81E2B]/25 bg-white px-6 py-12 text-center"
        >
          <FiAlertCircle className="h-8 w-8 text-[#C81E2B]" />
          <p className="mt-3 text-[15px] font-medium text-[#111827]">
            Could not load users
          </p>
          <p className="mt-1 text-[13.5px] text-[#6B7280]">{error}</p>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<FiRefreshCw className="h-3.5 w-3.5" />}
            onClick={loadUsers}
            className="mt-4"
          >
            Retry
          </Button>
        </div>
      ) : !loading && users.length === 0 && !hasFilters ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#D1D5DB] bg-white px-6 py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#14306E]/10 text-[#14306E]">
            <FiUsers className="h-5 w-5" />
          </div>
          <p className="mt-3 text-[15px] font-medium text-[#111827]">
            No users yet
          </p>
          <p className="mt-1 text-[13.5px] text-[#6B7280]">
            Add editors or administrators to collaborate in the newsroom.
          </p>
        </div>
      ) : (
        <>
          <Table
            columns={columns}
            data={users}
            rowKey={(row) => row.id}
            isLoading={loading}
            emptyMessage="No users match your filters."
          />

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-white px-4 py-3 text-[13px] text-[#4B5563]">
              <span>
                Page {pagination.page} of {pagination.totalPages} (
                {pagination.total} users)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={page >= pagination.totalPages || loading}
                  onClick={() =>
                    setPage((p) => Math.min(pagination.totalPages, p + 1))
                  }
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <UserFormModal
        isOpen={formOpen}
        editingUser={editingUser}
        currentAdminId={currentUser?.id ?? ""}
        isLastActiveAdmin={activeAdminCount <= 1}
        listParams={listParams}
        onClose={() => {
          setFormOpen(false);
          setEditingUser(null);
        }}
      />

      <ResetPasswordModal
        user={resetUser}
        onClose={() => setResetUser(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(togglingUser)}
        onClose={() => setTogglingUser(null)}
        onConfirm={() => void handleToggleActiveConfirm()}
        title={
          togglingUser?.isActive ? "Deactivate user" : "Activate user"
        }
        message={
          togglingUser
            ? togglingUser.isActive
              ? `Deactivate "${togglingUser.name}"? Their articles will be kept, active sessions will be revoked, and they will no longer be able to log in.`
              : `Activate "${togglingUser.name}" so they can sign in again?`
            : ""
        }
        confirmLabel={togglingUser?.isActive ? "Deactivate" : "Activate"}
        isLoading={actionBusy}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingUser)}
        onClose={() => setDeletingUser(null)}
        onConfirm={() => void handleDeleteConfirm()}
        title="Delete user"
        message={
          deletingUser
            ? `Permanently delete "${deletingUser.name}" (${deletingUser.email})? This cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        isLoading={actionBusy}
      />
    </div>
  );
}
