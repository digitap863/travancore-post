"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiAlertCircle,
  FiEdit2,
  FiMic,
  FiPlus,
  FiRefreshCw,
  FiStar,
  FiTrash2,
} from "react-icons/fi";
import { PodcastFilters } from "@/components/admin/podcasts/PodcastFilters";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Table, type TableColumn } from "@/components/ui/Table";
import { useToastStore } from "@/components/ui/Toast";
import { buildCloudinaryUrl } from "@/lib/cloudinary";
import { formatKolkataDate } from "@/lib/dateFormat";
import { getApiErrorMessage } from "@/services/adminApi";
import { useAuthStore } from "@/stores/admin/authStore";
import { usePodcastStore } from "@/stores/admin/podcastStore";
import type { Podcast, PodcastStatus } from "@/types/podcast";

export function PodcastsManager() {
  const router = useRouter();
  const showToast = useToastStore((state) => state.showToast);
  const currentUser = useAuthStore((state) => state.user);

  const podcasts = usePodcastStore((state) => state.podcasts);
  const pagination = usePodcastStore((state) => state.pagination);
  const loading = usePodcastStore((state) => state.loading);
  const error = usePodcastStore((state) => state.error);
  const fetchPodcasts = usePodcastStore((state) => state.fetchPodcasts);
  const publishPodcast = usePodcastStore((state) => state.publishPodcast);
  const unpublishPodcast = usePodcastStore((state) => state.unpublishPodcast);
  const toggleFeatured = usePodcastStore((state) => state.toggleFeatured);
  const deletePodcast = usePodcastStore((state) => state.deletePodcast);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | PodcastStatus>("");
  const [page, setPage] = useState(1);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [deletingPodcast, setDeletingPodcast] = useState<Podcast | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (currentUser && currentUser.role !== "admin") {
      showToast("Only administrators can manage podcasts.", "error");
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
    }),
    [page, statusFilter, debouncedSearch],
  );

  const loadPodcasts = useCallback(() => {
    if (currentUser?.role !== "admin") return;
    void fetchPodcasts(listParams);
  }, [currentUser?.role, fetchPodcasts, listParams]);

  useEffect(() => {
    loadPodcasts();
  }, [loadPodcasts]);

  const handleToggleFeatured = async (podcast: Podcast) => {
    if (busyId) return;
    setBusyId(podcast.id);
    try {
      await toggleFeatured(podcast.id, !podcast.isFeatured, listParams);
      showToast(
        podcast.isFeatured
          ? "Removed featured status."
          : "Set as featured podcast.",
        "success",
      );
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to update featured."), "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleTogglePublish = async (podcast: Podcast) => {
    if (busyId) return;
    setBusyId(podcast.id);
    try {
      if (podcast.status === "published") {
        await unpublishPodcast(podcast.id, listParams);
        showToast("Podcast unpublished (moved to draft).", "success");
      } else {
        await publishPodcast(podcast.id, listParams);
        showToast("Podcast published.", "success");
      }
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to update status."), "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingPodcast || deleting) return;
    setDeleting(true);
    try {
      await deletePodcast(deletingPodcast.id, listParams);
      showToast("Podcast deleted successfully.", "success");
      setDeletingPodcast(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to delete podcast."), "error");
      setDeletingPodcast(null);
    } finally {
      setDeleting(false);
    }
  };

  if (currentUser && currentUser.role !== "admin") {
    return null;
  }

  const columns: TableColumn<Podcast>[] = [
    {
      key: "thumbnail",
      header: "Thumbnail",
      render: (row) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={buildCloudinaryUrl(row.effectiveThumbnailUrl, { width: 160 })}
          alt={row.title}
          className="h-11 w-16 rounded object-cover bg-[#F3F4F6]"
        />
      ),
    },
    {
      key: "title",
      header: "Title",
      render: (row) => (
        <div className="max-w-xs">
          <Link
            href={`/admin/podcasts/${row.id}/edit`}
            className="font-ml line-clamp-2 font-medium text-[#111827] hover:text-[#14306E]"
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
      key: "podcaster",
      header: "Podcaster / Guest",
      render: (row) => (
        <div className="text-[13px] text-[#374151]">
          <div className="font-medium">{row.podcasterName}</div>
          {row.guestName && (
            <div className="text-[12px] text-[#6B7280]">{row.guestName}</div>
          )}
        </div>
      ),
    },
    {
      key: "duration",
      header: "Duration",
      render: (row) => (
        <span className="text-[13px] text-[#374151]">
          {row.durationMinutes ? `${row.durationMinutes} min` : "—"}
        </span>
      ),
    },
    {
      key: "featured",
      header: "Featured",
      render: (row) => (
        <button
          type="button"
          disabled={busyId === row.id}
          onClick={() => void handleToggleFeatured(row)}
          title={
            row.isFeatured
              ? "Featured podcast"
              : "Set as featured"
          }
          className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold transition-colors ${
            row.isFeatured
              ? "bg-[#FEF3C7] text-[#92400E]"
              : "bg-[#F3F4F6] text-[#6B7280] hover:bg-[#E5E7EB]"
          }`}
        >
          <FiStar
            className={`h-3 w-3 ${row.isFeatured ? "fill-[#F59E0B] text-[#F59E0B]" : ""}`}
          />
          <span>{row.isFeatured ? "Featured" : "Standard"}</span>
        </button>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <div className="space-y-1">
          <StatusBadge status={row.status} />
          {row.status === "published" && row.publishedAt && (
            <p className="whitespace-nowrap text-[11.5px] text-[#166534]">
              {formatKolkataDate(row.publishedAt)}
            </p>
          )}
        </div>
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
            className="cursor-pointer rounded border border-[#D1D5DB] bg-white px-2 py-1 text-[11.5px] font-medium text-[#374151] hover:bg-[#F3F4F6] disabled:opacity-40"
          >
            {row.status === "published" ? "Unpublish" : "Publish"}
          </button>
          <Link
            href={`/admin/podcasts/${row.id}/edit`}
            aria-label={`Edit ${row.title}`}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#4B5563] hover:bg-[#14306E]/10 hover:text-[#14306E]"
          >
            <FiEdit2 className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setDeletingPodcast(row)}
            aria-label={`Delete ${row.title}`}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#4B5563] hover:bg-[#FEF2F2] hover:text-[#C81E2B]"
          >
            <FiTrash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  const hasFilters = Boolean(debouncedSearch || statusFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[20px] font-semibold text-[#111827]">Podcasts</h2>
          <p className="mt-0.5 text-[13.5px] text-[#6B7280]">
            Manage YouTube podcasts and featured episodes.
          </p>
        </div>
        <Link href="/admin/podcasts/new">
          <Button leftIcon={<FiPlus className="h-4 w-4" />}>New podcast</Button>
        </Link>
      </div>

      <PodcastFilters
        search={search}
        statusFilter={statusFilter}
        onSearchChange={setSearch}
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
            Could not load podcasts
          </p>
          <p className="mt-1 text-[13.5px] text-[#6B7280]">{error}</p>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<FiRefreshCw className="h-3.5 w-3.5" />}
            onClick={loadPodcasts}
            className="mt-4"
          >
            Retry
          </Button>
        </div>
      ) : !loading && podcasts.length === 0 && !hasFilters ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#D1D5DB] bg-white px-6 py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#14306E]/10 text-[#14306E]">
            <FiMic className="h-5 w-5" />
          </div>
          <p className="mt-3 text-[15px] font-medium text-[#111827]">
            No podcasts yet
          </p>
          <p className="mt-1 text-[13.5px] text-[#6B7280]">
            Add your first YouTube podcast episode.
          </p>
          <Link href="/admin/podcasts/new" className="mt-4">
            <Button leftIcon={<FiPlus className="h-4 w-4" />}>
              New podcast
            </Button>
          </Link>
        </div>
      ) : (
        <>
          <Table
            columns={columns}
            data={podcasts}
            rowKey={(row) => row.id}
            isLoading={loading}
            emptyMessage="No podcasts match your filters."
          />

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-white px-4 py-3 text-[13px] text-[#4B5563]">
              <span>
                Page {pagination.page} of {pagination.totalPages} (
                {pagination.total} podcasts)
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
        isOpen={Boolean(deletingPodcast)}
        onClose={() => setDeletingPodcast(null)}
        onConfirm={() => void handleDeleteConfirm()}
        title="Delete podcast"
        message={
          deletingPodcast
            ? `Are you sure you want to delete "${deletingPodcast.title}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        isLoading={deleting}
      />
    </div>
  );
}
