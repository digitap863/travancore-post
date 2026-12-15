"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiAlertCircle,
  FiArchive,
  FiCheck,
  FiDownload,
  FiMail,
  FiRefreshCw,
  FiTrash2,
} from "react-icons/fi";
import { MessageFilters } from "@/components/admin/messages/MessageFilters";
import { MessageStatusTabs } from "@/components/admin/messages/MessageStatusTabs";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmailStatusIcon } from "@/components/ui/EmailStatusIcon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToastStore } from "@/components/ui/Toast";
import { formatKolkataDateTime } from "@/lib/dateFormat";
import { contactService, getApiErrorMessage } from "@/services/adminApi";
import { useAuthStore } from "@/stores/admin/authStore";
import { useContactStore } from "@/stores/admin/contactStore";
import type { ContactEmailStatus, ContactMessageStatus } from "@/types/contact";

function MessagesSkeleton() {
  return (
    <div
      aria-label="Loading messages"
      className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white"
    >
      <div className="divide-y divide-[#E5E7EB]">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="flex items-center gap-4 px-4 py-4">
            <div className="h-4 w-4 shrink-0 animate-pulse rounded bg-[#E5E7EB]" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-1/3 animate-pulse rounded bg-[#E5E7EB]" />
              <div className="h-3 w-3/4 animate-pulse rounded bg-[#F3F4F6]" />
            </div>
            <div className="hidden h-4 w-24 animate-pulse rounded bg-[#E5E7EB] lg:block" />
            <div className="h-5 w-16 animate-pulse rounded-full bg-[#E5E7EB]" />
            <div className="h-4 w-4 animate-pulse rounded-full bg-[#E5E7EB]" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function MessagesManager() {
  const router = useRouter();
  const showToast = useToastStore((state) => state.showToast);
  const currentUser = useAuthStore((state) => state.user);

  const messages = useContactStore((state) => state.messages);
  const pagination = useContactStore((state) => state.pagination);
  const stats = useContactStore((state) => state.stats);
  const industries = useContactStore((state) => state.industries);
  const loading = useContactStore((state) => state.loading);
  const error = useContactStore((state) => state.error);
  const fetchOptions = useContactStore((state) => state.fetchOptions);
  const fetchMessages = useContactStore((state) => state.fetchMessages);
  const bulkAction = useContactStore((state) => state.bulkAction);

  const [statusFilter, setStatusFilter] = useState<"" | ContactMessageStatus>(
    "",
  );
  const [industryFilter, setIndustryFilter] = useState("");
  const [emailStatusFilter, setEmailStatusFilter] = useState<
    "" | ContactEmailStatus
  >("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (currentUser && currentUser.role !== "admin") {
      showToast("Only administrators can view contact messages.", "error");
      router.replace("/admin/dashboard");
    }
  }, [currentUser, router, showToast]);

  useEffect(() => {
    if (currentUser?.role === "admin") {
      void fetchOptions();
    }
  }, [currentUser?.role, fetchOptions]);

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
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(industryFilter ? { industry: industryFilter } : {}),
      ...(emailStatusFilter ? { emailStatus: emailStatusFilter } : {}),
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
      ...(fromDate ? { from: fromDate } : {}),
      ...(toDate ? { to: toDate } : {}),
    }),
    [
      page,
      statusFilter,
      industryFilter,
      emailStatusFilter,
      debouncedSearch,
      fromDate,
      toDate,
    ],
  );

  const loadMessages = useCallback(() => {
    if (currentUser?.role !== "admin") return;
    void fetchMessages(listParams);
  }, [currentUser?.role, fetchMessages, listParams]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  if (currentUser && currentUser.role !== "admin") {
    return null;
  }

  const visibleIds = new Set(messages.map((m) => m.id));
  const activeSelectedIds = selectedIds.filter((id) => visibleIds.has(id));
  const allOnPageSelected =
    messages.length > 0 &&
    messages.every((m) => activeSelectedIds.includes(m.id));

  const toggleSelectAll = () => {
    if (allOnPageSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(messages.map((m) => m.id));
    }
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleBulk = async (action: "read" | "archive" | "delete") => {
    if (activeSelectedIds.length === 0 || bulkBusy) return;
    setBulkBusy(true);
    try {
      const affected = await bulkAction(activeSelectedIds, action, listParams);
      setSelectedIds([]);
      setConfirmBulkDelete(false);
      const label =
        action === "read"
          ? "marked as read"
          : action === "archive"
            ? "archived"
            : "deleted";
      showToast(`${affected} message(s) ${label}.`, "success");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Bulk action failed."), "error");
    } finally {
      setBulkBusy(false);
    }
  };

  const handleExportCsv = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const blob = await contactService.exportCsv({
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(industryFilter ? { industry: industryFilter } : {}),
        ...(emailStatusFilter ? { emailStatus: emailStatusFilter } : {}),
        ...(debouncedSearch ? { search: debouncedSearch } : {}),
        ...(fromDate ? { from: fromDate } : {}),
        ...(toDate ? { to: toDate } : {}),
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "contact-messages.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showToast("CSV exported.", "success");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to export CSV."), "error");
    } finally {
      setExporting(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setIndustryFilter("");
    setEmailStatusFilter("");
    setFromDate("");
    setToDate("");
    setPage(1);
  };

  const hasFilters = Boolean(
    debouncedSearch ||
      industryFilter ||
      emailStatusFilter ||
      fromDate ||
      toDate,
  );
  const hasAnyScope = hasFilters || Boolean(statusFilter);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[20px] font-semibold text-[#111827]">
            Contact Messages
          </h2>
          <p className="mt-0.5 text-[13.5px] text-[#6B7280]">
            {stats.last7Days} received in the last 7 days
            {stats.failedEmails > 0 && (
              <>
                {" · "}
                <span className="font-medium text-[#C81E2B]">
                  {stats.failedEmails} failed email
                  {stats.failedEmails === 1 ? "" : "s"}
                </span>
              </>
            )}
          </p>
        </div>

        <Button
          variant="secondary"
          leftIcon={<FiDownload className="h-4 w-4" />}
          isLoading={exporting}
          onClick={() => void handleExportCsv()}
        >
          Export CSV
        </Button>
      </div>

      {/* Status Tabs */}
      <MessageStatusTabs
        stats={stats}
        statusFilter={statusFilter}
        onSelectStatus={(next) => {
          setStatusFilter(next);
          setPage(1);
        }}
      />

      {/* Filters */}
      <MessageFilters
        search={search}
        industryFilter={industryFilter}
        emailStatusFilter={emailStatusFilter}
        fromDate={fromDate}
        toDate={toDate}
        industries={industries}
        onSearchChange={setSearch}
        onIndustryChange={(val) => {
          setIndustryFilter(val);
          setPage(1);
        }}
        onEmailStatusChange={(val) => {
          setEmailStatusFilter(val);
          setPage(1);
        }}
        onFromDateChange={(val) => {
          setFromDate(val);
          setPage(1);
        }}
        onToDateChange={(val) => {
          setToDate(val);
          setPage(1);
        }}
        onClearFilters={clearFilters}
        hasActiveFilters={hasFilters}
      />

      {/* Bulk action bar */}
      {activeSelectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#93C5FD] bg-[#EFF6FF] px-4 py-2.5 text-[13px] text-[#1E3A8A]">
          <span className="font-medium">
            {activeSelectedIds.length} message
            {activeSelectedIds.length === 1 ? "" : "s"} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<FiCheck className="h-3.5 w-3.5" />}
              disabled={bulkBusy}
              onClick={() => void handleBulk("read")}
            >
              Mark as read
            </Button>
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<FiArchive className="h-3.5 w-3.5" />}
              disabled={bulkBusy}
              onClick={() => void handleBulk("archive")}
            >
              Archive
            </Button>
            <Button
              size="sm"
              variant="danger"
              leftIcon={<FiTrash2 className="h-3.5 w-3.5" />}
              disabled={bulkBusy}
              onClick={() => setConfirmBulkDelete(true)}
            >
              Delete
            </Button>
          </div>
        </div>
      )}

      {/* Body states */}
      {error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-lg border border-[#C81E2B]/25 bg-white px-6 py-12 text-center"
        >
          <FiAlertCircle className="h-8 w-8 text-[#C81E2B]" />
          <p className="mt-3 text-[15px] font-medium text-[#111827]">
            Could not load messages
          </p>
          <p className="mt-1 text-[13.5px] text-[#6B7280]">{error}</p>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<FiRefreshCw className="h-3.5 w-3.5" />}
            onClick={loadMessages}
            className="mt-4"
          >
            Retry
          </Button>
        </div>
      ) : loading ? (
        <MessagesSkeleton />
      ) : messages.length === 0 && !hasAnyScope ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#D1D5DB] bg-white px-6 py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#14306E]/10 text-[#14306E]">
            <FiMail className="h-5 w-5" />
          </div>
          <p className="mt-3 text-[15px] font-medium text-[#111827]">
            No messages yet
          </p>
          <p className="mt-1 text-[13.5px] text-[#6B7280]">
            Submissions from the contact form will appear here.
          </p>
        </div>
      ) : messages.length === 0 ? (
        <div className="rounded-lg border border-[#E5E7EB] bg-white px-6 py-12 text-center text-[14px] text-[#6B7280]">
          No messages match your filters.
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-lg border border-[#E5E7EB] bg-white md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[#E5E7EB] text-left">
                <thead className="bg-[#F9FAFB]">
                  <tr>
                    <th scope="col" className="w-10 px-4 py-3">
                      <input
                        type="checkbox"
                        aria-label="Select all messages on this page"
                        checked={allOnPageSelected}
                        onChange={toggleSelectAll}
                        className="h-4 w-4 cursor-pointer rounded border-[#D1D5DB] accent-[#14306E]"
                      />
                    </th>
                    <th className="px-3 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]">
                      Name
                    </th>
                    <th className="px-3 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]">
                      Company
                    </th>
                    <th className="px-3 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]">
                      Industry
                    </th>
                    <th className="px-3 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]">
                      Country
                    </th>
                    <th className="px-3 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]">
                      Email
                    </th>
                    <th className="px-3 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]">
                      Preview
                    </th>
                    <th className="px-3 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]">
                      Received
                    </th>
                    <th className="px-3 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]">
                      Status
                    </th>
                    <th className="px-3 py-3 text-center text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]">
                      Mail
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB] bg-white text-[13.5px] text-[#111827]">
                  {messages.map((row) => {
                    const isNew = row.status === "new";
                    const selected = selectedIds.includes(row.id);

                    return (
                      <tr
                        key={row.id}
                        className={`transition-colors hover:bg-[#F9FAFB] ${
                          isNew ? "bg-[#EFF6FF]/40" : ""
                        }`}
                      >
                        <td className="px-4 py-3.5 align-middle">
                          <input
                            type="checkbox"
                            aria-label={`Select message from ${row.name}`}
                            checked={selected}
                            onChange={() => toggleRow(row.id)}
                            className="h-4 w-4 cursor-pointer rounded border-[#D1D5DB] accent-[#14306E]"
                          />
                        </td>
                        <td className="px-3 py-3.5 align-middle">
                          <Link
                            href={`/admin/messages/${row.id}`}
                            className={`inline-flex items-center gap-2 hover:text-[#14306E] ${
                              isNew ? "font-bold text-[#111827]" : "font-medium"
                            }`}
                          >
                            {isNew && (
                              <span
                                aria-label="Unread"
                                className="h-2 w-2 shrink-0 rounded-full bg-[#14306E]"
                              />
                            )}
                            <span>{row.name}</span>
                          </Link>
                        </td>
                        <td
                          className={`px-3 py-3.5 align-middle ${isNew ? "font-semibold" : ""}`}
                        >
                          {row.company}
                        </td>
                        <td className="px-3 py-3.5 align-middle text-[#4B5563]">
                          {row.industry}
                        </td>
                        <td className="px-3 py-3.5 align-middle text-[#4B5563]">
                          {row.country}
                        </td>
                        <td className="px-3 py-3.5 align-middle">
                          <a
                            href={`mailto:${row.email}`}
                            className="text-[#14306E] hover:underline"
                          >
                            {row.email}
                          </a>
                        </td>
                        <td className="max-w-[240px] px-3 py-3.5 align-middle">
                          <Link
                            href={`/admin/messages/${row.id}`}
                            className={`font-malayalam block truncate text-[13px] text-[#4B5563] hover:text-[#111827] ${
                              isNew ? "font-semibold text-[#111827]" : ""
                            }`}
                          >
                            {row.messagePreview}
                          </Link>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 align-middle text-[12.5px] text-[#4B5563]">
                          {formatKolkataDateTime(row.createdAt)}
                        </td>
                        <td className="px-3 py-3.5 align-middle">
                          <StatusBadge status={row.status} />
                        </td>
                        <td className="px-3 py-3.5 text-center align-middle">
                          <EmailStatusIcon
                            status={row.emailStatus}
                            attempts={row.emailAttempts}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {messages.map((row) => {
              const isNew = row.status === "new";
              const selected = selectedIds.includes(row.id);

              return (
                <div
                  key={row.id}
                  className={`rounded-lg border border-[#E5E7EB] bg-white p-4 ${
                    isNew ? "border-l-4 border-l-[#14306E]" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        aria-label={`Select message from ${row.name}`}
                        checked={selected}
                        onChange={() => toggleRow(row.id)}
                        className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded border-[#D1D5DB] accent-[#14306E]"
                      />
                      <div className="min-w-0">
                        <Link
                          href={`/admin/messages/${row.id}`}
                          className={`inline-flex items-center gap-1.5 text-[14.5px] text-[#111827] hover:text-[#14306E] ${
                            isNew ? "font-bold" : "font-semibold"
                          }`}
                        >
                          {isNew && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-[#14306E]" />
                          )}
                          <span className="truncate">{row.name}</span>
                        </Link>
                        <p className="text-[12.5px] text-[#4B5563]">
                          {row.company} · {row.industry}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <EmailStatusIcon
                        status={row.emailStatus}
                        attempts={row.emailAttempts}
                      />
                      <StatusBadge status={row.status} />
                    </div>
                  </div>

                  <p className="font-malayalam mt-2.5 line-clamp-2 text-[13px] text-[#374151]">
                    {row.messagePreview}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F3F4F6] pt-2.5 text-[12px] text-[#6B7280]">
                    <span>
                      {row.email} · {row.country}
                    </span>
                    <span>{formatKolkataDateTime(row.createdAt)}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-white px-4 py-3 text-[13px] text-[#4B5563]">
              <span>
                Page {pagination.page} of {pagination.totalPages} (
                {pagination.total} messages)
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

      <ConfirmDialog
        isOpen={confirmBulkDelete}
        onClose={() => setConfirmBulkDelete(false)}
        onConfirm={() => void handleBulk("delete")}
        title="Delete selected messages"
        message={`Are you sure you want to permanently delete ${activeSelectedIds.length} selected message(s)? This action cannot be undone.`}
        confirmLabel="Delete"
        isLoading={bulkBusy}
      />
    </div>
  );
}
