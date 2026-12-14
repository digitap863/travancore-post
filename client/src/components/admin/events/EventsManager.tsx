"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiAlertCircle,
  FiCalendar,
  FiEdit2,
  FiImage,
  FiPlus,
  FiRefreshCw,
  FiTrash2,
} from "react-icons/fi";
import { EventFilters } from "@/components/admin/events/EventFilters";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Table, type TableColumn } from "@/components/ui/Table";
import { useToastStore } from "@/components/ui/Toast";
import { buildCloudinaryUrl } from "@/lib/cloudinary";
import { formatKolkataDate } from "@/lib/dateFormat";
import {
  getApiErrorCode,
  getApiErrorDetails,
  getApiErrorMessage,
} from "@/services/adminApi";
import { useAuthStore } from "@/stores/admin/authStore";
import { useEventStore } from "@/stores/admin/eventStore";
import type { AdminEventListItem, EventStatus } from "@/types/event";

function EventsTableSkeleton() {
  return (
    <div
      aria-label="Loading events"
      className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white"
    >
      <div className="divide-y divide-[#E5E7EB]">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="flex items-center gap-4 px-4 py-3.5">
            <div className="h-10 w-16 shrink-0 animate-pulse rounded bg-[#E5E7EB]" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-3/5 animate-pulse rounded bg-[#E5E7EB]" />
              <div className="h-3 w-2/5 animate-pulse rounded bg-[#F3F4F6]" />
            </div>
            <div className="hidden h-4 w-24 animate-pulse rounded bg-[#E5E7EB] sm:block" />
            <div className="h-5 w-20 animate-pulse rounded-full bg-[#E5E7EB]" />
            <div className="hidden h-4 w-24 animate-pulse rounded bg-[#F3F4F6] md:block" />
            <div className="ml-auto flex gap-2">
              <div className="h-7 w-16 animate-pulse rounded bg-[#E5E7EB]" />
              <div className="h-7 w-7 animate-pulse rounded bg-[#F3F4F6]" />
              <div className="h-7 w-7 animate-pulse rounded bg-[#F3F4F6]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EventsManager() {
  const router = useRouter();
  const showToast = useToastStore((state) => state.showToast);
  const currentUser = useAuthStore((state) => state.user);

  const events = useEventStore((state) => state.events);
  const pagination = useEventStore((state) => state.pagination);
  const loading = useEventStore((state) => state.loading);
  const error = useEventStore((state) => state.error);
  const fetchEvents = useEventStore((state) => state.fetchEvents);
  const publishEvent = useEventStore((state) => state.publishEvent);
  const unpublishEvent = useEventStore((state) => state.unpublishEvent);
  const deleteEvent = useEventStore((state) => state.deleteEvent);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | EventStatus>("");
  const [yearFilter, setYearFilter] = useState("");
  const [page, setPage] = useState(1);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<AdminEventListItem | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (currentUser && currentUser.role !== "admin") {
      showToast("Only administrators can manage events.", "error");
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
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
      ...(yearFilter ? { year: Number(yearFilter) } : {}),
    }),
    [page, statusFilter, debouncedSearch, yearFilter],
  );

  const loadEvents = useCallback(() => {
    if (currentUser?.role !== "admin") return;
    void fetchEvents(listParams);
  }, [currentUser?.role, fetchEvents, listParams]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleTogglePublish = async (event: AdminEventListItem) => {
    if (busyId) return;
    setBusyId(event.id);
    try {
      if (event.status === "published") {
        await unpublishEvent(event.id, listParams);
        showToast("Event unpublished (moved to draft).", "success");
      } else {
        await publishEvent(event.id, listParams);
        showToast("Event published.", "success");
      }
    } catch (err) {
      const code = getApiErrorCode(err);
      const details = getApiErrorDetails<{ missingFields?: string[] }>(err);
      const baseMsg = getApiErrorMessage(err, "Failed to update event status.");
      if (code === "INCOMPLETE_EVENT" && details?.missingFields?.length) {
        showToast(
          `${baseMsg} Missing: ${details.missingFields.join(", ")}.`,
          "error",
        );
      } else {
        showToast(baseMsg, "error");
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingEvent || deleting) return;
    setDeleting(true);
    try {
      await deleteEvent(deletingEvent.id, listParams);
      showToast("Event deleted successfully.", "success");
      setDeletingEvent(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to delete event."), "error");
      setDeletingEvent(null);
    } finally {
      setDeleting(false);
    }
  };

  if (currentUser && currentUser.role !== "admin") {
    return null;
  }

  const columns: TableColumn<AdminEventListItem>[] = [
    {
      key: "cover",
      header: "Cover",
      render: (row) =>
        row.coverImage?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={buildCloudinaryUrl(row.coverImage.url, { width: 192 })}
            alt={row.coverImage.alt || row.title}
            className="h-10 w-[76px] rounded object-cover bg-[#F3F4F6]"
          />
        ) : (
          <div
            aria-label="No cover image"
            className="flex h-10 w-[76px] items-center justify-center rounded border border-dashed border-[#D1D5DB] bg-[#F9FAFB] text-[#9CA3AF]"
          >
            <FiImage className="h-4 w-4" />
          </div>
        ),
    },
    {
      key: "title",
      header: "Title",
      render: (row) => (
        <div className="max-w-xs">
          <Link
            href={`/admin/events/${row.id}/edit`}
            className="font-malayalam line-clamp-2 font-medium text-[#111827] hover:text-[#14306E]"
          >
            {row.title}
          </Link>
          <p className="mt-0.5 truncate font-mono text-[11.5px] text-[#6B7280]">
            {row.slug}
          </p>
        </div>
      ),
    },
    {
      key: "dateLabel",
      header: "Date Label",
      render: (row) => (
        <div className="text-[13px] text-[#111827]">
          <div className="font-medium whitespace-nowrap">{row.dateLabel}</div>
          <div className="whitespace-nowrap text-[11.5px] text-[#6B7280]">
            {formatKolkataDate(row.eventDate)}
          </div>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "publishedAt",
      header: "Published Date",
      render: (row) => (
        <span className="whitespace-nowrap text-[13px] text-[#4B5563]">
          {row.publishedAt ? formatKolkataDate(row.publishedAt) : "—"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            disabled={busyId === row.id}
            onClick={() => void handleTogglePublish(row)}
            className="cursor-pointer rounded border border-[#D1D5DB] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#374151] hover:bg-[#F3F4F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14306E] disabled:opacity-40"
          >
            {row.status === "published" ? "Unpublish" : "Publish"}
          </button>
          <Link
            href={`/admin/events/${row.id}/edit`}
            aria-label={`Edit ${row.title}`}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#4B5563] hover:bg-[#14306E]/10 hover:text-[#14306E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14306E]"
          >
            <FiEdit2 className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setDeletingEvent(row)}
            aria-label={`Delete ${row.title}`}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#4B5563] hover:bg-[#FEF2F2] hover:text-[#C81E2B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14306E]"
          >
            <FiTrash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  const hasFilters = Boolean(debouncedSearch || statusFilter || yearFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[20px] font-semibold text-[#111827]">Events</h2>
          <p className="mt-0.5 text-[13.5px] text-[#6B7280]">
            Manage upcoming and past events displayed on the site.
          </p>
        </div>
        <Link href="/admin/events/new">
          <Button leftIcon={<FiPlus className="h-4 w-4" />}>New event</Button>
        </Link>
      </div>

      <EventFilters
        search={search}
        statusFilter={statusFilter}
        yearFilter={yearFilter}
        onSearchChange={setSearch}
        onStatusChange={(next) => {
          setStatusFilter(next);
          setPage(1);
        }}
        onYearChange={(next) => {
          setYearFilter(next);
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
            Could not load events
          </p>
          <p className="mt-1 text-[13.5px] text-[#6B7280]">{error}</p>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<FiRefreshCw className="h-3.5 w-3.5" />}
            onClick={loadEvents}
            className="mt-4"
          >
            Retry
          </Button>
        </div>
      ) : loading ? (
        <EventsTableSkeleton />
      ) : events.length === 0 && !hasFilters ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#D1D5DB] bg-white px-6 py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#14306E]/10 text-[#14306E]">
            <FiCalendar className="h-5 w-5" />
          </div>
          <p className="mt-3 text-[15px] font-medium text-[#111827]">
            No events yet
          </p>
          <p className="mt-1 text-[13.5px] text-[#6B7280]">
            Create your first event to showcase on the site.
          </p>
          <Link href="/admin/events/new" className="mt-4">
            <Button leftIcon={<FiPlus className="h-4 w-4" />}>New event</Button>
          </Link>
        </div>
      ) : (
        <>
          <Table
            columns={columns}
            data={events}
            rowKey={(row) => row.id}
            isLoading={false}
            emptyMessage="No events match your filters."
          />

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-white px-4 py-3 text-[13px] text-[#4B5563]">
              <span>
                Page {pagination.page} of {pagination.totalPages} (
                {pagination.total} events)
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
        isOpen={Boolean(deletingEvent)}
        onClose={() => setDeletingEvent(null)}
        onConfirm={() => void handleDeleteConfirm()}
        title="Delete event"
        message={
          deletingEvent
            ? `Are you sure you want to delete "${deletingEvent.title}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        isLoading={deleting}
      />
    </div>
  );
}
