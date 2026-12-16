"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiAlertCircle,
  FiCopy,
  FiEdit2,
  FiMonitor,
  FiPause,
  FiPlay,
  FiPlus,
  FiRefreshCw,
  FiTrash2,
} from "react-icons/fi";
import { AdFilters } from "@/components/admin/ads/AdFilters";
import { AdStatusBadge } from "@/components/ui/AdStatusBadge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Table, type TableColumn } from "@/components/ui/Table";
import { useToastStore } from "@/components/ui/Toast";
import { buildCloudinaryUrl } from "@/lib/cloudinary";
import { formatKolkataDate } from "@/lib/dateFormat";
import { getApiErrorMessage } from "@/services/adminApi";
import { useAdStore } from "@/stores/admin/adStore";
import type {
  Ad,
  AdFormatKey,
  AdSlot,
  ComputedAdState,
} from "@/types/api";

export function AdsManager() {
  const searchParams = useSearchParams();
  const initialSlot = searchParams.get("slot") ?? "";

  const showToast = useToastStore((state) => state.showToast);

  const ads = useAdStore((state) => state.ads);
  const slots = useAdStore((state) => state.slots);
  const pagination = useAdStore((state) => state.pagination);
  const loading = useAdStore((state) => state.loadingAds);
  const error = useAdStore((state) => state.adsError);
  const fetchAds = useAdStore((state) => state.fetchAds);
  const fetchSlots = useAdStore((state) => state.fetchSlots);
  const pauseAd = useAdStore((state) => state.pauseAd);
  const resumeAd = useAdStore((state) => state.resumeAd);
  const deleteAdFromStore = useAdStore((state) => state.deleteAd);

  const [stateFilter, setStateFilter] = useState<"" | ComputedAdState>("");
  const [slotFilter, setSlotFilter] = useState(initialSlot);
  const [layoutFilter, setLayoutFilter] = useState("");
  const [formatFilter, setFormatFilter] = useState<"" | AdFormatKey>("");
  const [advertiserSearch, setAdvertiserSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [deletingAd, setDeletingAd] = useState<Ad | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(advertiserSearch.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [advertiserSearch]);

  useEffect(() => {
    void fetchSlots();
  }, [fetchSlots]);

  const buildQuery = useCallback(() => {
    const serverStatus =
      stateFilter === "draft" || stateFilter === "paused"
        ? stateFilter
        : stateFilter === "live" || stateFilter === "scheduled"
          ? ("active" as const)
          : undefined;

    return {
      page,
      limit: 20,
      ...(serverStatus ? { status: serverStatus } : {}),
      ...(slotFilter ? { slot: slotFilter } : {}),
      ...(debouncedSearch ? { advertiser: debouncedSearch } : {}),
    };
  }, [page, stateFilter, slotFilter, debouncedSearch]);

  const loadAds = useCallback(() => {
    void fetchAds(buildQuery());
  }, [fetchAds, buildQuery]);

  useEffect(() => {
    loadAds();
  }, [loadAds]);

  const slotByKey = useMemo(() => {
    const map = new Map<string, AdSlot>();
    for (const s of slots) map.set(s.key, s);
    return map;
  }, [slots]);

  const layouts = useMemo(
    () => Array.from(new Set(slots.map((s) => s.layout))).sort(),
    [slots],
  );

  const displayedAds = useMemo(() => {
    return ads.filter((ad) => {
      if (stateFilter && ad.state !== stateFilter) return false;
      if (layoutFilter) {
        const hasLayout = ad.slots.some(
          (key) => slotByKey.get(key)?.layout === layoutFilter,
        );
        if (!hasLayout) return false;
      }
      if (formatFilter) {
        const hasFormat = ad.slots.some(
          (key) => slotByKey.get(key)?.format === formatFilter,
        );
        if (!hasFormat) return false;
      }
      return true;
    });
  }, [ads, stateFilter, layoutFilter, formatFilter, slotByKey]);

  const handleTogglePause = async (ad: Ad) => {
    if (busyId) return;
    setBusyId(ad.id);
    try {
      const query = buildQuery();
      if (ad.status === "active") {
        await pauseAd(ad.id, query);
        showToast("Ad paused.", "success");
      } else if (ad.status === "paused") {
        await resumeAd(ad.id, query);
        showToast("Ad resumed.", "success");
      }
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to update ad status."), "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingAd || deleting) return;
    setDeleting(true);
    try {
      await deleteAdFromStore(deletingAd.id, buildQuery());
      showToast("Ad deleted successfully.", "success");
      setDeletingAd(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to delete ad."), "error");
      setDeletingAd(null);
    } finally {
      setDeleting(false);
    }
  };

  const columns: TableColumn<Ad>[] = [
    {
      key: "creative",
      header: "Creative",
      render: (row) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={buildCloudinaryUrl(row.creative.url, { width: 160 })}
          alt={row.creative.alt || row.title}
          className="h-10 w-16 rounded border border-[#E5E7EB] object-contain bg-[#F9FAFB]"
        />
      ),
    },
    {
      key: "title",
      header: "Title",
      render: (row) => (
        <Link
          href={`/admin/ads/${row.id}/edit`}
          className="font-medium text-[#111827] hover:text-[#14306E]"
        >
          {row.title}
        </Link>
      ),
    },
    {
      key: "advertiser",
      header: "Advertiser",
      render: (row) => (
        <span className="text-[13.5px] text-[#374151]">
          {row.advertiserName}
        </span>
      ),
    },
    {
      key: "slots",
      header: "Slots",
      render: (row) => {
        const firstTwo = row.slots.slice(0, 2);
        const remaining = row.slots.length - 2;
        return (
          <div className="flex flex-wrap items-center gap-1">
            {firstTwo.map((k) => {
              const detail =
                row.slotDetails?.find((s) => s.key === k) ?? slotByKey.get(k);
              const tip = detail
                ? `${detail.name}${detail.description ? ` — ${detail.description}` : ""} (${k})`
                : k;
              return (
                <span
                  key={k}
                  title={tip}
                  className="inline-flex items-center gap-1 rounded bg-[#F3F4F6] px-2 py-0.5 text-[11.5px] text-[#374151]"
                >
                  <span className="font-medium">
                    {detail?.name ?? k}
                  </span>
                </span>
              );
            })}
            {remaining > 0 && (
              <span className="rounded bg-[#14306E]/10 px-1.5 py-0.5 text-[11px] font-semibold text-[#14306E]">
                +{remaining}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: "state",
      header: "State",
      render: (row) => <AdStatusBadge state={row.state} />,
    },
    {
      key: "startDate",
      header: "Start",
      render: (row) => (
        <span className="whitespace-nowrap text-[12.5px] text-[#6B7280]">
          {formatKolkataDate(row.startDate)}
        </span>
      ),
    },
    {
      key: "endDate",
      header: "End",
      render: (row) => (
        <span className="whitespace-nowrap text-[12.5px] text-[#6B7280]">
          {formatKolkataDate(row.endDate)}
        </span>
      ),
    },
    {
      key: "weight",
      header: "Weight",
      render: (row) => (
        <span className="text-[13px] font-medium text-[#374151]">
          {row.weight}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (row) => (
        <div className="flex items-center justify-end gap-1">
          <Link
            href={`/admin/ads/${row.id}/edit`}
            aria-label={`Edit ${row.title}`}
            title="Edit"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#4B5563] hover:bg-[#14306E]/10 hover:text-[#14306E]"
          >
            <FiEdit2 className="h-4 w-4" />
          </Link>

          {(row.status === "active" || row.status === "paused") && (
            <button
              type="button"
              disabled={busyId === row.id}
              onClick={() => void handleTogglePause(row)}
              title={row.status === "active" ? "Pause" : "Resume"}
              aria-label={
                row.status === "active"
                  ? `Pause ${row.title}`
                  : `Resume ${row.title}`
              }
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#4B5563] hover:bg-[#FEF3C7] hover:text-[#92400E] disabled:opacity-50"
            >
              {row.status === "active" ? (
                <FiPause className="h-4 w-4" />
              ) : (
                <FiPlay className="h-4 w-4" />
              )}
            </button>
          )}

          <Link
            href={`/admin/ads/new?duplicate=${row.id}`}
            aria-label={`Duplicate ${row.title}`}
            title="Duplicate"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827]"
          >
            <FiCopy className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => setDeletingAd(row)}
            aria-label={`Delete ${row.title}`}
            title="Delete"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#4B5563] hover:bg-[#FEF2F2] hover:text-[#C81E2B]"
          >
            <FiTrash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  const hasFilters = Boolean(
    stateFilter || slotFilter || layoutFilter || formatFilter || debouncedSearch,
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[20px] font-semibold text-[#111827]">Ads</h2>
          <p className="mt-0.5 text-[13.5px] text-[#6B7280]">
            Manage direct sponsor campaigns, targeting, and schedules.
          </p>
        </div>
        <Link href="/admin/ads/new">
          <Button leftIcon={<FiPlus className="h-4 w-4" />}>New ad</Button>
        </Link>
      </div>

      <AdFilters
        advertiserSearch={advertiserSearch}
        stateFilter={stateFilter}
        slotFilter={slotFilter}
        layoutFilter={layoutFilter}
        formatFilter={formatFilter}
        slots={slots}
        layouts={layouts}
        onSearchChange={setAdvertiserSearch}
        onStateChange={(next) => {
          setStateFilter(next);
          setPage(1);
        }}
        onSlotChange={(next) => {
          setSlotFilter(next);
          setPage(1);
        }}
        onLayoutChange={setLayoutFilter}
        onFormatChange={setFormatFilter}
      />

      {error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-lg border border-[#C81E2B]/25 bg-white px-6 py-12 text-center"
        >
          <FiAlertCircle className="h-8 w-8 text-[#C81E2B]" />
          <p className="mt-3 text-[15px] font-medium text-[#111827]">
            Could not load ads
          </p>
          <p className="mt-1 text-[13.5px] text-[#6B7280]">{error}</p>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<FiRefreshCw className="h-3.5 w-3.5" />}
            onClick={loadAds}
            className="mt-4"
          >
            Retry
          </Button>
        </div>
      ) : !loading && displayedAds.length === 0 && !hasFilters ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#D1D5DB] bg-white px-6 py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#14306E]/10 text-[#14306E]">
            <FiMonitor className="h-5 w-5" />
          </div>
          <p className="mt-3 text-[15px] font-medium text-[#111827]">
            No ads yet
          </p>
          <p className="mt-1 text-[13.5px] text-[#6B7280]">
            Create your first sponsor ad campaign.
          </p>
          <Link href="/admin/ads/new" className="mt-4">
            <Button leftIcon={<FiPlus className="h-4 w-4" />}>New ad</Button>
          </Link>
        </div>
      ) : (
        <>
          <Table
            columns={columns}
            data={displayedAds}
            rowKey={(row) => row.id}
            isLoading={loading}
            emptyMessage="No ads match your filters."
          />

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-white px-4 py-3 text-[13px] text-[#4B5563]">
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total}{" "}
                ads)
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
        isOpen={Boolean(deletingAd)}
        onClose={() => setDeletingAd(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete ad"
        message={
          deletingAd
            ? `Are you sure you want to delete "${deletingAd.title}"? Only draft or ended ads can be deleted.`
            : ""
        }
        confirmLabel="Delete"
        isLoading={deleting}
      />
    </div>
  );
}
