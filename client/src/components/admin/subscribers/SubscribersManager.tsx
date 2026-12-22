"use client";

import { useCallback, useEffect, useState } from "react";
import {
  FiAlertCircle,
  FiBell,
  FiDownload,
  FiRefreshCw,
  FiSearch,
  FiTrash2,
} from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToastStore } from "@/components/ui/Toast";
import {
  subscriberService,
  type SubscriberItem,
} from "@/services/admin/subscriber.service";
import { getApiErrorMessage } from "@/services/adminApi";

const SOURCE_LABELS: Record<string, string> = {
  navbar: "Navbar",
  footer: "Footer",
  article: "Article",
  website: "Website",
};

function formatDateIST(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function SubscribersManager() {
  const showToast = useToastStore((state) => state.showToast);

  const [items, setItems] = useState<SubscriberItem[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [exporting, setExporting] = useState(false);

  const [deletingItem, setDeletingItem] = useState<SubscriberItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const limit = 20;

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadSubscribers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await subscriberService.list({
        page,
        limit,
        ...(search ? { search } : {}),
        ...(sourceFilter ? { source: sourceFilter } : {}),
      });
      setItems(res.items);
      setTotal(res.pagination.total);
      setTotalPages(res.pagination.totalPages);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load subscribers."));
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, sourceFilter]);

  useEffect(() => {
    void loadSubscribers();
  }, [loadSubscribers]);

  const handleExportCsv = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const blob = await subscriberService.exportCsv({
        ...(search ? { search } : {}),
        ...(sourceFilter ? { source: sourceFilter } : {}),
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "subscribers.csv";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("Subscribers exported as CSV.", "success");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to export CSV."), "error");
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItem || deleting) return;
    setDeleting(true);
    try {
      await subscriberService.remove(deletingItem.id);
      showToast("Subscriber deleted.", "success");
      setDeletingItem(null);
      void loadSubscribers();
    } catch (err) {
      showToast(
        getApiErrorMessage(err, "Failed to delete subscriber."),
        "error",
      );
      setDeletingItem(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, phone, email…"
              className="h-9 w-full rounded-md border border-[#D1D5DB] bg-white pl-9 pr-3 text-[13.5px] text-[#111827] outline-none focus:border-[#14306E]"
            />
          </div>

          <select
            aria-label="Filter by source"
            value={sourceFilter}
            onChange={(e) => {
              setSourceFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-md border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] outline-none focus:border-[#14306E]"
          >
            <option value="">All sources</option>
            <option value="navbar">Navbar</option>
            <option value="footer">Footer</option>
            <option value="article">Article</option>
            <option value="website">Website</option>
          </select>

          <span className="text-[13px] text-[#6B7280]">
            {total} {total === 1 ? "subscriber" : "subscribers"}
          </span>
        </div>

        <Button
          variant="secondary"
          size="sm"
          leftIcon={<FiDownload className="h-3.5 w-3.5" />}
          onClick={() => void handleExportCsv()}
          disabled={exporting || total === 0}
        >
          {exporting ? "Exporting…" : "Export CSV"}
        </Button>
      </div>

      {/* States */}
      {loading ? (
        <div className="rounded-lg border border-[#E5E7EB] bg-white p-6">
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-10 animate-pulse rounded bg-[#F3F4F6]"
              />
            ))}
          </div>
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-lg border border-[#C81E2B]/25 bg-white px-6 py-12 text-center"
        >
          <FiAlertCircle className="h-8 w-8 text-[#C81E2B]" />
          <p className="mt-3 text-[15px] font-medium text-[#111827]">
            Could not load subscribers
          </p>
          <p className="mt-1 text-[13.5px] text-[#6B7280]">{error}</p>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<FiRefreshCw className="h-3.5 w-3.5" />}
            onClick={() => void loadSubscribers()}
            className="mt-4"
          >
            Retry
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#D1D5DB] bg-white px-6 py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#14306E]/10 text-[#14306E]">
            <FiBell className="h-5 w-5" />
          </div>
          <p className="mt-3 text-[15px] font-medium text-[#111827]">
            {search || sourceFilter
              ? "No subscribers match your filters"
              : "No subscribers yet"}
          </p>
          <p className="mt-1 text-[13.5px] text-[#6B7280]">
            Users who subscribe from the Navbar, Footer, or Articles will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#E5E7EB] text-left">
              <thead className="bg-[#F9FAFB]">
                <tr>
                  {["Name", "Phone", "Email", "Source", "Subscribed At"].map(
                    (heading) => (
                      <th
                        key={heading}
                        scope="col"
                        className="px-4 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]"
                      >
                        {heading}
                      </th>
                    ),
                  )}
                  <th
                    scope="col"
                    className="px-4 py-3 text-right text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] bg-white text-[14px] text-[#111827]">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F9FAFB]/70">
                    <td className="px-4 py-3 font-medium text-[#111827]">
                      {item.name}
                    </td>
                    <td className="px-4 py-3 text-[#374151]">
                      <a
                        href={`tel:${item.phone}`}
                        className="hover:text-[#14306E] hover:underline"
                      >
                        {item.phone}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-[#374151]">
                      <a
                        href={`mailto:${item.email}`}
                        className="hover:text-[#14306E] hover:underline"
                      >
                        {item.email}
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full bg-[#14306E]/10 px-2.5 py-0.5 text-[12px] font-medium text-[#14306E]">
                        {SOURCE_LABELS[item.source] ?? item.source}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[13px] text-[#6B7280]">
                      {formatDateIST(item.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setDeletingItem(item)}
                        aria-label={`Delete ${item.name}`}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#4B5563] transition-colors hover:bg-[#FEF2F2] hover:text-[#C81E2B]"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[#E5E7EB] px-4 py-3 text-[13px] text-[#6B7280]">
              <span>
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={() => void handleDeleteConfirm()}
        title="Delete subscriber"
        message={
          deletingItem
            ? `Are you sure you want to remove "${deletingItem.name}" (${deletingItem.email}) from subscribers?`
            : ""
        }
        confirmLabel="Delete"
        isLoading={deleting}
      />
    </div>
  );
}
